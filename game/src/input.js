// Harvest Hollow — mouse + keyboard input. Translates clicks and keys into
// world actions and tells main.js what feedback (sound, particles) to play.

import { CROPS } from './config.js';
import { endDayButton, hitTest, plotRect } from './render.js';
import {
  advanceDay,
  buySeed,
  clearPlot,
  dismissNight,
  harvestCrop,
  plantSeed,
  resetWorld,
  waterPlot,
} from './world.js';

// Convert a pointer event's client position into canvas coordinates,
// honouring the canvas's on-screen scale.
export function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * canvas.width,
    y: ((clientY - rect.top) / rect.height) * canvas.height,
  };
}

// One click. Returns a feedback tag main.js turns into particles/sound:
// 'plant' | 'water' | 'harvest' | 'clear' | 'buy' | 'select' | 'end-day' | null.
export function handleClick(world, rng, x, y) {
  if (world.phase === 'night') {
    dismissNight(world);
    return 'end-day';
  }
  if (world.phase === 'over') return null;

  const hit = hitTest(world, x, y);
  if (hit.kind === 'end-day') {
    advanceDay(world, rng);
    return 'end-day';
  }
  if (hit.kind === 'tool') {
    world.tool = hit.tool;
    if (hit.tool === 'plant') world.selectedSeed = world.selectedSeed;
    return 'select';
  }
  if (hit.kind === 'seed') {
    world.selectedSeed = hit.crop;
    world.tool = 'plant';
    return 'select';
  }
  if (hit.kind === 'buy') {
    return buySeed(world, hit.crop) ? 'buy' : null;
  }
  if (hit.kind === 'plot') {
    const plot = world.plots[hit.index];
    if (world.tool === 'plant') {
      if (plot.weed || plot.pest) return clearPlot(world, hit.index) ? 'clear' : null;
      return plantSeed(world, hit.index) ? 'plant' : null;
    }
    if (world.tool === 'water') return waterPlot(world, hit.index) ? 'water' : null;
    if (world.tool === 'harvest') return harvestCrop(world, hit.index) ? 'harvest' : null;
    if (world.tool === 'clear') return clearPlot(world, hit.index) ? 'clear' : null;
  }
  return null;
}

// One key press. Returns the same feedback tags as handleClick.
export function handleKey(world, rng, key) {
  if (key === 'r' || key === 'R') {
    resetWorld(world);
    return 'select';
  }
  if (world.phase === 'night' && (key === ' ' || key === 'Enter')) {
    dismissNight(world);
    return 'end-day';
  }
  if (world.phase !== 'play') return null;
  if (key === ' ') {
    advanceDay(world, rng);
    return 'end-day';
  }
  if (key === 'w' || key === 'W') {
    world.tool = 'water';
    return 'select';
  }
  if (key === 'h' || key === 'H') {
    world.tool = 'harvest';
    return 'select';
  }
  if (key === 'c' || key === 'C') {
    world.tool = 'clear';
    return 'select';
  }
  const digit = Number.parseInt(key, 10);
  if (digit >= 1 && digit <= CROPS.length) {
    world.selectedSeed = CROPS[digit - 1].id;
    world.tool = 'plant';
    return 'select';
  }
  return null;
}

// Plot centre, for particles and for the autopilot's fake mouse.
export function plotCentre(index) {
  const bed = Math.floor(index / 6);
  const col = index % 6;
  const r = plotRect(bed, col);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export { endDayButton };
