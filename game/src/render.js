// Canvas drawing for Sunpatch Rows: the beds are the hero, the calendar
// and both inventories frame them, and the tool in hand (watering can
// included) is drawn at the pointer so screenshots show it in use.

import { COIN_GOAL, CROP_ORDER, CROPS, GRID_COLS, GRID_ROWS, SEASON_DAYS, SEASON_NAME, stageForAge } from './config.js';
import { basketCount, basketValue } from './inventory.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Garden geometry: beds fill the middle of the screen.
export const BED_X0 = 190;
export const BED_Y0 = 150;
export const BED_W = 96;
export const BED_H = 86;
export const BED_GAP_X = 14;
export const BED_GAP_Y = 14;

export function bedRect(col, row) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + row * (BED_H + BED_GAP_Y),
    w: BED_W, h: BED_H,
  };
}

export function bedAtPoint(x, y) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { col, row };
    }
  }
  return null;
}

// Tool palette along the bottom: four seed packets, can, basket, shovel.
export const TOOLS = [
  { id: 'plant:sunwheat', label: 'Sunwheat', key: '1' },
  { id: 'plant:moonbean', label: 'Moonbean', key: '2' },
  { id: 'plant:emberpepper', label: 'Ember Pepper', key: '3' },
  { id: 'plant:frostmint', label: 'Frostmint', key: '4' },
  { id: 'water', label: 'Watering Can', key: '5' },
  { id: 'harvest', label: 'Harvest', key: '6' },
  { id: 'clear', label: 'Shovel', key: '7' },
];
export const TOOL_Y = 596;
export const TOOL_W = 148;
export const TOOL_H = 74;
export const TOOL_X0 = 122;

export function toolRect(index) {
  return { x: TOOL_X0 + index * (TOOL_W + 10), y: TOOL_Y, w: TOOL_W, h: TOOL_H };
}

export function toolAtPoint(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    const r = toolRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return TOOLS[i].id;
  }
  return null;
}

export const END_DAY_RECT = { x: 1072, y: 596, w: 150, h: 74 };
export const SELL_RECT = { x: 1072, y: 150, w: 150, h: 54 };
export const BUY_RECTS = CROP_ORDER.map((id, i) => ({ id, x: 1072, y: 252 + i * 52, w: 150, h: 44 }));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (world.weather === 'rain') {
    grad.addColorStop(0, '#7d8aa0'); grad.addColorStop(0.35, '#a8b39a'); grad.addColorStop(1, '#5d4a2f');
  } else if (world.weather === 'cloudy') {
    grad.addColorStop(0, '#b9c4b8'); grad.addColorStop(0.35, '#c9cf9e'); grad.addColorStop(1, '#6b5433');
  } else {
    grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(0.35, '#f3d98b'); grad.addColorStop(1, '#7a5c33');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun disc and drifting cloud blobs.
  ctx.fillStyle = world.weather === 'rain' ? '#c9cfd6' : '#fff3b0';
  ctx.beginPath(); ctx.arc(1120, 62, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[220, 52, 1], [520, 38, 0.8], [830, 58, 1.15]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 4, 36 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,230,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const rx = (i * 137) % VIEW_W;
      const ry = (i * 89) % 420;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16);
    }
    ctx.stroke();
  }
  // Grass apron under the beds.
  ctx.fillStyle = '#6f9e4a';
  ctx.fillRect(0, 130, VIEW_W, VIEW_H - 130);
  ctx.fillStyle = '#639244';
  for (let i = 0; i < 140; i++) {
    const gx = (i * 173) % VIEW_W;
    const gy = 140 + ((i * 97) % 560);
    ctx.fillRect(gx, gy, 3, 7);
  }
}

function drawCropPlant(ctx, bed, cx, cy) {
  const crop = CROPS[bed.cropId];
  const stage = stageForAge(crop, bed.ageDays);
  const sway = Math.sin((cx + cy) * 0.05) * 1.5;
  if (stage === 0) {
    // Seed: three pale dots pressed into the soil.
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + 8, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // Stem grows with the stage.
  const stemH = [0, 14, 26, 34, 38][stage];
  ctx.strokeStyle = '#3f7a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 12);
  ctx.quadraticCurveTo(cx + sway, cy + 12 - stemH / 2, cx + sway, cy + 12 - stemH);
  ctx.stroke();
  // Leaves: two at sprout, a fuller crown later.
  ctx.fillStyle = crop.leaf;
  const leafY = cy + 12 - stemH;
  const leafPairs = stage === 1 ? 1 : stage === 2 ? 2 : 3;
  for (let i = 0; i < leafPairs; i++) {
    const ly = leafY + i * 7;
    const spread = 12 + i * 3 + stage;
    ctx.beginPath(); ctx.ellipse(cx - spread + sway, ly, 10, 4.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + spread + sway, ly, 10, 4.5, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 3) {
    // Buds at stage 3, fruit at stage 4 — shape differs per crop.
    ctx.fillStyle = crop.fruit;
    const fruits = stage === 4 ? 3 : 2;
    for (let i = 0; i < fruits; i++) {
      const fx = cx + sway + (i - 1) * 13;
      const fy = leafY + 6 + (i % 2) * 8;
      if (crop.fruitShape === 'grain') {
        ctx.beginPath(); ctx.ellipse(fx, fy - 6, 4, 9, 0.2, 0, Math.PI * 2); ctx.fill();
      } else if (crop.fruitShape === 'pepper') {
        ctx.beginPath(); ctx.ellipse(fx, fy + 2, 6, 10, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2f6b2f'; ctx.fillRect(fx - 3, fy - 9, 6, 4); ctx.fillStyle = crop.fruit;
      } else if (crop.fruitShape === 'pod') {
        ctx.beginPath(); ctx.ellipse(fx, fy + 2, 5, 11, -0.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(fx, fy, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawBed(ctx, bed, hovered) {
  const r = bedRect(bed.col, bed.row);
  // Wooden raised-bed frame.
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8); ctx.fill();
  ctx.fillStyle = '#a06a3c';
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, 12, 6); ctx.fill();
  // Soil darkens with moisture.
  const wet = bed.moisture / 100;
  const soil = `rgb(${Math.round(122 - wet * 52)},${Math.round(86 - wet * 34)},${Math.round(52 - wet * 20)})`;
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(60,38,18,0.35)';
  ctx.lineWidth = 2;
  for (const fy of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + r.h * fy);
    ctx.lineTo(r.x + r.w - 8, r.y + r.h * fy);
    ctx.stroke();
  }
  if (bed.cropId) drawCropPlant(ctx, bed, r.x + r.w / 2, r.y + r.h / 2 - 6);
  // Moisture gauge at the bed's foot.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 8, r.y + r.h - 12, r.w - 16, 5);
  ctx.fillStyle = bed.moisture >= 30 ? '#5db9e8' : '#e8a13a';
  ctx.fillRect(r.x + 8, r.y + r.h - 12, (r.w - 16) * (bed.moisture / 100), 5);
  // Stage pips for a planted bed.
  if (bed.cropId) {
    const crop = CROPS[bed.cropId];
    const stage = stageForAge(crop, bed.ageDays);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i <= stage ? '#ffe066' : 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(r.x + 14 + i * 10, r.y + 12, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 4) {
      ctx.fillStyle = '#fff7d6';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('READY', r.x + r.w - 8, r.y + 15);
    }
  }
  if (hovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10); ctx.stroke();
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(43,32,18,0.88)';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 12, y + 22);
}

function drawCalendar(ctx, world) {
  panel(ctx, 24, 130, 150, 196, 'SEASON');
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(SEASON_NAME, 36, 168);
  ctx.font = '15px sans-serif';
  ctx.fillText(`Day ${Math.min(world.day, SEASON_DAYS)} of ${SEASON_DAYS}`, 36, 192);
  ctx.fillText(`${Math.max(0, SEASON_DAYS - world.day + 1)} days left`, 36, 214);
  ctx.fillText(`Today: ${world.weather}`, 36, 240);
  ctx.fillText(`Next: ${world.forecast}`, 36, 262);
  // Day dots: one per season day.
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const dx = 38 + ((d - 1) % 7) * 19;
    const dy = 282 + Math.floor((d - 1) / 7) * 10;
    ctx.fillStyle = d < world.day ? '#8a6d3b' : d === world.day ? '#ffe066' : 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(dx, dy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawInventories(ctx, inventory) {
  // Seed shelf (left, under the calendar).
  panel(ctx, 24, 340, 150, 168, 'SEEDS');
  ctx.font = '13px sans-serif';
  CROP_ORDER.forEach((id, i) => {
    const y = 384 + i * 30;
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath(); ctx.ellipse(42, y - 4, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.fillText(`${CROPS[id].name}`, 56, y);
    ctx.textAlign = 'right';
    ctx.fillText(`x${inventory.seeds[id]}`, 162, y);
    ctx.textAlign = 'left';
  });
  // Harvest basket (right).
  panel(ctx, 1056, 340, 200, 168, 'HARVEST BASKET');
  ctx.font = '13px sans-serif';
  CROP_ORDER.forEach((id, i) => {
    const y = 384 + i * 30;
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath(); ctx.ellipse(1074, y - 4, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.fillText(`${CROPS[id].name}`, 1088, y);
    ctx.textAlign = 'right';
    ctx.fillText(`x${inventory.harvest[id]} (${CROPS[id].sellPrice}c)`, 1244, y);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`Basket: ${basketCount(inventory)} items, ${basketValue(inventory)} coins`, 1068, 498);
}

function drawShop(ctx, inventory, hoverTool) {
  panel(ctx, 1056, 130, 200, 196, 'MARKET');
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Coins: ${inventory.coins}`, 1068, 172);
  ctx.font = '12px sans-serif';
  ctx.fillText(`Goal: earn ${COIN_GOAL} by season end`, 1068, 192);
  ctx.fillText(`Earned so far: ${inventory.totalEarned}`, 1068, 210);
  // Sell button.
  ctx.fillStyle = hoverTool === 'sell' ? '#7fae3f' : '#5d8a2e';
  roundRect(ctx, SELL_RECT.x, SELL_RECT.y + 96, SELL_RECT.w, 40, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL BASKET', SELL_RECT.x + SELL_RECT.w / 2, SELL_RECT.y + 121);
  ctx.textAlign = 'left';
  // Buy-seed buttons live under the basket panel.
  panel(ctx, 1056, 522, 200, 64, 'BUY SEEDS');
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#fff7d6';
  ctx.fillText('Click a seed packet below', 1068, 556);
  ctx.fillText('with coins to restock.', 1068, 572);
}

function drawTools(ctx, tool, inventory) {
  TOOLS.forEach((t, i) => {
    const r = toolRect(i);
    const active = tool === t.id;
    ctx.fillStyle = active ? '#ffe066' : 'rgba(43,32,18,0.9)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#ffffff' : '#c9a35f'; ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    ctx.fillStyle = active ? '#3a2a12' : '#fff7d6';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, r.x + r.w / 2, r.y + 24);
    ctx.font = '11px sans-serif';
    let sub = `key ${t.key}`;
    if (t.id.startsWith('plant:')) {
      const id = t.id.slice(6);
      sub = `seeds x${inventory.seeds[id]} · buy ${CROPS[id].seedCost}c`;
    } else if (t.id === 'water') sub = 'click a bed to water';
    else if (t.id === 'harvest') sub = 'click a READY crop';
    else if (t.id === 'clear') sub = 'dig a bed empty';
    ctx.fillText(sub, r.x + r.w / 2, r.y + 44);
    if (t.id.startsWith('plant:')) {
      ctx.fillStyle = CROPS[t.id.slice(6)].fruit;
      ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + 60, 9, 6, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textAlign = 'left';
  });
  // End-day button.
  ctx.fillStyle = '#b3541e';
  roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2;
  roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 32);
  ctx.font = '11px sans-serif';
  ctx.fillText('Space / E — crops grow', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 52);
  ctx.textAlign = 'left';
}

// The tool in hand, drawn at the pointer: the watering can gets a spout,
// a handle and droplets; seed packets, basket and shovel get simple marks.
function drawToolInHand(ctx, tool, mx, my, pouring) {
  ctx.save();
  ctx.translate(mx, my);
  if (tool === 'water') {
    // Watering can body.
    ctx.fillStyle = '#4d8fb8';
    roundRect(ctx, -6, -2, 34, 26, 6); ctx.fill();
    ctx.strokeStyle = '#2f5f7d'; ctx.lineWidth = 3;
    roundRect(ctx, -6, -2, 34, 26, 6); ctx.stroke();
    // Spout.
    ctx.strokeStyle = '#4d8fb8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-24, -4); ctx.stroke();
    ctx.fillStyle = '#2f5f7d';
    ctx.beginPath(); ctx.ellipse(-26, -5, 6, 4, -0.4, 0, Math.PI * 2); ctx.fill();
    // Handle.
    ctx.strokeStyle = '#2f5f7d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(11, -2, 11, Math.PI, 0); ctx.stroke();
    // Droplets while pouring.
    if (pouring) {
      ctx.fillStyle = '#8fd0f2';
      for (const [dx, dy] of [[-30, 8], [-24, 16], [-34, 20], [-27, 28], [-31, 36]]) {
        ctx.beginPath(); ctx.ellipse(dx, dy, 2.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (tool.startsWith('plant:')) {
    const crop = CROPS[tool.slice(6)];
    ctx.fillStyle = '#f3e5c3';
    roundRect(ctx, -12, -16, 28, 34, 4); ctx.fill();
    ctx.strokeStyle = '#b08d4f'; ctx.lineWidth = 2;
    roundRect(ctx, -12, -16, 28, 34, 4); ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.ellipse(2, 2, 8, 6, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(2, -8, 6, 3, -0.4, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.moveTo(-16, 0); ctx.lineTo(20, 0); ctx.lineTo(15, 20); ctx.lineTo(-11, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7d5527'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, 0, 14, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.ellipse(-4, -2, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fae3f';
    ctx.beginPath(); ctx.ellipse(8, -2, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'clear') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(-4, 8); ctx.stroke();
    ctx.fillStyle = '#9aa3ab';
    ctx.beginPath();
    ctx.moveTo(-12, 6); ctx.lineTo(2, 12); ctx.lineTo(-4, 24); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawGame(ctx, state) {
  const { world, inventory, tool, mouse, hoverBed, pouring } = state;
  drawSky(ctx, world);
  // Title banner.
  ctx.fillStyle = 'rgba(43,32,18,0.88)';
  roundRect(ctx, 24, 18, 700, 56, 12); ctx.fill();
  ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 2;
  roundRect(ctx, 24, 18, 700, 56, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('SUNPATCH ROWS', 44, 56);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#fff7d6';
  ctx.fillText('a 28-day gardening game', 420, 56);
  // Beds.
  for (const bed of world.beds) {
    const hovered = hoverBed && hoverBed.col === bed.col && hoverBed.row === bed.row;
    drawBed(ctx, bed, hovered);
  }
  drawCalendar(ctx, world);
  drawInventories(ctx, inventory);
  drawShop(ctx, inventory, state.hoverTool);
  drawTools(ctx, tool, inventory);
  // Message line above the tool bar.
  ctx.fillStyle = 'rgba(43,32,18,0.9)';
  roundRect(ctx, 24, 548, 1010, 36, 8); ctx.fill();
  ctx.fillStyle = '#fff7d6';
  ctx.font = '15px sans-serif';
  ctx.fillText(world.message, 40, 571);
  if (world.seasonOver) {
    ctx.fillStyle = 'rgba(20,14,6,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE SEASON HAS TURNED', VIEW_W / 2, 320);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#fff7d6';
    const won = inventory.totalEarned >= COIN_GOAL;
    ctx.fillText(won ? `You earned ${inventory.totalEarned} coins — goal reached!` : `You earned ${inventory.totalEarned} of ${COIN_GOAL} coins.`, VIEW_W / 2, 364);
    ctx.font = '16px sans-serif';
    ctx.fillText('Press R to play another season.', VIEW_W / 2, 400);
    ctx.textAlign = 'left';
  }
  drawToolInHand(ctx, tool, mouse.x, mouse.y, pouring);
}
