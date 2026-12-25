from django.test import TestCase
import numpy as np
import importlib.util
from unittest import skipUnless
from api import run,lessons

def experiment(k,**kw):
    return run(k,{**lessons[k]["defaults"],**kw})

class Tests(TestCase):
    def test_all(self):
        for k,v in lessons.items():
            r=self.client.post("/api/v1/runs",dict(lesson=k,config=v["defaults"]),content_type="application/json")
            self.assertEqual(r.status_code,200,k)
            for p in r.json()["charts"]:
                for y in p["series"].values():self.assertEqual(len(y),len(p["x"]))
    def test_math(self):
        self.assertAlmostEqual(experiment("bayes")["stats"]["Posterior"],8/26)
        for gate,index in [("PNOT",0),("PSWAP",1),("PCNOT",3)]:
            r=experiment("gates_lab",gates=[[gate,.3]])["charts"][0]["series"]
            self.assertAlmostEqual(r["Theory"][index],.3)
            self.assertLess(abs(r["Sample"][index]-.3),.06)
        r=experiment("ising")["stats"]
        np.testing.assert_allclose(r["Q"].sum(0),0,atol=1e-12)
        np.testing.assert_allclose(r["Kernel"].sum(0),1)
        r=experiment("gaussian",n=10000)["stats"]
        np.testing.assert_allclose(r["Expected covariance"],[[1.04,.5],[.5,1.04]])
        for k in ["mean","covariance"]:np.testing.assert_allclose(r["Expected "+k],r["Sample "+k],atol=.05)
        np.testing.assert_allclose(experiment("markov",days=1)["stats"]["Final exact"],[.6,.1,.3])
    def test_gradient(self):
        for t in [-4,0,3]:
            r=experiment("gradient",theta=t,p=.2)["stats"]
            self.assertAlmostEqual(r["Exact slope"],r["Finite difference"],places=6)
        self.assertAlmostEqual(experiment("gradient",p=.2)["stats"]["Exact slope"],.1)

    def test_control(self):
        for initial in range(4):
            r=experiment("gates_lab",initial=initial,gates=[["PCNOT",.3]])
            expected=np.eye(4)[initial]*.7+np.eye(4)[initial^(initial//2)]*.3
            np.testing.assert_allclose(r["charts"][0]["series"]["Theory"],expected)
        for bad in (-1,4,"01",True):
            config={**lessons["gates_lab"]["defaults"],"initial":bad}
            self.assertEqual(self.client.post("/api/v1/runs",dict(lesson="gates_lab",config=config),content_type="application/json").status_code,400)

    def test_mc(self):
        r=experiment("mc",n=10000)["stats"]
        self.assertEqual(r["Final mean"],experiment("mc",n=10000)["stats"]["Final mean"])
        self.assertLess(abs(r["Final exceedance"]-r["Exact exceedance"]),.02)
    def test_save(self):
        url="/api/v1/scenarios"
        data=dict(lesson="rain",config=lessons["rain"]["defaults"],name="week")
        self.client.post(url,data,content_type="application/json")
        self.assertEqual(self.client.get(url).json()["week"]["config"],data["config"])
        data["config"]={**data["config"],"n":999999}
        self.assertEqual(self.client.post(url,data,content_type="application/json").status_code,400)
    @skipUnless(importlib.util.find_spec("torx"),"Torx unavailable")
    def test_native(self):
        self.assertAlmostEqual(experiment("gradient",engine="Torx")["stats"]["Switch derivative"],.25,places=3)
        for gate in ["PNOT","PSWAP","PCNOT"]:
            s=experiment("gates_lab",engine="Torx",gates=[[gate,.3]])["charts"][0]["series"]
            np.testing.assert_allclose(s["Sample"],s["Theory"],atol=.06)
        for k in ["mixture","gaussian"]:
            stats=experiment(k,engine="Torx",n=10000)["stats"]
            np.testing.assert_allclose(stats["Sample mean"],stats["Expected mean"],atol=.08)
            if k=="gaussian":
                np.testing.assert_allclose(stats["Sample covariance"],stats["Expected covariance"],atol=.08)
        native=experiment("ising",engine="Torx")["stats"]
        np.testing.assert_allclose(native["PISING"].sum(0),1,atol=1e-5)
        np.testing.assert_allclose(native["PISING"],native["Kernel"],atol=1e-5)
        experiment("benchmark",engine="Torx")
