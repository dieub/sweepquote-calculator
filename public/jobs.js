function paidRates(text,codes,now=new Date()){
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 if(lines.shift()!=='job_id,paid_date,zip,service,base_paid,person_hours'||!lines.length||lines.length>50000)throw Error('Use the template headers and 1 to 50,000 data rows.')
 const seen=new Set(),groups=new Map(),day=86400000,today=Math.floor(+now/day)
 let accepted=0
 lines.forEach((line,i)=>{
  const fields=line.split(',').map(x=>x.trim().replace(/^"([^"]*)"$/,'$1'))
  const [id,date,z,type,p,h]=fields,t=Date.parse(date+'T00:00:00Z')
  const fail=why=>{throw Error('Row '+(i+2)+' · '+why)}
  if(fields.length!==6||!/^\d{1,15}$/.test(id)||seen.has(id))fail('Use six fields and a unique numeric job ID.')
  seen.add(id)
  if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==date||t/day>today)fail('Check the payment date.')
  if(/^\d{1,4}$/.test(z))fields[2]=z.padStart(5,'0')
  if(!/^\d{5}$/.test(fields[2])||!Object.hasOwn(codes,fields[2]))fail('Unknown ZIP.')
  if(!['standard','move-out'].includes(type))fail('Use standard or move-out.')
  if(![p,h].every(v=>/^\d{1,7}(\.\d{1,2})?$/.test(v)&&+v>0)||p/h>99999||p/h<0.01)fail('Check the amount and person-hours.')
  if(today-t/day>=180)return
  const key=type+fields[2]
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(+p/+h);accepted++
 })
 const rates=new Map()
 for(const [k,v] of groups){
  v.sort((a,b)=>a-b)
  const n=v.length
  rates.set(k,{n,median:Math.round((v[(n-1)>>1]+v[n>>1])*50+1e-8)/100})
 }
 return {rates,accepted}
}
