from django.test import TestCase
from practice import task, example
from station import CHAPTERS

class PracticeTests(TestCase):
    url="/api/v1/practice"

    def submit(self,d):
        return self.client.post(self.url,d,content_type="application/json")

    def test_denominators(self):
        self.assertEqual(example("inference",0,4)[1],40)
        self.assertEqual(example("conditioning",0,4)[1],20)
        self.assertEqual(example("processes",0,4)[1],30)
        self.assertEqual(example("circuits",0,4)[1],44)
        self.assertEqual(example("compute",1,4)[1],9)

    def test_every_case(self):
        for chapter in CHAPTERS:
            for part in (0,1):
                key=dict(chapter=chapter,part=part)
                q,a,r,_=task(chapter,part,0)
                other=task(chapter,part,1)
                self.assertNotEqual(q["prompt"],other[0]["prompt"])
                self.assertEqual(self.client.get(self.url,key).json(),q)
                bad=dict(**key,attempt=0,answer=a,reason=1-r)
                res=self.submit(bad).json()
                self.assertFalse(res["correct"])
                self.assertIn("Revisit",res["feedback"])
                self.assertEqual(self.submit(bad).status_code,409)
                good=self.submit(dict(**key,attempt=1,answer=other[1],reason=other[2])).json()
                self.assertTrue(good["correct"])
                self.assertIn(chapter+'/'+str(part)+'/pass',good['practice'])
                self.assertFalse(self.submit(dict(**key,attempt=2,answer=-100,reason=1)).json()['correct'])
        stored=self.client.get('/api/v1/learning').json()
        self.assertEqual(stored['events'],[])
        self.assertEqual(len([k for k in stored['practice'] if k.endswith('/pass')]),24)

    def test_bounds(self):
        for bad in ({"part":9},{"chapter":"../"},{"reason":True},{"answer":True}):
            self.assertEqual(self.submit({**dict(chapter="compute",part=0,reason=0,answer=1,attempt=0),**bad}).status_code,400)
        self.assertEqual(self.client.get(self.url,REMOTE_ADDR="192.0.2.4").status_code,403)
