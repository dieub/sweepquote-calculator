import pathlib,json,urllib.request,re
def catalog():
    entries=[]
    for item in json.loads(pathlib.Path('ventures.json').read_text())[-10:]:
        slug='sq-'+re.sub(' +','-',item['title'].lower())+'-'+item['date'].replace('-','')
        if not re.fullmatch('sq-[a-z-]+-[0-9]{8}',slug):continue
        url='https://sweepquote.gumroad.com/l/'+slug
        try:
            with urllib.request.urlopen(url,timeout=5) as r:
                page=r.read(800000).decode()
                if r.url==url and all(t in page for t in ['SweepQuote | '+item['title'],'InStock','product:price:amount" content="7.0"','product:price:currency" content="USD"','Workspace.html']):
                    entries.append({k:item[k] for k in ('title','audience','unit','fields','stages')}|dict(slug=slug))
        except OSError:continue
    pathlib.Path('workspaces.json').write_text(json.dumps(entries[::-1],indent=2)+'\n')
if __name__=='__main__':catalog()
