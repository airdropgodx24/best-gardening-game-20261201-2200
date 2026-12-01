// Sunpatch Rows game loop and wiring: tools act on beds, days tick growth,
// the basket sells for coins, and the season ends on day 28.

import { soundCoin, soundDay, soundDeny, soundHarvest, soundPlant, soundWater } from './audio.js';
import { clearBed, endDay, harvestBed, plantSeed, waterBed } from './crops.js';
import { attachInput } from './input.js';
import { buySeed, makeInventory, sellBasket } from './inventory.js';
import { VIEW_H, VIEW_W, drawGame } from './render.js';
import { applyShotScene } from './shots.js';
import { bedAt, makeWorld } from './world.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

function freshState() {
  return {
    world: makeWorld(seed),
    inventory: makeInventory(),
    tool: 'plant:sunwheat',
    mouse: { x: 640, y: 320 },
    hoverBed: null,
    hoverTool: null,
    pouring: false,
  };
}

let state = freshState();
const shot = params.get('shot');
if (shot) applyShotScene(state, shot);

function say(text) {
  state.world.message = text;
  if (statusLine) statusLine.textContent = text;
}

const actions = {
  pickTool(toolId) {
    // Clicking a seed packet you already hold buys one more seed.
    if (state.tool === toolId && toolId.startsWith('plant:')) {
      const result = buySeed(state.inventory, toolId.slice(6));
      say(result);
      if (result.startsWith('Bought')) soundCoin(); else soundDeny();
      return;
    }
    state.tool = toolId;
    state.pouring = false;
  },
  useBed(col, row) {
    const bed = bedAt(state.world, col, row);
    if (!bed || state.world.seasonOver) return;
    if (state.tool.startsWith('plant:')) {
      const result = plantSeed(state.world, bed, state.tool.slice(6), state.inventory);
      say(result);
      if (result.includes('planted')) soundPlant(); else soundDeny();
    } else if (state.tool === 'water') {
      say(waterBed(state.world, bed));
      state.pouring = true;
      soundWater();
    } else if (state.tool === 'harvest') {
      const result = harvestBed(state.world, bed, state.inventory);
      say(result);
      if (result.includes('harvested')) soundHarvest(); else soundDeny();
    } else if (state.tool === 'clear') {
      say(clearBed(state.world, bed));
      soundDeny();
    }
  },
  endDay() {
    say(endDay(state.world));
    soundDay();
  },
  sell() {
    const result = sellBasket(state.inventory);
    say(result);
    if (result.startsWith('Sold')) soundCoin(); else soundDeny();
  },
  restart() {
    // Mutate in place so the input listeners keep pointing at live state.
    const fresh = freshState();
    state.world = fresh.world;
    state.inventory = fresh.inventory;
    state.tool = fresh.tool;
    state.hoverBed = null;
    state.pouring = false;
    if (shot) applyShotScene(state, shot);
    say('A new season begins. Day 1 — plant something quick.');
  },
};

attachInput(canvas, state, actions);

function frame() {
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
