(()=>{
 const el=id=>document.getElementById(id),f=el('calc')
 const fmt=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
 function preview(){
  const [n,h,r,e]=Array.from(f.elements,x=>+x.value), q=quote(h,n,r,e),ok=f.checkValidity()
  el('math').textContent=ok? (Math.round(n*h*100)/100)+' labor hours × '+fmt(Math.round(r*100))+' + '+fmt(q.total-q.labor)+' extras · Before tax':'Check the highlighted inputs.'
  for(const [key,price] of Object.entries({labor:q.labor,extra:q.total-q.labor,sum:q.total}))el(key).textContent=ok?fmt(price):'—'
 }
 f.addEventListener('input',preview)
 f.addEventListener('submit',e=>e.preventDefault())
 const original=el('buy').href
 el('reset').onclick=()=>{f.reset();el('buy').href=original;f.dispatchEvent(new Event('input'))}
 preview()
})()
