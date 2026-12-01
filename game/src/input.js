// Mouse and keyboard input: pick a tool, click a bed, end the day.
// Keyboard mirrors every mouse action (1-7 tools, Space/E end day,
// S sell basket, R restart) so the game plays with either hand.

import { END_DAY_RECT, SELL_RECT, TOOLS, bedAtPoint, toolAtPoint } from './render.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function attachInput(canvas, state, actions) {
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toView(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.hoverBed = bedAtPoint(p.x, p.y);
    state.hoverTool = inside(p.x, p.y, { x: SELL_RECT.x, y: SELL_RECT.y + 96, w: SELL_RECT.w, h: 40 }) ? 'sell' : null;
    state.pouring = state.tool === 'water' && state.hoverBed !== null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toView(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    const tool = toolAtPoint(p.x, p.y);
    if (tool) { actions.pickTool(tool); return; }
    if (inside(p.x, p.y, END_DAY_RECT)) { actions.endDay(); return; }
    if (inside(p.x, p.y, { x: SELL_RECT.x, y: SELL_RECT.y + 96, w: SELL_RECT.w, h: 40 })) { actions.sell(); return; }
    const bed = bedAtPoint(p.x, p.y);
    if (bed) actions.useBed(bed.col, bed.row);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const toolIndex = TOOLS.findIndex((t) => t.key === key);
    if (toolIndex >= 0) { actions.pickTool(TOOLS[toolIndex].id); return; }
    if (key === ' ' || key === 'e') { event.preventDefault(); actions.endDay(); }
    else if (key === 's') actions.sell();
    else if (key === 'r') actions.restart();
  });
}
