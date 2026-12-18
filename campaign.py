"""Select a reviewed calculator lesson for the current weekly edition."""
import datetime as dt, json, pathlib, sys
p=pathlib.Path('edition.json')
now=dt.datetime.now(dt.timezone.utc).date()
week=now.strftime('%G-W%V')
cards=json.loads(pathlib.Path('public/lessons.json').read_text())
previous=json.loads(p.read_text()) if p.exists() else {}
history=previous.get('recent',[])
assert all(i in cards for i in history)
from audience import counts, focus
def choose(topic):
    import torch
    from transformers import AutoTokenizer,AutoModelForCausalLM
    torch.set_num_threads(2)
    model='Qwen/Qwen2.5-0.5B-Instruct'
    rev='7ae557604adf67be50417f59c2c2f167def9a775'
    tok=AutoTokenizer.from_pretrained(model,revision=rev)
    net=AutoModelForCausalLM.from_pretrained(model,revision=rev,use_safetensors=True).eval()
    pool=[k for k in cards if k not in history[-4:]]
    opts='\n'.join(chr(65+i)+'. '+cards[k]['title'] for i,k in enumerate(pool))
    prompt=f"""Choose the best practical example to feature for independent residential cleaners in {now:%B}. Focus on timely customer needs, accurate labor quotes and encouraging a printable estimate. This week emphasize {topic} tools for the next job. Recent topics: {history}. Select one letter.\n{opts}"""
    x=tok.apply_chat_template([dict(role='user',content=prompt)],add_generation_prompt=True,return_tensors='pt')
    with torch.no_grad():
        scores=net(x).logits[0,-1]
    return max(enumerate(pool),key=lambda pair:float(scores[tok.encode(chr(65+pair[0]),add_special_tokens=False)[0]]))[1]
for key,c in cards.items():
    assert key.isalpha() and c['hours']*c['crew']*c['rate']+c['extra']==c['total']
if '--check' in sys.argv: print('Verified',len(cards),'lessons')
elif previous.get('week')!=week or 'focus' not in previous:
    current=counts()
    topic=focus(previous.get('downloads'),current,previous.get('focus'))
    from signed_plan import recommendation
    plan=recommendation(cards,history)
    if plan:
        key,topic=plan
        print('Source: signed SweepQuote agent')
    else:
        key=choose(topic)
    print('Download snapshot',current,'resource',topic)
    assert key in cards and key not in history[-4:]
    p.write_text(json.dumps(dict(week=week,feature=key,downloads=current,focus=topic,recent=(history+[key])[-4:]))+'\n')
    print('Qwen selected:',key)
else: print('Edition already built')
