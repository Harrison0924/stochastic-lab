import copy
import importlib.util
from unittest import skipUnless
import numpy as np
from django.test import TestCase
from studio import compute,validate
from rest_framework.exceptions import ValidationError
from api import native_slot

model=dict(version=1,kind="bayes",seed=42,vars=[dict(name=name,states=["No","Yes"]) for name in ("Fault","Alarm")],
           given=[-1,1],tables=[dict(scope=[0],values=[.8,.2]),dict(scope=[0,1],values=[.9,.1,.2,.8])])


class StudioTests(TestCase):
    path="/api/v1/studio"

    def send(self,d):
        return self.client.post(self.path,d,content_type="application/json")

    def test_save(self):
        self.assertEqual(self.client.get(self.path,REMOTE_ADDR="10.0.0.2").status_code,403)
        d=dict(title="A",model=model,parent=None)
        self.assertEqual(self.send(d).status_code,200)
        self.assertEqual(self.send(d).status_code,400)
        branch=dict(title="B",model=dict(model,seed=19),parent="A")
        self.assertEqual(self.send(branch).status_code,200)
        self.assertEqual(self.client.get(self.path).json()["saved"],[d,branch])
        self.assertEqual(self.send(dict(model=model,engine="Torx")).status_code,400)
        self.assertEqual(self.send(dict(model=model,engine="NumPy",source="x")).status_code,400)
        native_slot.acquire()
        try:
            self.assertEqual(self.send(dict(model=model,engine="JAX")).status_code,429)
        finally:
            native_slot.release()

    def test_distribution(self):
        np.testing.assert_allclose(self.send(dict(engine="NumPy",model=model)).json()["result"],[0,1/3,0,2/3])
        for m in [dict(model,seed=False),dict(model,given=[-1,2]),dict(model,vars=model["vars"]*3),
                  dict(model,tables=[dict(scope=[1,0],values=[.5]*4),model["tables"][1]]),
                  dict(model,tables=[dict(scope=[0],values=[.2,.1]),model["tables"][1]]),
                  dict(model,kind="factor",tables=[dict(scope=[0,0],values=[1]*4)]),
                  dict(model,kind="factor",tables=[dict(scope=[0],values=[-1,1])])]:
            with self.assertRaises(ValidationError):
                validate(m)
        impossible=dict(model,kind="factor",tables=[dict(scope=[1],values=[1,0])])
        self.assertEqual(self.send(dict(engine="NumPy",model=impossible)).status_code,400)
        f=copy.deepcopy(model)
        f["vars"][0]["states"].append("Other")
        f["kind"]="factor"
        f["tables"]=[dict(scope=[1,0],values=[1,2,3,4,5,6])]
        validate(f)
        np.testing.assert_allclose(compute(f,"NumPy"),np.array([0,4,0,5,0,6])/15)

    def test_bounds_and_snapshot_limit(self):
        gate=dict(name="PNOT",p=.4,wire=1)
        circuit=dict(version=1,kind="circuit",initial=2,gates=[gate],seed=1)
        for gates in [[],[gate]*6,[dict(gate,p=0)],[dict(gate,p=1)],[dict(gate,p=True)],
                      [dict(gate,wire=2)],[dict(gate,name="Other")]]:
            self.assertEqual(self.send(dict(engine="Torx",model=dict(circuit,gates=gates))).status_code,400)
        for i in range(20):
            self.assertEqual(self.send(dict(title=str(i),parent=None,model=circuit)).status_code,200)
        self.assertEqual(self.send(dict(title="Overflow",parent="19",model=model)).status_code,400)
        self.assertEqual(len(self.client.get(self.path).json()["saved"]),20)

    def test_zero_weights_and_loops(self):
        # A factor cycle is legal even though directed cycles are prohibited.
        fs=[dict(scope=[0,1],values=[2,1,1,3]),dict(scope=[1,0],values=[2,1,5,1])]
        loop=dict(model,kind="factor",given=[-1,-1],tables=fs)
        validate(loop)
        np.testing.assert_allclose(compute(loop,"NumPy"),np.array([4,5,1,3])/13)
        self.assertEqual(self.send(dict(engine="NumPy",model=dict(loop,tables=fs*4))).status_code,400)
        flat=dict(loop,tables=[])
        np.testing.assert_allclose(compute(flat,"NumPy"),np.full(4,.25))

    @skipUnless(importlib.util.find_spec("jax") and importlib.util.find_spec("torx"),"native extras absent")
    def test_cpu(self):
        np.testing.assert_allclose(compute(model,"JAX"),[0,1/3,0,2/3],atol=1e-6)
        for gates,initial,expected in [
            ([("PNOT",1,.75)],2,[0,0,.25,.75]),
            ([("PCNOT",1,.75)],1,[0,.25,0,.75]),
            ([("PNOT",0,.4),("PCNOT",0,.75),("PSWAP",0,.5)],0,[.6,.05,.05,.3]),
            ([("PNOT",0,.5),("PNOT",1,.5)],3,[.25]*4),
        ]:
            m=dict(version=1,kind="circuit",initial=initial,seed=19,gates=[dict(name=g,wire=w,p=p) for g,w,p in gates])
            validate(m)
            for eng in ("NumPy","JAX","Torx"):
                r=self.send(dict(model=m,engine=eng))
                self.assertEqual(r.status_code,200)
                atol=0.08 if eng=="Torx" else 1e-6
                np.testing.assert_allclose(r.json()["result"],expected,atol=atol)
