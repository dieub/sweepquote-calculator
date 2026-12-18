"""Compile contextual help for the static SweepQuote calculator."""
import numpy as np, onnxruntime as ort, json, pathlib, urllib.request, html, re
from tokenizers import Tokenizer
from itertools import product
rev='1110a243fdf4706b3f48f1d95db1a4f5529b4d41'
for f in ['tokenizer.json','onnx/model.onnx']:
    urllib.request.urlretrieve(f'https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/{rev}/{f}',f.split('/')[-1])
tok=Tokenizer.from_file('tokenizer.json')
tok.enable_padding()
tok.enable_truncation(max_length=128)
model=ort.InferenceSession('model.onnx',providers=['CPUExecutionProvider'])
catalog=json.loads(pathlib.Path('public/help.json').read_text())
pages={}
for page in ['index','move-out']:
    source=pathlib.Path('public/'+page+'.html').read_text()
    pages[page]=html.unescape(re.search('<h1>(.*?)</h1>',source)[1])
cases={}
for page,team,extra in product(pages,[0,1],[0,1]):
    cases[f'{page}-{team}-{extra}']=' '.join([pages[page],
      'Empty move-out home inspection and handover' if page=='move-out' else 'Regular home cleaning',
      'Multiple cleaners with different crew hours' if team else 'Solo cleaner planning time',
      'Additional charges for optional extras' if extra else 'Which tasks are included in the base price?'])
vectors=tok.encode_batch(list(cases.values())+list(catalog.values()))
mask=np.array([v.attention_mask for v in vectors],dtype=np.int64)
ids=np.array([v.ids for v in vectors],dtype=np.int64)
out=model.run(None,{'input_ids':ids,'attention_mask':mask,'token_type_ids':np.zeros_like(ids)})[0]
a=(out*mask[:,:,None]).sum(1)
a/=np.linalg.norm(a,axis=1,keepdims=True)
scores=a[:8]@a[8:].T
assert np.isfinite(scores).all()
results={}
for key,row in zip(cases,scores):
    page,team,extra=key.rsplit('-',2)
    allowed=['crew' if team=='1' else 'solo','extras' if extra=='1' else 'scope','vacant' if page=='move-out' else 'repeat','pdf','changes']
    ranks=sorted(allowed,key=lambda k:-row[list(catalog).index(k)])
    results[key]=[ranks[0],next(x for x in ranks[1:] if x in allowed[:3])]
assert len(results)==8 and len(set(sum(results.values(),[])))>=3
print('MiniLM ranked',scores.shape,results)
pathlib.Path('recommendations.json').write_text(json.dumps(results,indent=2)+'\n')
