const root=document.getElementById('catalog')
function make(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
async function display(){
 const response=await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/workspaces.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)})
 if(!response.ok)throw Error()
 const products=await response.json()
 root.replaceChildren()
 for(const p of products){
  if(!/^sq-[a-z-]+-[0-9]{8}$/.test(p.slug))continue
  const panel=make(root,'section','');panel.id=p.slug
  make(panel,'h2',p.title)
  make(panel,'p','For '+p.audience+'. Track '+p.fields.join(', ')+' in one place.')
  const demo=make(panel,'article','')
  make(demo,'strong','Sample record 01 · '+p.unit)
  const list=make(demo,'ol','')
  const steps=[...p.stages,'Complete'].map(x=>make(list,'li',x))
  const nav=make(demo,'nav',''),current=make(nav,'span',''),next=make(nav,'button','')
  let stage=0
  const draw=()=>{
   steps.forEach((x,i)=>x.setAttribute('aria-current',String(i===stage)))
   current.textContent=stage===4?'Record complete':stage+' of 4 stages checked'
   next.textContent=stage===4?'Start over':'Mark stage complete'
  }
  next.onclick=()=>{stage=(stage+1)%5;draw()};draw()
  make(panel,'small','Demo changes reset when you leave this page.')
  const buy=make(panel,'a','Get '+p.title+' · $7')
  buy.className='buy';buy.href='https://sweepquote.gumroad.com/l/'+p.slug+'?utm_source=workspace_demo'
 }
 if(!root.children.length)throw Error()
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
display().catch(()=>{root.textContent='Catalog temporarily unavailable. ';make(root,'a','Visit the store').href='https://sweepquote.gumroad.com/'})
