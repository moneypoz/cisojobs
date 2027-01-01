const $=id=>document.getElementById(id),icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',book=icon('M6 3h12v18l-6-4-6 4Z'),down=icon('m6 9 6 6 6-6'),pin=icon('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
const marks={
houlihan:['#18364e','<text x="18" y="25" font-size="21" text-anchor="middle" fill="white" font-family="Georgia,serif">HL</text>'],
swift:['#123f7a','<g fill="none" stroke="white" stroke-width="1.4"><circle cx="18" cy="18" r="15"/><ellipse cx="18" cy="18" rx="7" ry="15"/><path d="M3 18h30M6 9q12 5 24 0M6 27q12-5 24 0"/></g><rect x="1" y="12" width="34" height="12" fill="#123f7a"/><text x="18" y="21.5" text-anchor="middle" fill="white" font-size="10" font-weight="bold">Swift</text>'],
vertafore:['#f36b25','<path fill="white" d="M1 6h9l8 16 8-16h9L21 31h-6Z"/><path fill="#ffcf83" d="M14 6h8l-4 9Z"/>'],
ecology:['#e1f1ef','<circle cx="18" cy="18" r="16" fill="#16688b"/><path fill="#fff" d="m3 19 10-11 5 6 4-4 11 9-13 9Z"/><path fill="#449451" d="m2 18 10-5 12 7 9-3q-10 17-31 1"/><path stroke="white" fill="none" stroke-width="2" d="M4 22q9 7 28-2M9 28q10 3 18-1"/>'],
chicago:['#af1b39','<path fill="white" d="M3 29V12h7v17zm11 0V5h8v24zm12 0V12h7v17Z"/><path stroke="#af1b39" stroke-width="2" d="M0 22h36"/>'],
globus:['#18619e','<g stroke="white" stroke-width="2.2" fill="none" transform="rotate(-35 18 18)"><ellipse cx="18" cy="18" rx="17" ry="8"/><ellipse cx="18" cy="18" rx="8" ry="17"/><circle cx="18" cy="18" r="13"/></g>']}
function mark(j){
 if(j.logo)return '<span aria-hidden="true" class="mark logo"><img src="'+j.logo+'" alt="" decoding="async"></span>'
 let [color,shape]=marks[j.id]||["#176d66",'<text x="18" y="24" font-size="18" text-anchor="middle" fill="white">'+j.name.replace(/[^a-z0-9 ]/gi,"").split(/ +/).map(x=>x[0]).join("").slice(0,2).toUpperCase()+"</text>"];return '<span aria-hidden="true" class="mark" style="--c:'+color+'"><svg viewBox="0 0 36 36">'+shape+'</svg></span>'}
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.cisoSaved||'[]'))}catch{}
const money=n=>'$'+n.toLocaleString('en-US'),pay=j=>j.min?money(j.min)+' – '+money(j.max):j.localPay||'Not disclosed',external=(url,label,cls='')=>`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${url}">${label}</a>`
let filters={},only=false,position=0
function bookmark(j,full=false){let has=favorites.has(j.id);return `<button class="${full?'save':'bookmark'} ${has?'saved':''}" aria-label="${has?'Unsave':'Save'} ${j.name}" aria-pressed="${has}" onclick="toggle('${j.id}')">${book}${full?(has?'Saved':'Save'):''}</button>`}
function toggle(id){favorites.has(id)?favorites.delete(id):favorites.add(id);try{localStorage.cisoSaved=JSON.stringify([...favorites])}catch{}let top=scrollY;render();scrollTo(0,top)}
function list(){
$('page').innerHTML=`<div class="intro flex"><h1>${only?'Saved jobs':'Security leadership jobs'}</h1><div class="date">${icon('M3 5h18v16H3zM7 3v4m10-4v4M3 10h18')} ${updated}</div></div>
<div class="tools"><label class="search">${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6')}<input type="search" id="query" aria-label="Search jobs" placeholder="Search by job title or company"></label>
<label class="dropdown loc">${pin}<select id="city" aria-label="Location"><option value="">All locations</option>${[...new Set(jobs.flatMap(j=>[j.city,...(j.locations||[]),...(j.id==='houlihan'?['Los Angeles, CA']:[]),...(j.id==='swift'?['Tysons, VA','Culpeper, VA','Brussels, BE']:[])]))].sort().map(c=>'<option>'+c+'</option>').join('')}</select>${down}</label>
<button class="filter" id="show">${icon('M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z')}<span id="flabel">Filters</span></button></div>
<div class="filters" id="options" hidden>${[['hybrid','Hybrid'],['pay','Salary disclosed'],['high','Base starts at $200K+']].map(([id,title])=>'<label><input type="checkbox" id="'+id+'"> '+title+'</label>').join('')}<button class="reset" onclick="clearAll()">Clear all</button></div>
<div class="bar flex"><b id="count"></b><label class="dropdown"><select id="sort" aria-label="Sort jobs"><option>Newest first</option><option>Highest salary</option><option>Company A–Z</option></select>${down}</label></div>
<div class="labels grid"><span>Position & company</span><span>Location</span><span>Base salary</span><span>Posted / seen</span></div><div id="results"></div>`
for(let id of ['query','city','sort','pay','hybrid','high']){let el=$(id),key=el.type==='checkbox'?'checked':'value';el[key]=filters[id]??el[key];el.oninput=()=>{filters[id]=el[key];rows()}}
$('show').onclick=()=>{filters.open=!filters.open;rows()};rows()}
function clearAll(){filters={};list()}
function rows(){let f=filters,n=+!!f.high+!!f.pay+!!f.hybrid
$('options').hidden=!f.open;$('show').setAttribute('aria-expanded',!!f.open);$('show').classList.toggle('on',!!n||!!f.open);$('flabel').textContent=n?'Filters ('+n+')':'Filters'
let data=jobs.filter(j=>(!only||favorites.has(j.id))&&(!f.city||j.locations?.includes(f.city)||j.city===f.city||j.mode===f.city||(j.id==='swift'&&['Brussels, BE','Tysons, VA','Culpeper, VA'].includes(f.city)))&&(!f.high||j.min>=200000)&&(!f.pay||j.min)&&(!f.hybrid||j.mode==='Hybrid')&&[j.title,j.name,j.industry,j.city,j.mode,'CISO'].join(' ').toLowerCase().includes((f.query||'').trim().toLowerCase()))
if(f.sort==='Highest salary')data.sort((a,b)=>b.max-a.max)
if(f.sort==='Company A–Z')data.sort((a,b)=>a.name.localeCompare(b.name))
$('count').textContent=data.length+(only?' saved':' open')+(data.length===1?' position':' positions')
$('results').innerHTML=data.map(j=>`<div class="grid row"><div class="item">${mark(j)}<div><a onclick="position=scrollY" href="/jobs/${j.id}/${only?'?from=saved':''}">${j.title}</a><small>${j.name}</small></div></div><div class="place">${j.city}${j.mode?'<small>'+j.mode+'</small>':''}</div><div class="pay">${pay(j)}</div><div class="posted secondary">${j.date?'':'Seen '}${fmt(j.date||j.firstSeen,false)}</div>${bookmark(j)}</div>`).join('')||'<div class="empty">'+(only&&!favorites.size?'No saved jobs yet. <a class="reset" href="#jobs">Browse jobs</a>':'No matching jobs. <button class="reset" onclick="clearAll()">Clear filters</button>')+'</div>'}
function reportingSection(j){
 const known=j.report&&!/unconfirmed|unknown|not (?:available|disclosed|confirmed|specified|verified)/i.test(j.report)
 const extra=[['Dotted line',j.dottedLine],['Functional reporting',j.functionalLine],['Executive and board access',j.oversight]].filter(([,v])=>v)
 const source=j.links?.['Reporting source']
 const link=source||known?external(source||j.url,source?'Reporting source':'Employer posting','reportSource'):''
 return '<section class="reporting"><div class="reportHead"><h2>Reports to</h2>'+link+'</div>'+
 (known?'<strong>'+j.report+'</strong>'+(j.managerName?'<span class="managerName">'+j.managerName+'</span>':''):'<span class="unconfirmed">Direct manager not confirmed</span>')+
 (extra.length?'<dl>'+extra.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>':'')+
 (j.reportNote?'<small>'+j.reportNote+'</small>':'')+'</section>'
}
function detail(j){$('page').innerHTML=`<article class="detail"><a class="back" href="/#${only?'saved':'jobs'}">Back to ${only?'saved':'all'} jobs</a>
<div class="flex"><div class="company">${mark(j)}<div>${j.name}<small>${j.industry}</small></div></div><div class="right">${bookmark(j,true)}${external(j.url,'Apply on employer site','apply')}</div></div>
<h1>${j.title}</h1><div class="facts"><span>${pin} ${j.city}${j.mode?' · '+j.mode:''}</span><span>${j.min?pay(j)+' base':(j.localPay||'Salary not disclosed')}</span><span>${j.date?'Posted':'First seen'} ${fmt(j.date||j.firstSeen)} · Verified ${fmt(j.verified)}</span></div>
<div class="columns"><div>${reportingSection(j)}<section><h2>The role</h2><p>${j.role}</p><p>${j.note}</p></section><section><h2>Security leadership history</h2>${historyTable(j)}</section><section class="sources"><h2>Public sources</h2>${external(j.url,'Employer posting')}${Object.entries(j.links).map(([label,url])=>external(url,label)).join('')}</section></div>
<aside><section><h2>Organization</h2><b style="font-size:25px">${j.size}</b><small>${j.metric}</small><p><b>Security spending</b>${j.spend}</p></section><section><h2>Position details</h2><p><b>Requisition</b>${j.req}</p><p><b>Recruiting</b>${j.contact||'No external recruiter identified.'}</p>${j.id==='swift'?external(j.links['International opening'],'View international opening','back'):''}</section></aside></div></article>`}
function render(){let [view,id]=location.hash.slice(1).split('/');if(!view&&location.pathname.startsWith('/jobs/')){id=location.pathname.split('/')[2];view=location.search==='?from=saved'?'saved':'jobs'}if(view==='alerts'||view==='confirm')return alerts(view,id);only=view==='saved';$('saved').innerHTML=book+'Saved'+(favorites.size?' ('+favorites.size+')':'');$('saved').className=only?'active':'';$('all').className=only?'':'active';let j=jobs.find(x=>x.id===id);document.title=(j?j.title+' at '+j.name.replaceAll('&amp;','&'):only?'Saved jobs':'Security leadership jobs')+' | CISO.jobs';if(j)detail(j);else if(id)$('page').innerHTML='<div class="empty">This listing is no longer available. <a class="back" href="#jobs">Browse open jobs</a></div>';else list();scrollTo(0,j?0:position)}
let jobs=[],leadership={},updated=''
function fmt(date,year=true){return new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'})}
async function loadBoard(){
try{
const response=await fetch('/feed.json',{cache:'no-store'})
if(!response.ok)throw Error()
const data=await response.json()
jobs=data.jobs.filter(j=>!(Date.parse(j.closesAt)<=Date.now()))
leadership=Object.fromEntries(jobs.map(j=>[j.id,j.history]))
updated='Updated '+fmt(data.updated)
$('updated').textContent=updated
window.onhashchange=render;history.scrollRestoration='manual';render()
}catch{if($('page').querySelector('h1'))return;$('page').innerHTML='<div class="empty">Listings could not load. <button class="reset" onclick="loadBoard()">Retry</button></div>';$('updated').textContent='Update unavailable'}
}
loadBoard()
function historyTable(j){
 const record=leadership[j.id]
 if(!record)return '<p>'+j.leader+'</p><p>'+j.past+'</p>'
 const columns=['Executive & role','Started','Departed','Tenure','Next position']
 return '<table class="history" aria-label="Security leadership history"><thead><tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+record.rows.map(([name,title,start,end,term,next,ref])=>'<tr><td>'+external(j.links[ref],name)+'<small>'+title+'</small></td>'+[start,end,term,next].map((v,i)=>'<td data-label="'+columns[i+1]+'">'+(v||'<span class="unknown">Unknown</span>')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="evidence">'+record.note+' An unknown departure date does not confirm continued employment.</p>'
}
