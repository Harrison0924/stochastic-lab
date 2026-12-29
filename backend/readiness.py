"""Bounded, process-local readiness checks. No imports or compilation at startup."""
import logging
import threading
import time

from django.http import JsonResponse
from rest_framework.exceptions import ValidationError

logger = logging.getLogger(__name__)
TTL = 600
guard = threading.Lock()
cache = {}
active = {}
names = ("NumPy", "JAX", "Torx")


def exercise(name, status):
    import numpy as np
    if name == "NumPy":
        result = np.array([1/3, 2/3]) @ np.array([[.9, .1], [.4, .6]])
        if not np.allclose(result, [17/30, 13/30]):
            raise ArithmeticError("Weather propagation mismatch")
        return {"storm":float(result[1])}
    import jax
    import jax.numpy as jnp
    cpu = jax.devices("cpu")[0]
    with jax.default_device(cpu):
        if name == "JAX":
            status("Compiling")
            def loss(x):
                return 20*x*x + 20*(1-x)**2
            value, slope = jax.jit(jax.value_and_grad(loss))(jnp.asarray(.75))
            value.block_until_ready()
            if not np.allclose([float(value),float(slope)],[12.5,20.]):
                raise ArithmeticError("Reserve gradient mismatch")
            return {"loss":float(value),"slope":float(slope),"device":"CPU"}
        import torx.psc
        from engines import torx_samples
        status("Compiling")
        draws = np.asarray(torx_samples([("PNOT",.2),("PNOT",.2)],512,43,initial=[0]))
        if draws.size != 512 or not np.isin(draws,[0,1]).all():
            raise ArithmeticError("Invalid circuit output")
        return {"ones":int(draws.sum()),"draws":512,"seed":43,"device":"CPU"}


def snapshot():
    with guard:
        return {name:active.get(name) or (cache[name][1] if name in cache and
                cache[name][0] > time.monotonic() else {"state":"Unchecked"}) for name in names}


def readiness(request, slot):
    if request.method == "GET":
        return JsonResponse(snapshot())
    if not 0 < int(request.META.get("CONTENT_LENGTH") or 0) < 128:
        raise ValidationError("Invalid probe")
    name = request.data.get("engine") if isinstance(request.data,dict) else None
    if name not in names:
        raise ValidationError("Unknown engine")
    cached = snapshot()[name]
    if cached["state"] != "Unchecked":
        return JsonResponse(cached)
    if not slot.acquire(blocking=False):
        return JsonResponse({"state":"Busy"})

    def status(state):
        with guard:
            active[name] = {"state":state}
    try:
        status("Initializing")
        try:
            result = {"state":"Available", **exercise(name,status)}
        except ModuleNotFoundError as exc:
            logger.exception("Missing module during %s readiness check",name)
            result = {"state":"Not installed" if exc.name==name.lower() else "Runtime error"}
        except Exception:
            logger.exception("Execution failed during %s readiness check",name)
            result = {"state":"Runtime error"}
        with guard:
            cache[name] = (time.monotonic()+(TTL if result["state"]=="Available" else 60),result)
        return JsonResponse(result)
    finally:
        with guard:
            active.pop(name,None)
        slot.release()
