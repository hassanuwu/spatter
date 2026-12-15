"""One flick from a secret point: find it and draw what happened."""

import math
import random
import sys

import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse

from find_source import distance, fall_during_flight, find_source, speed_from
from simulate import flick, random_source

GREEN = "#1f8a4c"
INK = "#1c1c1a"
QUIET = "#8a8a84"


def path(stain, source, bend):
    """Points on the way from the source to the stain: lists of x, height and depth."""
    right, up = stain.x - source.x, stain.height - source.height
    fall = fall_during_flight(right, up, source.depth, bend)
    parts = [i / 30 for i in range(31)]  # 0 at the source, 1 at the wall
    return (
        [source.x + right * p for p in parts],
        [source.height + (up + fall) * p - fall * p**2 for p in parts],
        [source.depth * (1 - p) for p in parts],
    )


def draw(stains, secret, found, straight, bend):
    left, right = min(s.x for s in stains) - 0.1, max(s.x for s in stains) + 0.1
    top = max(s.height for s in stains) + 0.1
    back = max(secret.depth, found.depth, straight.depth) + 0.1
    # Panels as wide as what they show, so one meter is equally long in both
    figure, (wall, side) = plt.subplots(
        1, 2, figsize=(11, 7), sharey=True, layout="constrained", width_ratios=(right - left, back)
    )

    for stain in stains:
        xs, heights, depths = path(stain, found, bend)
        wall.plot(xs, heights, color=GREEN, alpha=0.2, linewidth=0.8)
        side.plot(depths, heights, color=GREEN, alpha=0.3, linewidth=0.8)
        width = 0.025  # drawn bigger than life, so the shape is easy to see
        wall.add_patch(Ellipse((stain.x, stain.height), width / stain.roundness, width, angle=math.degrees(stain.angle), color=GREEN))

    for panel, across in ((wall, "x"), (side, "depth")):
        panel.plot(getattr(straight, across), straight.height, "x", color=QUIET, markersize=9, label="Found with straight lines")
        panel.plot(getattr(secret, across), secret.height, "o", color=INK, markersize=14, fillstyle="none", label="Secret source")
        panel.plot(getattr(found, across), found.height, "o", color=INK, markersize=5, label="Found with gravity")
        panel.set_aspect("equal")
        panel.spines[["top", "right"]].set_visible(False)

    wall.set(title="The wall from the front", xlabel="left and right (m)", ylabel="height (m)", xlim=(left, right), ylim=(0, top))
    side.set(title="From the side", xlabel="distance from the wall (m)", xlim=(0, back))
    figure.legend(*side.get_legend_handles_labels(), frameon=False, loc="outside lower center", ncols=3)
    figure.savefig("result.png", dpi=110)


if __name__ == "__main__":
    random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 3)
    secret = random_source()
    stains = flick(secret)

    found, bend = find_source(stains)
    straight, _ = find_source(stains, gravity=False)

    for name, s in (("Secret source", secret), ("Found", found), ("Straight lines", straight)):
        print(f"{name:15} x {s.x:5.2f}  height {s.height:5.2f}  depth {s.depth:5.2f}   off by {distance(s, secret) * 100:4.1f} cm")
    print(f"Speed found: {speed_from(bend):.1f} m/s (the drops left at about 5.0)")
    draw(stains, secret, found, straight, bend)
