// Garden world state: the raised beds, the season calendar and the weather.
// Moisture lives in each bed and carries between days, so yesterday's
// watering still matters tomorrow.

import { GRID_COLS, GRID_ROWS, SEASON_DAYS } from './config.js';

export function makeBed(col, row) {
  return {
    col, row,
    cropId: null,      // null = empty bed
    ageDays: 0,        // days since planting
    moisture: 35,      // 0..100 soil moisture
    tendedToday: false,
  };
}

export function makeWorld(seed) {
  const beds = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) beds.push(makeBed(col, row));
  }
  return {
    seed: seed >>> 0,
    rngState: (seed * 2654435761) >>> 0,
    day: 1,
    beds,
    weather: 'sunny',       // today's weather: sunny | cloudy | rain
    forecast: 'cloudy',     // tomorrow's forecast
    message: 'Day 1 of the season. Pick a seed, click a bed to plant.',
    seasonOver: false,
  };
}

// Small deterministic generator so shot scenes and weather repeat exactly.
export function nextRandom(world) {
  world.rngState = (world.rngState * 1664525 + 1013904223) >>> 0;
  return world.rngState / 4294967296;
}

export function pickWeather(world) {
  const roll = nextRandom(world);
  if (roll < 0.24) return 'rain';
  if (roll < 0.52) return 'cloudy';
  return 'sunny';
}

export function daysLeft(world) {
  return Math.max(0, SEASON_DAYS - world.day);
}

export function bedAt(world, col, row) {
  return world.beds[row * GRID_COLS + col] ?? null;
}
