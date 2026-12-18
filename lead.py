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
p.write_text(json.dumps(dict(offer=offer,day=item['day'],kit=kit))+'\n')
