import { Finder, distance } from "./find_source.js";
import { drawScene } from "./scene.js";
import { dropAt, flick, randomSource } from "./simulate.js";

const SLOW_MOTION = 0.15; // the flight is shown at 15% of real speed
const ROUNDS_PER_FRAME = 2;

const $ = (id) => document.getElementById(id);
const scene = $("scene");

const camera = { yaw: 38, pitch: 14 };
let secret, drops, stains; // this throw
let finder = null;
let misses = {}; // in centimeters, for curved and straight
let state = "flying"; // then "stains", "finding", "found"
let flightStart = null;
let nextFrame = null;

const pathKind = () => document.querySelector("[name=paths]:checked").value;

// ---------- What is on the page ----------

function draw(flightTime = Infinity) {
  drawScene(scene, camera, {
    stains: stains.filter((_, i) => drops[i].time <= flightTime),
    drops: drops.filter((d) => d.time > flightTime).map((d) => dropAt(d, flightTime)),
    finder,
    secret: state === "found" || state === "flying" ? secret : null,
    label: state === "found" ? `Off by ${misses[pathKind()].toFixed(1)} cm` : "",
  });
}

function showNumbers() {
  const miss = (kind) => (misses[kind] === undefined ? "–" : `${misses[kind].toFixed(1)} cm`);
  $("find").textContent = state === "finding" ? "Finding…" : "Find the source";
  $("find").disabled = state !== "stains";
  $("round").textContent = finder ? finder.round : "–";
  $("found-speed").textContent =
    finder && pathKind() === "curved" && Number.isFinite(finder.speed) ? `${finder.speed.toFixed(1)} m/s` : "–";
  $("curved").textContent = miss("curved");
  $("straight").textContent = miss("straight");
  $("speed-value").textContent = `${$("speed").value} m/s`;
}

// ---------- One frame at a time ----------

function tick(now) {
  nextFrame = null;
  let flightTime = Infinity;

  if (state === "flying") {
    flightStart ??= now;
    flightTime = ((now - flightStart) / 1000) * SLOW_MOTION;
    if (drops.every((d) => d.time <= flightTime)) state = "stains";
  } else if (state === "finding") {
    for (let i = 0; i < ROUNDS_PER_FRAME; i++) finder.improve();
    if (finder.done) {
      state = "found";
      misses[pathKind()] = distance(finder.guess, secret) * 100;
    }
  }

  draw(flightTime);
  showNumbers();
  if (state === "flying" || state === "finding") update();
}

function update() {
  nextFrame ??= requestAnimationFrame(tick);
}

// ---------- Actions ----------

function newThrow() {
  secret = randomSource();
  ({ drops, stains } = flick(secret, Number($("speed").value)));
  finder = null;
  misses = {};
  flightStart = null;
  state = matchMedia("(prefers-reduced-motion: reduce)").matches ? "stains" : "flying";
  update();
}

function find() {
  finder = new Finder(stains, pathKind() === "curved");
  state = "finding";
  update();
}

function turn(yaw, pitch) {
  camera.yaw = Math.max(-90, Math.min(90, yaw));
  camera.pitch = Math.max(0, Math.min(60, pitch));
  update();
}

$("find").onclick = find;
$("throw").onclick = newThrow;
$("speed").oninput = newThrow;
document.querySelectorAll("[name=paths]").forEach((choice) => {
  choice.onchange = () => {
    if (finder) find(); // the same throw again, with the other kind of path
  };
});
document.querySelectorAll("#views button").forEach((button) => {
  button.onclick = () => turn(Number(button.dataset.yaw), Number(button.dataset.pitch));
});

scene.onpointerdown = (event) => scene.setPointerCapture(event.pointerId);
scene.onpointermove = (event) => {
  if (scene.hasPointerCapture(event.pointerId)) {
    turn(camera.yaw - event.movementX * 0.4, camera.pitch + event.movementY * 0.3);
  }
};
scene.onkeydown = (event) => {
  const moves = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  turn(camera.yaw + move[0], camera.pitch + move[1]);
};

newThrow();
new ResizeObserver(update).observe(scene);
