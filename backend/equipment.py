"""Owner-only pump laboratory. Append-only branches share the existing Record table."""
from uuid import uuid4
from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record

PREFIX = 'pumps/v1/'
RANGES = dict(schema=(1,1), a=(1,99), b=(1,99), shock=(0,40), hit=(1,99), falseAlarm=(1,99),
              fail=(1,99), repair=(1,99), days=(1,10), seed=(1,999999), steps=(1,2000),
              burn=(0,1999), temp=(25,300), initial=(0,3), limit=(1,50), damage=(50,5000),
              choice=(0,3), page=(0,8))
OPTIONS = dict(source=['rates','table','grid'], sensor=['A','B','off'], signal=['alarm','quiet','none'],
               method=['Fresh','Gibbs','MH'], mode=['Guided','Free'], n=[100,500,5000])


def require(condition):
    if not condition:
        raise ValidationError({'error':'Invalid equipment configuration'})


def integer(v,lo,hi):
    return type(v) is int and lo<=v<=hi


def validate(d):
    require(isinstance(d,dict) and set(d)==set(RANGES)|set(OPTIONS)|{'counts','gates','note','grid'})
    require(all(integer(d[k],*bounds) for k,bounds in RANGES.items()))
    require(all(d[k] in values for k,values in OPTIONS.items()) and type(d['n']) is int)
    require(type(d['grid']) is bool and d['burn']<d['steps'])
    require(isinstance(d['counts'],list) and len(d['counts'])==4 and all(integer(v,1,997) for v in d['counts']))
    require(isinstance(d['gates'],list) and 1<=len(d['gates'])<=6)
    for g in d['gates']:
        require(isinstance(g,list) and len(g)==2 and g[0] in ('PNOT','PSWAP','PCNOT') and integer(g[1],1,99))
    require(isinstance(d['note'],str) and len(d['note'])<=400)


def versions(request):
    records=Record.objects.filter(name__startswith=PREFIX)
    if request.method=='GET':
        before=request.GET.get('before')
        if before:
            require(before.isdecimal() and len(before)<18)
            records=records.filter(pk__lt=int(before))
        return JsonResponse({'versions':[dict(r.data,id=r.name[len(PREFIX):],cursor=r.pk)
                                          for r in records.order_by('-pk')[:30]]})
    require(0<int(request.META.get('CONTENT_LENGTH') or 0)<4096)
    body=request.data
    require(isinstance(body,dict))
    parent=body.get('parent')
    require(parent is None or isinstance(parent,str) and len(parent)==32 and records.filter(name=PREFIX+parent).exists())
    validate(body.get('model'))
    key=uuid4().hex
    r=Record.objects.create(name=PREFIX+key,data=dict(parent=parent,model=body['model']))
    return JsonResponse(dict(r.data,id=key,cursor=r.pk))


def compute(request,slot):
    import logging
    import numpy as np
    from statistics import median
    from time import perf_counter
    require(request.method=='POST' and 0<int(request.META.get('CONTENT_LENGTH') or 0)<4096)
    d=request.data
    require(isinstance(d,dict) and integer(d.get('temp'),25,300))
    p=d.get('mass')
    require(isinstance(p,list) and len(p) in (4,81) and all(type(x) in (float,int) and 0<x<=1 for x in p)
            and abs(sum(p)-1)<1e-7)
    if not slot.acquire(blocking=False):
        return JsonResponse({'error':'Native engine busy'},status=429)
    try:
        import jax
        import jax.numpy as jnp
        energy=-np.log(np.asarray(p)).astype(np.float32)
        beta=np.float32(100/d['temp'])
        def loop():
            return np.log(sum(float(np.exp(-beta*x)) for x in energy))
        def numpy():
            return np.log(np.exp(-beta*energy).sum())
        def timed(fn):
            start=perf_counter()
            y=fn()
            if hasattr(y,'block_until_ready'):
                y.block_until_ready()
            return float(y),1000*(perf_counter()-start)
        def measure(fn):
            v,first=timed(fn)
            return dict(value=v,first=first,warm=median(timed(fn)[1] for _ in range(7)))
        with jax.default_device(jax.devices("cpu")[0]):
            x=jnp.asarray(energy).block_until_ready()
            b=jnp.asarray(beta).block_until_ready()
            def graph(t,v):
                return jnp.log(jax.vmap(lambda e:jnp.exp(-t*e))(v).sum())
            runs={'Python':measure(loop),'NumPy':measure(numpy),'JAX vmap':measure(lambda:graph(b,x))}
            start=perf_counter()
            lowered=jax.jit(graph).lower(b,x)
            trace=1000*(perf_counter()-start)
            start=perf_counter()
            compiled=lowered.compile()
            compile_ms=1000*(perf_counter()-start)
            runs['JAX JIT']=measure(lambda:compiled(b,x))
            slope=float(jax.grad(graph)(b,x))
            exact=-np.average(energy,weights=np.exp(-beta*energy))
            if not np.allclose([v['value'] for v in runs.values()],numpy(),atol=1e-5) or abs(slope-exact)>1e-5:
                raise ArithmeticError("Disagreement on log normalizer")
            return JsonResponse(dict(runs=runs,trace=trace,compile=compile_ms,slope=slope))
    except Exception:
        logging.getLogger(__name__).exception('Equipment backend failed')
        return JsonResponse({'error':'Native execution unavailable. Browser calculation still active.'},status=503)
    finally:
        slot.release()
