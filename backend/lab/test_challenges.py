from datetime import date, timedelta
from itertools import product
import json
import numpy as np
from django.test import SimpleTestCase, TestCase
from challenge_bank import DECKS, VARIANTS
from challenges import deck, summary, empty
from station import CHAPTERS
from lab.models import Record


def chosen(q):
    return np.flatnonzero(q.solution).tolist()


class PuzzleMath(SimpleTestCase):
    def test_bank(self):
        self.assertEqual(set(CHAPTERS),{d[1] for d in DECKS.values()})
        for key, (_,_,_,generate) in DECKS.items():
            for v in range(VARIANTS):
                tasks = generate(v)
                self.assertTrue(3<=len(tasks)<=6)
                for slot,q in enumerate(tasks):
                    with self.subTest(key=key,variant=v,slot=slot):
                        again=generate(v)[slot]
                        self.assertEqual((q.board,q.solution),(again.board,again.solution))
                        self.assertTrue(q.check(q.board["initial"]))
                        self.assertFalse(q.check(q.solution))
                        self.assertEqual(len(set(q.hints)),3)
                        self.assertTrue(q.worked and q.application and q.misconception)
                        self.assertFalse(q.valid([False]))
                        json.dumps([q.board,q.solution])
                        if q.board["kind"]=="pick":
                            for k in range(len(q.board["labels"])):
                                self.assertEqual(bool(q.check([k])),[k]!=q.solution)
                        if q.board["kind"] in ("grid","flow","product"):
                            for k in range(len(q.solution)):
                                other=q.solution.copy()
                                other[k]=1-other[k]
                                self.assertTrue(q.check(other))

    def test_numpy_foundations(self):
        for v in range(3):
            a=np.arange(1,7).reshape(2,3)+v
            stack=np.arange(1,13).reshape(2,2,3)
            tasks=deck("arrays",v)
            self.assertEqual(chosen(tasks[2]),[stack[[(1,0,2),(0,1,1),(1,1,0)][v]]-1])
            self.assertEqual(chosen(tasks[3]),([stack[:,1,:],stack[:,:,0],stack[1,:,:]][v].flatten()-1).tolist())
            follow,align,repair,means=deck("broadcast",v)
            offsets=follow.board["offsets"]
            self.assertEqual(chosen(follow),np.flatnonzero((a+offsets)!=a).tolist())
            self.assertEqual((a+align.solution)[0].tolist(),align.board["target"])
            self.assertEqual(np.broadcast_shapes((2,3),(2,1)),(2,3))
            self.assertEqual(repair.board["labels"][repair.solution[0]],"(2, 1)")
            np.testing.assert_allclose((a+np.array(means.solution)[:,None]).mean(1),5)
            group,_,total,_=deck("reduce",v)
            self.assertEqual(sum(a.flat[i] for i in chosen(group)),a.sum(0)[[1,0,2][v]])
            self.assertEqual(sum(stack.flat[i] for i in chosen(total)),stack.sum([0,2,1][v])[[(0,1),(1,0),(0,2)][v]])
            dot,perp,matrix,turn=deck("linear",v)
            for q,goal in [(dot,5+v),(perp,0)]:
                for x in product(range(-4,5), repeat=2):
                    self.assertEqual(not q.check(list(x)),np.dot(q.board["fixed"],x)==goal and any(x))
            left,right=map(np.array,(matrix.board["left"],matrix.board["right"]))
            pair=chosen(matrix)
            self.assertEqual(np.dot(left.flatten()[pair[:3]],right.flatten()[np.array(pair[3:])-6]),
                             (left@right)[[(1,0),(0,1),(1,1)][v]])
            self.assertEqual((np.array(turn.solution).reshape(2,2)@[3,5]).tolist(),[-5,3])
            line,tangent,descent=deck("calculus",v)
            for x,y in line.board["points"]:
                self.assertEqual(np.polyval(line.solution,x),y)
            self.assertEqual(2*tangent.solution[0],[2,-2,0][v])
            for delta in product(range(-3,4),repeat=2):
                start=np.array(descent.board["fixed"])
                after=start+.001*np.array(delta)
                self.assertEqual(not descent.check(list(delta)),np.dot(after,after)<np.dot(start,start))

    def test_distribution_and_constraints(self):
        for v in range(3):
            mass=deck("distributions",v)[0]
            total=mass.board["max"]
            for counts in product(range(total+1),repeat=3):
                valid=sum(counts)==total and counts[0]==counts[2] and counts[0]>0
                self.assertEqual(not mass.check(list(counts)),valid)
            alarm=deck("conditioning",v)
            cells=np.array(alarm[0].board["cells"]).reshape(2,2)
            self.assertEqual(chosen(alarm[0]),[0,2])
            self.assertEqual(chosen(alarm[1]),[1])
            task=deck("inference",v)[1]
            counts=np.array(task.board["cells"]).reshape(2,4)
            np.testing.assert_array_equal((counts*np.array(task.solution).reshape(2,4)).sum(1),[cells[0,0],cells[:,0].sum()])
            self.assertGreater(cells[0,0]/cells[:,0].sum(),cells[0].sum()/cells.sum())
            flow,matrix,steady=deck("processes",v)
            self.assertEqual(flow.board["rates"],matrix.solution)
            np.testing.assert_allclose(np.array(matrix.solution).reshape(2,2).sum(1),10)
            for x,y in product(range(11),repeat=2):
                p=np.array([2+v,1])
                result=p@np.array([[10-x,x],[y,10-y]])
                self.assertEqual(not steady.check([x,y]),bool(x*y and np.all(result==10*p)))
            _,budget,_=deck("simulation",v)
            self.assertEqual(budget.solution,[next(i for i,n in enumerate((100,625,2500)) if 50/np.sqrt(n)<=[5,2,1][v])])
            task=deck("chains",v)[1]
            current="A"
            states=[]
            for move in task.board["cells"]:
                self.assertNotEqual(move[-1],current)
                if move.startswith("Reject"):
                    self.assertEqual(current,"A")  # the heavier return must always be accepted
                else:
                    current=move[-1]
                states.append(current)
            self.assertEqual(chosen(task),[i for i,s in enumerate(states) if s=="A"])
            self.assertEqual(sum(deck("energy",v)[1].solution),10)
            plan=deck("decisions",v)[1]
            for x,y in product(range(8),repeat=2):
                self.assertEqual(not plan.check([x,y]),min(x,y)>0 and 2*x+3*y<=10+2*v and x+y>=4+v)
            self.assertEqual(chosen(deck("capstone",v)[2]),[[1],[0],[0,1]][v])

    def test_computation_and_bit_order(self):
        for v in range(3):
            mapped,sums,paths,ad,_=deck("compute",v)
            a=np.array(sums.board["matrix"])
            a[:,(1+v)%3]+=1+v
            self.assertEqual(str(a.sum(1).tolist()),sums.board["labels"][sums.solution[0]])
            self.assertEqual(chosen(mapped),[3,4,5])
            self.assertEqual(chosen(paths),[0,2])
            x=ad.board["jax"]
            f=lambda t:t**3-2*t
            slope=round((f(x+1.e-5)-f(x-1.e-5))/2.e-5)
            self.assertEqual(ad.board["labels"][ad.solution[0]],f"Value {f(x)} · slope {slope}")
            circuit,flip,_=deck("circuits",v)
            gates=[[2,3,0,1],[0,2,1,3],[0,1,3,2]]
            for first,last in product(range(3),repeat=2):
                actual=gates[last][gates[first][circuit.board["source"]]]
                self.assertEqual(not circuit.check([first,last]),actual==[1,3,0][v])
            data=flip.board["native"]
            p=data["q"]
            kernel=np.array([[1-p,p],[p,1-p]])
            result=np.linalg.matrix_power(kernel,2)[data["source"]//2,1]
            self.assertAlmostEqual(float(flip.board["labels"][flip.solution[0]].rstrip("%")),100*result)


class PuzzleAPI(TestCase):
    path="/api/v1/challenges"
    def post(self,action,rev,answer=None):
        return self.client.post(self.path,dict(action=action,revision=rev,answer=answer,set="arrays",slot=0),content_type="application/json")

    def test_validations_and_owner(self):
        self.assertEqual(self.client.get(self.path,REMOTE_ADDR="10.0.0.2").status_code,403)
        self.assertEqual(self.client.get(self.path+"?set=arrays&slot=-1").status_code,400)
        for value in [[True],[2.0],[99],[],[1,2],"bad",None]:
            self.assertEqual(self.post("check",0,value).status_code,400)
        self.assertEqual(self.post("again",0).status_code,400)
        self.assertFalse(Record.objects.filter(name__startswith="visual51/").exists())

    def test_sync_retry_and_review(self):
        Record.objects.create(name="learn4/foundations/applied",data={"note":"keep"})
        url=self.path+"?set=arrays&slot=0"
        self.assertNotIn("solution",self.client.get(url).json())
        error=self.post("check",0,[0]).json()
        self.assertTrue(error["feedback"])
        self.assertFalse(error["solved"])
        self.assertNotIn("worked",error)
        self.assertEqual(self.post("check",0,[2]).status_code,409)
        for k in range(1,5):
            helped=self.post("hint",k).json()
            self.assertEqual(len(helped["tips"]),min(3,k))
            self.assertEqual("worked" in helped,k==4)
            self.assertEqual(helped["answer"],[0])
        self.assertEqual(self.post("hint",5).status_code,400)
        solved=self.post("check",5,[2]).json()
        self.assertTrue(solved["assisted"] and solved["review"])
        self.assertFalse(solved["independent"])
        again=self.post("again",6).json()
        self.assertEqual(again["variant"],1)
        clean=self.post("check",7,[3]).json()
        self.assertTrue(clean["independent"])
        self.assertFalse(clean["first"])
        self.assertFalse(clean["review"])
        self.assertEqual((clean["passes"],clean["clean"],clean["hintTotal"]),(2,1,4))
        self.assertEqual(self.client.get(url).json(),clean)
        self.assertEqual(Record.objects.get(name="learn4/foundations/applied").data,{"note":"keep"})
        self.assertEqual(self.client.get(self.path).json()["completed"],["foundations"])
        state=empty()
        state.update(last=date.today().isoformat(),streak=1)
        self.assertFalse(summary(state,date.today()+timedelta(days=2))["due"])
        self.assertTrue(summary(state,date.today()+timedelta(days=3))["due"])

    def test_first_check_with_help_is_not_independent(self):
        self.post("hint",0)
        solved=self.post("check",1,[2]).json()
        self.assertTrue(solved["first"])
        self.assertTrue(solved["firstAided"])
        self.assertTrue(solved["assisted"])
        self.assertFalse(solved["independent"])

    def test_alternative_work_and_same_day_replay(self):
        def submit(action, revision, answer):
            return self.client.post(self.path,dict(set="linear",slot=0,action=action,revision=revision,
                                                   answer=answer),content_type="application/json").json()
        first=submit("check",0,[1,3])
        self.assertIn("Your [1, 3]",first["worked"])
        self.assertTrue(first["independent"])
        submit("again",1,None)
        second=submit("check",2,[3,0])
        self.assertEqual(second["interval"],first["interval"])
        self.assertEqual(second["clean"],2)

    def test_hints_and_replay_across_bank(self):
        for key in DECKS:
            for slot in range(len(deck(key,0))):
                rev=0
                def act(action,answer=None):
                    nonlocal rev
                    body=dict(action=action,revision=rev,answer=answer,set=key,slot=slot)
                    response=self.client.post(self.path,body,content_type="application/json")
                    self.assertEqual(response.status_code,200,(key,slot,response.content[:150]))
                    rev+=1
                    return response.json()
                for variant in range(3):
                    if variant:
                        value=act("again")
                        self.assertEqual(value["variant"],variant)
                        self.assertNotIn("worked",value)
                    if not variant:
                        act("hint")
                        hint=act("hint")
                        self.assertNotIn("solution",hint)
                    result=act("check",deck(key,variant)[slot].solution)
                    self.assertTrue(result["solved"])
                    self.assertEqual(result["independent"],bool(variant))


class GuidedPause(TestCase):
    def test_unmodified_legacy_attempt(self):
        data=empty()
        data.update(revision=5,answer=[2],last="2026-01-21",solved=True,first=True,firstAided=True,
                    tries=1,passes=1,assisted=True,hints=1,hintTotal=1,priorReview=True)
        row=Record.objects.create(name="visual51/arrays/0",data=data)
        r=self.client.get("/api/v1/challenges?set=arrays&slot=0").json()
        self.assertEqual((r["assisted"],r["helpedRounds"],r["patterns"],r["lastClean"]),(True,1,{},""))
        row.refresh_from_db()
        self.assertEqual(row.data,data)

    def test_pattern_boundaries(self):
        from tutoring import pattern
        cases=[
            ("index",0,[0,0,0,0],"empty selection"),
            ("broadcast",0,[1,1,1,0,0,0],"row selected for column"),
            ("wires",0,[1,1,0,0],"control and target reversed"),
            ("chains",1,[0,0,1,0,0],"repeats omitted"),
            ("programs",0,[1,1,0,0],"key reuse"),
            ("inference",1,[1,0,0,0,1,0,0,0],"missing false alarms")]
        for key,slot,a,code in cases:
            q=deck(key,0)[slot]
            self.assertTrue(q.valid(a) and q.check(a))
            self.assertEqual(pattern(key,slot,q,a),code)

    def test_elementary_assistance(self):
        def send(action,rev,answer=None):
            return self.client.post("/api/v1/challenges",dict(set="conditioning",slot=0,answer=answer,
                                    action=action,revision=rev),content_type="application/json")
        first=send("explain",0).json()
        self.assertTrue(first["coached"])
        self.assertEqual(first["tries"],0)
        self.assertEqual(send("explain",0).status_code,409)
        self.assertEqual(send("explain",1).status_code,400)
        result=send("check",1,deck("conditioning",0)[0].solution).json()
        self.assertTrue(result["assisted"])
        self.assertFalse(result["independent"])
        self.assertEqual(result["clean"],0)

    def test_revision_and_help(self):
        def send(action,rev,a=None):
            return self.client.post("/api/v1/challenges",dict(set="conditioning",slot=0,answer=a,
                                    action=action,revision=rev),content_type="application/json")
        self.assertEqual(send("coach",0).status_code,400)
        wrong=[1,1,0,0]
        for i in range(2):
            self.assertEqual(send("check",i,wrong).json()["recentError"],"condition reversed")
        self.assertEqual(send("coach",1).status_code,409)
        r=send("coach",2).json()
        self.assertEqual(r["answer"],wrong)
        self.assertEqual(r["patterns"],{"condition reversed":2})
        self.assertEqual(send("coach",3).status_code,400)
        r=send("check",3,deck("conditioning",0)[0].solution).json()
        self.assertTrue(r["assisted"] and r["review"])
        self.assertEqual((r["helpedRounds"],r["clean"],r["interval"]),(1,0,1))
        again=send("again",4).json()
        self.assertFalse(again["coached"])
        self.assertEqual(again["coachedTotal"],1)


class TransferMath(SimpleTestCase):
    def test_new_constructions(self):
        for v in range(3):
            for name,slot,condition in [
                ("vectors",2,lambda a:min(a)>0 and np.dot([2,1],a)==4+v),
                ("reverse",0,lambda a:max(a)==4 and sum(a)==6+v),
                ("weights",1,lambda a:sum(a)==4+2*v and a[1]+a[2]==2+v and a[2]<=1),
                ("spread",1,lambda a:a[0]<a[1] and np.mean(a)==3+v and np.var(a)==4),
                ("products",2,lambda a:np.array_equal(np.matmul([[1,1],[2,1]],a),[3+v,4+v])),
            ]:
                q=deck(name,v)[slot]
                for a in product(range(q.board["min"],q.board["max"]+1),repeat=len(q.solution)):
                    self.assertEqual(not q.check(list(a)),condition(a),(name,v,a))
            a=np.arange(6).reshape(2,3)
            self.assertEqual(chosen(deck('index',v)[2]),[a.T[[1,2,0][v],1]])
            self.assertEqual(chosen(deck('calibrate',v)[1]),np.flatnonzero((a+[[2],[-1]]+[0,1,-2])==a).tolist())
            correction=np.zeros((2,1,3))
            correction[1,0,1]=1
            self.assertEqual(chosen(deck("expand",v)[2]),np.flatnonzero(np.broadcast_to(correction,(2,2,3))).tolist())
            self.assertEqual(chosen(deck('gradients',v)[2]),[i for i,r in enumerate([0,.25,.5,1,1.5,2]) if (2-4*r)**2<4])
            self.assertTrue(np.array_equal(np.array([1,3,2,4]).reshape(2,2).sum(1),deck("potentials",v)[1].solution))
