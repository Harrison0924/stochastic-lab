"""Independent calculations for the three numeric exercises in each reference."""
from math import log, sqrt
from django.test import SimpleTestCase
from api import registry
from catalog import guidance
from practice import example, task, CHAPTERS

# In display order within a lesson. Keep the math here independent of the
# authored text files and of the interactive model's current slider values.
CASES = {
    "functions": (3+4*2, 20-3*4, (20-2)/3),
    "vectors": (2*4+3*2, 3*(-2)+4, 6/4),
    "matrices": (2*4+5*3, 2*4+2, 2*(1+4)+3+2),
    "transform": (3*2, -3+5, -(3+5)),
    "eigen": (.4-.6, 8/4, 4*2**3),
    "exponential": (log(1), 80/2**2, log(80/5, 2)),
    "logits": (4/5, 3/4, 3*2),
    "tangent": (2*3**2*2, 2*3, (25-9)/(5-3)),
    "direction": (4*(-3), 3-2*2, 3/2),
    "integration": (2**3/3, 4*6/2, 4*6/2+2*6),
    "landscape": (((-2)**2-1)**2, min(5,2,4), 2-(-1)),
    "rain": (1-.35, .8**2, 2*.2*.8),
    "dice": ((1-.25)/5, sum(i+j == 4 for i in range(1,7) for j in range(1,7)), 1/3),
    "uniform": (60/15, 5/20, (14-12)/(20-12)),
    "moments": (-.4*3, sqrt((6-10)**2/2+(14-10)**2/2), (31-15)/2),
    "conditional": (.09/.3, 12/20, 12/30),
    "bayes": (9/15, 8+18, 8/26),
    "station": (6/(6+4), 2+3, (2+3)/(2+3+3+2)),
    "kernels": (.25*.8+.75*.4, 50*.3, 30+50*.3),
    "markov": (1-.2-.15, 100*.4, 40*.8+60*.4),
    "rates": (2/(2+3), 3, 2/5),
    "convergence": (sqrt(9), .2*.8, .2*.8/.01**2),
    "mc": (sqrt(.2*.8/100), 50/200, 200*2**2),
    "gibbs": (1/2, 4/5, (.8+.1)/2),
    "metropolis": (1, min(1,2/8), min(1,8/2)),
    "arrays": (8-1, sum([4,10,8]), 10-6),
    "broadcast": (2-1+5+3, 3*2, 3*(1+2)),
    "keys": (4, 2+3, 5-1),
    "autodiff": (3*(-2)**2-2, 2+1, 2*(2+1)),
    "batches": (10/16, 5*2, 2),
    "compiled": (0, 30+2*5, 30//(5-2)+1),
    "scan": (-8*.5+1, 5*2-3, ((5*2-3)*2-3)*2-3),
    "trees": (2-.2*(-3), 2+1, 3*(-.2)),
    "execution": (2*.3*.7, 25/40, 25-40*.5),
    "pbit": (3/5, 20*.7, .3**2),
    "dial": (.8*.75, .8*.25, .8*(.75-.25)),
    "pmode": (3**2, 3**2, sqrt(9+16)),
    "pnot": (.35, 1-.2, .8**2+.2**2),
    "pswap": (.8+.2, .3, 2*.3*.7),
    "pcnot": (.45, .4*.5, .2/.2),
    "reset": (1-.65, 50*.4, 50*.4**2),
    "copy": (.75, .7, .5+.5*.7),
    "jump": (0, 1-.4, 1-.6**2),
    "shift": (5%5, 3%3, (2+8)%3),
    "gates_lab": (1/(1+3), 2*1+1, 2*0+0),
    "ising": (-1.5*(-1)*(-1), -2*1, 2-(-2)),
    "boltzmann": (2**-4, 3/4, 3**2/(1+3**2)),
    "diffusion": (0, 80*.1, (80-20)*(1-2*.1)),
    "reaction": (.7**2, 50*.8, 50*(1-.8**2)),
    "denoise": (.65*.5/.5, .8*.2, .16/(.16+.16)),
    "convolution": (1/(1+1), .25*2+4+.25*2, .25*6+4+.25*6),
    "gaussian": ((2*2)**2, .5*1*1, 1+1-2*.5),
    "affine": (1+2**2+2**2, -2*5+4, (-2)**2*3),
    "mixture": (.4*.6, 12/3, (12+2*30)/3),
    "hybrid": (-.2+.6, .75+.25*5, 2+.5+.5*5),
    "filtering": (8+.25*(4-8), .6*.8+.4*.3, 1.2/1.6),
    "langevin": (-5*.6, 2-.4+.1, 2-.4),
    "factors": ((3+2)*4, 2*10-3, 2*(10-3)),
    "block": (1/2, 3/5, 0),
    "losses": (log(.7/.7), 1/2, -log(.5**2)),
    "optimize": ((0+1)/2, -.2*(-4), -1+.8),
    "estimators": (2*(2-5), (4+8)/2-5, (1+9)/2),
    "gradient": ((.6-.4*2)*.5*.5, 8*.25, 8*.25*.75),
    "contrast": (.25*(.2-.6), .8-.5, 1+.2*(.8-.5)),
    "maxcut": (1, 2, 2*2),
    "policy": (5+1.5*2, (3+7)/2, (6-3)/(7-3)),
    "benchmark": (abs(.37-.45), 20/100, 1000/20*100),
    "atmosphere": (.6*.8+.4*.1, .3*.8, .3*.8+.7*.1),
    "space": (.25*.9/(.25*.9+.75*.1), 8+12, 8/(8+12)),
}


class InstructionTests(SimpleTestCase):
    def test_all_generated_chapter_cases(self):
        """Derive answers from the scenarios, independently of option order."""
        for n in range(3, 9):
            expected = {
                "foundations": (sum([4]*n + [2]*3), abs((18+3*n)-(8+4*n))),
                "distributions": (4*n/4, sum((x-10)**2 for x in (10-n, 10+n))/2),
                "conditioning": (100*n/20, 100*n/10),
                "inference": (100*n/(n+(10-n)), 100*(.2*n)/(.2*n+.2*(10-n))),
                "processes": (.6*10*n+.1*(100-10*n), 10*n/2+(100-10*n)/5),
                "simulation": (2*n*sqrt(100/400), 100*(50/100)*(n/50)),
                "chains": ((["A"]*n+["B"]).count("A"), 100*n/(10-n+n)),
                "energy": (100*2*n/sum([1, 2*n, 19-2*n]), n),
                "compute": (len([[0]*3 for _ in range(n)]), n+n+1),
                "circuits": (.8*10*n+.2*(100-10*n), 100*n/10),
                "decisions": (20-.5*(2*n), min(c for c, p in [(10,70),(20+n,94),(40,98)] if p>=90)),
                "capstone": (sum([40]*n)/20, 100*2*n/40),
            }
            self.assertEqual(set(CHAPTERS), expected.keys())
            for chapter, pair in expected.items():
                for part, value in enumerate(pair):
                    with self.subTest(chapter=chapter, part=part, n=n):
                        prompt, answer, why, error, hint, worked = example(chapter, part, n)
                        self.assertAlmostEqual(value, answer)
                        self.assertEqual(6, len({prompt, why, error, hint, worked, ""}))
                        variants = [task(chapter, part, i) for i in range(6)]
                        matches = [case for case in variants if case[0]["prompt"] == prompt]
                        self.assertEqual(len(matches), 1)
                        public, key, correct, solution = matches[0]
                        self.assertEqual((key, public["reasons"][correct], solution), (answer, why, worked))

    def test_reference_arithmetic(self):
        self.assertEqual(CASES.keys(), registry.keys())
        for lesson, expected in CASES.items():
            spec = registry[lesson]
            q, a, _, t, b, _ = spec["transfer"]
            for prompt, stored, result in zip((spec["text"][3], q, t),
                                              (spec["text"][5], a, b), expected):
                with self.subTest(lesson=lesson, question=prompt):
                    self.assertAlmostEqual(float(str(stored).replace("−", "-")), result,
                                           delta=.0005)

    def test_guidance_is_specific_and_separate(self):
        self.assertEqual(guidance.keys(), registry.keys())
        for key, spec in registry.items():
            with self.subTest(lesson=key):
                self.assertTrue(spec["question"].endswith("?"))
                self.assertGreater(len(spec["codeGuide"]), 30)
                self.assertEqual(spec["hints"][0], spec["text"][4])
                help_text = [*spec["hints"], *spec["transferHints"]]
                self.assertEqual(len(set(help_text)), 5)
                for line in help_text:
                    self.assertTrue(line.strip())
                    self.assertNotIn(line, [spec["solution"], *spec["transfer"][2::3]])
