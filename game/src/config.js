// Crop catalogue and season constants for Sunpatch Rows.
// Every crop pays off on its own schedule: sunwheat is quick and cheap,
// ember pepper is slow and dear, so what you plant late in the season
// is a real decision, not a formality.

export const SEASON_DAYS = 28;
export const SEASON_NAME = 'Late Summer';
export const COIN_GOAL = 300;
export const START_COINS = 40;
export const GRID_COLS = 8;
export const GRID_ROWS = 4;

export const CROPS = {
  sunwheat: {
    id: 'sunwheat', name: 'Sunwheat', seedCost: 4, sellPrice: 11,
    growDays: 3, thirst: 26, leaf: '#7fae3f', fruit: '#e8b53a', fruitShape: 'grain',
    blurb: 'Fast grain. 3 days, thirsty little.',
  },
  moonbean: {
    id: 'moonbean', name: 'Moonbean', seedCost: 7, sellPrice: 22,
    growDays: 5, thirst: 34, leaf: '#4d8f5a', fruit: '#cdd8f2', fruitShape: 'pod',
    blurb: 'Pale pods. 5 days, steady drinker.',
  },
  emberpepper: {
    id: 'emberpepper', name: 'Ember Pepper', seedCost: 12, sellPrice: 46,
    growDays: 8, thirst: 42, leaf: '#3e7d46', fruit: '#e4572e', fruitShape: 'pepper',
    blurb: 'Hot and slow. 8 days, biggest payday.',
  },
  frostmint: {
    id: 'frostmint', name: 'Frostmint', seedCost: 5, sellPrice: 17,
    growDays: 4, thirst: 48, leaf: '#5fb8a6', fruit: '#dff6ef', fruitShape: 'sprig',
    blurb: 'Cool leaves. 4 days, loves a soaking.',
  },
};

export const CROP_ORDER = ['sunwheat', 'moonbean', 'emberpepper', 'frostmint'];

// Growth stages shown on the beds, seed to harvestable.
export const STAGE_NAMES = ['seed', 'sprout', 'leafy', 'budding', 'mature'];

export function stageForAge(crop, ageDays) {
  if (ageDays <= 0) return 0;
  const frac = ageDays / crop.growDays;
  if (frac >= 1) return 4;
  if (frac >= 0.66) return 3;
  if (frac >= 0.33) return 2;
  return 1;
}
