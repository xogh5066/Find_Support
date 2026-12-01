import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {advise,sanitize,studioCall} from './advisor.mjs';
const env=process.env;
const files=new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/app.js','app.js'],['/js/engine.js','js/engine.js'],['/data/programs.js','data/programs.js']]);
const types={html:'text/html',css:'text/css',js:'text/javascript'};
let ready=false,primary,verifier;
try{if(env.FACTCHAT_BASE_URL&&env.FACTCHAT_PRIMARY_ID&&env.FACTCHAT_VERIFIER_ID&&env.FACTCHAT_PRIMARY_ID!==env.FACTCHAT_VERIFIER_ID&&env.FACTCHAT_PRIMARY_KEY){primary=studioCall(env.FACTCHAT_BASE_URL,env.FACTCHAT_PRIMARY_ID,env.FACTCHAT_PRIMARY_KEY,"primary");verifier=studioCall(env.FACTCHAT_BASE_URL,env.FACTCHAT_VERIFIER_ID,env.FACTCHAT_VERIFIER_KEY||env.FACTCHAT_PRIMARY_KEY,"verifier");ready=true;}}catch{}
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
let started=Date.now(), count=0,active=0;
http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 const path=req.url?.split('?')[0];
 if(req.method==='GET'&&path==='/api/status')return json(res,200,{aiEnabled:ready,model:'팩트챗 추천 + 검토'});
 if(req.method==='POST'&&path==='/api/advise'){
  if(!ready)return json(res,503,{error:'no_key'});
  if(Date.now()-started>=60000){started=Date.now();count=0;}
  if(count>=12||active>=3)return json(res,429,{error:'rate_limited'});
  count++;active++;
  try{let n=0;const chunks=[];for await(const b of req){n+=b.length;if(n>12000)return json(res,413,{error:'input'});chunks.push(b);}
   let input;try{input=sanitize(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{return json(res,400,{error:'input'});}
   if(!input.memos&&!input.profile.need)return json(res,400,{error:'input'});
   return json(res,200,await advise(input,primary,verifier));
  }catch{console.warn('[advisor] advice_failed');return json(res,502,{error:'model_error'});}finally{active--;}
 }
 if(req.method==='GET'&&files.has(path)){const f=files.get(path);try{const b=await readFile(new URL('../'+f,import.meta.url));res.writeHead(200,{'Content-Type':types[f.split('.').pop()]+'; charset=utf-8'});return res.end(b);}catch{}}
 return json(res,404,{error:'not_found'});
}).listen(Number(env.PORT||3000),'0.0.0.0');
