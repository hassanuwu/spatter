"""Find where the drops came from, using gradients from engine.py.

1. Guess a source, and how much the paths bend.
2. Work out the direction each drop would hit the wall in.
3. Compare with the direction its oval shows. The total difference is the error.
4. Ask the engine which way to move the guess, take a small step, repeat.
"""

import math

from engine import Value
from simulate import GRAVITY, Source

ROUNDS = 400
STEP = 0.03  # about how far each number of the guess moves per round


def seen_direction(stain):
    """The direction the oval shows, as an arrow of length 1: right, up, toward the wall."""
    along_wall = math.sqrt(1 - stain.roundness**2)
    return along_wall * math.cos(stain.angle), along_wall * math.sin(stain.angle), stain.roundness


def fall_during_flight(right, up, depth, bend):
    """How far gravity pulls a drop down on its way. A drop twice as far away falls four times as much."""
    flat = right * right + depth * depth
    fall = (flat + up * up) * bend
    # The drop was launched a bit higher than straight at the wall, so its way was longer. Correct for that once.
    launch_up = up + fall
    return (flat + launch_up * launch_up) * bend


def expected_direction(stain, x, height, depth, bend):
    """The direction a drop from this guess would hit this spot in, as an arrow of length 1."""
    right = stain.x - x
    up = stain.height - height
    up = up - fall_during_flight(right, up, depth, bend)  # gravity turns the drop down while it flies
    length = (right * right + up * up + depth * depth) ** 0.5
    return right / length, up / length, depth / length


def direction_error(stains, x, height, depth, bend):
    total = 0
    for stain in stains:
        expected = expected_direction(stain, x, height, depth, bend)
        total += sum((e - s) ** 2 for e, s in zip(expected, seen_direction(stain)))
    return total / len(stains)


def descend(error_of, numbers):
    """Move the numbers downhill until the error is small.

    This is the Adam method: plain gradient steps, but every number gets its own step size,
    because a meter of depth and a bit of bend have gradients of very different sizes.
    """
    average = [0.0] * len(numbers)  # of the last gradients: which way to go
    size = [0.0] * len(numbers)  # of the last gradients, squared: how big they usually are

    for round in range(1, ROUNDS + 1):
        for number in numbers:
            number.grad = 0.0
        error_of(*numbers).backward()

        step = STEP * (1 - round / (ROUNDS + 1))  # smaller and smaller steps
        for i, number in enumerate(numbers):
            average[i] = 0.9 * average[i] + 0.1 * number.grad
            size[i] = 0.99 * size[i] + 0.01 * number.grad**2
            # Both averages start at 0, so the first rounds are scaled up
            direction = average[i] / (1 - 0.9**round)
            usual = math.sqrt(size[i] / (1 - 0.99**round))
            number.data -= step * direction / (usual + 1e-9)


def find_source(stains, gravity=True):
    """Return the source and the bend. gravity=False traces straight lines, like strings."""
    if len(stains) < 3:
        raise ValueError("at least 3 stains are needed to find a source")

    # First guess: in front of the middle of the stains, half a meter from the wall, no bend
    x = Value(sum(s.x for s in stains) / len(stains))
    height = Value(sum(s.height for s in stains) / len(stains))
    depth = Value(0.5)
    bend = Value(0.0)

    if gravity:
        descend(lambda *guess: direction_error(stains, *guess), [x, height, depth, bend])
    else:
        descend(lambda *guess: direction_error(stains, *guess, 0.0), [x, height, depth])
    return Source(x.data, height.data, depth.data), bend.data


def speed_from(bend):
    """The speed that bends a path this much, in meters per second. Infinite for a straight path."""
    return math.sqrt(GRAVITY / 2 / bend) if bend > 0 else math.inf


def distance(a, b):
    return math.dist((a.x, a.height, a.depth), (b.x, b.height, b.depth))
