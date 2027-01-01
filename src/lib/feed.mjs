import feed from '../../public/feed.json' with {type:'json'}
export const jobs=feed.jobs.filter(j=>!(Date.parse(j.closesAt)<=Date.now()))
export const plain=s=>String(s??'').replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&')
export const pay=j=>j.min?'$'+j.min.toLocaleString('en-US')+(j.max>j.min?' – $'+j.max.toLocaleString('en-US'):''):j.localPay||'Not disclosed'
export function schema(j){
 if(!j.date||!j.country||/remote/i.test(j.mode)||j.status!=='active')return null
 return {'@context':'https://schema.org','@type':'JobPosting',title:plain(j.title),
  description:plain([j.role,j.note].join(' ')),datePosted:j.date,validThrough:j.closesAt,
  hiringOrganization:{'@type':'Organization',name:plain(j.name)},
  jobLocation:{'@type':'Place',address:{'@type':'PostalAddress',addressCountry:j.country,addressLocality:j.city.split(',')[0],addressRegion:j.state||j.city.match(/, ([A-Z]{2})$/)?.[1]}},
  identifier:{'@type':'PropertyValue',name:plain(j.name),value:j.req}}
}
