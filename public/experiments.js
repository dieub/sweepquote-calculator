'use strict'
function compute(tree,inputs,depth=0){
 if(depth>12)throw Error()
 if(typeof tree==='number')return tree
 if(typeof tree==='string'&&Object.hasOwn(inputs,tree))return inputs[tree]
 if(!Array.isArray(tree)||tree.length!==3)throw Error()
 const [op,l,r]=tree,a=compute(l,inputs,depth+1),b=compute(r,inputs,depth+1)
 if(op==='+')return a+b
 if(op==='-')return a-b
 if(op==='*')return a*b
 if(op==='/'&&b!==0)return a/b
 throw Error()
}
function formula(node){
 return Array.isArray(node)?'('+formula(node[1])+' '+node[0]+' '+formula(node[2])+')':String(node).replaceAll('_',' ')
}
async function loadExperiments(){
 const feed=await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/experiments.json',{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!feed.ok)return
 const section=document.getElementById('experiments')
 for(const item of (await feed.json()).slice(0,5)){
  if(compute(item.tree,item.inputs)!==item.example)continue
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;section.append(e);return e}
  add('h2',item.title)
  add('p',item.title==='Garden Bed Volume Calculator'?'Enter all dimensions in feet. For a six-inch depth, enter 0.5.':'Experimental calculation. Check the units and formula before relying on the result.')
  const form=add('form','')
  form.onsubmit=e=>e.preventDefault()
  const values=Object.create(null)
  for(const [key,value] of Object.entries(item.inputs)){
   const label=document.createElement('label'), field=document.createElement('input')
   label.textContent=key.replaceAll('_',' ')
   field.type='number';field.step='any';field.min='0';field.required=true;field.value=value
   values[key]=field;label.append(field);form.append(label)
  }
  const answer=add('output','')
  add('small','Formula  '+formula(item.tree))
  form.oninput=()=>{
   try{
    if(!form.checkValidity())throw Error()
    const result=compute(item.tree,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.valueAsNumber])))
    if(!Number.isFinite(result))throw Error()
    answer.textContent=result.toLocaleString('en-US',{maximumSignificantDigits:9})+' '+item.output
   }catch{answer.textContent='Check each value and avoid division by zero.'}
  }
  form.oninput()
  const garden=item.title==='Garden Bed Volume Calculator'
  const cta=add('a',garden?'Calculate bags and plan a multi-bed order':'Compare up to 200 rows with Studio · $7')
  cta.href=garden?'/garden':'https://sweepquote.gumroad.com/l/sq-garden-studio?utm_source=studio_preview&utm_content='+encodeURIComponent(item.title)
  if(!garden)add('small','The desktop Garden Bed Planner includes an optional Check for tools feature. Load this experimental calculator while listed and save a local project to keep it.')
 }
}
if(typeof document!=='undefined')loadExperiments().catch(()=>{})
if(typeof module!=='undefined')module.exports=compute
