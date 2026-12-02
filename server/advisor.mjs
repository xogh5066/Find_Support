import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx={window:{}};
for(const file of ['js/engine.js','data/programs.js']) vm.runInNewContext(readFileSync(new URL('../'+file,import.meta.url),'utf8'),ctx);
const {PROGRAMS:P,SF:E}=ctx.window;
const byId=new Map(P.map(p=>[p.id,p]));
const clean=(s,n=300)=>typeof s==='string'?s.trim().slice(0,n):'';
export function sanitize(body={}){
 const p=body.profile||{}, profile={};
 for(const k of ['need','status','region','district','household']) profile[k]=clean(p[k],35)||null;
 for(const [k,max] of Object.entries({age:120,gpa:4.5,grade:12,size:30,income:1e9})) profile[k]=typeof p[k]==='number'&&Number.isFinite(p[k])&&p[k]>=0&&p[k]<=max?p[k]:null;
 profile.employed=typeof p.employed==='boolean'?p.employed:null;
 const memos=(Array.isArray(body.memos)?body.memos:[]).slice(0,11).map(s=>clean(s,500)).filter(Boolean).join('\n').slice(0,2000);
 return {profile,memos};
}
const reasons=(r)=>r.checks.filter(x=>x.ok!==true).map(x=>x.label).join(', ');
export async function advise(
  input,
  callPrimary,
  callVerifier,
  today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date()),
  programList = P
) {
  const activeMap = new Map(programList.map(p => [p.id, p]));
  const { profile, memos } = input;
  const housing = /월세|임대료|보증금|주거/.test(memos);
  const shortlist = programList.filter(p=>E.matchesDiscoveryLocation(p,profile)).map(p=>({p,r:E.evaluate(p,profile,today)})).filter(({r})=>r.phase!=='closed'&&r.verdict!=='mismatch');
  const phaseRank=r=>({open:0,always:0,upcoming:1}[r.phase]??2);
  const fit=p=>housing&&p.category==='주거지원'?( /월세|임대료/.test(p.name)?2:1):0;
  const order=(a,b)=>fit(b.p)-fit(a.p)||E.locationOrder(a.p,profile)-E.locationOrder(b.p,profile)||phaseRank(a.r)-phaseRank(b.r)||(a.r.verdict!=='match')-(b.r.verdict!=='match')||(a.p.applyEnd||'9999').localeCompare(b.p.applyEnd||'9999');
  const evidence=shortlist.sort(order).slice(0,40).map(({p})=>p);
  const eligibleIds=new Set(evidence.map(p=>p.id));
  const a = await callPrimary({
    today,
    profile,
    memos,
    // AI가 실시간으로 불러온 공고 ID 목록도 참고해 추천할 수 있도록 전달
    availablePrograms: evidence.map(p=>({...p,locationDistricts:E.discoveryDistricts(p)})).map(({id,name,category,provider,regions,residenceDistricts,locations,locationDistricts,locationLabel,needsReview,statuses,applyStart,applyEnd,minAge,maxAge,householdTypes,incomeLimits,minGpa,employment})=>({id,name,category,provider,regions,residenceDistricts,locations,locationDistricts,locationLabel,needsReview,statuses,applyStart,applyEnd,minAge,maxAge,householdTypes,incomeLimits,minGpa,employment})),
    response: { state: 'ok|question|not_found', programIds: ['공고 ID, 최대 3건'], question: '질문 하나 또는 빈 문자열', tips: [{programId:'추천 후보 ID', text:'근거 자료에 있는 내용으로 다음 행동을 쉬운 말 한 문장으로 설명'}] }
  });
  if (!['ok', 'question', 'not_found'].includes(a?.state)) throw Error('primary_format');
  if (a.state === 'question' && !clean(a.question)) throw Error('primary_format');
  if (a.state === 'ok' && !Array.isArray(a.programIds)) throw Error('primary_format');
  const ids = a.state === 'ok' ? [...new Set(a.programIds)].slice(0, 3) : [];
  const candidates = [], cautions = [];
  for (const id of ids) {
    const p = activeMap.get(id);
    if (!p) { cautions.push('자료에 없는 공고 ID를 제외했습니다.'); continue; }
    const r = E.evaluate(p, profile, today);
    if (r.phase === 'closed' || r.verdict === 'mismatch') {
      cautions.push(`${p.name}: 마감 또는 입력 조건 불일치로 제외했습니다.`);
      continue;
    }
    if (!eligibleIds.has(id)) { cautions.push(`${p.name}: 이번 상담의 검토 범위 밖이라 제외했습니다.`); continue; }
    candidates.push({ p, r });
  }
 let verification='incomplete', reviews=[];
 try{
  const v=await callVerifier({today,profile,memos,primary:{state:a.state,question:clean(a.question),programIds:ids},sourceNotices:evidence.map(p=>({...p,locationDistricts:E.discoveryDistricts(p)})),response:{stateAgrees:true,items:[{programId:'ID',agrees:true}]}});
  if(typeof v?.stateAgrees!=='boolean'||!Array.isArray(v.items)||candidates.some(({p})=>!v.items.some(x=>x?.programId===p.id&&typeof x.agrees==='boolean'))) throw Error('verifier_format');
  reviews=v.items; verification=!v.stateAgrees||cautions.length||candidates.some(({p})=>reviews.find(x=>x?.programId===p.id)?.agrees!==true)?'disagree':'checked';
 }catch{cautions.push('교차 검증 미완료 · 두 번째 검증 응답을 확인하지 못했습니다.');}
 const phaseLabel={open:'신청 중',upcoming:'신청 예정',always:'상시',closed:'마감'};
 const priority=candidates.sort((a,b)=>(reviews.find(v=>v.programId===b.p.id)?.agrees===true)-(reviews.find(v=>v.programId===a.p.id)?.agrees===true)||order(a,b)).map(({p,r})=>({programId:p.id,status:phaseLabel[r.phase]||'모집 상태 미확인', deadline:p.id.startsWith('lh-')?'실제 접수 마감은 공고 원문 확인':p.applyEnd||(p.recurring?'상시':'미확인'), documents:(p.docs||[]).map(d=>d.name).join(', ')||'공고 원문 확인', firstAction:p.steps?.[0]||'운영기관 공고에서 접수 일정과 자격 확인', pending:r.checks.filter(x=>x.ok!==true).map(x=>x.label), reason:`공고 ${p.id} · ${phaseLabel[r.phase]||'모집 상태 미확인'} · ${r.verdict==='check'?'확인 필요: '+reasons(r):'입력 기준 비교 결과 충족'} · ${verification==='checked'?'교차 검토 완료':'추가 확인 필요'}`,nextAction:`마감: ${p.applyEnd||(p.recurring?'상시':'미확인')} / 준비 서류: ${(p.docs||[]).map(d=>d.name).join(', ')||'미확인'} / 첫 행동: ${p.steps?.[0]||'공고 자료 확인'}`}));
 const tips=verification==='checked' && a.state==='ok' && Array.isArray(a.tips) ? priority.flatMap(({programId})=>{const text=clean(a.tips.find(t=>t?.programId===programId)?.text,220);return text?[{programId,text}]:[];}) : [];
 return {model:'팩트챗 추천 + 독립 검토',generatedAt:new Date().toISOString(),verification,candidates:candidates.map(({p})=>({id:p.id,name:p.name})),disclaimer:'[샘플]은 가상 공고입니다. 실제 신청 자격과 접수 일정은 운영기관 원문에서 확인하세요.',advice:{summary:(a.state==='question'?'추천 전에 추가 정보가 필요합니다.':a.state==='not_found'?'이번에 확인한 자료에서 관련 공고를 찾지 못했어요.':priority.length?'우선 확인할 공고입니다.':'입력 기준으로 표시할 후보가 없습니다.')+(verification==='disagree'?' 교차 검토에서 불일치가 발견됐습니다.':''),priority,tips,urgentDeadlines:[],missingInfo:a.state==='question'?[clean(a.question)]:[],cautions}};
}
export function studioCall(base,id,key,stage="unknown"){
 const u=new URL(base); if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('invalid_base');
 const prefix=u.href.replace(/\/$/,'').replace(/\/v1(?:\/gateway)?$/,'');
 const endpoint=`${prefix}/v1/gateway/chatbots/${encodeURIComponent(id)}/chat/completions/`;
 return async payload=>{
  const timeoutMs = stage === "verifier" ? 25000 : 60000;
  let res; try { res=await fetch(endpoint,{method:'POST',headers:{authorization:`Bearer ${key}`,'content-type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:JSON.stringify(payload)}],stream:false}),signal:AbortSignal.timeout(timeoutMs),redirect:'error'}); } catch (e) { console.warn(`[advisor] ${stage} ${e.name === 'TimeoutError' ? `timeout (${timeoutMs}ms)` : 'transport_error'}`); throw e; }
  if(!res.ok){
   console.warn(`[advisor] ${stage} HTTP ${res.status}`);
   if(res.status===422){
    try {
     const b=await res.json();
     const fields=new Set(['body','path','query','header','messages','role','content','stream','chatbot_id','model']);
     const types=new Set(['missing','string_type','list_type','bool_type','literal_error','extra_forbidden','uuid_parsing','int_parsing','json_invalid','value_error','invalid_request_error','unprocessable_entity','validation_error']);
     const safeType=v=>typeof v==='string'&&types.has(v)?v:'other';
     const details=Array.isArray(b?.detail)?b.detail.slice(0,8):[];
     const items=details.map(d=>({field:(Array.isArray(d?.loc)?d.loc:[]).map(v=>typeof v==='number'&&Number.isInteger(v)?'#':fields.has(v)?v:'other').join('.'),type:safeType(d?.type)}));
     console.warn(`[advisor] ${stage} validation ${JSON.stringify({type:safeType(b?.error?.code??b?.error?.type),items})}`);
    } catch {console.warn(`[advisor] ${stage} validation_unavailable`);}
   }
   throw Error('upstream');
  }
  let body; try {body=await res.json();} catch(e){console.warn(`[advisor] ${stage} invalid_http_json`);throw e;}const content=body.choices?.[0]?.message?.content;
  if(typeof content!=='string'||content.length>24000){console.warn(`[advisor] ${stage} invalid_content`);throw Error('response');}
  try {return JSON.parse(content.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));} catch(e){console.warn(`[advisor] ${stage} invalid_model_json`);throw e;}
 };
}
