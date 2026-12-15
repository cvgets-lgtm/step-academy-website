import page from './result.html';
const hostname='stepacademythokar.pk';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const reply=(body,status=200,extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
const err=(status)=>reply({error:({400:'invalid',403:'security_check',404:'not_found',405:'method',429:'slow_down',503:'unavailable'})[status]},status,status===429?{'Retry-After':'300'}:status===405?{'Allow':'POST'}:{});
const enc=new TextEncoder();
async function ipKey(ip,secret,period){
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=await crypto.subtle.sign('HMAC',key,enc.encode('whiz|'+period+'|'+ip));
 return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('');
}
async function readSmallJSON(request){
 const reader=request.body?.getReader();
 if(!reader)throw Error();
 let size=0, text='';
 const dec=new TextDecoder();
 while(true){const {value,done}=await reader.read();if(done)break;if((size+=value.length)>4096){await reader.cancel();throw Error();}text+=dec.decode(value,{stream:true});}
 return JSON.parse(text+dec.decode());
}
export default {async fetch(req,env,ctx){
 const u=new URL(req.url);
 if(u.hostname!==hostname)return err(404);
 if(u.pathname==='/results'&&(req.method==='GET'||req.method==='HEAD')){
  return new Response(null,{status:308,headers:{...headers,Location:'/results/'}});
 }
 if(u.pathname==='/results/'&&(req.method==='GET'||req.method==='HEAD')){
  if(!/^[A-Za-z0-9_-]{10,100}$/.test(env.TURNSTILE_SITE_KEY??'')||!env.DB||!env.TURNSTILE_SECRET)return err(503);
  const csp="default-src 'none'; script-src 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
  return new Response(req.method==='HEAD'?null:page.replace('__WHIZ_SITE_KEY__',env.TURNSTILE_SITE_KEY),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp}});
 }
 if(u.pathname!=='/results/lookup'||u.search)return err(404);
 if(req.method!=='POST')return err(405);
 if(req.headers.get('Origin')!==u.origin)return err(403);
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return err(400);
 const ip=req.headers.get('CF-Connecting-IP'); 
 if(!ip||!env.TURNSTILE_SECRET||!env.DB)return err(503);
 try{
  const period=Math.floor(Date.now()/300000);
  const id=await ipKey(ip,env.TURNSTILE_SECRET,period);
  const rate=await env.DB.prepare('INSERT INTO lookup_limit (hash,period,n) VALUES (?,?,1) ON CONFLICT(hash) DO UPDATE SET n = n+1 WHERE n<8 RETURNING n').bind(id,period).first();
  if(!rate)return err(429);
  if(Math.random()<0.02)ctx.waitUntil(env.DB.prepare('DELETE FROM lookup_limit WHERE period < ?').bind(period-2).run().catch(()=>{}));
  let input;
  try{input=await readSmallJSON(req)}catch{return err(400)}
  if(!input||typeof input.roll!=='string'||!/^\d{7}$/.test(input.roll)||typeof input.token!=='string'||input.token.length<1||input.token.length>2048)return err(400);
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET,response:input.token,remoteip:ip}),signal:AbortSignal.timeout(7000)});
  if(!check.ok)return err(503);
  const verdict=await check.json();
  if(!verdict.success||verdict.hostname!==hostname||verdict.action!=='whiz_lookup')return err(403);
  const row=await env.DB.prepare('SELECT roll,name,marks,total,scholarship FROM scholarship WHERE roll=?').bind(input.roll).first();
  return row?reply(row):err(404);
 }catch{return err(503)}
}};
