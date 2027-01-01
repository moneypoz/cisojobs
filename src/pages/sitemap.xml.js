import {pages} from '../lib/info.mjs'
import {jobs} from '../lib/feed.mjs'
export function GET({site}){
 const paths=['/',...pages.map(p=>'/'+p.slug+'/'),...jobs.map(j=>'/jobs/'+j.id+'/')]
 return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+new URL(p,site)+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}})
}
