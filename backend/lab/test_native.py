"""Torx 0.0.3 public API contracts and live DRF dispatch."""
from importlib.util import find_spec
from unittest import skipUnless
from unittest.mock import patch
import numpy as np
from django.test import SimpleTestCase
from catalog import lessons
import engines
import models_math as math


@skipUnless(find_spec("torx"),"Torx unavailable")
class NativeContracts(SimpleTestCase):
    def test_worked_gate_columns(self):
        """All input states for the worked p = 0.3 examples, left bit first."""
        from academy import GATES, GATE_EXAMPLES
        from torx import psc
        import jax.numpy as jnp

        active = {
            "pbit": [1, 0], "pnot": [1, 0], "reset": [0, 0],
            "pswap": [0, 2, 1, 3], "pcnot": [0, 1, 3, 2],
            "copy": [0, 0, 3, 3], "jump": [0, 1, 1, 3],
        }
        self.assertEqual(GATES.keys(), active.keys())
        self.assertEqual(len(active), len(set(GATE_EXAMPLES.values())))
        for key, destinations in active.items():
            with self.subTest(lesson=key):
                self.assertEqual(lessons[key]["simple"], GATE_EXAMPLES[key])
                self.assertIn("0.3", GATE_EXAMPLES[key])
                self.assertEqual(lessons[key]["fields"]["initial"][2], len(destinations)-1)
                gate = getattr(psc, GATES[key][0])(0 if len(destinations)==2 else [0, 1])
                result = np.asarray(gate.get_matrix(jnp.array([np.log(.3/.7)])))
                identity = np.eye(len(destinations))
                expected = .7*identity + .3*identity[:, destinations]
                np.testing.assert_allclose(result, expected, atol=2e-6)

    def test_pnot(self):
        for bit in [0,1]:
            x=np.asarray(engines.torx_samples([("PNOT",.3)],10000,42,initial=[bit]))
            self.assertEqual(x.shape,(10000,1))
            self.assertAlmostEqual(float(np.mean(x!=bit)),.3,delta=.025)

    def test_invalid_input(self):
        for name,bits in [("PNOT",[1,0]),("PNOT",[]),("PNOT",[2]),("PNOT",[.5]),
                          ("PCNOT",[0]),("PSWAP",[1,2]),("PSWAP",2)]:
            with self.subTest(name=name,bits=bits),self.assertRaises(ValueError):
                engines.torx_samples([(name,.4)],100,42,initial=bits)

    def test_pswap(self):
        x=engines.torx_samples([("PSWAP",.5)],1000,7,initial=[1,1])
        np.testing.assert_array_equal(x,np.ones((1000,2)))

    def test_pcnot(self):
        x=engines.torx_samples([("PCNOT",.7)],1000,7,initial=[0,1])
        np.testing.assert_array_equal(x,np.tile([0,1],(1000,1)))

    def test_pising(self):
        params=[.4,-.3,.2,1.2,.7]
        matrix=np.asarray(engines.torx_ising(params))
        reference=math.ising(np.random.default_rng(42),100,*params,"NumPy")[1]["Kernel"]
        np.testing.assert_allclose(matrix,reference,atol=2e-6)

    def test_pdit_cycle(self):
        import jax.numpy as jnp
        from torx.psc import PditCycle
        for d in (3,5):
            matrix=np.asarray(PditCycle(sites=0,dims=d).get_matrix(jnp.log(jnp.array([.6,.4]))))
            identity=np.eye(d)
            np.testing.assert_allclose(matrix,.5*identity+.3*np.roll(identity,1,0)+.2*np.roll(identity,-1,0),atol=1e-6)

    def test_affine(self):
        A=np.array([[1.,.25],[-.2,.7]])
        b=np.array([2.,-1.])
        samples=np.asarray(engines.torx_cloud(A,b,.3,10000,42))
        self.assertEqual(samples.shape,(10000,2))
        np.testing.assert_allclose(samples.mean(0),b,atol=.04)
        np.testing.assert_allclose(np.cov(samples.T),A@A.T+.09*np.eye(2),atol=.05)

    def test_mixture_given_category(self):
        import jax
        import jax.numpy as jnp
        from torx.psc import MixtureGaussianGate,HybridPCircuit
        for d in (1,3):
            gate=MixtureGaussianGate(sites=(0,0),dims=(d,),num_components=3)
            means=jnp.arange(3*d,dtype=float).reshape(3,d)
            params=dict(means=means,log_vars=jnp.zeros_like(means))
            for label in (0,2):
                origin=dict(discrete=jnp.array([label]),continuous=jnp.ones(d))
                out=HybridPCircuit([gate]).sample_multiple(jax.random.key(42),origin,[params],n_samples=5000)
                self.assertEqual(out["continuous"].shape,(5000,d))
                np.testing.assert_array_equal(out["discrete"],np.full((5000,1),label))
                np.testing.assert_allclose(out["continuous"].mean(0),1+means[label],atol=.06)

    def post(self,key,**args):
        config={**lessons[key]["defaults"],"engine":"Torx",**args}
        return self.client.post("/api/v1/runs",{"lesson":key,"config":config},content_type="application/json")

    def test_workbench_width(self):
        for initial in range(4):
            for gates in [[["PNOT",.3]],[["PNOT",.4],["PNOT",.2]],[["PNOT",.3],["PSWAP",.6]]]:
                r=self.post("gates_lab",initial=initial,gates=gates,n=10000)
                self.assertEqual(r.status_code,200,r.content[:160])
                s=r.json()["charts"][0]["series"]
                np.testing.assert_allclose(s["Sample"],s["Theory"],atol=.025)

    def test_native_endpoints(self):
        for key,adapter in {"gates_lab":"torx_samples","benchmark":"torx_samples","gradient":"torx_gradient",
                            "gaussian":"torx_cloud","mixture":"torx_mix","ising":"torx_ising"}.items():
            with self.subTest(key=key),patch.object(math,adapter,wraps=getattr(engines,adapter)) as native:
                r=self.post(key)
                self.assertEqual(r.status_code,200,r.content[:160])
                self.assertTrue(native.called)
                self.assertTrue(r.json()["backend"].startswith("Torx"))
                native.side_effect=RuntimeError("native failure")
                self.assertEqual(self.post(key).status_code,503)
