// Harvest Hollow — boot + game loop. Wires the canvas, the world, input and
// rendering together; keeps the frame loop, particles and tiny WebAudio
// blips here so world.js stays pure logic and render.js stays pure drawing.

import { CANVAS_H, CANVAS_W } from './config.js';
import { makeRng } from './random.js';
import { canvasPoint, handleClick, handleKey, plotCentre } from './input.js';
import { drawWorld } from './render.js';
import { applyShotScene } from './shots.js';
import { freshWorld } from './world.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

const world = freshWorld();
const rng = makeRng(shotName ? seed : (Date.now() % 2147483647));

let audioCtx = null;
function blip(freq, dur = 0.07, type = 'sine', gain = 0.05) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Sound is garnish; a missing AudioContext must never break the game.
  }
}

function spawnParticles(x, y, color, count, spread = 26) {
  for (let i = 0; i < count; i++) {
    world.particles.push({
      x: x + (rng() - 0.5) * spread,
      y: y + (rng() - 0.5) * spread,
      vx: (rng() - 0.5) * 0.6,
      vy: -0.4 - rng() * 0.8,
      life: 40 + rng() * 20,
      maxLife: 60,
      size: 2 + rng() * 3,
      color,
    });
  }
}

function feedback(tag, x, y) {
  if (tag === 'plant') {
    blip(520, 0.08, 'triangle');
    spawnParticles(x, y, '#69b455', 10);
  } else if (tag === 'water') {
    blip(300, 0.12, 'sine', 0.04);
    spawnParticles(x, y - 6, '#4aa3df', 12);
  } else if (tag === 'harvest') {
    blip(760, 0.1, 'triangle');
    blip(980, 0.12, 'triangle');
    spawnParticles(x, y, '#ffd94a', 14);
  } else if (tag === 'clear') {
    blip(220, 0.08, 'square', 0.03);
    spawnParticles(x, y, '#8a7a5c', 8);
  } else if (tag === 'buy') {
    blip(660, 0.08, 'triangle');
  } else if (tag === 'select') {
    blip(440, 0.05, 'sine', 0.03);
  } else if (tag === 'end-day') {
    blip(392, 0.15, 'sine', 0.04);
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}

function announce() {
  if (!statusLine) return;
  const ready = world.plots.filter((p) => p.crop && p.age >= 0).length;
  statusLine.textContent =
    `Hari ${world.day} dari 20. Koin ${world.coins}. ` +
    `${ready} petak ditanami. Alat: ${world.tool}.`;
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(canvas, event.clientX, event.clientY);
  world.mouse.x = p.x;
  world.mouse.y = p.y;
  world.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => {
  world.mouse.inside = false;
});
canvas.addEventListener('click', (event) => {
  const p = canvasPoint(canvas, event.clientX, event.clientY);
  world.mouse.x = p.x;
  world.mouse.y = p.y;
  const tag = handleClick(world, rng, p.x, p.y);
  feedback(tag, p.x, p.y);
  announce();
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  const tag = handleKey(world, rng, event.key);
  if (tag) {
    const c = plotCentre(0);
    feedback(tag, c.x, c.y);
    announce();
  }
});
window.addEventListener('resize', fitCanvas);

fitCanvas();

// Deterministic autopilot scenes for screenshots (?shot=start|play|harvest|end).
if (shotName) {
  applyShotScene(world, shotName, seed);
}

// Test hook only: ?debug=1 exposes the world for automated play-tests.
if (params.get('debug') === '1') window.__harvestWorld = world;

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  for (const p of world.particles) {
    p.x += p.vx * (dt / 16);
    p.y += p.vy * (dt / 16);
    p.life -= dt / 16;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  drawWorld(ctx, world, now);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
