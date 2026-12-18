(async()=>{
 if(location.hash||new URLSearchParams(location.search).has('example'))return
 const feed=await (await fetch('https://raw.githubusercontent.com/dieub/sweepquote-calculator/main/lead.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)})).json()
 const age=Date.now()-Date.parse(feed.day+'T00:00:00Z')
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
