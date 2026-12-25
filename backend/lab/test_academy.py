from django.test import SimpleTestCase
from api import registry, lessons, run
import numpy as np


class AcademyTests(SimpleTestCase):
    def test_curriculum(self):
        self.assertEqual(len(lessons), 68)
        self.assertEqual(len({v['section'] for v in lessons.values()}), 7)
        self.assertEqual(list(lessons)[-1], 'atmosphere')
        self.assertIn('space', registry)
        for lesson in lessons.values():
            self.assertTrue(lesson['refs'])
            self.assertTrue(lesson['engineName'])

    def test_reference_values(self):
        def stats(key, **changes):
            return run(key, dict(lessons[key]['defaults'], **changes))['stats']
        self.assertEqual(stats('functions',gain=2,x=3,bias=1)['f(x)'],7)
        self.assertAlmostEqual(stats('rates',up=2,down=1,duration=1)['Final probability'],2*(1-np.exp(-3))/3)
        self.assertAlmostEqual(stats('execution',initial=0,p=.3,repeats=2)['Exact one'],.42,places=5)
        self.assertAlmostEqual(stats('boltzmann',beta=0)['Largest mass'],1/16)
        self.assertAlmostEqual(stats('atmosphere',prior=.1)['Posterior'],8/26)
        self.assertAlmostEqual(stats('atmosphere',prior=.1,alert=0)['Posterior'],2/74)
        self.assertAlmostEqual(stats('scan')['Scan result'],stats('scan')['Loop result'],places=5)
        self.assertEqual(stats('factors',order=1)['Output at zero'],2)
        self.assertEqual(stats('factors',order=0)['Output at zero'],1)

    def test_reproduction(self):
        # Execute only repository-authored examples with repository defaults.
        for key, spec in registry.items():
            configs = [spec['defaults']]
            if 'engine' in configs[0]:
                configs.append(dict(configs[0], engine='Torx'))
            for config in configs:
                with self.subTest(key=key, config=config):
                    result = run(key, config)
                    scope={'print':lambda *args:None}
                    exec(compile(result['code'], key, 'exec'), scope)
                    self.assertEqual(len(scope['charts']), len(result['charts']))
                    self.assertEqual(scope['stats'].keys(), result['stats'].keys())
                    if 'Transition matrix' in result['stats']:
                        np.testing.assert_allclose(np.sum(result['stats']['Transition matrix'],axis=0),1,atol=1e-6)
