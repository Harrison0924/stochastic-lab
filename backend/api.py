import inspect,json,math,time,importlib.metadata
import numpy as np
from django.urls import path,re_path
from django.views.static import serve
from django.http import JsonResponse
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from lab.models import Record
from settings import BASE
from catalog import lessons,archive
import academy,experiments
registry={**lessons,**archive}
import models_math as m
import engines
import os
instance = {"pid":os.getpid(),"instance":os.getenv("LAB_INSTANCE","")}

def check(ok,msg="Invalid configuration"):
    if not ok: raise ValidationError({"error":msg})

def number(x,a,b):
    return type(x) in (int,float) and a<=x<=b

def validate(key,c):
    check(isinstance(key,str) and key in registry and isinstance(c,dict))
    if key=="vectors":c.setdefault("w2",1)
    spec=registry[key]
    if key=="gates_lab":
        c.setdefault("initial",2)  # Scenarios saved before input selection.
        check(type(c["initial"])==int and 0<=c["initial"]<=3,"Input must encode two bits")
    check(c.keys()==spec["defaults"].keys())
    for k,(_,a,b,step) in spec["fields"].items():
        check(number(c[k],a,b) and (step!=1 or type(c[k])==int),f"{k} must be between {a} and {b}")
    check(c.get("engine","NumPy") in ("NumPy","Torx"))
    if "matrix" in c:
        M=c["matrix"]
        check(type(M)==list and len(M)==3 and all(type(r)==list and len(r)==3 and all(number(v,0,1) for v in r) for r in M))
        check(min(map(sum,zip(*M)))>0,"Each column needs positive weight")
    if "gates" in c:
        g=c["gates"]
        check(type(g)==list and 1<=len(g)<=8 and all(type(r)==list and len(r)==2 and r[0] in ("PNOT","PSWAP","PCNOT") and number(r[1],.001,.999) for r in g),"Choose 1–8 binary gates with probabilities .001–.999")

def run(key,c):
    validate(key,c)
    if registry[key].get("new"):
        return academy_run(key,c)
    args=c.copy()
    if key in ("mc","hybrid","space"):
        args["mode"]=key
        fn=m.paths
    else: fn=getattr(m,key)
    if "engine" not in args or key=="ising":args.pop("seed")
    start=time.perf_counter()
    charts,stats=fn(np.random.default_rng(c["seed"]),**args)
    ms=(time.perf_counter()-start)*1000
    code="import numpy as np\nfrom math import comb, erf\nfrom time import perf_counter\n"
    if "engine" in args: code+=inspect.getsource(engines)
    code+=inspect.getsource(m.chart)+"\n"+inspect.getsource(fn)+f"\ncharts, stats = {fn.__name__}(np.random.default_rng({c['seed']}), **{args!r})\nprint(stats)"
    return dict(config=c,lesson=key,backend=(("Torx + JAX + Python + NumPy" if c["engine"]=="Torx" else "Python + NumPy") if key=="benchmark" else c.get("engine","NumPy"))+(" matrix + NumPy draws" if key=="ising" else ""),ms=ms,charts=charts,stats=stats,code=code,units=[x["title"] for x in charts],warnings=["Synthetic only. No operational use."] if key=="space" else [])

def academy_run(key,c):
    fn=experiments.binary if key in academy.GATES else getattr(experiments,key)
    args=c.copy()
    if key in academy.GATES:args["gate"]=academy.GATES[key][0]
    prefix=""
    if "rng" in inspect.signature(fn).parameters:
        seed=args.pop("seed")
        prefix=f"np.random.default_rng({seed}), "
    start=time.perf_counter()
    charts,stats=fn(*([np.random.default_rng(seed)] if prefix else []),**args)
    elapsed=(time.perf_counter()-start)*1000
    code=("import os\nos.environ.setdefault('JAX_PLATFORMS','cpu')\nimport numpy as np\nfrom time import perf_counter\n\n"
          +inspect.getsource(experiments.graph)+"\n"+inspect.getsource(fn)
          +f"\ncharts, stats = {fn.__name__}({prefix}**{args!r})\nprint(stats)")
    return dict(config=c,lesson=key,backend=registry[key]["engineName"],ms=elapsed,
                charts=charts,stats=stats,code=code,units=[p["title"] for p in charts],
                warnings=["Synthetic educational model only"] if key=="atmosphere" else [])

def encode(x):
    return list(x) if isinstance(x,range) else x.tolist()

@api_view(["GET","POST"])
def api(request,section):
    if section=="health":
        return JsonResponse(instance)
    if section in ("lessons","experiments"):
        try: version=importlib.metadata.version("extro-torx")
        except importlib.metadata.PackageNotFoundError: version=None
        return JsonResponse(dict(lessons=lessons,archive=archive,torx=version))
    check(section in ("runs","progress","scenarios"))
    if request.method=="GET":
        check(section!="runs")
        return JsonResponse({r.name.split("/",1)[1]:r.data for r in Record.objects.filter(name__startswith=section+"/")})
    check(int(request.META.get("CONTENT_LENGTH") or 0)<16000)
    d=request.data
    check(isinstance(d,dict))
    if section=="progress":
        check(all(k in registry or k=="dark" for k in d) and all(type(v)==bool or type(v)==int and 0<=v<=3 for v in d.values()))
        for k,v in d.items(): Record.objects.update_or_create(name=section+"/"+k,defaults=dict(data=v))
    else:
        key,c=d.get("lesson"),d.get("config")
        validate(key,c)
        if section=="runs":
            try:return JsonResponse(run(key,c),json_dumps_params=dict(default=encode,allow_nan=False))
            except Exception as e:
                if c.get("engine")!="Torx" and not registry[key].get("new"):raise
                return JsonResponse({"error":registry[key]["engineName"]+" execution failed. "+str(e)[:250]},status=503)
        name=d.get("name")
        check(type(name)==str and 0<len(name.strip())<=60)
        Record.objects.update_or_create(name=section+"/"+name,defaults=dict(data=dict(lesson=key,config=c)))
    return JsonResponse({"ok":True})

dist=BASE.parent/"frontend/dist"
urlpatterns=[path("api/v1/<str:section>",api),re_path(r"^(?P<path>assets/.*)$",serve,{"document_root":dist}),path("",serve,{"document_root":dist,"path":"index.html"})]
