import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [codes,places,states]=JSON.parse(readFileSync(new URL('./public/postal.js',import.meta.url),'utf8').replace(/^const postalRates=/,'').replace(/;$/,''))
for (const [zip,id] of Object.entries(codes)){
 assert.match(zip,/^\d{5}$/)
 const [city,state,rate]=places[id]
 assert.ok(city && state)
 if(rate){
  assert.ok(rate[0]>0 && rate[0]<200)
  assert.match(rate[1],/^[a-z0-9-]+$/)
 }
}
for(const [zip,city,hourly] of [['90001','Los Angeles, CA',24.73],['94103','San Francisco, CA',28.54],['02108','Boston, MA',23.70]]){
 const [label,,data]=places[codes[zip]]
 assert.equal(label,city)
 assert.equal(data[0],hourly)
}
assert.equal(codes['99999'],undefined)
assert.equal(states.California[0],24.65)
console.log('Postal data OK',Object.keys(codes).length,'ZIPs',Object.keys(states).length,'state or district rates')
