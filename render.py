import json,pathlib,re
p=pathlib.Path('README.md')
data=json.loads(pathlib.Path('edition.json').read_text())
lesson=json.loads(pathlib.Path('public/lessons.json').read_text())[data['feature']]
focus=data['focus']
assert focus in ('hourly','form') and re.fullmatch(r'\d{4}-W\d\d',data['week'])
base='https://sweepquote-calculator.pages.dev/'
label,path=('Check earnings per person-hour','cleaning-hourly-rate') if focus=='hourly' else ('Fill in a free estimate','cleaning-estimate-template')
key=data['feature']
query='?utm_source=github_weekly&utm_campaign='+key
block=f"""<!-- weekly -->
## {lesson['title']}

{lesson['scope']}

{lesson['crew']} cleaner(s) × {lesson['hours']} hours × ${lesson['rate']} + ${lesson['extra']} extras = **${lesson['total']} before tax**.

[Try this example]({base}{query}&example={key}#estimate) · [{label}]({base}{path}{query}) · [Review a paid job]({base}{query}#review-job)
<!-- /weekly -->"""
s=p.read_text()
if '<!-- weekly -->' in s:
    s=re.sub('<!-- weekly -->.*?<!-- /weekly -->',lambda _:block,s,flags=re.S)
else:
    s=s.replace('\n## Take a quote', '\n'+block+'\n\n## Take a quote')
p.write_text(s)
