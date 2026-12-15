// The JavaScript twin of find_source.py. It does one round at a time, so the page can show every step.

import { Value } from "./engine.js";
import { GRAVITY } from "./simulate.js";

export const ROUNDS = 400;
const STEP = 0.03; // about how far each number of the guess moves per round

// The direction the oval shows, as an arrow of length 1: right, up, toward the wall
export function seenDirection({ angle, roundness }) {
  const alongWall = Math.sqrt(1 - roundness ** 2);
  return [alongWall * Math.cos(angle), alongWall * Math.sin(angle), roundness];
}

// How far gravity pulls a drop down on its way
function fallDuringFlight(right, up, depth, bend) {
  const flat = right.mul(right).add(depth.mul(depth));
  const fall = flat.add(up.mul(up)).mul(bend);
  const launchUp = up.add(fall);
  return flat.add(launchUp.mul(launchUp)).mul(bend);
}

// The direction a drop from this guess would hit this spot in, as an arrow of length 1
function expectedDirection(stain, x, height, depth, bend) {
  const right = x.mul(-1).add(stain.x);
  let up = height.mul(-1).add(stain.height);
  up = up.add(fallDuringFlight(right, up, depth, bend).mul(-1));
  const length = right.mul(right).add(up.mul(up)).add(depth.mul(depth)).pow(0.5);
  return [right, up, depth].map((part) => part.mul(length.pow(-1)));
}

function directionError(stains, x, height, depth, bend) {
  let total = new Value(0);
  for (const stain of stains) {
    const seen = seenDirection(stain);
    expectedDirection(stain, x, height, depth, bend).forEach((expected, i) => {
      total = total.add(expected.add(-seen[i]).pow(2));
    });
  }
  return total.mul(1 / stains.length);
}

const average = (numbers) => numbers.reduce((a, b) => a + b) / numbers.length;

export class Finder {
  constructor(stains, gravity) {
    this.stains = stains;
    this.round = 0;
    // First guess: in front of the middle of the stains, half a meter from the wall, no bend
    this.x = new Value(average(stains.map((s) => s.x)));
    this.height = new Value(average(stains.map((s) => s.height)));
    this.depth = new Value(0.5);
    this.bend = new Value(0);
    this.learned = gravity ? [this.x, this.height, this.depth, this.bend] : [this.x, this.height, this.depth];
    this.average = this.learned.map(() => 0); // of the last gradients: which way to go
    this.size = this.learned.map(() => 0); // of the last gradients, squared: how big they usually are
  }

  get guess() {
    return { x: this.x.data, height: this.height.data, depth: this.depth.data };
  }

  // The speed that bends a path this much. Infinite for a straight path.
  get speed() {
    return this.bend.data > 0 ? Math.sqrt(GRAVITY / 2 / this.bend.data) : Infinity;
  }

  get done() {
    return this.round === ROUNDS;
  }

  // One round of the Adam method, explained in find_source.py
  improve() {
    this.round += 1;
    for (const number of this.learned) number.grad = 0;
    directionError(this.stains, this.x, this.height, this.depth, this.bend).backward();

    const step = STEP * (1 - this.round / (ROUNDS + 1));
    this.learned.forEach((number, i) => {
      this.average[i] = 0.9 * this.average[i] + 0.1 * number.grad;
      this.size[i] = 0.99 * this.size[i] + 0.01 * number.grad ** 2;
      const direction = this.average[i] / (1 - 0.9 ** this.round);
      const usual = Math.sqrt(this.size[i] / (1 - 0.99 ** this.round));
      number.data -= (step * direction) / (usual + 1e-9);
    });
  }
}

export const distance = (a, b) => Math.hypot(a.x - b.x, a.height - b.height, a.depth - b.depth);
