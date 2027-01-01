import {readFileSync} from 'node:fs'
import {jobs} from './src/lib/feed.mjs'
import assert from 'node:assert/strict'
const read=path=>readFileSync('dist/'+path,'utf8')
const index=read('index.html'),map=read('sitemap.xml')
assert.equal(new Set(jobs.map(j=>j.id)).size,jobs.length)
for(const j of jobs){
 assert.match(j.id,/^[a-z0-9-]+$/)
 const path='/jobs/'+j.id+'/'
 const page=read(path.slice(1)+'index.html')
 assert(index.includes('href="'+path+'"')&&map.includes('https://ciso.jobs'+path))
 assert(page.includes('https://ciso.jobs'+path)&&page.includes('Reports to')&&page.includes('Security leadership history'))
 for(const match of page.matchAll(/application\/ld\+json">([^<]+)</g))JSON.parse(match[1])
 assert(!/security incidents|\/ops\/state|\/admin\b/i.test(page))
 for(const link of [j.url,...Object.values(j.links)])assert.equal(new URL(link).protocol,'https:')
 for(const [k,v] of Object.entries(j))if(typeof v==='string'&&k!=='url'&&k!=='logo')assert(!/[<>"]/.test(v),j.id+' '+k)
}
console.log('Verified',jobs.length,'Astro job pages, links and sitemap')
for (const slug of ['about','faq','privacy','terms']) {
 const path='/'+slug+'/'
 const page=read(slug+'/index.html')
 assert(index.includes('href="'+path+'"') && map.includes('https://ciso.jobs'+path))
 assert(page.includes('aria-current="page"') && page.includes('<h1>'))
 assert(!page.includes('src="/app.js"'), 'Board script would replace static content')
}
