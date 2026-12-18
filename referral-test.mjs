import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync('public/referral.js','utf8')
for(const src of ['freenosignup','nosignuptools','lorikroo','cleaner_referral','random','']){
 const location=new URL('https://sweepquote-calculator.pages.dev/?zip=02108&utm_source='+src)
 const links=['https://sweepquote.gumroad.com/l/sweepquote?utm_source=paid_job_review','/move-out','https://example.org/'].map(href=>({href}))
 runInNewContext(code,{location,URL,URLSearchParams,document:{querySelectorAll:()=>links,addEventListener(){}}})
 const active=src&&src!=='random'
 assert.equal(new URL(links[0].href).searchParams.get('utm_source'),active?src:'paid_job_review')
 assert.equal(new URL(links[1].href,location).searchParams.get('utm_source'),active?src:null)
 assert.equal(links[2].href,'https://example.org/')
 assert.ok(!JSON.stringify(links).includes('02108'))
}
console.log('Referral tests passed')
