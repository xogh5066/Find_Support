import {createHash} from 'node:crypto';
import E from '../js/engine.js';
const entries = new Map();
const pending = new Map();
let running = false;
const hour = 3600000;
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
async function drain(call){
  if(running)return;
  running=true;
  try{
    while(pending.size){
      const [key,{id,fields}]=pending.entries().next().value;
      try{
        const result=verifiedFields(await call({noticeId:id,apiFields:fields,officialBody:null}),id,fields);
        entries.set(key,{result,until:Date.now()+24*hour});
      }catch{entries.set(key,{failed:true,until:Date.now()+hour});}
      finally{pending.delete(key);}
      if(entries.size>500)entries.delete(entries.keys().next().value);
    }
  }finally{running=false;}
}
export function enrichRegion(item,call){
  const {regionInput,...p}=item;
  if(!regionInput)return p;
  const fields=Object.fromEntries(Object.entries(regionInput).filter(([,v])=>typeof v==='string'&&v.trim()).map(([k,v])=>[k,v.trim().slice(0,5000)]));
  const exact=fields['공급 지역']||fields['서비스 참고 지역']||'';
  const explicit=areas(exact);
  const fallback=Array.isArray(p.locations) && p.locations.length ? p.locations
    : p.id.startsWith('bokjiro-') && Array.isArray(p.regions) ? p.regions : [];
  const mapped=explicit.locations.length ? explicit : {
    locations: fallback.filter(r=>r==='전국' || Object.hasOwn(E.DISTRICTS,r)),
    locationDistricts: p.locationDistricts || {}
  };
  const key=createHash('sha256').update(JSON.stringify([p.id,fields])).digest('hex');
  let cached=entries.get(key);if(cached?.until<=Date.now()){entries.delete(key);cached=null;}
  if(call&&!cached&&Object.keys(fields).length&&pending.size<100&&!pending.has(key)){
    pending.set(key,{id:p.id,fields});void drain(call);
  }
  const result=cached?.result;
  // Only an explicit regional API field drives filtering; prose and residence evidence are shown for confirmation.
  return {...p,...mapped,regions:null,residenceDistricts:null,districtSource:'',locationLabel:explicit.locations.length?exact:'',needsReview:true,
    regionReview:{status:result?'reviewed':cached?.failed?'unavailable':pending.has(key)?'pending':'not_reviewed',...result}};
}
