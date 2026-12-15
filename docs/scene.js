// Draws the wall, the stains and the paths in 3D on a flat canvas.

import { seenDirection } from "./find_source.js";

const CENTER = { x: 0, height: 1.25, depth: 0.5 }; // the camera turns around this point
const CAMERA_DISTANCE = 6; // meters
const WALL = { left: -2, right: 2, top: 2.75 };
const FLOOR_DEPTH = 1.5;
const STAIN_WIDTH = 0.035; // larger than life, so the shape is easy to see

const GREEN = "#1f8a4c";
const INK = "#1c1c1a";
const WHITE = "#ffffff";
const LINE = "#e3e3df";

const point = (x, height, depth) => ({ x, height, depth });
const radians = (degrees) => (degrees * Math.PI) / 180;

// The way back from a stain, using only what its oval shows and the bend. It does not know the guess,
// so when the paths really meet in one point, that is the proof.
function wayBack(stain, reach, bend) {
  const [right, up, forward] = seenDirection(stain);
  const longer = reach / forward;
  const vx = right * longer;
  const vh = up * longer;
  const flat = vx ** 2 + reach ** 2;
  const fall = (flat + (vh + 2 * (flat + vh ** 2) * bend) ** 2) * bend;
  return Array.from({ length: 25 }, (_, i) => {
    const part = i / 24; // 0 at the wall, 1 as far from the wall as the guess
    return point(stain.x - vx * part, stain.height - vh * part - fall * part ** 2, reach * part);
  });
}

function outline(stain) {
  const long = STAIN_WIDTH / stain.roundness / 2;
  const short = STAIN_WIDTH / 2;
  return Array.from({ length: 20 }, (_, i) => {
    const turn = (2 * Math.PI * i) / 20;
    const a = long * Math.cos(turn);
    const b = short * Math.sin(turn);
    return point(
      stain.x + a * Math.cos(stain.angle) - b * Math.sin(stain.angle),
      stain.height + a * Math.sin(stain.angle) + b * Math.cos(stain.angle),
      0,
    );
  });
}

// yaw and pitch: how far the camera is turned sideways and up, in degrees
export function drawScene(canvas, { yaw, pitch }, { stains, drops, finder, secret, label }) {
  const { clientWidth: width, clientHeight: height } = canvas;
  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  const pen = canvas.getContext("2d");
  pen.scale(devicePixelRatio, devicePixelRatio);

  const zoom = Math.min(width / 4.6, height / 3.1);
  const [sinYaw, cosYaw, sinPitch, cosPitch] = [
    Math.sin(radians(yaw)), Math.cos(radians(yaw)), Math.sin(radians(pitch)), Math.cos(radians(pitch)),
  ];

  // From a point in the room to a spot on the screen: turn it, then make far things smaller
  function onScreen(p) {
    const x = p.x - CENTER.x;
    const up = p.height - CENTER.height;
    const depth = p.depth - CENTER.depth;
    const across = x * cosYaw - depth * sinYaw;
    const near = x * sinYaw + depth * cosYaw;
    const vertical = up * cosPitch - near * sinPitch;
    const toCamera = near * cosPitch + up * sinPitch;
    const scale = (zoom * CAMERA_DISTANCE) / (CAMERA_DISTANCE - toCamera);
    return [width / 2 + across * scale, height / 2 - vertical * scale];
  }

  function trace(points) {
    pen.beginPath();
    points.forEach((p) => pen.lineTo(...onScreen(p)));
  }

  function dot(p, radius) {
    pen.beginPath();
    pen.arc(...onScreen(p), radius, 0, 2 * Math.PI);
  }

  // The wall and the floor, with a line every half meter
  trace([point(WALL.left, 0, 0), point(WALL.right, 0, 0), point(WALL.right, WALL.top, 0), point(WALL.left, WALL.top, 0)]);
  pen.fillStyle = WHITE;
  pen.fill();
  pen.strokeStyle = LINE;
  for (let x = WALL.left; x <= WALL.right; x += 0.5) {
    trace([point(x, WALL.top, 0), point(x, 0, 0), point(x, 0, FLOOR_DEPTH)]);
    pen.stroke();
  }
  for (let h = 0; h <= WALL.top; h += 0.5) {
    trace([point(WALL.left, h, 0), point(WALL.right, h, 0)]);
    pen.stroke();
  }
  for (let d = 0.5; d <= FLOOR_DEPTH; d += 0.5) {
    trace([point(WALL.left, 0, d), point(WALL.right, 0, d)]);
    pen.stroke();
  }

  pen.fillStyle = GREEN;
  for (const stain of stains) {
    trace(outline(stain));
    pen.fill();
  }
  for (const drop of drops) {
    dot(drop, 2.5);
    pen.fill();
  }

  if (finder) {
    pen.strokeStyle = GREEN;
    pen.globalAlpha = 0.35;
    for (const stain of stains) {
      trace(wayBack(stain, finder.guess.depth, finder.bend.data));
      pen.stroke();
    }
    pen.globalAlpha = 1;
    pen.fillStyle = INK;
    dot(finder.guess, 5);
    pen.fill();
  }
  if (secret) {
    pen.strokeStyle = INK;
    pen.lineWidth = 1.5;
    dot(secret, 11);
    pen.stroke();
  }
  if (label) {
    const [x, y] = onScreen(finder.guess);
    pen.font = "15px Geist, system-ui, sans-serif";
    pen.fillStyle = INK;
    pen.strokeStyle = "#f5f5f3"; // keeps the text readable on top of the paths
    pen.lineWidth = 5;
    pen.lineJoin = "round";
    const left = Math.min(x + 20, width - pen.measureText(label).width - 4);
    pen.strokeText(label, left, y - 18);
    pen.fillText(label, left, y - 18);
  }
}
