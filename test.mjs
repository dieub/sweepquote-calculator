import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const base='https://sweepquote-calculator.dieubuhendwa.workers.dev'
const store='https://dieubuhendwa.gumroad.com/l/sweepquote'
async function fetchPage(url){
 for(let i=0;i<3;i++){
 try{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);return await r.text()}
 catch(e){if(i===2)throw e;await new Promise(res=>setTimeout(res,4000))}
 }}
for(const [file,path,total] of [['index','/','$185.00'],['move-out','/move-out','$325.00']]){
 const local=readFileSync('public/'+file+'.html','utf8')
 const html=process.argv.includes('--live')?await fetchPage(base+path):local
 assert(html.includes('SweepQuote')&&html.includes('utm_source=free_calculator'))
 const env={calc:{elements:[...html.matchAll(/<input [^>]*value=([.0-9]+)/g)].map(m=>({value:m[1]})),checkValidity:()=>true},result:{},buy:{}}
 runInNewContext(local.split('<script>')[1].split('</script>')[0],env,{timeout:1000})
 assert.equal(env.result.textContent,total)
 assert.equal(env.buy.href.split('?')[0],store)
 console.log(file,total,'OK')
}
const product=await fetchPage(store)
assert(product.includes('SweepQuote')&&product.replaceAll('&quot;','"').includes('"is_published":true'),'Check Gumroad publication or markup')
console.log('Product listing OK')
