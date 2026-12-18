import os,subprocess as sp,pathlib
def gen(model,prompt,prefix,n):
    engine=pathlib.Path(os.getenv('ENGINE','/opt/sweepquote/llama-b13465'))
    text='<|im_start|>system\nYou build offline apps. Output only the requested code.<|im_end|>\n<|im_start|>user\n'+prompt+'<|im_end|>\n<|im_start|>assistant\n'+('' if 'qwen.gguf' in model else '<think>\n\n</think>\n\n')+prefix
    r=sp.run([str(engine/'llama-completion'),'-m',model,'-c','1536','-b','64','-ub','32','-t',os.getenv('THREADS','1'),'-n',str(n),'--no-display-prompt','--no-warmup','-no-cnv','--temp','0','-p',text],env={'LD_LIBRARY_PATH':str(engine),'HOME':os.getcwd()},stdin=sp.DEVNULL,stdout=sp.PIPE,stderr=sp.PIPE,timeout=420,text=True)
    if r.returncode:raise RuntimeError(r.stderr[-350:])
    return r.stdout.split('[end of text]')[0].strip()
def bench(m):
    for task in ['Total steps over days when steps is a daily count. Parameters steps, days','Total project price. Parameters minutes per unit, units produced, hourly rate, fixed fee. Names minutes, units, rate, fee','Number of hours needed given seconds per item and item count. Parameters seconds, count']:
        print(m,gen(m,task+'. Give a single Python arithmetic expression using all variable names. No explanation.','```python\ndef compute(' + ('steps, days' if 'steps' in task else 'minutes, units, rate, fee' if 'rate' in task else 'seconds, count') + '):\n    return ',32).split('\n')[0],flush=True)
if __name__=='__main__':
    for m in ['/opt/sq-invent/candidate.gguf','/opt/sweepquote/qwen.gguf']:bench(m)
