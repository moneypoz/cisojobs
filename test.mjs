import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import worker,{run} from './worker.mjs'
import {preferences,matches} from './match.mjs'
const actual=JSON.parse(readFileSync('public/feed.json'))
assert(actual.checked>0&&actual.jobs.every(j=>j.id&&j.name&&j.discovered&&j.url.startsWith('https://')))
assert(!('records' in actual))
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync('migrations/0001.sql','utf8'))
const DB={prepare(q){return {bind(...a){const s=sqlite.prepare(q);return {
 first:()=>s.get(...a),run:()=>({meta:s.run(...a)}),all:()=>({results:s.all(...a)})}}}},batch(ops){return ops.map(s=>s.all())}}
const now=Date.now(),day=86400000,mail=[]
const j={id:'alpha',name:'Example',mode:'On-site',city:'Chicago, IL',title:'Deputy CISO',report:'Chief Technology Officer',min:300000,revenueUSD:1e9,cisosFiveYears:2,status:'active',discovered:now+60000}
const p=preferences({place:['IL'],modes:['Onsite'],roles:['Deputy CISO'],manager:['CTO'],industry:[],companies:['example'],saved:['beta'],low:2e8,high:2e9,salary:200000,frequency:'weekly',turnover:true,deadlines:true})
assert(matches(j,p));assert(!matches({...j,revenueUSD:null},p))
const feed={checked:now,jobs:[j,{...j,id:'beta',discovered:now-1,closesAt:new Date(now+2*day).toISOString()},{...j,id:'gamma',status:'retry'}]}
const env={DB,ORIGIN:'https://example.test',FROM:'alerts@example.test',ENABLED:'yes',EMAIL:{async send(m){mail.push(m);return {messageId:'mock'}}},ASSETS:{fetch:async()=>Response.json(feed)}}
const call=(path,body,origin=env.ORIGIN)=>worker.fetch(new Request(origin+path,{method:'POST',body:JSON.stringify(body),headers:{origin,'content-type':'application/json'}}),env)
const start={prefs:p,email:'reader@example.test'}
assert.equal((await call('/api/start',start,'https://bad.test')).status,403)
assert.equal((await call('/api/start',start)).status,200)
await run(env,now+1e5);assert.equal(mail.length,1)
const token=mail[0].text.match(/confirm\/(\w+)/)[1]
const sub=await (await call('/api/confirm',{token})).json()
assert(sub.token);assert.equal((await call('/api/confirm',{token})).status,403)
await run(env,now+360000);assert.match(mail[1].text,/jobs\/beta/);assert(!mail[1].text.includes('alpha'))
feed.checked=now+7*day;await run(env,feed.checked+3600000);assert.match(mail[2].text,/jobs\/alpha/);assert(!mail[2].text.includes('gamma'))
feed.checked+=8*day;await run(env,feed.checked);assert.equal(mail.length,3)
assert.equal((await call('/api/save',{...sub,prefs:{...p,frequency:'instant'}})).status,200)
await call('/unsubscribe/'+sub.token,{})
assert.equal((await call('/api/read',sub)).status,403)
assert.equal(sqlite.prepare('SELECT count(*) n FROM deliveries').get().n,0)
console.log('Passed feed validation, confirmation, preferences, filtering, deadline, weekly, deduplication, expiry and unsubscribe tests')
