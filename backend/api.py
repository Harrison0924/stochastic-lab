import re,threading,logging

native_slot = threading.BoundedSemaphore(1)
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

# Browser labs never execute on the server. Validate saved settings before
# distributing them to another browser, including all loop bounds.
ACTIVITIES = dict(vector=1, probability=3, monte=3, bayes=3, markov=4,
                  sampling=4, playground=5, builder=4, energy=5, budget=4)


def validate_pair(scope, config):
    if scope in registry:
        validate(scope, config)
        return
    lab, sep, index = scope.partition("-")
    check(sep and index.isdigit() and int(index) < ACTIVITIES.get(lab, 0))
    tab = int(index)
    if lab == "playground":
        validate(("arrays", "batches", "autodiff", "compiled", "keys")[tab], config)
        return
    fields = {"seed": (0, 2147483647)}
    if lab == "sampling":
        if tab in (0, 3):
            fields["wait"] = (0, .95)
        if tab in (1, 2):
            fields["weight"] = (1, 20)
        if tab == 3:
            fields["burn"] = (0, 350)
    elif lab == "builder":
        fields["initial"] = (0, 3)
        config = config.copy()
        gates = config.pop("gates", None)
        check(isinstance(gates, list) and 1 <= len(gates) <= 8)
        for gate in gates:
            check(isinstance(gate, list) and len(gate) == 2 and
                  gate[0] in ("PNOT", "PSWAP", "PCNOT") and number(gate[1], 0, 1))
    elif lab == "energy":
        fields.update(trials=(1, 100), iterations=(10, 300))
        if tab:
            fields["temperature"] = (.05, 5)
        if tab < 3:
            fields["start"] = (-1.5, 1.5)
        else:
            fields["bits"] = (0, 15)
    elif lab == "budget":
        fields["deadline"] = (1, 99)
        if tab:
            fields["n"] = (200, 10000)
        if tab == 3:
            fields["budget"] = (10000, 100000)
    else:
        check(False)
    check(config.keys() == fields.keys())
    for key, bounds in fields.items():
        check(number(config[key], *bounds))
        if key not in ("temperature", "start", "wait"):
            check(type(config[key]) is int)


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
    if request.method == "POST":
        length = request.META.get("CONTENT_LENGTH", "")
        check(isinstance(length, str) and re.fullmatch(r"[0-9]{1,6}", length) and int(length) < 16000)
    if section=="studio":
        from studio import studio
        return studio(request,native_slot)
    if section=="challenges":
        from challenges import challenges
        return challenges(request)
    if section=="practice":
        from practice import practice
        return practice(request)
    if section in ("weather", "weather-native"):
        from weather import notebook, native
        return notebook(request) if section=="weather" else native(request,native_slot)
    if section=="equipment":
        from equipment import versions
        return versions(request)
    if section=="equipment-compute":
        from equipment import compute
        return compute(request,native_slot)
    if section=="readiness":
        from readiness import readiness
        return readiness(request,native_slot)
    if section=="learning":
        from station import learning
        return learning(request)
    if section=="station-benchmark":
        from station import benchmark, valid
        check(request.method=="POST" and 0<int(request.META.get("CONTENT_LENGTH") or 0)<1024)
        check(isinstance(request.data,dict))
        plan,size=request.data.get("plan"),request.data.get("size")
        check(valid(plan,5) and type(size) is int and size in (200,1000,10000))
        if not native_slot.acquire(timeout=3):
            return JsonResponse({"error":"Native engine busy"},status=429)
        try:
            return JsonResponse(benchmark(plan,size))
        except Exception:
            logging.getLogger(__name__).exception("Station benchmark failed")
            return JsonResponse({"error":"Native comparison unavailable. Check JAX and numerical agreement."},status=503)
        finally:
            native_slot.release()
    if section=="station":
        from station import notebook
        return notebook(request)
    sync=request.lab_sync
    if section=="achievements":
        if not sync:
            return JsonResponse({"error":"Sync disabled"},status=403)
        if request.method=="GET":
            response=JsonResponse({r.name[5:]:r.data for r in Record.objects.filter(name__startswith="sync/").order_by("pk")})
            response["Cache-Control"]="private, no-store"
            return response
        check(0<int(request.META.get("CONTENT_LENGTH") or 0)<16000)
        d=request.data
        check(isinstance(d,dict))
        key,value=d.get("key"),d.get("value")
        check(isinstance(key,str) and len(key)<=85 and isinstance(value,str))
        if key in ("academy:last","stochastic:resume"):
            check(re.fullmatch(r"/[a-z_]+(?:\?stage=(?:understand|visualize|calculate|compare|apply)|-lab(?:\?activity=[1-5](?:&mode=sandbox)?)?)?",value))
            Record.objects.update_or_create(name="sync/"+key,defaults={"data":value})
            return JsonResponse({"ok":True})
        goal=re.fullmatch(r"lab-goal:([a-z]+)-activity-([0-4])",key)
        if goal:
            check(value=="1" and int(goal[2])<ACTIVITIES.get(goal[1],0))
        else:
            check(re.fullmatch(r"academy:pair:[a-z_]+(?:-[0-4])?/[0-9a-f-]{36}",key))
            try:
                pair=json.loads(value)
            except ValueError:
                raise ValidationError("Invalid comparison")
            check(isinstance(pair,dict) and isinstance(pair.get("name"),str) and len(pair["name"])<=50)
            configs=pair.get("value")
            check(isinstance(configs,list) and len(configs)==2 and all(isinstance(c,dict) for c in configs))
            lesson=key.split(":")[2].split("/")[0]
            for config in configs:validate_pair(lesson,config)
        Record.objects.get_or_create(name="sync/"+key,defaults={"data":value})
        return JsonResponse({"ok":True})
    if section=="health":
        return JsonResponse(instance)
    if section in ("lessons","experiments"):
        try: version=importlib.metadata.version("extro-torx")
        except importlib.metadata.PackageNotFoundError: version=None
        return JsonResponse(dict(sync=sync,lessons=lessons,archive=archive,torx=version))
    check(section in ("runs","progress","scenarios"))
    if request.method=="GET":
        check(section!="runs")
        return JsonResponse({r.name.split("/",1)[1]:r.data for r in Record.objects.filter(name__startswith=section+"/")})
    check(int(request.META.get("CONTENT_LENGTH") or 0)<16000)
    d=request.data
    check(isinstance(d,dict))
    if section=="progress":
        # A stale bookmark edit must preserve a completion earned on another device.
        bit=d.pop("_bit",None)
        if bit is not None:
            check(type(bit)==int and bit in (1,2) and len(d)==1)
            key,value=next(iter(d.items()))
            check(key in registry and type(value)==int and 0<=value<=3)
            record,_=Record.objects.get_or_create(name="progress/"+key,defaults={"data":0})
            for _ in range(4):
                merged=(int(record.data)&~bit)|(value&bit)
                if Record.objects.filter(pk=record.pk,data=record.data).update(data=merged):
                    return JsonResponse({"ok":True,"value":merged})
                record.refresh_from_db()
            return JsonResponse({"error":"Retry progress change"},status=409)
        check(all(k in registry or k=="dark" for k in d) and all(type(v)==bool or type(v)==int and 0<=v<=3 for v in d.values()))
        for k,v in d.items(): Record.objects.update_or_create(name=section+"/"+k,defaults=dict(data=v))
    else:
        key,c=d.get("lesson"),d.get("config")
        validate(key,c)
        if section=="runs":
            native=c.get("engine")=="Torx" or key in academy.NATIVE or key in academy.JAX_IDS or key=="benchmark"
            if native and not native_slot.acquire(timeout=3):
                return JsonResponse({"error":"The native engine is busy. Wait a moment and run again."},status=429)
            try:
                return JsonResponse(run(key,c),json_dumps_params=dict(default=encode,allow_nan=False))
            except Exception:
                logging.getLogger(__name__).exception("Lesson execution failed for %s",key)
                return JsonResponse({"error":registry[key]["engineName"]+" could not finish. Check the engine installation or retry with smaller inputs."},status=503)
            finally:
                if native:native_slot.release()
        name=d.get("name")
        check(type(name)==str and 0<len(name.strip())<=60)
        Record.objects.update_or_create(name=section+"/"+name,defaults=dict(data=dict(lesson=key,config=c)))
    return JsonResponse({"ok":True})

dist=BASE.parent/"frontend/dist"
urlpatterns=[path("api/v1/<str:section>",api),re_path(r"^(?P<path>assets/.*)$",serve,{"document_root":dist}),path("",serve,{"document_root":dist,"path":"index.html"})]
