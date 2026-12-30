"""One fixed-size teaching workload. No dynamic code, user-supplied shapes or files."""
from functools import lru_cache
import logging
from math import isfinite
from statistics import median
from time import perf_counter

from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record

KEY = "weather/v1"
BOUNDS = {"stage": (1, 8), "row": (0, 23), "field": (0, 4), "other": (0, 4),
          "h": (55, 90), "pressure": (990, 1020), "tolerance": (0, 5),
          "signals": (0, 2), "seed": (0, 9999), "steps": (0, 60)}


def require(ok):
    if not ok:
        raise ValidationError({"error": "Check the weather study inputs."})


def bounded(v, lo, hi):
    return type(v) in (int, float) and lo <= v <= hi and isfinite(v)


def notebook(request):
    if request.method == "GET":
        row = Record.objects.filter(name=KEY).first()
        return JsonResponse(row.data if row else {"revision": 0})
    body = request.data
    require(isinstance(body, dict) and set(body) == {"revision", "config"})
    revision, cfg = body["revision"], body["config"]
    require(type(revision) is int and 0 <= revision < 10**9)
    # Saved forecasts predating the sensor comparison use an exact reading.
    require(isinstance(cfg, dict) and set(cfg) - {"mix"} == set(BOUNDS) | {"n", "note", "rate"})
    require(type(cfg.get("mix", False)) is bool)
    require(all(type(cfg[k]) is int and lo <= cfg[k] <= hi for k, (lo, hi) in BOUNDS.items()))
    require(type(cfg["n"]) is int and cfg["n"] in (50, 200, 1000, 10000))
    require(bounded(cfg["rate"], .1, 12) and cfg["rate"] in (.1, 1, 12))
    require(isinstance(cfg["note"], str) and len(cfg["note"]) <= 480)
    data = {"revision": revision + 1, "config": cfg}
    if not revision:
        _, saved = Record.objects.get_or_create(name=KEY, defaults={"data": data})
    else:
        saved = Record.objects.filter(name=KEY, data__revision=revision).update(data=data)
    if not saved:
        return JsonResponse({"error": "Another tab saved first. Copy your notes and reload the saved forecast."}, status=409)
    return JsonResponse(data)


@lru_cache(maxsize=1)
def compiled():
    import jax
    import jax.numpy as jnp

    def single(w, x, y):
        return jnp.logaddexp(0., jnp.dot(x, w)) - y * jnp.dot(x, w)

    def loss(w, x, y):
        return jax.vmap(single, in_axes=(None, 0, 0))(w, x, y).mean()

    signature = [jax.ShapeDtypeStruct(s, jnp.float32) for s in ((3,), (24, 3), (24,))]
    return jax.jit(jax.value_and_grad(loss)).lower(*signature).compile()


def native(request, slot):
    require(request.method == "POST")
    d = request.data
    require(isinstance(d, dict) and set(d) == {"x", "y", "w"})
    def vector(a, n, limit):
        return isinstance(a, list) and len(a) == n and all(bounded(v, -limit, limit) for v in a)
    require(vector(d["w"], 3, 100) and vector(d["y"], 24, 1) and all(y in (0, 1) for y in d["y"]))
    require(isinstance(d["x"], list) and len(d["x"]) == 24 and all(vector(row, 3, 5) for row in d["x"]))
    if not slot.acquire(blocking=False):
        return JsonResponse({"error": "Native engine busy. Retry after the current run."}, status=429)
    try:
        import numpy as np
        import jax
        import jax.numpy as jnp
        x, y, w = (np.asarray(d[k], dtype=np.float64) for k in ("x", "y", "w"))
        z = x @ w
        loss = np.mean(np.logaddexp(0, z) - z*y)
        grad = x.T @ (np.exp(-np.logaddexp(0, -z))-y)/len(y)
        with jax.default_device(jax.devices("cpu")[0]):
            args = jax.block_until_ready(tuple(jnp.asarray(a, dtype=jnp.float32) for a in (w, x, y)))
            warm = compiled.cache_info().currsize > 0
            start = perf_counter()
            model = compiled()
            compile_ms = (perf_counter()-start)*1000
            times = []
            for _ in range(6):
                start = perf_counter()
                value, gradient = jax.block_until_ready(model(*args))
                times.append((perf_counter()-start)*1000)
            if not (np.isclose(loss, float(value), atol=3e-5) and np.allclose(grad, gradient, atol=3e-5)):
                raise ArithmeticError("Disagreement with NumPy")
            return JsonResponse(dict(engine="JAX CPU", loss=float(value), gradient=gradient.tolist(),
                                     reference=float(loss), referenceGradient=grad.tolist(),
                                     compileMs=None if warm else compile_ms, firstMs=times[0],
                                     repeatedMs=median(times[1:])))
    except ImportError:
        logging.getLogger(__name__).exception("Weather JAX import failed")
        return JsonResponse({"error": "Native JAX unavailable. Browser calculations remain available."}, status=503)
    except Exception:
        logging.getLogger(__name__).exception("Weather calculation failed")
        return JsonResponse({"error": "Native calculation failed or disagreed with NumPy."}, status=503)
    finally:
        slot.release()
