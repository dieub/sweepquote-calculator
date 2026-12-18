from bench import gen,bench,os
model=os.environ['MODEL']
prompt="""Invent a useful new offline tool for SweepQuote Studio in an overlooked occupation. Choose any market. Avoid volume formulas, gardening, cleaning and prior projects. Use lowercase variable names including measurement units. No regulated, medical, financial or safety advice. Implement an original simple computation for a real task. Output a JSON object with title, inputs (object mapping lowercase variable names to numeric defaults), formula (arithmetic expression with only + - / * and parentheses using every variable), output (short descriptive label with units), tests (array of three pairs, each a list of input numbers in order followed by the expected number, like [[[2,3],6],[[4,5],20],[[6,7],42]]). No code fences or commentary."""
from verify import verify,signature
from pathlib import Path
import datetime,json
path=Path('experiments.json')
previous=json.loads(path.read_text())
prompt+=' Avoid these existing tools: '+', '.join(x['title'] for x in previous)+'. Use small integer examples to make checking easy. Build number '+str(datetime.date.today().toordinal())
for index in range(2):
    raw='{'+gen(model,prompt+' Candidate '+str(index+1),'{',650)
    try:
        app=verify(json.loads(raw.split('`')[0]))
    except (ValueError,TypeError,IndexError,KeyError,SyntaxError,ArithmeticError,RecursionError):
        print('Candidate rejected. No publication.')
        continue
    if any(signature(x["tree"])==signature(app["tree"]) or x['title']==app['title'] for x in previous):continue
    path.write_text(json.dumps([app]+previous[:4],indent=2)+'\n')
    print('Verified experimental calculation')
    break
else:print('Existing tools retained')
