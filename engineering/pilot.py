from bench import gen,bench,os
model=os.environ['MODEL']
bench(model)
prompt="""Invent a useful new offline tool for SweepQuote Studio in an overlooked occupation. Choose any market. No regulated, medical, financial or safety advice. Implement an original simple computation for a real task. Output a JSON object with title, inputs (object mapping lowercase variable names to numeric defaults), formula (arithmetic expression with only + - / * and parentheses using every variable), output (short descriptive label with units), tests (array of three pairs, each a list of input numbers in order followed by the expected number, like [[[2,3],6],[[4,5],20],[[6,7],42]]). No code fences or commentary."""
raw='{'+gen(model,prompt,'{',650)
import json
print(json.dumps(raw)[:1200])
