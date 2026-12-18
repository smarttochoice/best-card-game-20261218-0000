// Mouse + keyboard. Click cards to burn them, click End Turn (or Space),
// number keys 1-8 play the hand left to right, 1-4 pick draft offers.

import { layout, W, H } from './render.js';

export function attachInput(canvas, handlers) {
  const mouse = { x: -999, y: -999 };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  };
  canvas.addEventListener('pointermove', (e) => { Object.assign(mouse, toGame(e)); });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    Object.assign(mouse, p);
    handlers.click(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => handlers.key(e.key));
  return mouse;
}

export function hitTest(run, x, y) {
  const L = layout(run);
  const inside = (r) => x > r.x && x < r.x + r.w && y > r.y - 34 && y < r.y + r.h;
  for (const r of L.hand) if (inside(r)) return { type: 'card', index: r.index, rect: r };
  for (const r of L.offers) if (inside(r)) return { type: 'offer', index: r.index, rect: r };
  for (const r of L.modes) if (inside(r)) return { type: 'mode', mode: r.mode, rect: r };
  for (const [name, r] of Object.entries(L.buttons)) if (inside(r)) return { type: 'button', name, rect: r };
  return null;
}
