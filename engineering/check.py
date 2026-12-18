from verify import verify
import json,pathlib
good=json.loads(pathlib.Path('engineering/sample.json').read_text())
assert verify(good)['example']==100
for expr in ['length*width','length+width+depth','__import__("os")','length**width','length / 0','width*depth*length+0.1']:
    try:verify(dict(good,formula=expr))
    except (ValueError,ZeroDivisionError):continue
    raise AssertionError(expr)
print('Validation regressions passed')
from verify import signature
volume=signature(verify(good)['tree'])
assert volume==signature(['*','height',['*','width','length']])
assert volume!=signature(['+','height',['*','width','length']])
