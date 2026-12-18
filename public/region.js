(()=>{
 const state=document.querySelector('#region'),f=document.querySelector('#calc'),rate=f.elements[2],msg=document.querySelector('#basis')
 const suggested=()=>Math.round(3500*Number(state.value)/100)/100
 const money=n=>'$'+n.toFixed(2)
 function explain(){
  const ref=state.selectedIndex===0?'US example':state.selectedOptions[0].textContent+' example'
  msg.textContent=ref+' '+money(suggested())+' per cleaner per hour.'+(rate.valueAsNumber!==suggested()&&rate.validity.valid?' Using your rate of '+money(rate.valueAsNumber)+'.':'')
 }
 function setRate(){
  rate.value=suggested().toFixed(2)
  f.dispatchEvent(new Event('input'))
 }
 state.onchange=setRate
 f.addEventListener('input',explain)
 document.querySelector('#reset').addEventListener('click',()=>{state.selectedIndex=0;setRate()})
 document.querySelectorAll('.modes a').forEach(a=>a.addEventListener('click',()=>{
  if(!rate.validity.valid)return
  a.href=a.pathname+'?area='+encodeURIComponent(state.selectedOptions[0].textContent)+'&rate='+rate.value+'#estimate'
 }))
 const params=new URLSearchParams(location.search),opt=[...state.options].find(o=>o.textContent===params.get('area'))
 if(opt){
  opt.selected=true
  const custom=params.get('rate')
  if(custom&&/^\d{1,5}(\.\d{1,2})?$/.test(custom)&&Number(custom)<=99999){rate.value=custom;f.dispatchEvent(new Event('input'))}
  else setRate()
 }
 explain()
})()
