async function api(path,body){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error(({403:'This link is invalid or expired. Request another confirmation.',429:'Too many requests. Please try again later.',503:'Email alerts are not enabled yet.'})[r.status]||'Unable to save. Check your email and filters and try again.')
 return r.json()
}
async function alerts(view,token){
 const confirm=view==='confirm'
 const page=document.getElementById('page')
 const shell='<article class="notice"><a class="back" href="#jobs">Back to jobs</a>'
 const show=msg=>{page.innerHTML=shell+'<h1>'+msg+'</h1></article>';scrollTo(0,0)}
 const route=location.hash
 document.title='Job alerts | CISO.jobs'
 show('Job alerts')
 let p={}
 try{if(token)p=await api(confirm?'review':'read',{token})}catch(e){return show(e.message)}
 if(route!==location.hash)return
 const checks=(key,labels)=>labels.map(([v,l])=>'<label class="check"><input type="checkbox" name="'+key+'" value="'+v+'">'+l+'</label>').join('')
 const field=(key,label,hint='',type='text')=>'<label>'+label+'<input type="'+type+'" name="'+key+'" placeholder="'+hint+'" '+(type==='number'?'min="0"':'')+'></label>'
 const title=confirm?'Confirm job alerts':token?'Manage job alerts':'Get job alerts'
 page.innerHTML=shell+'<h1>'+title+'</h1>'+ `
 <p>Choose which openings reach your inbox. Leave filters blank for all roles. Separate multiple entries with commas.</p>
 <form id="prefs">
 ${token?'':'<label>Personal email<input name="email" type="email" required autocomplete="email"></label>'}
 <fieldset><legend>Position</legend>${checks('roles',[['CISO','CISO'],['Deputy CISO','Deputy CISO'],['VP','VP Security'],['Head','Head of Security'],['Other','Other leaders']])}</fieldset>
 <fieldset><legend>Work arrangement</legend>${checks('modes',[['Remote','Remote'],['Hybrid','Hybrid'],['Onsite','Onsite']])}</fieldset>
 <div class="pair">${field('place','City, state code or country','Chicago, IL, Canada')}${field('industry','Industry','Healthcare, insurance')}</div>
 ${field('companies','Company watchlist','Allianz, NewDay')}
 <div class="pair">${field('manager','Reports to','CEO, CTO, General Counsel')}${field('salary','Minimum starting salary (USD)','','number')}</div>
 <div class="pair">${field('low','Minimum annual revenue (USD)','','number')}${field('high','Maximum annual revenue (USD)','','number')}</div>
 <small>Specific filters exclude jobs where that information is unknown.</small>
 <label class="check"><input type="checkbox" name="turnover">Only companies with at least two verified CISOs in five years</label>
 <label>Delivery<select name="frequency"><option value="daily">Daily</option><option value="instant">As new jobs are published</option><option value="weekly">Weekly</option></select></label>
 <label class="check"><input type="checkbox" name="deadlines">Remind me within 72 hours of confirmed deadlines for saved jobs</label>
 <small id="countSaved"></small>
 <label class="check"><input type="checkbox" name="sync">Use this browser’s current saved jobs for reminders</label>
 <p>Private alerts only. No candidate profile or recruiter sharing. Manage or unsubscribe from each alert. <a href="/privacy/" class="privacy-link">Privacy policy</a></p>
 <button>${confirm?'Confirm subscription':token?'Save preferences':'Email me a confirmation link'}</button>
 <p role="status"></p></form></article>`
 const f=document.getElementById('prefs')
 f.elements.sync.checked=!token
 document.getElementById('countSaved').textContent=(p.saved||[]).length+' linked · '+favorites.size+' saved in this browser. Update here when saved jobs change.'
 for(const el of f.elements){
  const v=p[el.name];if(v===undefined)continue
  if(el.type==='checkbox')el.checked=Array.isArray(v)?v.includes(el.value):v
  else el.value=Array.isArray(v)?v.join(', '):v
 }
 if(confirm)for(const el of f.elements)if(el.tagName!=='BUTTON')el.disabled=true
 f.onsubmit=async e=>{
  e.preventDefault()
  const d=new FormData(f),button=f.querySelector('button')
  button.disabled=true
  try{
   if(confirm){
    const r=await api('confirm',{token})
    history.replaceState(null,'','#alerts/'+r.token)
    show('Your alerts are active')
    page.querySelector('article').insertAdjacentHTML('beforeend','<p>Bookmark this private link to manage your preferences.</p><button>Manage alerts</button>')
    page.querySelector('button').onclick=render
    return
   }
   const prefs=Object.fromEntries(d)
   delete prefs.email
   for(const k of ['modes','roles'])prefs[k]=d.getAll(k)
   for(const k of ['place','industry','companies','manager'])prefs[k]=d.get(k).split(',').map(s=>s.trim()).filter(Boolean)
   prefs.saved=d.has('deadlines')?(d.has('sync')?[...favorites]:p.saved||[]):[]
   await api(token?'save':'start',{token,email:d.get('email'),prefs})
   show(token?'Preferences saved':'Check your inbox')
   if(!token)page.querySelector('article').insertAdjacentHTML('beforeend','<p>Confirm within 30 minutes. You can also use this form to replace existing preferences.</p>')
  }catch(err){f.querySelector('[role=status]').textContent=err.message;button.disabled=false}
 }
 if(token&&!confirm){
  const a=document.createElement('a');a.href='/unsubscribe/'+token;a.textContent='Unsubscribe';a.className='back';f.after(a)
 }
}
