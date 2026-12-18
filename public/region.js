(()=>{
 const el=id=>document.getElementById(id)
 const [codes,places,states]=typeof postalRates==='undefined'?[{},[],{}]:postalRates
 const zip=el('zip'),state=el('region'),f=el('calc'),rate=f.elements[2],msg=el('basis'),bench=el('benchmark')
 const save=el('remember'),forget=el('forget'),feedback=el('feedback')
 const money=n=>'$'+n.toFixed(2),key=()=> 'sq.hourly.'+zip.value
 let place,reference,stored,heading
 const mode=location.pathname.includes('move-out')?'move-out':'standard'
 let historyRates=new Map(),handle=null,file=null,run=0,edited=false
 const status=el('jobState'),disconnect=el('unlinkJobs'),link=el('linkJobs')
 function local(){
  const entry=historyRates.get(mode+zip.value)
  el('paidSummary').textContent=!place||!file?'':!entry?'No recent paid jobs here for this service.':entry.n<3?entry.n+' of 3 paid jobs needed here for this service.':'Your '+mode+' median · '+money(entry.median)+'/hr from '+entry.n+' paid jobs in the last 180 days.'
  return entry?.n>=3?entry.median:null
 }
 function redraw(){
  const keep=edited&&rate.validity.valid?rate.valueAsNumber:null
  const was=edited
  if(!place){local();return}
  if(!edited||keep!==null)apply(keep)
  else local()
  edited=was
 }
 async function update(source,linked){
  const id=++run
  try{
   const next=linked?await source.getFile():source
   if(next.size>5000000)throw Error('File exceeds 5 MB.')
   const data=paidRates(await next.text(),codes)
   if(id!==run)return
   historyRates=data.rates;handle=linked?source:null;file=next;disconnect.hidden=false
   status.textContent=(linked?'Linked · checks every five minutes while active. ':'Snapshot · import again to update. ')+data.accepted+' recent jobs. Checked '+new Date().toLocaleTimeString()+'.'
   redraw()
  }catch(e){
   if(id!==run)return
   status.textContent=(e.name==='Error'?e.message:'Cannot read file. Reconnect to retry.')+(file?' Previous data retained.':'')
  }
 }
 link.hidden=typeof window.showOpenFilePicker!=='function'
 link.onclick=async()=>{
  try{const [h]=await window.showOpenFilePicker({types:[{description:'Paid jobs',accept:{'text/csv':['.csv']}}]});await update(h,true)}
  catch(e){if(e.name!=='AbortError')status.textContent='File linking unavailable. Use Import once.'}
 }
 el('uploadJobs').onclick=()=>el('paidFile').click()
 el('paidFile').onchange=e=>{const x=e.target.files[0];if(x)update(x,false);e.target.value=''}
 disconnect.onclick=()=>{run++;file=handle=null;historyRates.clear();disconnect.hidden=true;status.textContent='Disconnected. Imported records cleared.';redraw()}
 const refresh=()=>{if(!document.hidden&&handle)update(handle,true)}
 setInterval(refresh,300000)
 document.addEventListener('visibilitychange',refresh)
 f.addEventListener('input',e=>{if(e.target===rate)edited=true})
 function render(){
  const valid=rate.validity.valid
  msg.textContent=heading+(valid?' · '+money(rate.valueAsNumber)+' per cleaner per hour':' · Check the hourly rate')
  if(valid&&stored===rate.valueAsNumber)msg.textContent+=' (saved)'
  save.hidden=!place||!valid||stored===rate.valueAsNumber
  forget.hidden=stored==null
 }
 function apply(override){
  feedback.textContent=''
  const z=zip.value
  place=/^\d{5}$/.test(z)?places[codes[z]]:null
  if(z)state.selectedIndex=0
  if(place){
   const option=[...state.options].find(o=>o.textContent===place[1])
   if(option)option.selected=true
  }
  const area=state.selectedOptions[0].textContent
  heading=place?place[0]:z?'ZIP not matched':area
  reference=place?.[2]||states[area]
  stored=null
  try{if(place){
   const raw=localStorage.getItem(key())
   if(raw&&/^\d{1,5}(\.\d{1,2})?$/.test(raw)&&+raw<=99999)stored=+raw
  }}catch{}
  bench.replaceChildren()
  if(reference){
   bench.textContent=(place?.[2]?'City average':(place?'No city rate. ':'')+area+' statewide average')+' starting rate '+money(reference[0])+'/hr. '
   const a=document.createElement('a')
   a.href='https://www.care.com/cost/house-cleaning/'+reference[1]
   a.textContent='Care.com, Dec 2026';a.target='_blank';a.rel='noreferrer';bench.append(a)
  }else bench.textContent=(z&&!place?'Enter a recognized five-digit US ZIP. ':state.selectedIndex?'No local rate available. ':'')+'$35/hr is an example. Enter your own rate below.'
  const observed=local()
  edited=override!=null
  rate.value=(override??stored??observed??reference?.[0]??35).toFixed(2)
  f.dispatchEvent(new Event('input'))
 }
 zip.oninput=()=>{zip.value=zip.value.replace(/[^0-9]/g,'');apply()}
 state.onchange=()=>{zip.value='';apply()}
 f.addEventListener('input',()=>{feedback.textContent='';render()})
 save.onclick=()=>{
  if(!place||!rate.validity.valid)return
  try{localStorage.setItem(key(),rate.valueAsNumber.toFixed(2));apply();feedback.textContent='Saved on this device.'}
  catch{feedback.textContent='Storage unavailable. This rate applies to this quote only.'}
 }
 forget.onclick=()=>{
  try{localStorage.removeItem(key());apply();feedback.textContent='Saved rate removed.'}
  catch{feedback.textContent='Browser storage unavailable.'}
 }
 el('reset').addEventListener('click',()=>{zip.value='';state.selectedIndex=0;apply()})
 document.querySelectorAll('.modes a').forEach(a=>a.addEventListener('click',()=>{
  try{sessionStorage.setItem('sq.next',JSON.stringify([a.pathname,Date.now(),zip.value,state.selectedIndex,rate.valueAsNumber]))}catch{}
 }))
 try{
  const next=JSON.parse(sessionStorage.getItem('sq.next'));sessionStorage.removeItem('sq.next')
  if(next&&next[0]===location.pathname&&Date.now()-next[1]<30000){
   zip.value=next[2];state.selectedIndex=next[3];apply(next[4]);return
  }
 }catch{}
 apply()
})()
