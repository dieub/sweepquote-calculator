(()=>{
 const api='https://script.google.com/macros/s/AKfycbwgpBu5CD8dcA55Ewwo1uxjiE1KOXzaFSpxomAgDTbWCX_vephLTJLsu0uli_p37E3i/exec',el=id=>document.getElementById(id),z=el('zip'),service=location.pathname.includes('move-out')?'move-out':'standard'
 const form=el('contribute'),look=el('look'),send=el('sharePaid'),result=el('marketResult'),response=el('response')
 let zip='',seq=0
 function sync(){
  const current=/^\d{5}$/.test(z.value)&&typeof postalRates!=='undefined'&&Object.hasOwn(postalRates[0],z.value)?z.value:''
  if(zip!==current){
   zip=current;seq++;form.reset();el('review').hidden=true;result.textContent=response.textContent=el('rounded').textContent=''
   send.disabled=look.disabled=false
  }
  el('areaNote').textContent=zip?service+' cleaning · '+zip:'Enter a valid job ZIP above to check or share rates.'
  form.hidden=look.hidden=!zip
 }
 function rounded(){
  const n=el('paidBase').valueAsNumber/el('worked').valueAsNumber
  return n>=10&&n<=250?Math.round(n/5)*5:0
 }
 const peer='https://sweepquote-calculator.pages.dev/'+(service==='move-out'?'move-out':'')+'?utm_source=cleaner_referral#review-job'
 el('invite').onclick=async()=>{
  try{await navigator.clipboard.writeText(peer);el('copyState').textContent='Copied. Your ZIP and numbers stay private.'}
  catch{el('copyState').textContent=peer}
 }
 function review(){
  const base=el('paidBase'),worked=el('worked'),target=el('goal'),box=el('review')
  box.hidden=!(base.validity.valid&&worked.validity.valid)
  if(box.hidden)return
  const money=n=>'$'+n.toFixed(2)
  el('effective').textContent=money(base.valueAsNumber/worked.valueAsNumber)+' per person-hour before expenses. This calculation stays private.'
  const cents=Math.round(target.valueAsNumber*worked.valueAsNumber*100),delta=cents-Math.round(100*base.valueAsNumber)
  el('gap').textContent=target.value&&target.validity.valid?'For the same hours, your target base price is '+money(cents/100)+'. '+(delta>0?'That’s '+money(delta/100)+' more than you collected.':delta<0?'You exceeded your target by '+money(-delta/100)+'.':'You met your target.'):''
 }
 form.oninput=e=>{
  review()
  if(e.target!==el('agree'))el('agree').checked=false
  el('rounded').textContent=rounded()?'Rate to share · $'+rounded()+' per person-hour':'Enter a rate between $10 and $250 per person-hour.'
 }
 async function request(write){
  sync()
  if(!zip||look.disabled)return
  const id=++seq,payload={zip,service,action:write?'paid':'lookup'}
  response.textContent=''
  if(write){
   if(!form.reportValidity()||!rounded())return
   payload.rate=rounded()
   try{
    const key='sq.community.'+service+zip
    let tag=localStorage.getItem(key)
    if(!tag){
     tag=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
     localStorage.setItem(key,tag)
    }
    payload.tag=tag
   }catch{response.textContent='Allow local storage to prevent duplicate reports.';return}
  }
  look.disabled=send.disabled=true
  const notice=write?response:result
  notice.textContent=write?'Sending…':'Checking…'
  try{
   async function read(){
   const res=await fetch(api,{method:'POST',body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(data.error==='busy'||data.error==='unavailable')throw Error()
   return data
   }
   let data
   try{data=await read()}catch(e){
    if(write||seq!==id)throw e
    result.textContent='Trying once more…'
    data=await read()
   }
   if(seq!==id)return
   if(data.error==='duplicate'){notice.textContent='A report from this browser already counts for this ZIP and service.';return}
   if(typeof data.ready!=='boolean')throw Error()
   if(write){response.textContent='Report received.';form.reset();el('review').hidden=true;el('rounded').textContent=''}
   result.textContent=data.ready&&Number.isInteger(data.median)&&data.count>=5?'Reported median · $'+data.median+'/hr from '+data.count+' reports in 90 days.':'Fewer than five recent reports. No community median yet.'
  }catch{if(seq===id)notice.textContent=write?'Receipt unconfirmed. Check again later.':'Community data unavailable. Your calculator still works.'}
  finally{if(seq===id)look.disabled=send.disabled=false}
 }
 look.onclick=()=>request(false)
 form.onsubmit=e=>{e.preventDefault();request(true)}
 z.addEventListener('input',sync);el('region').addEventListener('change',sync);el('reset').addEventListener('click',sync)
 el('community').ontoggle=sync
 if(location.hash==='#review-job'){
  el('community').open=true
  el('areaNote').textContent='Enter the job ZIP above to start your private review.'
  el('estimate').scrollIntoView()
 }
 sync()
})()
