// Planting, watering, harvesting and the end-of-day growth tick.
// A crop only grows on a day it had enough to drink; a dry bed stalls,
// so the watering can is never decoration.

import { CROPS, SEASON_DAYS } from './config.js';
import { pickWeather } from './world.js';

export function plantSeed(world, bed, cropId, inventory) {
  if (bed.cropId) return 'That bed is already planted.';
  if (inventory.seeds[cropId] <= 0) return `No ${CROPS[cropId].name} seeds left — buy more below.`;
  inventory.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.ageDays = 0;
  bed.tendedToday = true;
  return `${CROPS[cropId].name} planted. Keep it watered.`;
}

export function waterBed(world, bed) {
  bed.moisture = Math.min(100, bed.moisture + 55);
  bed.tendedToday = true;
  return bed.cropId ? 'Watered. The soil drinks it in.' : 'Watered the empty bed.';
}

export function harvestBed(world, bed, inventory) {
  if (!bed.cropId) return 'Nothing growing there.';
  const crop = CROPS[bed.cropId];
  if (bed.ageDays < crop.growDays) return `${crop.name} needs ${crop.growDays - bed.ageDays} more day(s).`;
  inventory.harvest[bed.cropId] += 1;
  const name = crop.name;
  bed.cropId = null;
  bed.ageDays = 0;
  return `${name} harvested into the basket.`;
}

export function clearBed(world, bed) {
  if (!bed.cropId) return 'Already empty.';
  const name = CROPS[bed.cropId].name;
  bed.cropId = null;
  bed.ageDays = 0;
  return `${name} dug up. The bed is free.`;
}

// Advance the calendar one day: growth where the soil was wet enough,
// moisture decay everywhere, rain waters the whole garden.
export function endDay(world) {
  if (world.seasonOver) return 'The season has turned.';
  let grew = 0;
  let stalled = 0;
  for (const bed of world.beds) {
    if (bed.cropId) {
      const crop = CROPS[bed.cropId];
      if (bed.moisture >= crop.thirst) {
        bed.ageDays += 1;
        grew += 1;
      } else {
        stalled += 1;
      }
    }
    bed.moisture = Math.max(0, bed.moisture - (world.weather === 'sunny' ? 22 : 14));
    bed.tendedToday = false;
  }
  world.day += 1;
  world.weather = world.forecast;
  world.forecast = pickWeather(world);
  if (world.weather === 'rain') {
    for (const bed of world.beds) bed.moisture = Math.min(100, bed.moisture + 60);
  }
  if (world.day > SEASON_DAYS) {
    world.seasonOver = true;
    return 'The season has turned. Sell the basket and count your coins.';
  }
  const parts = [`Day ${world.day} dawns (${world.weather}).`];
  if (grew) parts.push(`${grew} crop(s) grew.`);
  if (stalled) parts.push(`${stalled} stalled thirsty.`);
  if (world.weather === 'rain') parts.push('Rain watered every bed.');
  return parts.join(' ');
}
