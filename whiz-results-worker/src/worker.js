import page from './result.html';
const hostname='stepacademythokar.pk';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const reply=(body,status=200,extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
const err=(status)=>reply({error:({400:'invalid',403:'denied',404:'not_found',405:'method',429:'slow_down',503:'unavailable'})[status]},status,status===429?{'Retry-After':'300'}:status===405?{'Allow':'POST'}:{});
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
async function ipKey(ip,secret,period){
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,enc.encode('whiz-official|'+period+'|'+ip)));
}
async function readSmallJSON(request){
 const reader=request.body?.getReader();
 if(!reader)throw Error();
 let size=0,text='';const dec=new TextDecoder();
 while(true){const {value,done}=await reader.read();if(done)break;if((size+=value.length)>512){await reader.cancel();throw Error();}text+=dec.decode(value,{stream:true});}
 return JSON.parse(text+dec.decode());
}
export default {async fetch(req,env,ctx){
 const u=new URL(req.url);
 if(u.hostname!==hostname)return err(404);
 if(u.pathname==='/results'&&(req.method==='GET'||req.method==='HEAD'))return new Response(null,{status:308,headers:{...headers,Location:'/results/'}});
 if(u.pathname==='/results/'&&(req.method==='GET'||req.method==='HEAD')){
  const csp="default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
  return new Response(req.method==='HEAD'?null:page,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp}});
 }
 if(u.pathname!=='/results/view'||u.search)return err(404);
 if(req.method!=='POST')return err(405);
 if(req.headers.get('Origin')!==u.origin)return err(403);
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return err(400);
 const ip=req.headers.get('CF-Connecting-IP'); 
 const secret=env.RESULT_RATE_SECRET||env.TURNSTILE_SECRET;
 if(!ip||!secret||!env.DB)return err(503);
 try{
  const period=Math.floor(Date.now()/300000);
  const hash=await ipKey(ip,secret,period);
  const rate=await env.DB.prepare('INSERT INTO official_rate (hash,period,n,bad) VALUES (?,?,1,0) ON CONFLICT(hash) DO UPDATE SET n=n+1 WHERE n<120 AND bad<8 RETURNING n').bind(hash,period).first();
  if(!rate)return err(429);
  if(Math.random()<0.03)ctx.waitUntil(env.DB.prepare('DELETE FROM official_rate WHERE period < ?').bind(period-2).run().catch(()=>{}));
  let input;
  try{input=await readSmallJSON(req)}catch{input=null}
  const token=input?.token;
  let row;
  if(typeof token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(token)){
   const digest=hex(await crypto.subtle.digest('SHA-256',enc.encode(token)));
   row=await env.DB.prepare('SELECT roll,name,father,marks,scholarship,tuition FROM official_results WHERE digest=?').bind(digest).first();
  }
  if(row)return reply(row);
  await env.DB.prepare('UPDATE official_rate SET bad=bad+1 WHERE hash=?').bind(hash).run();
  return err(404);
 }catch{return err(503)}
}};
