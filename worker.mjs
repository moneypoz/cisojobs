import {preferences,events} from './match.mjs'
const minute=60000,day=1440*minute
const id=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})
const stmt=(db,q,...args)=>db.prepare(q).bind(...args)
const del=(db,t)=>stmt(db,'DELETE FROM subscriptions WHERE token=?',t)
const url=(env,kind,t)=>kind==='jobs'?env.ORIGIN+'/jobs/'+t+'/':env.ORIGIN+'/#'+kind+'/'+t
async function send(env,email,subject,text,token){
 const mail={to:email,from:env.FROM,subject,text}
 if(token){
  const remove=env.ORIGIN+'/unsubscribe/'+token
  mail.headers={'List-Unsubscribe':'<'+remove+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}
  mail.text+='\n\nManage alerts  '+url(env,'alerts',token)+'\nUnsubscribe  '+remove
 }
 const receipt=await env.EMAIL.send(mail)
 if(!receipt?.messageId)throw Error('Mail delivery not acknowledged')
}
async function limited(db,key,max,now){
 const r=await stmt(db,'INSERT INTO throttle VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',Math.floor(now/3600000)+'/'+key,now+3600000).first()
 return r.hits>max
}
async function handle(req,env){
 const u=new URL(req.url),path=u.pathname,db=env.DB,now=Date.now()
 if(path.startsWith('/jobs/')){
  const id=path.split('/')[2]
  const feed=await (await env.ASSETS.fetch(new URL('/feed.json',u))).json()
  const job=feed.jobs.find(j=>j.id===id)
  if(!id)return Response.redirect(u.origin+'/',302)
  if(!job||Date.parse(job.closesAt)<=now)return new Response('<h1>Listing unavailable</h1><a href="/">View open positions</a>',{status:410,headers:{'content-type':'text/html;charset=utf-8'}})
  return env.ASSETS.fetch(req)
 }
 if(path==='/jobs'){
  const feed=await env.ASSETS.fetch(new URL('/feed.json',u))
  if(!feed.ok)return json({},503)
  const data=await feed.json()
  data.jobs=data.jobs.filter(j=>!(Date.parse(j.closesAt)<=now))
  return json(data)
 }
 const unsub=path.match(/^\/unsubscribe\/([a-f0-9]{64})$/)
 if(unsub){
  if(!db)return json({},503)
  if(req.method==='GET')return new Response('<meta name="referrer" content="no-referrer"><title>CISO.jobs</title><form method="post"><button>Unsubscribe from CISO.jobs alerts</button></form>',{headers:{'content-type':'text/html','cache-control':'no-store'}})
  if(req.method!=='POST')return json({},405)
  await db.batch([stmt(db,'DELETE FROM links WHERE email=(SELECT email FROM subscriptions WHERE token=?)',unsub[1]),del(db,unsub[1])])
  return new Response('Unsubscribed from CISO.jobs alerts.')
 }
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(req)
 if(env.ENABLED!=='yes')return json({},503)
 if(req.method!=='POST'||req.headers.get('origin')!==env.ORIGIN||req.headers.get('content-type')!=='application/json')return json({},403)
 if(+req.headers.get('content-length')>32000)return json({},413)
 const body=await req.json(),t=body.token||''
 if(path==='/api/start'){
  const email=String(body.email).trim().toLowerCase()
  if(email.length>254||!/^[-a-z0-9_.+]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))return json({},400)
  const prefs=JSON.stringify(preferences(body.prefs))
  if(await limited(db,'ip/'+req.headers.get('CF-Connecting-IP'),12,now)||await limited(db,'mail/'+email,3,now))return json({},429)
  const key=id()
  await stmt(db,'INSERT INTO links VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET token=excluded.token,prefs=excluded.prefs,expires=excluded.expires',key,email,prefs,now+30*minute).run()
  await send(env,email,'Confirm your CISO.jobs alerts','Review and confirm your request within 30 minutes.\n'+url(env,'confirm',key)+'\n\nIf you did not make this request, ignore this email. No changes will be made.')
  return json({ok:true})
 }
 if(!/^[a-f0-9]{64}$/.test(t))return json({},403)
 if(path==='/api/confirm'){
  const key=id()
  const [res]=await db.batch([stmt(db,`INSERT INTO subscriptions(email,token,prefs,since,due)
   SELECT email,?,prefs,?,? FROM links WHERE token=? AND expires>?
   ON CONFLICT(email) DO UPDATE SET prefs=excluded.prefs,due=excluded.due,digest=0,failures=0 RETURNING token`,key,now,now,t,now),stmt(db,'DELETE FROM links WHERE token=?',t)])
  return res.results.length?json({token:res.results[0].token}):json({},403)
 }
 if(path==='/api/save'){
  const p=preferences(body.prefs)
  const r=await stmt(db,'UPDATE subscriptions SET prefs=?,due=?,digest=0,failures=0 WHERE token=?',JSON.stringify(p),now,t).run()
  return json({ok:true},r.meta.changes?200:403)
 }
 if(path==='/api/read'||path==='/api/review'){
  const r=await (path==='/api/read'?stmt(db,'SELECT prefs FROM subscriptions WHERE token=?',t):stmt(db,'SELECT prefs FROM links WHERE token=? AND expires>?',t,now)).first()
  return r?json(JSON.parse(r.prefs)):json({},403)
 }
 return json({},404)
}
export async function run(env,now=Date.now()){
 if(env.ENABLED!=='yes')return
 const db=env.DB
 await db.batch(['links','throttle'].map(table=>stmt(db,'DELETE FROM '+table+' WHERE expires<=?',now)))
 const feed=await (await env.ASSETS.fetch(new URL('/feed.json',env.ORIGIN))).json()
 if(!feed.checked||now-feed.checked>36*3600000)throw Error('Stale job feed. Delivery paused.')
 const batch=await stmt(db,'SELECT * FROM subscriptions WHERE due<=? AND lease<=? ORDER BY due LIMIT 25',now,now).all()
 for(const sub of batch.results){
  const token=sub.token
  if(!(await stmt(db,'UPDATE subscriptions SET lease=? WHERE token=? AND lease<=? AND due<=? AND prefs=?',now+10*minute,token,now,now,sub.prefs).run()).meta.changes)continue
  try{
   const p=JSON.parse(sub.prefs)
   const keys=new Set((await stmt(db,'SELECT event FROM deliveries WHERE token=?',token).all()).results.map(r=>r.event))
   const interval={instant:5*minute,daily:day,weekly:7*day}[p.frequency]
   const list=events(feed,sub,now).filter(e=>!keys.has(e.key))
   const digest=sub.digest||sub.since+interval
   const pending=list.filter(e=>e.reminder||now>=digest||p.frequency==='instant')
   const messages=pending.map(({j,reminder})=>[reminder?'Closing '+j.closesAt:'New opening',j.name+' | '+j.title,[j.city,j.mode].filter(Boolean).join(' · '),j.report?'Reports to '+j.report:'',j.min?'Base starts at $'+j.min.toLocaleString('en-US'):'',url(env,'jobs',j.id)].filter(Boolean).join('\n'))
   if(messages.length)await send(env,sub.email,'CISO.jobs | '+messages.length+' job alert'+(messages.length===1?'':'s'),messages.join('\n\n'),token)
   const next=now<digest?digest:now+interval
   const due=p.deadlines?Math.min(next,now+3600000):next
   await db.batch([...pending.map(e=>stmt(db,'INSERT OR IGNORE INTO deliveries VALUES(?,?)',token,e.key)),stmt(db,'UPDATE subscriptions SET lease=0,failures=0,due=?,digest=? WHERE token=?',due,next,token)])
  }catch{
   await stmt(db,'UPDATE subscriptions SET lease=0,failures=failures+1,due=? WHERE token=?',now+Math.min(day,5*minute*2**sub.failures),token).run()
   console.error('Alert delivery failed. Retry scheduled.')
  }
 }
}
export default {fetch:async(req,env)=>{try{return await handle(req,env)}catch{return json({},400)}},scheduled:(_,env)=>run(env)}
