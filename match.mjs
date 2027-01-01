export const fields=['roles','place','modes','industry','manager','companies','saved']
export function preferences(raw){
 const p={}
 for(const key of fields){
  if(!Array.isArray(raw[key])||raw[key].length>150||raw[key].some(s=>typeof s!=='string'||s.length>150))throw Error('invalid')
  p[key]=[...new Set(raw[key].map(s=>s.trim()).filter(Boolean))]
 }
 if(!['instant','daily','weekly'].includes(raw.frequency))throw Error('frequency')
 for(const k of ['salary','low','high']){
  const value=Number(raw[k]||0)
  if(!Number.isFinite(value)||value<0||value>1e14)throw Error('number')
  p[k]=value
 }
 if(p.high&&p.high<p.low)throw Error('range')
 return {...p,frequency:raw.frequency,turnover:!!raw.turnover,deadlines:!!raw.deadlines}
}
function role(title){
 if(/deputy/i.test(title))return 'Deputy CISO'
 if(/\bCISO\b|chief (information |cyber)?security officer/i.test(title))return 'CISO'
 if(/vice president|\b[es]?vp\b/i.test(title))return 'VP'
 if(/head of/i.test(title))return 'Head'
 return 'Other'
}
const norm=s=>String(s||'').trim().toLowerCase().replace(/&amp;/g,'&')
function contains(list,s){return !list.length||list.some(v=>norm(s).includes(norm(v)))}
const titles={CEO:'chief executive officer',CIO:'chief information officer',CTO:'chief technology officer',COO:'chief operating officer',CFO:'chief financial officer',CISO:'chief information security officer',CRO:'chief risk officer',CLO:'chief legal officer'}
export function matches(j,p){
 const revenue=j.revenueUSD
 const manager=norm(j.report)
 const place=[j.city,...(j.locations||[]),j.country,j.state].map(norm)
 return (!p.roles.length||p.roles.includes(role(j.title)))&&
 (!p.modes.length||p.modes.some(m=>norm(j.mode).replaceAll('-','').includes(norm(m))))&&
 (!p.place.length||p.place.some(v=>place.some(s=>s.split(/,\s*|\s+or\s+/).includes(norm(v)))))&&
 contains(p.industry,j.industry)&&contains(p.companies,j.name)&&
 (!p.manager.length||p.manager.some(m=>manager.includes(titles[m.toUpperCase()]||norm(m))||manager.split(/[^a-z]+/).includes(norm(m))))&&
 (!p.salary||j.min>=p.salary)&&(!(p.low||p.high)||(Number.isFinite(revenue)&&revenue>=p.low&&(!p.high||revenue<=p.high)))&&
 (!p.turnover||j.cisosFiveYears>=2)
}
export function events(feed,sub,now){
 const p=JSON.parse(sub.prefs),out=[]
 for(const j of feed.jobs){
  if(j.status!=='active')continue
  const t=Date.parse(j.closesAt)
  if(t<=now)continue
  if(p.deadlines&&p.saved.includes(j.id)&&t>now&&t-now<=72*3600000)
   out.push({key:'closing/'+j.id+'/'+t,j,reminder:true})
  else if(j.discovered>sub.since&&matches(j,p))out.push({key:'new/'+j.id,j,reminder:false})
 }
 return out
}
