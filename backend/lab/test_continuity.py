from unittest.mock import patch
from django.test import TestCase, override_settings
from catalog import lessons, archive
import json


class Academy(TestCase):
    @override_settings(ALLOWED_HOSTS=["lab.leventhal.cloud"])
    @patch.dict("os.environ", {"LAB_OWNER":"","LAB_PROXY_TOKEN":""})
    def test_missing_hosted_credentials(self):
        for path in ("/","/api/v1/progress","/api/v1/achievements","/api/v1/scenarios"):
            self.assertEqual(self.client.get(path, HTTP_HOST="lab.leventhal.cloud").status_code,403)

    def test_old_settings(self):
        url = "/api/v1/scenarios"
        for key,field,default in [("vectors","w2",1),("gates_lab","initial",2)]:
            old = lessons[key]["defaults"].copy()
            old.pop(field)
            result = self.client.post(url,dict(name=key,lesson=key,config=old),content_type="application/json")
            self.assertEqual(result.status_code,200)
            self.assertEqual(self.client.get(url).json()[key]["config"],{**old,field:default})

    def test_bounds(self):
        from api import validate_pair
        from rest_framework.exceptions import ValidationError
        for scope, settings in [
            ("energy-4",dict(seed=42,bits=5,temperature=1,trials=20,iterations=80)),
            ("builder-0",dict(seed=42,gates=[["PNOT",1]],initial=2)),
            ("sampling-3",dict(seed=42,burn=50,wait=.6)),
            ("budget-3",dict(seed=42,budget=30000,n=1000,deadline=37)),
            ("playground-0",lessons["arrays"]["defaults"])
        ]:
            validate_pair(scope,settings)
            with self.assertRaises(ValidationError):
                validate_pair(scope,{**settings,"trials":10**9})

    def test_transfer(self):
        for lesson in {**lessons, **archive}.values():
            question, answer, solution, extension, target, hint = lesson["transfer"]
            self.assertTrue(all([question, solution, extension, hint]))
            for value in (answer, target):
                float(value.replace("−", "-"))

    @patch.dict("os.environ", {"LAB_PROXY_TOKEN": "x"*40,"LAB_OWNER":"owner"})
    def test_private_union(self):
        url = "/api/v1/achievements"
        headers = {"HTTP_X_LAB_TOKEN": "x"*40,"HTTP_X_LAB_USER":"owner"}
        for endpoint in ("progress","scenarios","achievements","runs","lessons","station","station-benchmark",
                         "learning","readiness","equipment","equipment-compute","weather","weather-native","practice","challenges"):
            for change in ({"HTTP_X_LAB_USER":"other"},{"HTTP_X_LAB_USER":""},{"HTTP_X_LAB_TOKEN":"invalid"},{"REMOTE_ADDR":"192.0.2.1"}):
                for method in (self.client.get,self.client.post):
                    self.assertEqual(method("/api/v1/"+endpoint,**{**headers,**change}).status_code,403)
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.client.get("/api/v1/scenarios").status_code, 403)
        self.assertEqual(self.client.post(url, HTTP_ORIGIN="https://other.invalid", **headers).status_code,403)
        for stage in ("understand", "visualize", "calculate", "compare", "apply"):
            cursor = "/broadcast?stage=" + stage
            res = self.client.post(url, {"key":"stochastic:resume","value":cursor},
                                   content_type="application/json", **headers)
            self.assertEqual(res.status_code, 200)
            self.assertEqual(self.client.get(url, **headers).json()["stochastic:resume"], cursor)
        for cursor in ("/broadcast?stage=guess", "/broadcast?stage=apply&x=1", "//external"):
            res = self.client.post(url, {"key":"stochastic:resume","value":cursor},
                                   content_type="application/json", **headers)
            self.assertEqual(res.status_code, 400)
        for payload in ({"vectors":1},{"vectors":2,"_bit":2}):
            self.assertEqual(self.client.post("/api/v1/progress",payload,content_type="application/json",**headers).status_code,200)
        self.assertEqual(self.client.get("/api/v1/progress",**headers).json()["vectors"],3)
        keys = ["lab-goal:vector-activity-0", "lab-goal:sampling-activity-1"]
        for key in [*keys, keys[0]]:
            r = self.client.post(url, {"key": key, "value": "1"}, content_type="application/json", **headers)
            self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.get(url, **headers).json(), {**dict.fromkeys(keys, "1"), "stochastic:resume":"/broadcast?stage=apply"})
        pair = {"name": "test", "value": [lessons["functions"]["defaults"]]*2}
        key = "academy:pair:functions/" + "a"*36
        r = self.client.post(url, {"key": key, "value": json.dumps(pair)}, content_type="application/json", **headers)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(json.loads(self.client.get(url, **headers).json()[key]), pair)

    @patch.dict("os.environ", {"LAB_PROXY_TOKEN": ""})
    def test_disabled(self):
        self.assertEqual(self.client.get("/api/v1/achievements").status_code, 403)

    def test_station_continuity(self):
        url = "/api/v1/station"
        old = dict(route=2, uptime=96, load=4, deadline=8, groups=5, days=2,
                   n=625, reason=1, seen=3)
        body = dict(plans=[old]*5, alternate=[old], revision=0)
        def write():
            return self.client.post(url,body,content_type="application/json")
        self.assertEqual(write().status_code,200)
        self.assertEqual(write().status_code,409)
        body.update(revision=1,plans=body["plans"]+[dict(old,sampler=1,burn=50)])
        self.assertEqual(write().status_code,200)
        body.update(revision=2)
        body["plans"][-1]["burn"]=-1
        self.assertEqual(write().status_code,400)
        saved=self.client.get(url).json()
        self.assertEqual(saved["alternate"],[old])
        self.assertEqual(saved["plans"][-1]["burn"],50)
        endpoint="/api/v1/station-benchmark"
        self.assertEqual(self.client.post(endpoint,dict(plan=saved["plans"][-1],size=10001),
                                          content_type="application/json").status_code,400)
