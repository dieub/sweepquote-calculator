"""Build printable test tile layouts from checked model-written Python."""
import ast,json,pathlib,os
from bench import gen
def validate(code):
    tree=ast.parse(code)
    class Normalize(ast.NodeTransformer):
        def visit_AugAssign(self,n):
            assert type(n.target)==ast.Name
            return ast.Assign([n.target],ast.BinOp(ast.Name(n.target.id,ast.Load()),n.op,n.value))
    tree=Normalize().visit(tree)
    fn,=tree.body
    assert type(fn)==ast.FunctionDef and fn.name=='tiles' and not fn.decorator_list and not fn.returns
    assert [x.arg for x in fn.args.args]==['rows','cols']
    assert not(fn.args.vararg or fn.args.kwarg or fn.args.defaults or fn.args.kwonlyargs)
    for n in ast.walk(tree):
        assert type(n) in (ast.Module,ast.FunctionDef,ast.arguments,ast.arg,ast.Assign,ast.List,ast.Name,ast.Load,ast.Store,ast.Return,ast.For,ast.Call,ast.Expr,ast.Attribute,ast.BinOp,ast.Add,ast.Sub,ast.Mult,ast.Constant,ast.Tuple)
        if type(n)==ast.Name:assert n.id.replace('_','').isalnum() and len(n.id)<=15
        if type(n)==ast.Constant:assert type(n.value)==int and n.value in (0,1)
        if type(n)==ast.Attribute:assert n.attr=='append' and type(n.value)==ast.Name
        if type(n)==ast.Call:
            assert (type(n.func)==ast.Name and n.func.id=='range') or type(n.func)==ast.Attribute
        if type(n)==ast.For:
            assert type(n.iter)==ast.Call and type(n.iter.func)==ast.Name and n.iter.func.id=='range'
            assert len(n.iter.args)==1 and type(n.iter.args[0])==ast.Name and n.iter.args[0].id in ('rows','cols')
    assert sum(type(x)==ast.For for x in ast.walk(tree))==2
    assert len(list(ast.walk(tree)))<=100
    # Interpret only the restricted statements. No exec, eval or external access.
    def run(r,c):
        env={'rows':r,'cols':c}
        def value(x):
            if type(x)==ast.Name:return env[x.id]
            if type(x)==ast.Constant:return x.value
            if type(x)==ast.List and not x.elts:return []
            if type(x) in (ast.List,ast.Tuple):return [value(y) for y in x.elts]
            if type(x)==ast.BinOp:
                a,b=value(x.left),value(x.right)
                assert type(a)==type(b)==int and max(abs(a),abs(b))<10000
                return a+b if type(x.op)==ast.Add else a-b if type(x.op)==ast.Sub else a*b
            raise ValueError()
        def block(stmts):
            for x in stmts:
                if type(x)==ast.Assign:
                    dest,=x.targets
                    assert dest.id not in ('rows','cols','range')
                    env[dest.id]=value(x.value)
                elif type(x)==ast.For:
                    assert not x.orelse and x.target.id not in ('rows','cols','range')
                    for i in range(value(x.iter.args[0])):
                        env[x.target.id]=i;block(x.body)
                elif type(x)==ast.Expr:
                    call=x.value
                    assert type(call)==ast.Call and type(call.func)==ast.Attribute and not call.keywords
                    arg,=call.args
                    row=value(arg)
                    assert type(row)==list and len(row)==3 and all(type(y)==int for y in row)
                    value(call.func.value).append(row)
                else:raise ValueError()
        block(fn.body[:-1])
        assert type(fn.body[-1])==ast.Return
        result=value(fn.body[-1].value)
        expected=[[i//c+1,i%c+1,i+1] for i in range(r*c)]
        assert result==expected
        return result
    return {str(c):run(12,c) for c in range(1,9)}
if __name__=='__main__':
    for extra in ['Use a running counter starting at one.','Use row times cols plus column plus one.']:
        prompt='Implement tiles(rows, cols) for a printable pottery test tile label grid. Python only. No comments or docstrings. Start with an empty list. Use exactly two nested for loops over range(rows) and range(cols). Append a tuple (one based row number, one based column number, one based serial) for each cell in row major order. Return the list. '+extra
        code='def tiles(rows, cols):\n    '+gen(os.environ['MODEL'],prompt,'```python\ndef tiles(rows, cols):\n',230).split('```')[0].strip()
        import re
        match=re.search(r'(?m)^    return [a-zA-Z_0-9]+ *$',code)
        if match:code=code[:match.end()]
        try:layouts=validate(code)
        except Exception as e:
            print('Rejected',type(e).__name__,ascii(code)[:650]);continue
        pathlib.Path('tiles.json').write_text(json.dumps(layouts)+'\n')
        print('Verified 432 grid positions',code)
        break
    else:raise ValueError('No valid algorithm, publication blocked')
