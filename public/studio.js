const models={
video:['Video production','finished minute',{audio:'Audio cleanup',editing:'Timeline editing',framerate:'Frame conversion','video-recording':'Recording'}],
photo:['Photography','image',{film:'Film scanning',metadata:'Metadata tagging',lens:'Lens correction',composition:'Cropping'}],
graphicdesign:['Graphic design','page',{fonts:'Font review',color:'Color adjustments',pdf:'PDF proofing','print-design':'Print layout'}],
woodworking:['Woodworking','piece',{finishing:'Finishing',refinishing:'Refinishing',joinery:'Joint preparation',staining:'Staining'}],
crafts:['Craft production','item',{sewing:'Stitching',painting:'Painting',fabric:'Fabric cutting',paper:'Paper assembly'}]}
function concept(m,t){
 const [market,unit,tasks]=models[m]
 if(!Object.prototype.hasOwnProperty.call(tasks,t))throw Error()
 return {market,unit,task:tasks[t],physical:['crafts','woodworking'].includes(m)}
}
const el=id=>document.getElementById(id)
function calc(){
 const [n,m,h,r,c,b]=Array.from(el('planner').querySelectorAll('input'),x=>x.valueAsNumber)
 if(!el('planner').checkValidity())return el('result').textContent='Enter valid numbers for all six fields.'
 const hours=n*m/60+h
 el('result').textContent=hours.toFixed(2)+' hours · $'+(hours*r+n*c).toFixed(2)+' target · '+(b>=hours?Math.floor((b-hours)*60)+' minutes spare':Math.ceil((hours-b)*60)+' minutes over budget')
}
function show(){
 const [market,topic]=el('market').value.split('/')
 const x=concept(market,topic)
 el('task').textContent=x.task+' planner'
 el('units').textContent='Quantity by '+x.unit
 el('minutes').textContent=x.task+' minutes per '+x.unit
 el('cost').textContent=(x.physical?'Materials':'Direct costs')+' per '+x.unit+' ($)'
 calc()
}
async function start(){
 const data=await (await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/lead.json',{credentials:'omit',referrerPolicy:'no-referrer'})).json()
 for(const [m,t] of data.ideas||[]){
  const x=concept(m,t)
  el('market').add(new Option(x.market+' / '+x.task,m+'/'+t))
 }
 if(el('market').length){el('market').onchange=show;show()}
 for(const m of Object.keys(models))if(data.live.includes(m)){
  const a=document.createElement('a')
  a.href='https://sweepquote.gumroad.com/l/sq-studio-'+m
  a.textContent=models[m][0]+' spreadsheet kit · $7'
  el('kits').append(a,document.createElement('br'))
 }
}
el('planner').oninput=calc
el('planner').onsubmit=e=>e.preventDefault()
calc();start().catch(()=>{})
