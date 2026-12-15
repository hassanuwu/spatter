"""How far off is the finder? Try many secret sources and count the centimeters."""

import random
from statistics import median

from find_source import distance, find_source
from simulate import flick, random_source

SOURCES = 40


def report(name, gravity=True, **flick_settings):
    random.seed(2000)  # the same secret sources for every row
    misses = []
    for _ in range(SOURCES):
        source = random_source()
        found, _ = find_source(flick(source, **flick_settings), gravity)
        misses.append(distance(found, source) * 100)
    misses.sort()
    print(f"{name:34} typical {median(misses):5.1f} cm   9 of 10 under {misses[int(SOURCES * 0.9) - 1]:5.1f} cm", flush=True)


if __name__ == "__main__":
    report("Straight lines, 5 m/s", gravity=False)
    report("With gravity, 5 m/s")
    report("With gravity, 8 m/s", speed=8.0)
    report("With gravity, 3 m/s", speed=3.0)
    report("5 m/s, speeds twice as mixed", speed_spread=0.2)
    report("5 m/s, only 15 drops", drop_count=15)
