import {createHash} from 'node:crypto';
import E from '../js/engine.js';
import {mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {join} from 'node:path';
const entries=new Map(), pending=new Map(), retryAfter=new Map();
const directory=process.env.REGION_CACHE_DIR;
function load(key){
  if(entries.has(key)) return entries.get(key);
  if(directory) try {return JSON.parse(readFileSync(join(directory,key+'.json'),'utf8'));} catch {}
}
function save(key,result){
  entries.set(key,result);
  if(directory) try {
    mkdirSync(directory,{recursive:true});
    const path=join(directory,key+'.json');
    writeFileSync(path+'.tmp',JSON.stringify(result),{mode:0o600});
    renameSync(path+'.tmp',path);
  } catch {console.warn('[region] cache_write_failed');}
}
export function verifiedFields(answer, id, fields) {
  if (answer?.noticeId !== id || answer.sourceStatus !== 'missing') throw Error('invalid_region_response');
  return Object.fromEntries(['residence','service','contact'].map(key=>{
    const v=answer[key];
    const evidence=(Array.isArray(v?.evidence)?v.evidence:[]).filter(e=>e?.source==='api' && (key==='contact' ? e.field==='문의처' : e.field!=='문의처' && (key!=='residence' || ['지원대상','선정기준'].includes(e.field))) && Object.hasOwn(fields,e.field) && typeof e.quote==='string' && e.quote.trim().length>=2 && fields[e.field].includes(e.quote)).slice(0,5);
    return [key,{status:evidence.length && ['confirmed','conflict'].includes(v?.status)?v.status:'unknown',evidence}];
  }));
}
function areas(text){
  if (/^전국$/.test(text.trim())) return {locations:['전국'],locationDistricts:{}};
  const locations=[],locationDistricts={};
  for(const [r,aliases] of Object.entries(E.locationAliases)){
    if (![r,...aliases].some(x=>new RegExp(`(?:^|[\\s,(])${x}(?:$|[\\s,)·])`).test(text))) continue;
    locations.push(r);locationDistricts[r]=(E.DISTRICTS[r]||[]).filter(d=>text.includes(d));
  }
  return {locations,locationDistricts};
}
function evidenceFields(input){
  return Object.fromEntries(['지원대상','선정기준'].filter(k=>typeof input?.[k]==='string'&&input[k].trim()).map(k=>[k,input[k].trim().slice(0,5000)]));
}
const cacheKey=(id,fields)=>createHash('sha256').update(JSON.stringify(['residence-v1',id,fields])).digest('hex');
export async function reviewSelectedRegion(item,profile,call){
  if(!call || !profile?.region || !item?.regionInput) return;
  const fields=evidenceFields(item.regionInput);
  if(!Object.values(fields).some(t=>/거주|주민등록|주소지|전입|지역 주민/.test(t))) return;
  const key=cacheKey(item.id,fields);
  if(load(key) || (retryAfter.get(key)||0)>Date.now()) return;
  if(pending.has(key)) return pending.get(key);
  const task=Promise.resolve().then(async()=>{
    try {
      const answer=await call({noticeId:item.id,apiFields:fields,officialBody:null});
      if(!['unknown','confirmed','conflict'].includes(answer?.residence?.status)) throw Error('invalid_residence');
      save(key,verifiedFields(answer,item.id,fields));
      retryAfter.delete(key);
    } catch {retryAfter.set(key,Date.now()+15*60000);}
    finally {pending.delete(key);}
  });
  pending.set(key,task);return task;
}
export function enrichRegion(item){
  const {regionInput,...p}=item;
  if(!regionInput)return p;
  const fields=regionInput;
  const exact=fields['공급 지역']||fields['서비스 참고 지역']||'';
  const explicit=areas(exact);
  const fallback=Array.isArray(p.locations) && p.locations.length ? p.locations
    : p.id.startsWith('bokjiro-') && Array.isArray(p.regions) ? p.regions : [];
  const mapped=explicit.locations.length ? explicit : {
    locations: fallback.filter(r=>r==='전국' || Object.hasOwn(E.DISTRICTS,r)),
    locationDistricts: p.locationDistricts || {}
  };
  const key=cacheKey(p.id,evidenceFields(fields));
  const result=load(key);
  // Only an explicit regional API field drives filtering; prose and residence evidence are shown for confirmation.
  return {...p,...mapped,regions:null,residenceDistricts:null,districtSource:'',locationLabel:explicit.locations.length?exact:'',needsReview:true,
    regionReview:{status:result?'reviewed':pending.has(key)?'pending':'not_reviewed',...result}};
}
