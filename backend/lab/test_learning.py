from unittest.mock import patch
import importlib.util

from django.test import TestCase


import readiness
from station import CHAPTERS


class LearningTests(TestCase):
    def test_local_write_boundary(self):
        for headers in ({"HTTP_ORIGIN":"https://elsewhere.invalid"}, {"HTTP_SEC_FETCH_SITE":"cross-site"}):
            response = self.client.post("/api/v1/learning", {"id":"simulation","event":"visited"},
                                        content_type="application/json", **headers)
            self.assertEqual(response.status_code, 403)
        oversize = self.client.post("/api/v1/learning", {"note":"x"*16000}, content_type="application/json")
        self.assertEqual(oversize.status_code, 400)

    def test_sensor_workbench_native(self):
        if importlib.util.find_spec("jax") is None:
            self.skipTest("JAX unavailable")
        import jax
        import jax.numpy as jnp
        import numpy as np
        from experiments import broadcast
        with jax.default_device(jax.devices("cpu")[0]):
            x = jnp.arange(1, 7).reshape(2, 3)
            b = jnp.array([10, 20, 30])
            y = x + b
            self.assertEqual(y.tolist(), [[11, 22, 33], [14, 25, 36]])
            self.assertEqual(y.sum(axis=0).tolist(), [25, 47, 69])
            self.assertEqual(y.sum(axis=1).tolist(), [66, 75])
            self.assertEqual(int(y.sum()), 141)
            self.assertEqual((x + b.at[1].set(25))[:, 1].tolist(), [27, 30])
            self.assertEqual(int(b[1]), 20)
            self.assertEqual(jax.vmap(lambda row: row + b)(x).tolist(), y.tolist())
            z = jnp.arange(1, 13).reshape(2, 2, 3) + jnp.array([10, 20])[:, None, None]
            for axis in range(3):
                np.testing.assert_array_equal(z.sum(axis=axis, keepdims=True),
                                              np.sum(np.asarray(z), axis=axis, keepdims=True))
            _, legacy = broadcast(2, 1)
            self.assertEqual(legacy["Row reduction"].tolist(), [4, 8, 12])

    def test_events_and_cursor(self):
        url="/api/v1/learning"
        for key in CHAPTERS:
            r=self.client.post(url,dict(id=key,event="visited"),content_type="application/json")
            self.assertEqual(r.status_code,200)
        for _ in range(2):
            r=self.client.post(url,dict(id="inference",event="transfer"),content_type="application/json")
        self.assertEqual(len(r.json()["events"]),13)
        self.assertEqual(self.client.get(url).json()["cursor"],"inference")
        self.assertNotIn("inference/applied",r.json()["events"])
        event=dict(id="inference",event="applied",note="Posterior 16/24")
        self.assertEqual(self.client.post(url,event,content_type="application/json").status_code,200)
        self.assertEqual(self.client.get(url).json()["notes"]["inference"],event["note"])
        event["note"]="x"*281
        self.assertEqual(self.client.post(url,event,content_type="application/json").status_code,400)
        self.assertEqual(self.client.post(url,dict(id="inference",event="master"),content_type="application/json").status_code,400)

    def test_readiness(self):
        readiness.cache.clear()
        self.addCleanup(readiness.cache.clear)
        url="/api/v1/readiness"
        for engine in readiness.names:
            def check():
                return self.client.post(url,dict(engine=engine),content_type="application/json").json()
            if engine!="NumPy" and importlib.util.find_spec(engine.lower()) is None:
                continue
            r=check()
            self.assertEqual(r["state"],"Available")
            with patch.object(readiness,"exercise",side_effect=AssertionError):
                self.assertEqual(check(),r)
            if engine=="Torx":
                self.assertLess(abs(r["ones"]/r["draws"]-.32),.1)
            elif engine=="JAX":
                self.assertEqual(r["slope"],20)
            else:
                self.assertAlmostEqual(r["storm"],13/30)

    def test_busy_and_failure_redaction(self):
        readiness.cache.clear()
        self.addCleanup(readiness.cache.clear)
        from api import native_slot
        def probe():
            return self.client.post("/api/v1/readiness",dict(engine="JAX"),content_type="application/json").json()
        with native_slot:
            self.assertEqual(probe(),{"state":"Busy"})
        with self.assertLogs("readiness"),patch.object(readiness,"exercise",side_effect=RuntimeError("private detail")):
            self.assertEqual(probe(),{"state":"Runtime error"})

    def test_pump_validation(self):
        def send(d):
            return self.client.post("/api/v1/equipment",dict(model=d),content_type="application/json")
        for invalid in [None,{},dict(schema=2),dict(shock=101)]:
            self.assertEqual(send(invalid).status_code,400)
        self.assertEqual(self.client.get("/api/v1/equipment").json(),{"versions":[]})
        for mass in [[.25]*3,[0,.25,.25,.5],[.1]*4]:
            r=self.client.post("/api/v1/equipment-compute",dict(temp=100,mass=mass),content_type="application/json")
            self.assertEqual(r.status_code,400)

    def test_pump_gradient(self):
        import math
        if importlib.util.find_spec("jax") is None:
            self.skipTest("JAX unavailable")
        mass=[.1,.2,.3,.4]
        r=self.client.post("/api/v1/equipment-compute",dict(temp=50,mass=mass),content_type="application/json")
        self.assertEqual(r.status_code,200)
        result=r.json()
        for v in result["runs"].values():
            self.assertAlmostEqual(v["value"],math.log(.3),places=5)
        self.assertAlmostEqual(result["slope"],sum(x*x*math.log(x) for x in mass)/.3,places=5)

    def test_pump_circuit(self):
        if importlib.util.find_spec("torx") is None:
            self.skipTest("Torx unavailable")
        from models_math import gates_lab
        import numpy as np
        for initial,gates,exact in [
            (0,[["PNOT",.2],["PCNOT",.8]],[.8,0,.04,.16]),
            (1,[["PSWAP",.7]],[0,.3,.7,0]),
            (3,[["PNOT",.2]],[0,.2,0,.8])
        ]:
            charts,_=gates_lab(np.random.default_rng(71),1000,gates,"Torx",71,initial=initial)
            np.testing.assert_allclose(charts[0]["series"]["Theory"],exact,atol=1e-10)
            np.testing.assert_allclose(charts[0]["series"]["Sample"],exact,atol=.07)
