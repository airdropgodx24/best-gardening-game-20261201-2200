// Seeds, the harvest basket and the coin purse.
// Seeds are bought with coins, harvests are sold back for coins; the
// season goal is a coin target, so both shelves stay on screen.

import { CROP_ORDER, CROPS, START_COINS } from './config.js';

export function makeInventory() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = id === 'sunwheat' ? 6 : id === 'moonbean' ? 4 : id === 'frostmint' ? 3 : 2;
    harvest[id] = 0;
  }
  return { coins: START_COINS, seeds, harvest, totalEarned: 0 };
}

export function buySeed(inventory, cropId) {
  const crop = CROPS[cropId];
  if (inventory.coins < crop.seedCost) return `Not enough coins for ${crop.name} seed (${crop.seedCost}).`;
  inventory.coins -= crop.seedCost;
  inventory.seeds[cropId] += 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
}

export function sellBasket(inventory) {
  let value = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    value += inventory.harvest[id] * CROPS[id].sellPrice;
    count += inventory.harvest[id];
    inventory.harvest[id] = 0;
  }
  if (count === 0) return 'The basket is empty — harvest something first.';
  inventory.coins += value;
  inventory.totalEarned += value;
  return `Sold ${count} harvest(s) for ${value} coins.`;
}

export function basketValue(inventory) {
  let value = 0;
  for (const id of CROP_ORDER) value += inventory.harvest[id] * CROPS[id].sellPrice;
  return value;
}

export function basketCount(inventory) {
  let count = 0;
  for (const id of CROP_ORDER) count += inventory.harvest[id];
  return count;
}
