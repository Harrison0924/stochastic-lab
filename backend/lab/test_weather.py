from math import log
from unittest.mock import patch
import importlib.util
from django.test import TestCase

class ForecastTests(TestCase):
    def send(self, data, section="weather"):
        return self.client.post("/api/v1/"+section, data, content_type="application/json")

    def test_revision_and_types(self):
        cfg = dict(stage=5,row=2,field=0,other=2,h=77,pressure=998,tolerance=3,signals=2,
                   seed=87,n=200,rate=.1,steps=8,note="Conditional sample is small")
        for bad in ({"rate": True},{"steps":61},{"note":"x"*481},{"n":10000000},{"exec":"bad"},{"mix":1}):
            self.assertEqual(self.send(dict(revision=0, config={**cfg,**bad})).status_code,400)
        self.assertEqual(self.send(dict(revision=0,config=cfg)).status_code,200)
        self.assertEqual(self.send(dict(revision=0,config=cfg)).status_code,409)
        cfg["stage"]=7
        cfg["mix"]=True
        self.assertEqual(self.send(dict(revision=1,config=cfg)).status_code,200)
        self.assertEqual(self.send(dict(revision=1,config=cfg)).status_code,409)
        self.assertEqual(self.client.get("/api/v1/weather").json(),dict(revision=2,config=cfg))
        self.assertEqual(self.client.get("/api/v1/weather",REMOTE_ADDR="192.0.2.1").status_code,403)

    def test_inputs_and_busy(self):
        data=dict(x=[[1,2,3]]*24,y=[0,1]*12,w=[0,0,0])
        for bad in ({"x":[]},{"y":[True]*24},{"w":[1000,0,0]},{"code":"extra"}):
            self.assertEqual(self.send({**data,**bad},"weather-native").status_code,400)
        with patch("api.native_slot") as slot:
            slot.acquire.return_value=False
            self.assertEqual(self.send(data,"weather-native").status_code,429)

    def test_cpu(self):
        if not importlib.util.find_spec("jax"):
            self.skipTest("No JAX")
        for intercept, expected, slope in [(0,log(2),.5),(log(3),log(4),.75)]:
            result=self.send(dict(x=[[1,2,-1]]*24,y=[0]*24,w=[intercept,0,0]),"weather-native")
            self.assertEqual(result.status_code,200)
            body=result.json()
            self.assertAlmostEqual(body["loss"],expected,places=5)
            for j,v in enumerate([1,2,-1]):
                self.assertAlmostEqual(body["gradient"][j],v*slope,places=5)
            if intercept:
                self.assertIsNone(body["compileMs"])
