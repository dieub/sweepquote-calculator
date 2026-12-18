from bench import gen,os
import datetime,json,re,pathlib
path=pathlib.Path('ventures.json')
history=json.loads(path.read_text())
today=datetime.date.today()
if history and (today-datetime.date.fromisoformat(history[-1]['date'])).days<30:quit()
prompt="""Invent one new standalone desktop workflow tool for an overlooked creative or small production business. Choose a specific craft or production studio producing original work. No logistics, delivery or mail. Pick a harmless occupation and a specific recurring object they track from intake through completion. No personal data. No finance, health, law, animals, chemicals, safety, construction, cleaning or gardening. Name the tool clearly for the job. Only output JSON with these keys:
title: descriptive 3 to 5 word product name without trademarks
audience: plural occupation
unit: singular object tracked
fields: array of four short labels specific to this trade (excluding name, status, notes and date)
stages: array of four distinct consecutive short workflow status labels
checks: array of four short specific action phrases, at least four words each starting with a verb, one per stage, in order
Use only English letters and spaces in strings. No punctuation. No markdown. Avoid previous occupations: """+str([a['audience'] for a in history])
def build(i):
    raw='{'+gen(os.environ['MODEL'],prompt+' Design '+str(today.toordinal()+i)+' '+['Focus on making physical objects','Choose a digital trade','Think about small creative workshops'][i],'{',470)
    data=json.loads(raw.split('`')[0])
    clean={}
    for k in ['title','audience','unit','fields','stages','checks']:
        single=k in ('title','audience','unit')
        values=[data[k]] if single else data[k]
        assert isinstance(values,list) and len(values)==(1 if single else 4)
        values=[' '.join(x.split()) for x in values]
        assert all(re.fullmatch('[A-Za-z][A-Za-z ]{1,59}',x) for x in values)
        assert len(set(x.lower() for x in values))==len(values)
        clean[k]=values[0] if single else values
    assert all(len(t.split())>=3 for t in clean['checks'])
    assert "complete" not in [s.lower() for s in clean["stages"]]
    assert not re.search('recipient|mail |zip code|delivery|returned|postal',str(clean),re.I)
    assert len(clean['title'])<=45 and len(clean['unit'])<30
    assert not re.search(r'cleaning|garden|suppl[iy]er name|customer name|address|password|patient|doctor|health|safety|medical|legal|nurs|drug|weapon|firearm|credit|payment|tax |chemical|bank|email|phone|child|gambl|crypto|personal|diagnos|invest|insurance|pharma|mortgage|account number|client name|password|secret|contact info',str(clean),re.I)
    for prev in history:
        assert all(clean[k].lower()!=prev[k].lower() for k in ('audience','title','unit'))
        assert len(set(map(str.lower,clean['fields']))&set(map(str.lower,prev['fields'])))<3
    clean['date']=today.isoformat()
    return clean
for i in range(3):
    try:item=build(i)
    except (KeyError,ValueError,AssertionError,TypeError,AttributeError):continue
    path.write_text(json.dumps(history+[item],indent=2)+'\n')
    print('Validated',item['title'])
    break
else:print('No suitable product')
