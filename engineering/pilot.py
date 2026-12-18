from bench import gen,bench,os
model=os.environ['MODEL']
if os.environ.get('TRIAL')=='workflow_dispatch':bench(model)
prompt="""Invent a useful new offline tool for SweepQuote Studio in an overlooked occupation. Choose any market. Avoid gardening, cleaning and prior projects. Use lowercase variable names including measurement units. No regulated, medical, financial or safety advice. Implement an original simple computation for a real task. Output a JSON object with title, inputs (object mapping lowercase variable names to numeric defaults), formula (arithmetic expression with only + - / * and parentheses using every variable), output (short descriptive label with units), tests (array of three pairs, each a list of input numbers in order followed by the expected number, like [[[2,3],6],[[4,5],20],[[6,7],42]]). No code fences or commentary."""
raw='{'+gen(model,prompt,'{',650)
import json
from verify import verify
from pathlib import Path
import datetime,os
if os.environ.get('TRIAL')=='workflow_dispatch':
    source=gen(model,'Write a complete single file HTML application with dimension inputs in feet, a calculate button and JS to compute rectangular garden soil volume in cubic feet. Under 300 tokens. No external resources.','```html\n<!DOCTYPE html>',460)
    print('HTML static checks',[(x,x in source) for x in ('<input','<button','<script','</script>','</html>')])
    print('Trial snippet',json.dumps(source)[:1100])
data=json.loads(raw.split('```')[0])
app=verify(data)
path=Path('experiments.json')
previous=json.loads(path.read_text())
if any(x['tree']==app['tree'] or x['title']==app['title'] for x in previous):
    print('Duplicate ignored')
else:
    path.write_text(json.dumps([app]+previous[:4],indent=2)+'\n')
    print('Built tested preview',json.dumps(app))
