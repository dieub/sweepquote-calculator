(async()=>{

 const feed=await (await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/lead.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)})).json()
 const age=Date.now()-Date.parse(feed.day+'T00:00:00Z')
 if(age>=0&&age<3*86400000&&Array.isArray(feed.live)){
  const area=document.querySelector('#pro')
  if(area)for(const [key,question,copy,title] of [
   ['scope','A client asks for extras mid-clean?','At $48 per person-hour, 45 extra minutes plus $4 in supplies adds $40. Get four worked examples and client messages to confirm the new total.','Cleaning Scope Change Script Pack'],
   ['route','Is the extra stop worth the drive?','Include every cleaner’s travel time. Compare three routes and work out a minimum fee for a detour.','Cleaning Route Profit Workbook']
  ]){
   if(!feed.live.includes(key))continue
   const panel=document.createElement('aside'),heading=document.createElement('h3'),body=document.createElement('p'),link=document.createElement('a')
   heading.textContent=question;body.textContent=copy;link.textContent=title+' · $7 on Gumroad'
   link.href='https://sweepquote.gumroad.com/l/sq-'+key+'-kit?utm_source=calculator'
   panel.append(heading,body,link);area.after(panel)
  }
 }
 if(location.hash||new URLSearchParams(location.search).has('example'))return
 if(!(age>=0&&age<3*86400000)||!['report','review'].includes(feed.offer))return
 const intro=document.querySelector('.intro')
 if(!intro||document.activeElement!==document.body)return
 if(feed.offer==='review'){
  intro.querySelector('p').textContent='Enter a ZIP to compare a completed job with your target hourly rate. Sharing is optional.'
  document.getElementById('community').open=true
 }else{
  intro.querySelector('h1').textContent='Show clients what you cleaned'
  intro.querySelector('p').textContent='Pair before and after photos with room notes and save a PDF in your browser. Free, no account required.'
  const link=document.createElement('a')
  link.className='btn';link.href='/job-report?utm_source=report_trial';link.textContent='Create a completion report'
  intro.append(link)
 }
})().catch(()=>{})
