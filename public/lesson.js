(async()=>{
 if(document.readyState==="loading")await new Promise(resolve=>document.addEventListener("DOMContentLoaded",resolve,{once:true}))
 const query=new URLSearchParams(location.search)
 const requested=query.get('example')
 const cards=await (await fetch('/lessons.json')).json()
 const valid=k=>typeof k==='string'&&Object.hasOwn(cards,k)
 const shared=valid(requested)
 let id=shared?requested:'handover',focus='form'
 const f=document.querySelector('#calc'),buy=document.querySelector('#buy')
 let touched=false
 f.addEventListener('input',()=>{touched=true})
 if(!shared)try{
  const edition=await (await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/edition.json',{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(4000)})).json()
  if(valid(edition.feature))id=edition.feature
  if(edition.focus==='hourly')focus='hourly'
 }catch{}
 const c=cards[id], area=document.createElement('section')
 area.className='example'
 area.innerHTML='<div><small>Worked example · USD</small><h2></h2><p></p><p><a></a></p></div><div><b></b><p></p><button type="button" class="btn">Try these numbers</button><p><button class="copyLesson" type="button">Copy example for another cleaner</button></p><p role="status"></p></div>'
 area.querySelector('h2').textContent=c.title
 area.querySelector('p').textContent=c.scope
 area.querySelector('b').textContent='$'+c.total+' before tax'
 const calc=c.crew+' × '+c.hours+' hours × $'+c.rate+' + $'+c.extra+' extras'
 area.querySelectorAll('p')[2].textContent=calc
 const a=area.querySelector('a')
 a.href=(focus==='hourly'?'/cleaning-hourly-rate':'/cleaning-estimate-template')+'?utm_source=weekly_tool&utm_campaign='+id
 a.textContent=focus==='hourly'?'Check earnings per person-hour':'Fill in a free estimate'
 function load(){
  ;[c.crew,c.hours,c.rate,c.extra].forEach((v,i)=>f.elements[i].value=v)
  f.dispatchEvent(new Event('input'))
  const source=shared?(query.get('utm_source')==='github_weekly'?'github_weekly':'peer_example'):'worked_example'
  buy.href='https://sweepquote.gumroad.com/l/sweepquote?utm_source='+source+'&utm_campaign='+id
  const note=document.getElementById('lessonNote')||document.createElement('p')
  note.id='lessonNote';note.textContent='Example · '+c.title+' · '+calc
  document.querySelector('.bar').after(note)
  f.addEventListener('input',()=>note.remove(),{once:true})
 }
 area.querySelector('.btn').onclick=()=>{load();document.getElementById('estimate').scrollIntoView({block:'center'})}
 area.querySelector('.copyLesson').onclick=async()=>{
  const url='https://sweepquote-calculator.pages.dev/?utm_source=peer_example&example='+id+'#estimate'
  const status=area.querySelector('[role=status]')
  try{await navigator.clipboard.writeText(url);status.textContent='Example copied. No personal numbers or ZIP included.'}
  catch{status.textContent=url}
 }
 document.querySelector('footer').before(area)
 if(shared&&!touched&&!query.has('area')&&!document.querySelector('#zip').value&&!document.querySelector('#region').selectedIndex&&[...f.elements].every(x=>x.value!==""&&Number(x.value)===Number(x.defaultValue)))load()
})().catch(()=>{})
