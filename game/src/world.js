// Harvest Hollow — the game state and its rules. No drawing here, no DOM:
// pure state transitions the renderer reads and input.js calls.
//
// A plot: { crop, age, moisture, pest, weed }
//   crop: null when empty, else a crop id
//   age: days grown while watered (a crop is ready when age >= growDays)
//   moisture: 0..100, carried across days; a crop only grows while moisture > 0
//   pest: a bug is eating the crop (growth stops until cleared)
//   weed: a weed owns an empty plot (spreads to neighbours until pulled)

import {
  BED_COUNT,
  CROPS,
  CROP_BY_ID,
  DAYS_TOTAL,
  MOISTURE_DAILY_LOSS,
  MOISTURE_MAX,
  MOISTURE_PLANT_START,
  MOISTURE_WATER_GAIN,
  PEST_SPAWN_CHANCE,
  PLOT_COUNT,
  SCORE_PER_HARVEST,
  SEASONS,
  START_COINS,
  START_SEEDS_EACH,
  WEED_SPREAD_CHANCE,
  WEED_SPAWN_CHANCE,
  salePrice,
  seasonOfDay,
} from './config.js';

export function freshWorld() {
  const seeds = {};
  const harvested = {};
  for (const crop of CROPS) {
    seeds[crop.id] = START_SEEDS_EACH;
    harvested[crop.id] = 0;
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds,
    harvested,
    basket: {},
    plots: Array.from({ length: PLOT_COUNT }, () => ({
      crop: null,
      age: 0,
      moisture: 0,
      pest: false,
      weed: false,
    })),
    tool: 'water',
    selectedSeed: 'radish',
    phase: 'play', // 'play' | 'night' | 'over'
    nightReport: null,
    earnedToday: 0,
    harvestedToday: 0,
    coinsEarnedTotal: 0,
    mouse: { x: 640, y: 360, inside: false },
    particles: [],
    toast: '',
    toastUntil: 0,
  };
}

export function seasonIndex(world) {
  return seasonOfDay(world.day);
}

export function seasonName(world) {
  return SEASONS[seasonIndex(world)].name;
}

// Growth stage 0..3 from age vs the crop's grow time. Stage 3 is mature
// and glows; the crop is only harvestable once age reaches growDays.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_ID[plot.crop];
  const progress = Math.min(1, plot.age / crop.growDays);
  return Math.min(3, Math.floor(progress * 4));
}

export function isReady(plot) {
  return plot.crop !== null && plot.age >= CROP_BY_ID[plot.crop].growDays;
}

export function totalHarvested(world) {
  return Object.values(world.harvested).reduce((n, v) => n + v, 0);
}

export function finalScore(world) {
  return world.coins + totalHarvested(world) * SCORE_PER_HARVEST;
}

// ---- player actions (each returns true when it did something) ----

export function plantSeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.crop || plot.weed) return false;
  const seedId = world.selectedSeed;
  if (world.seeds[seedId] <= 0) return false;
  world.seeds[seedId] -= 1;
  plot.crop = seedId;
  plot.age = 0;
  plot.moisture = MOISTURE_PLANT_START;
  plot.pest = false;
  return true;
}

export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + MOISTURE_WATER_GAIN);
  return true;
}

export function harvestCrop(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !isReady(plot)) return false;
  const id = plot.crop;
  world.basket[id] = (world.basket[id] ?? 0) + 1;
  world.harvested[id] += 1;
  world.harvestedToday += 1;
  plot.crop = null;
  plot.age = 0;
  plot.moisture = 20;
  plot.pest = false;
  return true;
}

export function clearPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  if (plot.pest) {
    plot.pest = false;
    return true;
  }
  if (plot.weed) {
    plot.weed = false;
    return true;
  }
  return false;
}

export function buySeed(world, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop || world.coins < crop.seedPrice) return false;
  world.coins -= crop.seedPrice;
  world.seeds[cropId] += 1;
  return true;
}

// ---- the day cycle ----

// Sell the whole basket at today's prices (season bonus included) and
// return the sales lines for the night report.
export function sellBasket(world) {
  const lines = [];
  let earned = 0;
  for (const [id, count] of Object.entries(world.basket)) {
    if (count <= 0) continue;
    const price = salePrice(id, world.day);
    const total = price * count;
    earned += total;
    lines.push({ crop: id, count, price, total, bonus: price > CROP_BY_ID[id].sellPrice });
  }
  world.basket = {};
  world.coins += earned;
  world.coinsEarnedTotal += earned;
  world.earnedToday = earned;
  return { lines, earned };
}

// Grow every watered crop one day, dry the soil, then roll pests and weeds.
// Returns the night report; the caller decides whether to show it or go
// straight to the game-over screen on day 20.
export function advanceDay(world, rng) {
  const sales = sellBasket(world);
  let grew = 0;
  let driedOut = 0;
  let newPests = 0;
  let newWeeds = 0;

  for (const plot of world.plots) {
    if (plot.crop) {
      if (!plot.pest && plot.moisture > 0) {
        plot.age += 1;
        grew += 1;
      }
      const before = plot.moisture;
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DAILY_LOSS);
      if (before > 0 && plot.moisture === 0) driedOut += 1;
      if (!plot.pest && rng() < PEST_SPAWN_CHANCE) {
        plot.pest = true;
        newPests += 1;
      }
    } else if (!plot.weed && rng() < WEED_SPAWN_CHANCE) {
      plot.weed = true;
      newWeeds += 1;
    }
  }

  // Weeds spread to a neighbouring empty plot.
  for (let bed = 0; bed < BED_COUNT; bed++) {
    for (let i = 0; i < 6; i++) {
      const idx = bed * 6 + i;
      if (!world.plots[idx].weed) continue;
      for (const n of [idx - 1, idx + 1]) {
        const neighbour = world.plots[n];
        if (neighbour && !neighbour.crop && !neighbour.weed && rng() < WEED_SPREAD_CHANCE) {
          neighbour.weed = true;
          newWeeds += 1;
        }
      }
    }
  }

  const report = {
    day: world.day,
    season: seasonName(world),
    sales: sales.lines,
    earned: sales.earned,
    grew,
    driedOut,
    newPests,
    newWeeds,
    harvestedToday: world.harvestedToday,
  };
  world.harvestedToday = 0;
  world.earnedToday = 0;

  if (world.day >= DAYS_TOTAL) {
    world.phase = 'over';
  } else {
    world.day += 1;
    world.phase = 'night';
  }
  world.nightReport = report;
  return report;
}

export function dismissNight(world) {
  if (world.phase === 'night') world.phase = 'play';
}

export function resetWorld(world) {
  const fresh = freshWorld();
  Object.keys(fresh).forEach((k) => {
    world[k] = fresh[k];
  });
}
