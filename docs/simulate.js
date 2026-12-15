// The JavaScript twin of simulate.py. Meters and seconds. It also keeps the flight, to show it.

export const GRAVITY = 9.81;

const between = (low, high) => low + Math.random() * (high - low);

// A random number near the middle, usually not further away than the spread (Box-Muller method)
const near = (middle, spread) =>
  middle + spread * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export const randomSource = () => ({ x: between(-0.5, 0.5), height: between(0.8, 1.6), depth: between(0.4, 1.2) });

// Where a drop is, some time after it left the source
export const dropAt = ({ source, vx, vh, vd }, time) => ({
  x: source.x + vx * time,
  height: source.height + vh * time - (GRAVITY * time ** 2) / 2,
  depth: source.depth - vd * time,
});

function throwDrop(source, speed) {
  const sideways = between(-1, 1);
  const upward = between(-0.7, 0.9);
  const vx = speed * Math.sin(sideways) * Math.cos(upward);
  const vh = speed * Math.sin(upward);
  const vd = speed * Math.cos(sideways) * Math.cos(upward); // toward the wall
  return { source, vx, vh, vd, time: source.depth / vd };
}

// The stain as a person with a ruler would see it: a little wrong
function measuredStain(drop) {
  const { x, height } = dropAt(drop, drop.time);
  const vh = drop.vh - GRAVITY * drop.time; // gravity has changed the direction by the time it lands
  const roundness = drop.vd / Math.hypot(drop.vx, vh, drop.vd);
  return {
    x,
    height,
    angle: near(Math.atan2(vh, drop.vx), (2 * Math.PI) / 180),
    roundness: Math.min(1, Math.max(0.05, near(roundness, 0.02))),
  };
}

// One flick: the drops leave at about the same speed. Drops that land on the floor are left out.
export function flick(source, speed, dropCount = 50) {
  const drops = [];
  while (drops.length < dropCount) {
    const drop = throwDrop(source, near(speed, speed * 0.1));
    if (dropAt(drop, drop.time).height > 0) drops.push(drop);
  }
  return { drops, stains: drops.map(measuredStain) };
}
