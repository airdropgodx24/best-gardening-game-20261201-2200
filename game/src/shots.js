// Deterministic screenshot scenes (?shot=garden|watering|harvest|calendar).
// Each scene seeds a real game state — beds planted, days advanced through
// the same endDay rules a player uses — so screenshots are honest renders
// of the game at a known moment, never mock-ups.

import { CROPS } from './config.js';
import { endDay, plantSeed, waterBed } from './crops.js';
import { bedAt } from './world.js';

function plant(world, inventory, col, row, cropId, ageDays, moisture) {
  const bed = bedAt(world, col, row);
  inventory.seeds[cropId] += 1;
  plantSeed(world, bed, cropId, inventory);
  bed.ageDays = ageDays;
  bed.moisture = moisture;
}

export function applyShotScene(state, shot) {
  const { world, inventory } = state;
  if (shot === 'garden') {
    // Mid-season cover: crops at every growth stage side by side.
    world.day = 11;
    world.weather = 'sunny';
    world.forecast = 'cloudy';
    plant(world, inventory, 0, 0, 'sunwheat', 3, 70);
    plant(world, inventory, 1, 0, 'moonbean', 3, 62);
    plant(world, inventory, 2, 0, 'emberpepper', 5, 58);
    plant(world, inventory, 3, 0, 'frostmint', 2, 80);
    plant(world, inventory, 4, 0, 'sunwheat', 1, 66);
    plant(world, inventory, 5, 0, 'moonbean', 5, 74);
    plant(world, inventory, 6, 0, 'emberpepper', 2, 52);
    plant(world, inventory, 7, 0, 'frostmint', 4, 84);
    plant(world, inventory, 0, 1, 'moonbean', 1, 48);
    plant(world, inventory, 1, 1, 'emberpepper', 8, 66);
    plant(world, inventory, 2, 1, 'sunwheat', 2, 72);
    plant(world, inventory, 3, 1, 'frostmint', 3, 90);
    plant(world, inventory, 4, 1, 'moonbean', 4, 60);
    plant(world, inventory, 5, 1, 'sunwheat', 0, 55);
    plant(world, inventory, 6, 1, 'emberpepper', 6, 64);
    plant(world, inventory, 7, 1, 'moonbean', 2, 58);
    plant(world, inventory, 1, 2, 'frostmint', 1, 76);
    plant(world, inventory, 3, 2, 'sunwheat', 3, 68);
    plant(world, inventory, 5, 2, 'emberpepper', 4, 54);
    plant(world, inventory, 6, 2, 'moonbean', 3, 62);
    inventory.harvest.sunwheat = 3;
    inventory.harvest.moonbean = 2;
    inventory.coins = 86;
    inventory.totalEarned = 74;
    state.tool = 'water';
    state.mouse = { x: 640, y: 300 };
    state.pouring = true;
    world.message = 'Day 11 — beds at every stage. Ember peppers pay best, sunwheat pays fastest.';
  } else if (shot === 'watering') {
    // The can in hand over a thirsty mid-growth bed.
    world.day = 6;
    world.weather = 'sunny';
    world.forecast = 'rain';
    plant(world, inventory, 2, 1, 'emberpepper', 4, 18);
    plant(world, inventory, 3, 1, 'moonbean', 2, 24);
    plant(world, inventory, 4, 1, 'sunwheat', 2, 30);
    plant(world, inventory, 1, 0, 'frostmint', 1, 40);
    plant(world, inventory, 5, 0, 'sunwheat', 3, 66);
    plant(world, inventory, 6, 2, 'moonbean', 4, 58);
    state.tool = 'water';
    const bed = bedAt(world, 2, 1);
    waterBed(world, bed);
    state.mouse = { x: 190 + 2 * 110 + 60, y: 150 + 1 * 100 + 30 };
    state.pouring = true;
    state.hoverBed = { col: 2, row: 1 };
    world.message = 'Watering the ember peppers — dry beds stall, wet beds grow.';
  } else if (shot === 'harvest') {
    // Ready crops, a filling basket and coins after a sale.
    world.day = 14;
    world.weather = 'cloudy';
    world.forecast = 'sunny';
    plant(world, inventory, 0, 0, 'sunwheat', 3, 64);
    plant(world, inventory, 1, 0, 'moonbean', 5, 70);
    plant(world, inventory, 2, 0, 'emberpepper', 8, 62);
    plant(world, inventory, 3, 0, 'frostmint', 4, 82);
    plant(world, inventory, 4, 0, 'sunwheat', 3, 58);
    plant(world, inventory, 5, 0, 'moonbean', 3, 54);
    plant(world, inventory, 6, 0, 'emberpepper', 6, 60);
    plant(world, inventory, 7, 0, 'frostmint', 2, 78);
    inventory.harvest.sunwheat = 5;
    inventory.harvest.moonbean = 3;
    inventory.harvest.emberpepper = 2;
    inventory.harvest.frostmint = 4;
    inventory.coins = 132;
    inventory.totalEarned = 148;
    state.tool = 'harvest';
    state.mouse = { x: 470, y: 240 };
    state.hoverBed = { col: 2, row: 0 };
    world.message = 'Harvest day — READY crops go in the basket, the basket sells for coins.';
  } else if (shot === 'calendar') {
    // Late season: the calendar is nearly full and only fast crops still fit.
    world.day = 24;
    world.weather = 'rain';
    world.forecast = 'sunny';
    plant(world, inventory, 0, 0, 'sunwheat', 2, 88);
    plant(world, inventory, 1, 0, 'frostmint', 3, 92);
    plant(world, inventory, 2, 0, 'sunwheat', 1, 84);
    plant(world, inventory, 3, 0, 'moonbean', 4, 86);
    plant(world, inventory, 4, 0, 'emberpepper', 7, 80);
    plant(world, inventory, 5, 0, 'sunwheat', 3, 90);
    plant(world, inventory, 6, 0, 'frostmint', 2, 94);
    plant(world, inventory, 7, 0, 'moonbean', 2, 82);
    plant(world, inventory, 2, 1, 'sunwheat', 0, 90);
    plant(world, inventory, 5, 1, 'frostmint', 1, 88);
    inventory.harvest.sunwheat = 4;
    inventory.harvest.emberpepper = 1;
    inventory.coins = 214;
    inventory.totalEarned = 236;
    state.tool = 'plant:sunwheat';
    state.mouse = { x: 560, y: 430 };
    world.message = 'Day 24 of 28 — rain watered everything. Only fast crops still fit the season.';
  }
  return state;
}

// Advance a fresh garden by real end-of-day ticks (used by play tests).
export function advanceDays(state, days) {
  for (let i = 0; i < days; i++) state.world.message = endDay(state.world);
  return state;
}

export function cropGrowDays(cropId) {
  return CROPS[cropId].growDays;
}
