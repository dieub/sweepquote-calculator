"""Only publish the verified offer label and its date."""
import pathlib,json,urllib.request
from signed_plan import verify
p=pathlib.Path('lead.json')
with urllib.request.urlopen('http://162.243.118.247/edition',timeout=12) as res:
    body,sig=json.loads(res.read(1024))
verify(body,sig,json.loads(pathlib.Path('public/lessons.json').read_text()),[])
item=json.loads(body)
offer=item['offer']
if offer not in ['quote','review','report']:raise ValueError('unknown offer')
print('Verified lead:',offer)
old=json.loads(p.read_text()) if p.exists() else {}
kit=item.get('kit')
if kit not in [None,'route','scope']:raise ValueError('invalid kit')
# Promote only available, fixed-price guides on our own storefront.
live=[]
for label,title in [('scope','Cleaning Scope Change Script Pack'),('route','Cleaning Route Profit Workbook')]:
    try:
        url='https://sweepquote.gumroad.com/l/sq-'+label+'-kit'
        with urllib.request.urlopen(url,timeout=10) as response:
            html=response.read(1000000).decode()
            if response.url==url and all(s in html for s in [title,'product:price:amount" content="7.0"','product:price:currency" content="USD"','InStock']):
                live.append(label)
    except OSError:pass
ideas=item.get('ideas',[])
allowed={'photo':'film lens metadata composition','video':'audio editing framerate video-recording','graphicdesign':'fonts color pdf print-design','woodworking':'finishing refinishing joinery staining','crafts':'sewing painting fabric paper'}
assert len(ideas)<=5 and len(set(i[0] for i in ideas))==len(ideas)
for market,topic,n,d in ideas:
    assert topic in allowed[market].split() and type(n)==type(d)==int and 3<=n<=100 and 1<=d<=35
for market in allowed:
    try:
        url='https://sweepquote.gumroad.com/l/sq-studio-'+market
        with urllib.request.urlopen(url,timeout=6) as r:
            page=r.read(1000000).decode()
            if r.url==url and all(t in page for t in ['SweepQuote','product:price:amount" content="7.0"','InStock']):live.append(market)
    except OSError:pass
p.write_text(json.dumps(dict(offer=offer,day=item['day'],kit=kit,live=live,ideas=ideas))+'\n')
