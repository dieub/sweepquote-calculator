(async()=>{
 const cards=await (await fetch('/lessons.json')).json()
 let id='handover'
 try{
 const edition=await (await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/edition.json',{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(4000)})).json()
 if(typeof edition.feature==='string'&&Object.hasOwn(cards,edition.feature))id=edition.feature
 }catch{}
 const c=cards[id], area=document.createElement('section')
 area.innerHTML='<div><small>WORKED EXAMPLE · USD</small><h2></h2><p></p></div><div><b></b><p></p><button type="button" style="background:#c5f496;border:0;padding:14px;border-radius:12px;cursor:pointer;font:inherit">Try these numbers ↑</button></div>'
 area.querySelector('h2').textContent=c.title
 area.querySelector('p').textContent=c.scope
 area.querySelector('b').textContent='$'+c.total+' before tax'
 area.querySelectorAll('p')[1].textContent=c.crew+' × '+c.hours+' hours × $'+c.rate+' + $'+c.extra+' extras'
 area.querySelector('button').onclick=()=>{
 const f=document.querySelector('#calc')
 ;[c.crew,c.hours,c.rate,c.extra].forEach((v,i)=>f.elements[i].value=v)
 f.dispatchEvent(new Event('input'))
 document.querySelector('#buy').href='https://dieubuhendwa.gumroad.com/l/sweepquote?utm_source=worked_example&utm_campaign='+id
 f.scrollIntoView({block:'center'})
 }
 document.querySelector('footer').before(area)
})().catch(()=>{})
