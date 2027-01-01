import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'))
const {CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_ACCOUNT_ID:account,ENABLE_EMAIL}=process.env
const dry=process.argv.includes('--dry-run')
const alerts=dry||ENABLE_EMAIL==='yes'
const name='ciso-jobs-alerts'
async function api(path,body){
 const r=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/d1/database'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
 const result=await r.json()
 if(!r.ok||!result.success)throw Error('D1 provisioning failed '+r.status)
 return result.result
}
const feed=JSON.parse(readFileSync('dist/feed.json'))
if(!dry&&(!token||!account))throw Error('Cloudflare account ID and API token are required')
if(!dry&&Date.now()-feed.checked>36*3600000)throw Error('Refresh job feed before releasing')
if(alerts){
 const db=dry?{uuid:'00000000-0000-4000-8000-000000000000'}:(await api('?name='+name)).find(d=>d.name===name)||await api('',{name})
 config.d1_databases=[{binding:'DB',database_name:name,database_id:db.uuid}]
 config.send_email=[{name:'EMAIL'}]
 config.triggers={crons:['*/5 * * * *']}
 config.vars.ENABLED='yes'
}
writeFileSync('wrangler.generated.json',JSON.stringify(config,null,2))
const wrangler=(...args)=>execFileSync('node_modules/.bin/wrangler',[...args,'--config','wrangler.generated.json'],{stdio:'inherit'})
if(alerts&&!dry)wrangler('d1','migrations','apply',name,'--remote')
wrangler('deploy',...dry?['--dry-run']:[])
