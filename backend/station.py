"""Versioned owner notebook. Results are derived from these inputs and fixed seeds."""
from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record

FIELDS = dict(uptime=(90,96), route=range(3), load=(4,5), deadline=(7,8), groups=range(16),
              days=range(1,6), n=(100,625,1600,2500), reason=(-1,0,1,2), seen=range(8))


STAGES = [
    dict(sampler=(1,2), burn=(0,50,200)),
    dict(budget=(1000,10000), engine=range(4), warmUs=range(10**9), firstUs=range(10**9),
         setupUs=range(10**9), wins=range(10001)),
    dict(inspect=(0,1), reserve=range(10001)),
    dict(signal=(1,), sail=(1,2,3), boat=range(3), trials=(1000,10000),
         strategy=(0,1), confidence=(1,), limit=(1,2)),
]


def valid(plan, stage):
    fields = FIELDS.copy()
    for extra in STAGES[:max(0, stage-4)]:
        fields.update(extra)
    return isinstance(plan,dict) and plan.keys()==fields.keys() and all(
        type(plan[k]) is int and plan[k] in allowed for k,allowed in fields.items())


def notebook(request):
    record, _ = Record.objects.get_or_create(name="station/v1", defaults={"data":{"revision":0,"plans":[]}})
    if request.method == "GET":
        return JsonResponse(record.data)
    if not 0 < int(request.META.get("CONTENT_LENGTH") or 0) < 12000:
        raise ValidationError("Invalid size")
    body = request.data
    if not isinstance(body, dict) or type(body.get("revision")) is not int:
        raise ValidationError("Invalid revision")
    plans = body.get("plans")
    if not isinstance(plans,list) or not 1 <= len(plans) <= 9:
        raise ValidationError("Invalid notebook")
    alternate = body.get("alternate", [])
    if not isinstance(alternate, list) or len(alternate)>9:
        raise ValidationError("Invalid comparison")
    for path in (plans, alternate):
        if not all(valid(plan,i) for i,plan in enumerate(path)):
            raise ValidationError("Invalid plan")
    revision = body["revision"]
    data = dict(revision=revision+1,plans=plans,alternate=alternate)
    if not Record.objects.filter(pk=record.pk,data__revision=revision).update(data=data):
        return JsonResponse({"error":"Another device saved changes. Reload before continuing."}, status=409)
    return JsonResponse(data)


def benchmark(plan, size):
    """Time event classification on identical, pre-generated float32 observations."""
    import numpy as np
    try:
        import jax
        import jax.numpy as jnp
    except ImportError:
        jax = None
    from time import perf_counter
    from statistics import median

    p = 16/24
    for _ in range(plan["days"]):
        p = .1*(1-p)+.6*p
    up = plan["uptime"]/100 + np.linspace(-.08,.03,9)
    alarm = (1-up[:,None])*np.linspace(.5,1,9)
    weights = alarm**3*(1-alarm)**17
    uptime = float(np.average(up,weights=weights.sum(axis=1)))
    route, deadline = plan["route"], plan["deadline"]
    fast, slow = [(10,11),(8,9),(7,7)][route]
    storm_share = ((fast <= deadline)+(slow <= deadline))/2
    coverage = 1. if plan["load"] == 5 else .9
    x = np.random.default_rng(71).random((size,4), dtype=np.float32)


    def event(row):
        return ((row[0] >= p) | (row[1] < storm_share)) & (row[2] < uptime) & (row[3] < coverage)

    def vector(rows):
        return jnp.sum(jax.vmap(event)(rows))

    def measure(call):
        def timed():
            start = perf_counter()
            value = call()
            if hasattr(value, "block_until_ready"):
                value.block_until_ready()
            return (perf_counter()-start)*1000, int(value)
        first, count = timed()
        times = [timed()[0] for _ in range(7)]
        return dict(first=first, warm=median(times), count=count)

    runs = {
        "Python":measure(lambda:sum(int(event(row)) for row in x)),
        "NumPy":measure(lambda:np.sum(event(x.T))),

    }
    if jax is None:
        return dict(runs=runs,trace=0,compile=0,platform="JAX unavailable")
    device = jax.device_put(x).block_until_ready()
    runs["JAX vmap"] = measure(lambda:vector(device))
    start = perf_counter()
    lowered = jax.jit(vector).lower(device)
    trace = (perf_counter()-start)*1000
    start = perf_counter()
    compiled = lowered.compile()
    compile_ms = (perf_counter()-start)*1000
    runs["JAX JIT"] = measure(lambda:compiled(device))
    if len({r["count"] for r in runs.values()}) != 1:
        raise ValueError("Inconsistent counts")
    return dict(runs=runs,trace=trace,compile=compile_ms,platform=jax.default_backend())

CHAPTERS = ("foundations","distributions","conditioning","inference","processes","simulation",
            "chains","energy","compute","circuits","decisions","capstone")


def learning(request):
    """Independent, monotone owner milestones keep concurrent device writes additive."""
    if request.method == "POST":
        if not 0 < int(request.META.get("CONTENT_LENGTH") or 0) < 1024:
            raise ValidationError("Invalid learning event")
        body = request.data
        if not isinstance(body,dict) or body.get("id") not in CHAPTERS or body.get("event") not in ("visited","applied","transfer"):
            raise ValidationError("Unknown milestone")
        key = "learn4/"+body["id"]+"/"+body["event"]
        note = body.get("note","")
        if not isinstance(note,str) or len(note)>280 or note and body["event"]!="applied":
            raise ValidationError("Invalid observation")
        if note:
            Record.objects.update_or_create(name=key,defaults={"data":note})
        else:
            Record.objects.get_or_create(name=key,defaults={"data":1})
        # A separate cursor lets the owner revisit an earlier chapter.
        Record.objects.update_or_create(name="learn4-cursor",defaults={"data":body["id"]})
    rows = list(Record.objects.filter(name__startswith="learn4/").values_list("name","data"))
    cursor = Record.objects.filter(name="learn4-cursor").values_list("data",flat=True).first()
    from practice import progress
    return JsonResponse({"events":[k[7:] for k,_ in rows],"cursor":cursor,"practice":progress(),
                         "notes":{k.split("/")[1]:v for k,v in rows if isinstance(v,str)}})
