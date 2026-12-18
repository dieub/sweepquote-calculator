(()=>{
 const el=id=>document.getElementById(id)
 const [codes,places,states]=typeof postalRates==='undefined'?[{},[],{}]:postalRates
 const zip=el('zip'),state=el('region'),f=el('calc'),rate=f.elements[2],msg=el('basis'),bench=el('benchmark')
 const save=el('remember'),forget=el('forget'),feedback=el('feedback')
 const money=n=>'$'+n.toFixed(2),key=()=> 'sq.hourly.'+zip.value
 let place,reference,stored,heading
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
  rate.value=(override??stored??reference?.[0]??35).toFixed(2)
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
