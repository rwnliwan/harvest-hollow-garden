// Harvest Hollow — single source of truth for every number the game uses.
// Crops, seasons, prices, tuning. Nothing here talks to the DOM or the canvas;
// world.js reads these values and render.js draws them.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const DAYS_TOTAL = 20;
export const DAYS_PER_SEASON = 5;
export const BED_COUNT = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

export const MOISTURE_MAX = 100;
export const MOISTURE_WATER_GAIN = 50;
export const MOISTURE_DAILY_LOSS = 25;
export const MOISTURE_PLANT_START = 40;

export const START_COINS = 40;
export const START_SEEDS_EACH = 3;
export const SEASON_BONUS_MULT = 2;
export const SCORE_PER_HARVEST = 10;

export const PEST_SPAWN_CHANCE = 0.08;
export const WEED_SPAWN_CHANCE = 0.1;
export const WEED_SPREAD_CHANCE = 0.15;

// One crop: how long it takes, what it sells for, what its seed costs,
// which season doubles its sale price, and the colours its four stages use.
export const CROPS = [
  {
    id: 'radish',
    name: 'Lobak',
    growDays: 1,
    sellPrice: 6,
    seedPrice: 2,
    bonusSeason: 0,
    leaf: '#3f9e4d',
    body: '#d94f5c',
    accent: '#f2f2f2',
  },
  {
    id: 'lettuce',
    name: 'Selada',
    growDays: 2,
    sellPrice: 12,
    seedPrice: 3,
    bonusSeason: 0,
    leaf: '#69b455',
    body: '#8fce6b',
    accent: '#c9e8a8',
  },
  {
    id: 'carrot',
    name: 'Wortel',
    growDays: 2,
    sellPrice: 15,
    seedPrice: 4,
    bonusSeason: 1,
    leaf: '#3f9e4d',
    body: '#e07b2e',
    accent: '#f5a65b',
  },
  {
    id: 'tomato',
    name: 'Tomat',
    growDays: 3,
    sellPrice: 26,
    seedPrice: 6,
    bonusSeason: 1,
    leaf: '#2f7d3a',
    body: '#d9382b',
    accent: '#f26d5f',
  },
  {
    id: 'pumpkin',
    name: 'Labu',
    growDays: 4,
    sellPrice: 45,
    seedPrice: 10,
    bonusSeason: 2,
    leaf: '#2f7d3a',
    body: '#e08a1e',
    accent: '#f2b544',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Four seasons, five days each. The sky, the soil tint and the banner change
// with the season so the player can read the season at a glance.
export const SEASONS = [
  { id: 'spring', name: 'Semi', skyTop: '#bfe8c9', skyBottom: '#eaf7e4', soil: '#7a5230', bonusCrop: 'radish' },
  { id: 'summer', name: 'Panas', skyTop: '#f7e3a1', skyBottom: '#fdf6d8', soil: '#8a5f36', bonusCrop: 'tomato' },
  { id: 'autumn', name: 'Gugur', skyTop: '#f2c48d', skyBottom: '#fbeed3', soil: '#7d4f2a', bonusCrop: 'pumpkin' },
  { id: 'winter', name: 'Dingin', skyTop: '#b9d2e8', skyBottom: '#e8f1f8', soil: '#6b4a33', bonusCrop: null },
];

export function seasonOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonBonusApplies(crop, day) {
  return CROP_BY_ID[crop].bonusSeason === seasonOfDay(day);
}

export function salePrice(crop, day) {
  const base = CROP_BY_ID[crop].sellPrice;
  return seasonBonusApplies(crop, day) ? base * SEASON_BONUS_MULT : base;
}
