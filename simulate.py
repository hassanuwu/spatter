"""Throw drops from a point in the air and record the stains they leave on a wall.

Everything is in meters and seconds. x is to the right, height is up from the floor,
depth is the distance from the wall.
"""

import math
import random
from dataclasses import dataclass

GRAVITY = 9.81


@dataclass
class Source:
    x: float
    height: float
    depth: float


@dataclass
class Stain:
    x: float
    height: float
    angle: float  # the way the drop was travelling along the wall, in radians: 0 is right, pi/2 is up
    roundness: float  # width / length of the oval: 1 is a circle (hit straight on), near 0 is a long streak


def random_source():
    return Source(random.uniform(-0.5, 0.5), random.uniform(0.8, 1.6), random.uniform(0.4, 1.2))


def throw_drop(source, speed):
    """Return the stain of one drop, or None when it lands on the floor."""
    # shortcut: no air resistance, add it when real photos show the paths bending more than this
    sideways = random.uniform(-1.0, 1.0)  # launch direction, radians away from straight at the wall
    upward = random.uniform(-0.7, 0.9)
    vx = speed * math.sin(sideways) * math.cos(upward)
    vh = speed * math.sin(upward)
    vd = speed * math.cos(sideways) * math.cos(upward)  # toward the wall

    time = source.depth / vd
    height = source.height + vh * time - GRAVITY * time**2 / 2
    if height < 0:
        return None

    vh -= GRAVITY * time  # gravity has changed the direction by the time it lands
    impact_speed = math.hypot(vx, vh, vd)
    return Stain(source.x + vx * time, height, math.atan2(vh, vx), vd / impact_speed)


def measure(stain, angle_error=math.radians(2), roundness_error=0.02):
    """Return the stain as a person with a ruler would see it: a little wrong."""
    roundness = min(1.0, max(0.05, random.gauss(stain.roundness, roundness_error)))
    return Stain(stain.x, stain.height, random.gauss(stain.angle, angle_error), roundness)


def flick(source, drop_count=50, speed=5.0, speed_spread=0.1):
    """One flick: the drops leave at about the same speed. Return the measured stains."""
    stains = []
    while len(stains) < drop_count:
        stain = throw_drop(source, random.gauss(speed, speed * speed_spread))
        if stain:
            stains.append(measure(stain))
    return stains
