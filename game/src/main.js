// SALT & CINDER — a card duel up the Salt Stair. Every card you play burns
// and lights the next: ash is Flame, same-suit chains feed it, and the
// keeper's telegraphed intent tells you when to ward instead of burn.
// 108 cards, 12 keepers, 24 relics, 4 suits, 3 modes. No network, no assets.

import { newRun, startDuel, playCard, endTurn, takeOffer } from './state.js';
import { draw, W, H } from './render.js';
import { attachInput, hitTest } from './input.js';
import { stepFx, drawFx, burst, floater, flyCard, shake, fx } from './fx.js';
import { sfx, wakeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = shot ? stageShot(shot, Number(params.get('seed') || 7)) : newRun();

function announce() {
  status.textContent = run.screen === 'duel'
    ? `${run.duel.foe.name}, life ${run.duel.foe.hp}. Your life ${run.life}, flame ${run.duel.flame}. ${run.log}`
    : run.log || run.screen;
}

function applyEvents(events, fromRect) {
  for (const e of events || []) {
    if (e.kind === 'hit-foe') {
      burst(640, 212, '#ffb03c', 34, 320);
      floater(640, 150, `-${e.amount}`, '#ff8a5c', 44);
      shake(7); sfx.hit(); sfx.burn();
    } else if (e.kind === 'guard') {
      burst(154, 540, '#7dd7ff', 20, 200);
      floater(154, 470, `🛡 +${e.amount}`, '#7dd7ff', 32); sfx.ward();
    } else if (e.kind === 'kindle') {
      burst(640, 560, '#ffd23c', 22, 220);
      floater(640, 470, `DRAW ${e.amount}`, '#ffd23c', 30); sfx.kindle();
    } else if (e.kind === 'hit-player') {
      burst(154, 540, '#e5484d', 30, 300);
      floater(154, 450, `-${e.amount}`, '#ff6b6b', 42);
      shake(10); sfx.hurt();
    } else if (e.kind === 'foe-ward') {
      floater(640, 150, `🛡 +${e.amount}`, '#7dd7ff', 32); sfx.ward();
    } else if (e.kind === 'foe-charge') {
      floater(952, 220, 'CHARGING!', '#ffb03c', 34); sfx.burn();
    } else if (e.kind === 'foe-mend') {
      floater(640, 150, `✚ +${e.amount}`, '#5fe08a', 34); sfx.kindle();
    }
  }
  if (run.screen === 'draft' || run.screen === 'relic' || run.screen === 'champion') { fx.flash = 1; sfx.win(); }
  if (run.screen === 'defeat') sfx.lose();
  announce();
}

function doPlay(index, rect) {
  const card = run.duel?.hand[index];
  if (!card) return;
  const events = playCard(run, index);
  if (events) {
    sfx.snap();
    if (rect) flyCard(card, { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }, { x: 640, y: 260 });
    applyEvents(events, rect);
  } else {
    announce();
  }
}

function doEndTurn() {
  if (run.screen !== 'duel') return;
  applyEvents(endTurn(run));
}

const mouse = attachInput(canvas, {
  click(x, y) {
    wakeAudio();
    const hit = hitTest(run, x, y);
    if (!hit) return;
    if (hit.type === 'mode') {
      const seed = hit.mode === 'daily'
        ? Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))
        : Date.now() % 2147483647;
      run = newRun(hit.mode, seed);
      startDuel(run);
      run.log = 'Burn a card to light the next. Chain suits to feed the Flame.';
      announce();
    } else if (hit.type === 'card') doPlay(hit.index, hit.rect);
    else if (hit.type === 'offer') { takeOffer(run, hit.index); sfx.kindle(); announce(); }
    else if (hit.type === 'button' && hit.name === 'endTurn') doEndTurn();
    else if (hit.type === 'button' && hit.name === 'again') { run = newRun(); announce(); }
  },
  key(k) {
    wakeAudio();
    if (k === ' ' || k === 'Enter') { doEndTurn(); return; }
    const n = Number(k);
    if (n >= 1 && n <= 8) {
      if (run.screen === 'duel') doPlay(n - 1, null);
      else if (run.screen === 'draft' || run.screen === 'relic') { takeOffer(run, n - 1); announce(); }
      else if (run.screen === 'title' && n <= 3) {
        run = newRun(['ladder', 'endless', 'daily'][n - 1]);
        startDuel(run); announce();
      }
    }
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  stepFx(dt);
  draw(ctx, run, now / 1000, mouse);
  drawFx(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
if (shot) {
  // Let fonts/emoji settle, then tell the screenshot script we are ready.
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}
