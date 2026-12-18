const calc=require('../public/experiments.js')
for(const app of require('../experiments.json')){
 if(calc(app.tree,app.inputs)!==app.example)throw Error('Browser calculation mismatch')
}
const volume=['*',['*','length','width'],'depth']
for(const [length,width,depth,want] of [[10,5,2,100],[4,5,2,40],[6,7,3,126],[8,4,0.5,16],[0,5,2,0]])if(calc(volume,{length,width,depth})!==want)throw Error()
console.log('Browser arithmetic tests passed')
for(const app of require('../experiments.json')){
 if(Object.values(app.inputs).some(x=>x<0||x>1e7)||Math.abs(app.example)>1e10)throw Error('Outside desktop input range')
}
