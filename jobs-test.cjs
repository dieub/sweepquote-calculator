const fs=require('fs'),assert=require('node:assert/strict')
const fn=Function(fs.readFileSync('public/jobs.js','utf8')+';return paidRates')()
const codes=JSON.parse(fs.readFileSync('public/postal.js','utf8').split('=')[1].slice(0,-1))[0]
const header=fs.readFileSync('public/paid-jobs.csv','utf8')
const parse=(rows,date='2026-12-18')=>fn(header+rows,codes,new Date(date))
const rows=['1,2026-12-18,02108,standard,180,5','2,2026-12-17,2108,standard,200,5','3,2026-12-16,02108,standard,210,5','4,2026-12-15,02108,move-out,350,5','5,2026-01-01,02108,standard,20,1']
const a=parse(rows.join('\n'));assert.equal(a.accepted,4);assert.equal(a.rates.get('standard02108').median,40);assert.equal(a.rates.get('move-out02108').n,1);assert.equal(parse(rows.slice(0,2).join('\n')).rates.get('standard02108').median,38)
for(const bad of [rows[0],rows[1].replace('2108','99999'),rows[1].replace('200,5','200,0'),rows[1].replace('12-17','02-30'),rows[1]+',name'])assert.throws(()=>parse(rows[0]+'\n'+bad))
const all=Object.keys(codes).map((z,i)=>[i,'2026-12-18',z,'standard',150,5].join(',')).join('\n')
assert.equal(parse(all).rates.size,40977);assert.equal(parse(all,'2027-12-18').accepted,0);console.log('40977 synthetic ZIP cases and edge tests passed')
