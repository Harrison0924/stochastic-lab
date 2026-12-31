"""Bounded discrete educational models. No source text or arbitrary operators."""
from itertools import product
import logging
import numpy as np
from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record

PREFIX="studio52/"
LIMIT=20


def check(ok, message="Check the model dimensions, states and weights."):
    if not ok:
        raise ValidationError({"error":message})


def index(x,n):
    return type(x) is int and 0<=x<n


def label(s):
    return isinstance(s,str) and 1<=len(s)<=24 and s.isprintable() and s==s.strip()


def validate(m):
    check(type(m) is dict and type(m.get("version")) is int and m["version"]==1 and index(m.get("seed"),1000000))
    common={"version","kind","seed"}
    kind=m.get("kind")
    if kind=="circuit":
        check(set(m)==common|{"initial","gates"} and index(m["initial"],4))
        gates=m["gates"]
        check(type(gates) is list and 1<=len(gates)<=5)
        for g in gates:
            check(type(g) is dict and set(g)=={"name","wire","p"} and g["name"] in ("PNOT","PSWAP","PCNOT"))
            check(index(g["wire"],2) and type(g["p"]) in (int,float) and .01<=g["p"]<=.99)
        return
    check(kind in ("bayes","factor") and set(m)==common|{"vars","given","tables"})
    nodes,fs,e=m["vars"],m["tables"],m["given"]
    check(type(nodes) is list and 1<=len(nodes)<=4)
    n=len(nodes)
    check(type(fs) is list and len(fs)<=6 and (kind=="factor" or len(fs)==n))
    check(type(e) is list and len(e)==n)
    ds=[]
    for v,j in zip(nodes,e):
        check(type(v) is dict and set(v)=={"name","states"} and label(v["name"]))
        s=v["states"]
        check(type(s) is list and 2<=len(s)<=3 and all(label(t) for t in s) and len(set(s))==len(s))
        ds.append(len(s))
        check(type(j) is int and -1<=j<len(s))
    check(len({v["name"] for v in nodes})==n)
    for i,f in enumerate(fs):
        check(type(f) is dict and set(f)=={"scope","values"})
        ids,a=f["scope"],f["values"]
        check(type(ids) is list and 1<=len(ids)<=3 and all(index(k,n) for k in ids) and len(set(ids))==len(ids))
        check(type(a) is list and len(a)==np.prod([ds[k] for k in ids]))
        check(all(type(x) in (int,float) and (x==0 or .0001<=x<=100) for x in a))
        if kind=="bayes":
            check(ids[-1]==i and all(x<=1 for x in a))
            check(all(abs(sum(a[t:t+ds[i]])-1)<1e-9 for t in range(0,len(a),ds[i])),"Each conditional row must sum to one.")
    if kind=="bayes":
        def visit(i,path):
            check(i not in path,"A directed cycle is not a Bayesian network.")
            for j in fs[i]["scope"][:-1]:
                visit(j,path+[i])
        for i in range(n):
            visit(i,[])


def numbers(m):
    """One fixed native input shape for all supported network sizes."""
    dims=[len(v["states"]) for v in m["vars"]]
    weights=np.ones((81,6))
    accept=np.zeros(81)
    for k,x in enumerate(product(*(range(d) for d in dims))):
        accept[k]=all(j==-1 or j==s for j,s in zip(m["given"],x))
        for i,f in enumerate(m["tables"]):
            offset=0
            for v in f["scope"]:
                offset=offset*dims[v]+x[v]
            weights[k,i]=f["values"][offset]
    return weights,accept,k+1


def transitions(m):
    ts=np.tile(np.eye(4),(5,1,1))
    for i,g in enumerate(m["gates"]):
        p=g["p"]
        for j in range(4):
            x=list(divmod(j,2))
            t=g["wire"]
            if g["name"]=="PSWAP":
                x.reverse()
            elif g["name"]=="PNOT":
                x[t]^=1
            else:
                x[1-t]^=x[t]
            ts[i,j,j]-=p
            ts[i,j,2*x[0]+x[1]]+=p
    return ts


def native_circuit(m):
    import jax
    import jax.numpy as jnp
    from torx.psc import DiscretePCircuit, BranchingSimulator, PNOT, PSWAP, PCNOT
    gates=m["gates"]
    # A lone PNOT wire has a one-bit state space. Carry the idle bit through unchanged.
    one=all(g["name"]=="PNOT" and g["wire"]==gates[0]["wire"] for g in gates)
    wiring=[]
    params=[]
    for g in gates:
        t,p=g["wire"],g["p"]
        wiring.append(PNOT(0 if one else t) if g["name"]=="PNOT" else
                      PSWAP([0,1]) if g["name"]=="PSWAP" else PCNOT([t,1-t]))
        params.append(jnp.array([jnp.log(p/(1-p))]))
    sim=BranchingSimulator(num_samples=1024)
    c=sim.build_circuit(DiscretePCircuit(wiring),params)
    bits=divmod(m["initial"],2)
    start=jnp.array([bits[t]] if one else bits,dtype=jnp.int32)
    out=np.asarray(sim.sample(c,start,jax.random.key(m["seed"])))
    if one:
        states=out[:,0]*(2-t)+bits[1-t]*(1+t)
    else:
        states=2*out[:,0]+out[:,1]
    return np.bincount(states,minlength=4)/1024


def compute(m,engine):
    if engine=="Torx":
        return native_circuit(m)
    if engine=="JAX":
        import jax.numpy as xp
    else:
        xp=np
    if m["kind"]=="circuit":
        x=xp.asarray(np.eye(4)[m["initial"]])
        for t in xp.asarray(transitions(m)):
            x=x@t
        return np.asarray(x)
    w,a,n=numbers(m)
    scores=xp.prod(xp.asarray(w),axis=1)*xp.asarray(a)
    total=xp.sum(scores)
    check(float(total)>0,"The selected evidence has zero weight. Clear an observation or change a table.")
    return np.asarray(scores/total)[:n]


def studio(request,slot):
    if request.method=="GET":
        saved=Record.objects.filter(name__startswith=PREFIX).order_by("pk")
        return JsonResponse({"saved":[r.data for r in saved]})
    d=request.data
    check(type(d) is dict)
    m=d.get("model")
    validate(m)
    if set(d)=={"model","title","parent"}:
        title,parent=d["title"],d["parent"]
        check(label(title) and (parent is None or label(parent)))
        if parent is not None:
            check(Record.objects.filter(data__title=parent,name__startswith=PREFIX).exists())
        # Finite slots also enforce the bound for concurrent saves.
        rows=Record.objects.filter(name__startswith=PREFIX)
        i=rows.count()
        check(i<LIMIT,"All 20 snapshot slots are in use.")
        check(not rows.filter(data__title=title).exists(),"Choose a new snapshot name.")
        _,ok=Record.objects.get_or_create(name=PREFIX+str(i),defaults={"data":d})
        if not ok:
            return JsonResponse({"error":"A snapshot was just added. Refresh the shelf and retry."},status=409)
        return JsonResponse(d)
    check(set(d)=={"model","engine"} and d["engine"] in ("JAX","NumPy","Torx"))
    engine=d["engine"]
    check(engine!="Torx" or m["kind"]=="circuit")
    if not slot.acquire(blocking=False):
        return JsonResponse({"error":"Engine busy. Retry after the current calculation."},status=429)
    try:
        y=compute(m,engine)
        return JsonResponse(dict(engine=engine,result=y.tolist(),samples=1024 if engine=="Torx" else 0),json_dumps_params={"allow_nan":False})
    except ValidationError:
        raise
    except Exception:
        logging.getLogger(__name__).exception("Studio engine %s failed",engine)
        return JsonResponse({"error":engine+" unavailable. Browser calculations remain available."},status=503)
    finally:
        slot.release()
