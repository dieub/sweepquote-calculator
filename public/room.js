(()=>{
const el=document.querySelector('.room img'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
if(!el || reduce.matches || navigator.connection?.saveData)return
const frames=[], hero=el.parentNode
let current=6,target=6,id
function tick(){
 id=null
 if(reduce.matches)return
 const next=current+Math.sign(target-current)
 if(next===current)return
 if(frames[next]?.naturalWidth){el.src=frames[next].src;current=next}
 else if(frames[next]?.complete)return
 id=setTimeout(tick,52)
}
function aim(i){target=Math.max(0,Math.min(12,Math.round(i)));if(!id)tick()}
async function load(){
 for(const i of [6,5,7,4,8,3,9,2,10,1,11,0,12]){
  const img=new Image();img.src='/room/'+String(i).padStart(2,'0')+'.webp';frames[i]=img
  try{await img.decode()}catch{return}
 }
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim((e.clientX-hero.getBoundingClientRect().left)/hero.clientWidth*12)})
 hero.addEventListener('pointerleave',()=>aim(6))
 addEventListener('scroll',()=>{if(scrollY<innerHeight)aim(6+scrollY/60)},{passive:true})
 if(!scrollY){aim(2);setTimeout(()=>{if(!hero.matches(':hover')&&!scrollY)aim(6)},560)}
}
if(document.readyState==='complete')load();else addEventListener('load',load,{once:true})
})()
