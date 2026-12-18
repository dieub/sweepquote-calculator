'use strict'
const byId=id=>document.getElementById(id)
const form=byId('settings'),grid=byId('grid'),statusLine=byId('count'),printBtn=byId('print')
form.onsubmit=e=>e.preventDefault()
const source=new URLSearchParams(location.search).get('utm_source')
if(source==='techtools')byId('buy').href+='&utm_campaign=techtools'
async function init(){
 const data=await (await fetch('/tiles.json')).json()
 for(let cols=1;cols<=8;cols++)for(let i=0;i<12*cols;i++){
  const [y,x,id]=data[cols][i]
  if(y!==Math.floor(i/cols)+1||x!==i%cols+1||id!==i+1)throw Error()
 }
 function draw(){
  grid.replaceChildren()
  const [prefix,start,rows,cols]=Array.from(form.elements,x=>x.value.trim())
  printBtn.disabled=true
  if(!form.checkValidity()||!prefix){statusLine.textContent='Please check the prefix and numbers.';return}
  grid.style.setProperty('--n',cols);grid.style.setProperty('--width',Number(cols)*96+'px')
  byId('batch').textContent='Test batch '+prefix
  for(const [y,x,id] of data[Number(cols)].slice(0,rows*cols)){
   const tile=document.createElement('article'),b=document.createElement('b'),hint=document.createElement('small')
   b.textContent=prefix+'-'+String(Number(start)+id-1).padStart(3,'0')
   hint.textContent='Row '+y+' · Col '+x
   tile.append(b,hint);grid.append(tile)
  }
  printBtn.disabled=false;statusLine.textContent=rows*cols+' labels · '+grid.firstChild.firstChild.textContent+' to '+grid.lastChild.firstChild.textContent
 }
 form.oninput=draw;printBtn.onclick=()=>window.print();draw()
}
init().catch(()=>{statusLine.textContent='Layout unavailable. Please reload.'})
