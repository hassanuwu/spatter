"""The JavaScript in docs/ must find the same source as the Python code, and its simulator must be fair. Needs Node."""

import json
import random
import subprocess
import unittest
from dataclasses import asdict
from pathlib import Path

from find_source import find_source
from simulate import flick, random_source


def run_javascript(script, question):
    answer = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        input=json.dumps(question), capture_output=True, text=True, check=True, cwd=Path(__file__).parent,
    )
    return json.loads(answer.stdout)


FIND = """
import { Finder } from "./docs/find_source.js";
import { readFileSync } from "node:fs";
const { stains, gravity } = JSON.parse(readFileSync(0, "utf8"));
const finder = new Finder(stains, gravity);
while (!finder.done) finder.improve();
console.log(JSON.stringify([finder.guess.x, finder.guess.height, finder.guess.depth, finder.bend.data]));
"""

MISSES = """
import { Finder, distance } from "./docs/find_source.js";
import { flick, randomSource } from "./docs/simulate.js";
const misses = Array.from({ length: 40 }, () => {
  const source = randomSource();
  const finder = new Finder(flick(source, 5).stains, true);
  while (!finder.done) finder.improve();
  return distance(finder.guess, source);
});
console.log(JSON.stringify(misses.sort((a, b) => a - b)));
"""


class TestTwin(unittest.TestCase):
    def test_same_source_from_the_same_stains(self):
        random.seed(0)
        stains = flick(random_source())
        for gravity in (True, False):
            source, bend = find_source(stains, gravity)
            twin = run_javascript(FIND, {"stains": [asdict(s) for s in stains], "gravity": gravity})
            for ours, theirs in zip((source.x, source.height, source.depth, bend), twin, strict=True):
                self.assertAlmostEqual(ours, theirs, places=6)

    def test_page_simulator_is_found_as_well_as_the_python_one(self):
        misses = run_javascript(MISSES, None)
        print("typical miss on the page:", round(misses[20] * 100, 1), "cm")
        self.assertLess(misses[20], 0.06)  # usually near 0.026, the stains are random


if __name__ == "__main__":
    unittest.main()
