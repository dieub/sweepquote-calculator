(()=>{
 const source=new URLSearchParams(location.search).get('utm_source')
 if(!['freenosignup','lorikroo','nosignuptools','cleaner_referral','techtools','weekly','job_report','report_trial'].includes(source))return
 function mark(a){
  const u=new URL(a.href,location.href)
  if(u.origin==='https://sweepquote.gumroad.com'&&u.pathname==='/l/sweepquote'){
   const original=u.searchParams.get('utm_source')
   if(original===source)return
   const campaign=u.searchParams.get('utm_campaign')
   u.search=''
   u.searchParams.set('utm_source',source)
   u.searchParams.set('utm_medium','referral')
   const path=['paid_job_review','printable_template','rate_checker','worked_example','free_calculator','job_report'].includes(original)?original:'calculator'
   u.searchParams.set('utm_campaign',path)
   if(path==='worked_example'&&/^[a-z]{1,20}$/.test(campaign||''))u.searchParams.set('utm_content',campaign)
  }else if(u.origin===location.origin&&['/','/move-out','/job-report','/cleaning-estimate-template','/cleaning-hourly-rate'].includes(u.pathname)){
   if(u.pathname===location.pathname&&u.hash)return
   u.searchParams.set('utm_source',source)
  }else return
  a.href=u.href
 }
 document.querySelectorAll('a[href]').forEach(mark)
 for(const type of ['click','auxclick','contextmenu'])document.addEventListener(type,e=>{
  const a=e.target.closest('a[href]')
  if(a)mark(a)
 })
})()
