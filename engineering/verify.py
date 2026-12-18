"""Parse numeric Studio experiments as data. Never execute generated source."""
import ast,math,re,operator
ops={ast.Add:('+',operator.add),ast.Sub:('-',operator.sub),ast.Mult:('*',operator.mul),ast.Div:('/',operator.truediv)}
def require(value):
    if not value:raise ValueError('invalid experiment')
def number(x):
    require(type(x) in [int,float] and math.isfinite(x) and abs(x)<=1e10)
    return x
def verify(data):
    names=list(data['inputs'])
    require(2<=len(names)<=6)
    for k in names:require(re.fullmatch('[a-z][a-z_]{0,29}',k))
    labels=[data[k] for k in ('title','output')]
    for s in labels:require(re.fullmatch('[a-zA-Z][A-Za-z0-9 ()_-]{1,68}',s))
    require(not re.search('password|bank|card|token|account|diagnos|dose|patient|health|invest|mortgage|loan|weapon|explos|drug|medic|chemical|tax|profit|betting|gambl|calorie|weight loss|safety|guarantee|crypto|electric|structural|pressure|blood|insulin|prescri|email|phone|address|secret|payment|credit', ' '.join(names+labels),re.I))
    expr=data['formula']
    require(len(expr)<240)
    root=ast.parse(expr.strip(),mode='eval').body
    def walk(n,args,d=0):
        require(d<10)
        if type(n)==ast.Name:return n.id,number(args[names.index(n.id)])
        if type(n)==ast.Constant:return number(n.value),n.value
        require(type(n)==ast.BinOp and type(n.op) in ops)
        a,x=walk(n.left,args,d+1);b,y=walk(n.right,args,d+1)
        sym,fn=ops[type(n.op)]
        return [sym,a,b],number(fn(x,y))
    defaults=list(data['inputs'].values())
    tree,initial=walk(root,defaults)
    for i in range(len(names)):
        changed=defaults.copy();changed[i]+=1
        require(walk(root,changed)[1]!=initial)
    cases=data['tests']
    require(3<=len(cases)<=8)
    seen=set()
    for inputs,out in cases:
        require(len(inputs)==len(names))
        seen.add(tuple(inputs))
        require(math.isclose(walk(root,inputs)[1],number(out),rel_tol=1e-7,abs_tol=1e-7))
    require(len(seen)>=3)
    return dict(title=labels[0],output=labels[1],inputs=data['inputs'],tree=tree,example=initial)

def signature(tree):
    # Ignore variable names but preserve repeated-use relationships.
    import itertools
    names=set()
    def collect(t):
        if isinstance(t,str):names.add(t)
        elif isinstance(t,list):collect(t[1]);collect(t[2])
    collect(tree)
    def render(t,lookup):
        if isinstance(t,str):return lookup[t]
        if not isinstance(t,list):return str(t)
        op=t[0]
        def terms(node):
            if op in ('+','*') and isinstance(node,list) and node[0]==op:
                return terms(node[1])+terms(node[2])
            return [render(node,lookup)]
        parts=terms(t[1])+terms(t[2])
        if op in ('+','*'):parts.sort()
        return '('+op.join(parts)+')'
    return min(render(tree,dict(zip(names,perm))) for perm in itertools.permutations('abcdef'[:len(names)]))
