import math
import random
import unittest

from find_source import distance, expected_direction, find_source, seen_direction, speed_from
from simulate import Source, flick, measure, random_source, throw_drop


def perfect_stains(source, speed, count=50):
    stains = []
    while len(stains) < count:
        stain = throw_drop(source, speed)
        if stain:
            stains.append(stain)
    return stains


class TestSpatter(unittest.TestCase):
    def setUp(self):
        random.seed(1000)

    def test_true_source_explains_every_stain(self):
        source, speed = Source(0.2, 1.3, 0.6), 8.0
        bend = 9.81 / 2 / speed**2
        for stain in perfect_stains(source, speed):
            expected = expected_direction(stain, source.x, source.height, source.depth, bend)
            self.assertLess(math.dist(expected, seen_direction(stain)), 0.02)

    def test_finds_the_source_and_speed_from_perfect_stains(self):
        source = Source(0.2, 1.3, 0.6)
        found, bend = find_source(perfect_stains(source, 8.0))
        self.assertLess(distance(found, source), 0.02)
        self.assertAlmostEqual(speed_from(bend), 8.0, delta=0.3)

    def test_gravity_beats_straight_lines_on_measured_stains(self):
        with_gravity = straight = 0
        for _ in range(5):
            source = random_source()
            stains = flick(source)
            with_gravity += distance(find_source(stains)[0], source) / 5
            straight += distance(find_source(stains, gravity=False)[0], source) / 5
        self.assertLess(with_gravity, 0.10)
        self.assertGreater(straight, 2 * with_gravity)

    def test_measured_roundness_stays_possible(self):
        for stain in perfect_stains(Source(0, 1.2, 0.8), 5.0):
            self.assertTrue(0 < measure(stain, roundness_error=0.5).roundness <= 1)

    def test_too_few_stains_fails(self):
        with self.assertRaises(ValueError):
            find_source(flick(Source(0, 1.2, 0.8), drop_count=2))


if __name__ == "__main__":
    unittest.main()
