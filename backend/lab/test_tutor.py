import math
from django.test import SimpleTestCase
from api import registry, run
from catalog import practice, stories, reading


class TutorTests(SimpleTestCase):
    def test_lesson_coverage(self):
        for source in (practice, stories, reading):
            self.assertEqual(source.keys(), registry.keys())
        for key, spec in registry.items():
            with self.subTest(lesson=key):
                parts = [spec[field] for field in
                         ('concept', 'example', 'reading', 'solution', 'task', 'takeaway')]
                parts.extend(spec['text'][3:5])
                self.assertEqual(len(set(parts)), len(parts))
                self.assertTrue(all(len(part.strip()) > 10 for part in parts))
                self.assertTrue(math.isfinite(spec['text'][5]))
        self.assertEqual(len(set(row[0] for row in practice.values())), len(registry))

    def test_legacy_vector_scenario(self):
        old = run('vectors', {'x': 2, 'y': 3, 'gain': 4})
        self.assertEqual(old['config']['w2'], 1)
        self.assertEqual(old['stats']['Dot product'], 11)

    def test_each_vector_entry(self):
        defaults = registry['vectors']['defaults']
        self.assertEqual(run('vectors', defaults)['stats']['Dot product'], 8)
        for key, value in [('x', -1), ('y', 0), ('gain', -2.5), ('w2', 3)]:
            settings = dict(defaults, **{key: value})
            result = run('vectors', settings)
            products = [settings['x'] * settings['gain'], settings['y'] * settings['w2']]
            self.assertEqual(list(result['charts'][0]['series']['Products']), products)
            self.assertAlmostEqual(result['stats']['Dot product'], sum(products))

    def test_function_is_one_line(self):
        result = run('functions', dict(x=3, gain=-1.5, bias=-4))
        self.assertEqual(result['stats']['f(x)'], -8.5)
        chart = result['charts'][0]
        self.assertEqual(list(chart['series']), ['Function'])
        self.assertEqual(chart['series']['Function'][chart['x'].index(3)], -8.5)

    def test_benchmark_method_alignment(self):
        result = run('benchmark', registry['benchmark']['defaults'])
        chart = result['charts'][1]
        for label, error in zip(chart['x'], chart['series']['Error']):
            fraction = result['stats'][label + ' fraction']
            self.assertAlmostEqual(error, abs(fraction - result['config']['p']))

    def test_array_default_shows_an_edit(self):
        settings = registry['arrays']['defaults']
        self.assertNotEqual(settings['index'], settings['gain'])
