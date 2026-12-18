import {runInNewContext} from 'node:vm'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
for (const page of ['index','move-out']){
 const html=read('public/'+page+'.html','utf8')
 const defaults=html.split('id="defaults">')[1].split('</script>')[0]
 let tips,refresh
 const form={elements:[{value:2},null,null,{value:10}],addEventListener:(k,f)=>refresh=f}
 const document={querySelector:k=>({'#defaults':{textContent:defaults},'#calc':form,'#tips':{replaceChildren:(...x)=>tips=x}})[k],createElement:()=>({})}
 runInNewContext(read('public/advice.js','utf8'),{document,AbortSignal,fetch:async()=>{throw Error('offline')}})
 for(let c of [1,2])for(let e of [0,10]){
  form.elements[0].value=c;form.elements[3].value=e; refresh()
  assert(tips.length===2&&tips.every(p=>p.textContent.length>40))
 }
}
console.log('Eight offline cases OK')
