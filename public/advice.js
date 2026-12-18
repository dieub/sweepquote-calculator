(()=>{
 const box=document.querySelector('#tips'), form=document.querySelector('#calc')
 const {catalog,fallback,page}=JSON.parse(document.querySelector('#defaults').textContent)
 let ranking=fallback
 function refresh(){
   const key=page+'-'+Number(+form.elements[0].value>1)+'-'+Number(+form.elements[3].value>0)
   const ids=ranking[key]
   if(!Array.isArray(ids)||ids.length!==2||!ids.every(id=>typeof id==='string'&&Object.hasOwn(catalog,id)))return
   box.replaceChildren(...ids.map(id=>{const p=document.createElement('p');p.textContent=catalog[id];return p}))
 }
 form.addEventListener('input',refresh)
 refresh()
 fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/recommendations.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)})
 .then(r=>r.json()).then(data=>{
   if(data&&Object.keys(fallback).every(key=>Array.isArray(data[key])&&data[key].length===2&&data[key].every(x=>typeof x==='string'&&Object.hasOwn(catalog,x)))){
      ranking=data;refresh()
   }
 }).catch(()=>{})
})()
