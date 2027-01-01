// Run in the private refresh environment only. Never commit either input file.
import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const board=read(process.argv[2]),state=read(process.argv[3])
const fields='id title name city req mode industry report size metric role note leader past spend contact url links locations date min max firstSeen verified logo history localPay managerName dottedLine functionalLine oversight reportNote'.split(' ')
const jobs=board.jobs.map(row=>{
 const record=state.records.find(r=>r.id===row.id)
 if(!record||record.status==='closed'||!/^https:\/\//.test(row.url))throw Error('Inconsistent listings')
 const j=Object.fromEntries(fields.map(k=>[k,row[k]]))
 j.status=record.status
 j.discovered=Date.parse(record.first_seen)
 if(!Number.isFinite(j.discovered))throw Error('Missing discovery timestamp')
 const m=j.size.match(/^\$([\d.]+)([BMT])$/i)
 if(m&&/revenue|net sales/i.test(j.metric))j.revenueUSD=Number(m[1])*({B:1e9,M:1e6,T:1e12})[m[2].toUpperCase()]
 if(/, [A-Z]{2}$/.test(j.city)&&!j.city.endsWith(', UK'))j.country='United States'
 if(j.city.endsWith(', UK'))j.country='United Kingdom'
 const cutoff=new Date(state.last);cutoff.setUTCFullYear(cutoff.getUTCFullYear()-5)
 j.cisosFiveYears=new Set((j.history?.rows||[]).filter(([name,title,start,end])=>name&&/\bCISO\b|chief (cyber and )?information security officer/i.test(title)&&!/deputy|acting|interim/i.test(title)&&[start,end].some(d=>d&&Date.parse(d)>=+cutoff&&Date.parse(d)<=Date.parse(state.last))).map(r=>r[0])).size
 if(j.id==='watech'&&j.note.includes('January 10, 2027'))j.closesAt='2027-01-11T07:59:00Z'
 if(j.id==='newday'&&j.note.includes('January 4, 2027'))j.closesAt='2027-01-04T23:59:59Z'
 for(const key of ['country','state','revenueUSD','cisosFiveYears','closesAt'])if(record.job[key]!=null)j[key]=record.job[key]
 return j
})
writeFileSync('public/feed.json',JSON.stringify({updated:board.updated,checked:Date.parse(state.last),jobs}))
