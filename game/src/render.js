// Rendering: one candle-lit table, cards big enough to read at thumbnail
// size. Suit = colour + shape, value and wax cost printed large, boosted
// power shown live while Flame stands. Screens: title, duel, draft, relic,
// champion, defeat — all drawn from the same state the player plays.

import { suitOf, POOL } from './cards.js';
import { KEEPERS, MODES } from './foes.js';
import { RELICS } from './relics.js';
import { INTENTS } from './ai.js';
import { cardCost, cardPower } from './state.js';
import { fx } from './fx.js';

export const W = 1280, H = 720;
const FONT = 'Georgia, "Times New Roman", serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color = '#f5ecd7', align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function shadowText(ctx, s, x, y, size, color = '#f5ecd7', align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(8,6,18,0.9)';
  ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawBackground(ctx, t) {
  const g = ctx.createRadialGradient(640, 330, 120, 640, 360, 860);
  g.addColorStop(0, '#3a2b4d'); g.addColorStop(0.55, '#241a38'); g.addColorStop(1, '#0b0e17');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // The table: a salt-rimmed oval of dark felt.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(640, 392, 560, 262, 0, 0, Math.PI * 2);
  const felt = ctx.createRadialGradient(640, 360, 80, 640, 392, 560);
  felt.addColorStop(0, '#274b4a'); felt.addColorStop(0.8, '#17322f'); felt.addColorStop(1, '#0f2422');
  ctx.fillStyle = felt; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = '#8a6a3b'; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(245,236,215,0.55)';
  ctx.beginPath(); ctx.ellipse(640, 392, 532, 240, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Candle glows breathing at the corners.
  for (const [x, y, ph] of [[92, 96, 0], [1188, 96, 2.1], [92, 640, 4.2], [1188, 640, 1.3]]) {
    const flicker = 0.82 + 0.18 * Math.sin(t * 7 + ph) * Math.sin(t * 3.1 + ph * 2);
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 150 * flicker);
    glow.addColorStop(0, 'rgba(255,190,90,0.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 150 * flicker, 0, Math.PI * 2); ctx.fill();
    ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🕯', x, y);
  }
  // Salt ring sparkle on the felt.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const x = 640 + Math.cos(a) * 500, y = 392 + Math.sin(a) * 222;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitOf(card);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(opts.tilt || 0);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = opts.lift ? 26 : 12; ctx.shadowOffsetY = opts.lift ? 14 : 6;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(1, suit.pale);
  rr(ctx, 0, 0, w, h, 14); ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.lift ? 5 : 3.5; ctx.strokeStyle = suit.deep; ctx.stroke();
  // Suit band across the top.
  ctx.save(); rr(ctx, 0, 0, w, h, 14); ctx.clip();
  ctx.fillStyle = suit.color; ctx.fillRect(0, 0, w, h * 0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.font = `${h * 0.72}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = suit.color + '2e';
  ctx.fillText(suit.glyph, w / 2, h * 0.58);
  ctx.restore();
  // Value + glyph, huge, top-left. Wax cost pip top-right.
  shadowText(ctx, String(card.value), w * 0.17, h * 0.105, h * 0.17, '#ffffff');
  text(ctx, suit.glyph, w * 0.36, h * 0.11, h * 0.13, '#ffffff');
  ctx.beginPath(); ctx.arc(w * 0.85, h * 0.105, h * 0.082, 0, Math.PI * 2);
  ctx.fillStyle = opts.unaffordable ? '#8a8a8a' : '#ffd23c'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#8a6412'; ctx.stroke();
  text(ctx, String(opts.cost ?? card.cost), w * 0.85, h * 0.11, h * 0.12, '#4a3205');
  text(ctx, 'WAX', w * 0.85, h * 0.215, h * 0.046, '#ffffff');
  // Name, form, rules text.
  text(ctx, card.name, w / 2, h * 0.295, Math.min(h * 0.088, (w * 1.55) / card.name.length), suit.deep);
  text(ctx, suit.name.toUpperCase() + ' ' + card.form.toUpperCase(), w / 2, h * 0.385, h * 0.062, '#6b5a44');
  ctx.font = `${h * 0.46}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = suit.color; ctx.globalAlpha = 0.95;
  ctx.fillText(suit.glyph, w / 2, h * 0.6); ctx.globalAlpha = 1;
  text(ctx, card.text, w / 2, h * 0.845, h * 0.075, '#33261a');
  if (opts.power != null && opts.power !== card.value) {
    rr(ctx, w * 0.08, h * 0.885, w * 0.84, h * 0.095, 8);
    ctx.fillStyle = '#c2410c'; ctx.fill();
    text(ctx, `🔥 NOW ${opts.power}`, w / 2, h * 0.935, h * 0.072, '#fff7e6');
  } else {
    text(ctx, 'burns → +flame', w / 2, h * 0.935, h * 0.058, '#8a7355');
  }
  if (opts.unaffordable) { rr(ctx, 0, 0, w, h, 14); ctx.fillStyle = 'rgba(20,16,30,0.45)'; ctx.fill(); }
  ctx.restore();
}

function drawCardBack(ctx, x, y, w, h, tilt = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#4a2c6d'); g.addColorStop(1, '#241a38');
  rr(ctx, 0, 0, w, h, 10); ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9a44a'; ctx.stroke();
  rr(ctx, 7, 7, w - 14, h - 14, 7); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(201,164,74,0.7)'; ctx.stroke();
  text(ctx, '🕯', w / 2, h / 2, h * 0.4, '#ffd23c');
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, color) {
  rr(ctx, x, y, w, 26, 13); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) { rr(ctx, x + 3, y + 3, (w - 6) * frac, 20, 10); ctx.fillStyle = color; ctx.fill(); }
  shadowText(ctx, `❤ ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 14, 19, '#ffffff');
}

function button(ctx, rect, label, sub, color = '#c2410c') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, color); g.addColorStop(1, '#7c2d12');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd9a0'; ctx.stroke();
  shadowText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 13 : 0), 27, '#fff7e6');
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 20, 16, '#ffe2b8');
  ctx.restore();
}

// Hit regions shared by render + input.
export function layout(run) {
  const L = { hand: [], offers: [], modes: [], buttons: {} };
  if (run.screen === 'title') {
    MODES.forEach((m, i) => L.modes.push({ x: 190 + i * 310, y: 452, w: 280, h: 128, mode: m.id }));
  }
  if (run.screen === 'duel' && run.duel) {
    const n = run.duel.hand.length;
    const w = 132, h = 186, gap = Math.min(138, 860 / Math.max(1, n));
    const x0 = 640 - (gap * (n - 1) + w) / 2;
    run.duel.hand.forEach((card, i) => L.hand.push({ x: x0 + i * gap, y: 500, w, h, index: i }));
    L.buttons.endTurn = { x: 1052, y: 468, w: 196, h: 84 };
  }
  if (run.screen === 'draft' || run.screen === 'relic') {
    const n = run.offers.length, w = 196, h = 276, gap = 236;
    const x0 = 640 - (gap * (n - 1) + w) / 2;
    run.offers.forEach((o, i) => L.offers.push({ x: x0 + i * gap, y: 250, w, h, index: i }));
  }
  if (run.screen === 'champion' || run.screen === 'defeat') {
    L.buttons.again = { x: 490, y: 540, w: 300, h: 84 };
  }
  return L;
}

function drawTitle(ctx, run, t, mouse) {
  const fan = ['ember-9-strike', 'tide-8-guard', 'star-9-kindle', 'thorn-7-strike', 'ember-6-kindle']
    .map((k) => POOL.find((c) => c.key === k));
  fan.forEach((card, i) => {
    const tilt = (i - 2) * 0.16;
    drawCard(ctx, card, 640 - 66 + (i - 2) * 118, 218 + Math.abs(i - 2) * 16 + Math.sin(t * 1.6 + i) * 4, 132, 186, { tilt });
  });
  shadowText(ctx, 'SALT & CINDER', 640, 92, 84, '#ffd23c');
  shadowText(ctx, 'Every card you play burns — and lights the next.', 640, 152, 30, '#f5ecd7');
  text(ctx, '108 cards  ·  12 keepers  ·  24 relics  ·  4 suits  ·  3 modes', 640, 192, 22, '#c9b8e8');
  const L = layout(run);
  MODES.forEach((m, i) => {
    const r = L.modes[i];
    const hover = mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y && mouse.y < r.y + r.h;
    rr(ctx, r.x, r.y - (hover ? 6 : 0), r.w, r.h, 18);
    ctx.fillStyle = hover ? 'rgba(194,65,12,0.92)' : 'rgba(36,26,56,0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#c9a44a'; ctx.stroke();
    shadowText(ctx, m.name, r.x + r.w / 2, r.y + 36, 27, '#ffd23c');
    wrapText(ctx, m.text, r.x + r.w / 2, r.y + 82, r.w - 36, 19, '#f5ecd7');
  });
  text(ctx, 'Click a mode to begin · keys 1-8 play cards · Space ends turn', 640, 632, 20, '#a99cc9');
  text(ctx, 'Chain the same suit to feed the Flame. Ward when the keeper charges.', 640, 664, 20, '#a99cc9');
}

function wrapText(ctx, s, x, y, maxW, size, color) {
  ctx.font = `700 ${size}px ${FONT}`;
  const words = s.split(' ');
  const lines = []; let line = '';
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * (size + 5), size, color));
}

function drawDuel(ctx, run, t, mouse) {
  const d = run.duel, foe = d.foe;
  // Stair progress, top-left; score top-right.
  text(ctx, 'THE SALT STAIR', 150, 34, 19, '#c9b8e8');
  KEEPERS.forEach((k, i) => {
    const x = 34 + i * 24, y = 66;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < run.keeperIndex ? '#ffd23c' : i === run.keeperIndex ? '#ff7a3c' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    if (i === run.keeperIndex) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  });
  shadowText(ctx, `SCORE ${run.score}`, 1140, 36, 26, '#ffd23c');
  text(ctx, `Keeper ${Math.min(run.keeperIndex + 1, 12)} of 12 · Turn ${d.turn}`, 1140, 68, 19, '#c9b8e8');

  // Opponent's hand (backs) across the top.
  const backs = 5, bw = 74, bh = 104;
  for (let i = 0; i < backs; i++) {
    drawCardBack(ctx, 640 - (backs * 62) / 2 + i * 62, 26 + Math.abs(i - 2) * 5, bw, bh, (i - 2) * 0.07);
  }
  text(ctx, "OPPONENT'S HAND", 640, 148, 16, '#a99cc9');

  // Foe portrait, name, life, block, telegraphed intent.
  ctx.beginPath(); ctx.arc(640, 212, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#241a38'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = foe.hue; ctx.stroke();
  ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(foe.glyph, 640, 216);
  shadowText(ctx, foe.name, 640, 282, 34, '#ffffff');
  text(ctx, foe.title, 640, 310, 18, '#c9b8e8');
  hpBar(ctx, 490, 326, 300, foe.hp, foe.maxHp, '#e5484d');
  if (d.foe.block > 0) shadowText(ctx, `🛡 ${d.foe.block}`, 838, 340, 26, '#7dd7ff');
  const intent = INTENTS[d.intent.kind];
  const pulse = 1 + 0.05 * Math.sin(t * 5);
  ctx.save(); ctx.translate(952, 300); ctx.scale(pulse, pulse);
  rr(ctx, -104, -44, 208, 88, 16);
  ctx.fillStyle = 'rgba(20,14,34,0.94)'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = intent.color; ctx.stroke();
  shadowText(ctx, `${intent.glyph} ${intent.label} ${d.intent.amount}`, 0, -14, 27, intent.color);
  text(ctx, d.intent.kind === 'attack' ? 'ward or burn fast' : d.intent.kind === 'charge' ? 'big hit next turn!' : d.intent.kind === 'ward' ? 'it will block' : 'it will heal', 0, 20, 17, '#f5ecd7');
  ctx.restore();
  text(ctx, 'INTENT — read it, counter it', 952, 362, 15, '#a99cc9');

  // Burned pile + draw pile.
  if (d.burned.length) {
    const last = d.burned[d.burned.length - 1];
    drawCard(ctx, last, 88, 238, 96, 136, { tilt: -0.08 });
    text(ctx, `BURNED ${d.burned.length}`, 136, 396, 17, '#ffb03c');
  }
  drawCardBack(ctx, 1096, 238, 96, 136, 0.06);
  text(ctx, `DECK ${d.drawPile.length}`, 1144, 396, 17, '#c9b8e8');
  text(ctx, `discard ${d.discard.length}`, 1144, 420, 15, '#8f83b5');

  // Log line.
  rr(ctx, 290, 428, 700, 40, 20); ctx.fillStyle = 'rgba(12,9,24,0.72)'; ctx.fill();
  text(ctx, run.log, 640, 449, 20, '#f5ecd7');

  // Player panel: life, wax pips, flame meter, relics.
  rr(ctx, 28, 470, 252, 222, 18); ctx.fillStyle = 'rgba(20,14,34,0.9)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9a44a'; ctx.stroke();
  shadowText(ctx, 'YOU', 154, 498, 26, '#ffd23c');
  hpBar(ctx, 48, 518, 212, run.life, run.maxLife, '#46a758');
  if (d.block > 0) shadowText(ctx, `🛡 BLOCK ${d.block}`, 154, 562, 21, '#7dd7ff');
  text(ctx, 'WAX', 74, 594, 18, '#c9b8e8', 'left');
  for (let i = 0; i < Math.max(d.maxWax, d.wax); i++) {
    ctx.beginPath(); ctx.arc(140 + i * 30, 594, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < d.wax ? '#ffd23c' : 'rgba(255,255,255,0.18)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#8a6412'; ctx.stroke();
  }
  const flamePulse = d.flame > 0 ? 1 + 0.12 * Math.sin(t * 9) : 1;
  ctx.save(); ctx.translate(154, 642); ctx.scale(flamePulse, flamePulse);
  shadowText(ctx, `🔥 FLAME ${d.flame}`, 0, 0, 30, d.flame > 0 ? '#ffb03c' : '#8f83b5');
  ctx.restore();
  text(ctx, d.flame > 0 ? `next card +${d.flame}` : 'burn a card to light it', 154, 672, 16, '#a99cc9');
  if (run.relics.length) {
    const glyphs = run.relics.map((id) => RELICS.find((r) => r.id === id)?.glyph || '✦').join(' ');
    text(ctx, glyphs, 1124, 606, 26, '#ffd23c');
    text(ctx, `${run.relics.length} relic${run.relics.length > 1 ? 's' : ''}`, 1124, 638, 16, '#a99cc9');
  }

  // Player hand.
  const L = layout(run);
  L.hand.forEach((r, i) => {
    const card = d.hand[i];
    const hover = mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y - 30 && mouse.y < r.y + r.h;
    const cost = cardCost(run, card);
    drawCard(ctx, card, r.x, r.y - (hover ? 34 : 0), r.w, r.h, {
      tilt: (i - (L.hand.length - 1) / 2) * 0.035,
      lift: hover, cost, unaffordable: cost > d.wax,
      power: cardPower(run, card),
    });
    shadowText(ctx, String(i + 1), r.x + r.w / 2, r.y + r.h + 16 - (hover ? 34 : 0), 18, '#a99cc9');
  });
  text(ctx, 'YOUR HAND — click a card to burn it', 640, 486, 16, '#a99cc9');
  button(ctx, L.buttons.endTurn, 'END TURN', 'Space', '#7c3aed');
}

function drawOffers(ctx, run, t, mouse) {
  const isRelic = run.screen === 'relic';
  shadowText(ctx, isRelic ? '✦ A RELIC FOR THE CLIMB ✦' : '⚔ KEEPER FELLED ⚔', 640, 96, 56, '#ffd23c');
  shadowText(ctx, isRelic ? 'Choose one relic — it bends a rule for the rest of the run'
    : 'Choose one card for your deck', 640, 150, 26, '#f5ecd7');
  text(ctx, `Life ${run.life}/${run.maxLife} · Deck ${run.deck.length} cards · Relics ${run.relics.length} · Score ${run.score} · Next: ${KEEPERS[Math.min(run.keeperIndex, 11)].name}`,
    640, 192, 21, '#c9b8e8');
  const L = layout(run);
  L.offers.forEach((r, i) => {
    const offer = run.offers[i];
    const hover = mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y && mouse.y < r.y + r.h;
    const bob = Math.sin(t * 2 + i * 1.4) * 5;
    if (offer.card) {
      drawCard(ctx, offer.card, r.x, r.y - (hover ? 14 : 0) + bob, r.w, r.h, { lift: hover });
    } else {
      const relic = offer.relic;
      rr(ctx, r.x, r.y - (hover ? 14 : 0) + bob, r.w, r.h, 18);
      ctx.fillStyle = '#fffaf0'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#8a6412'; ctx.stroke();
      ctx.font = '84px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(relic.glyph, r.x + r.w / 2, r.y + 92 + bob);
      shadowText(ctx, relic.name, r.x + r.w / 2, r.y + 168 + bob, 27, '#8a6412');
      wrapText(ctx, relic.text, r.x + r.w / 2, r.y + 212 + bob, r.w - 30, 20, '#33261a');
    }
    shadowText(ctx, String(i + 1), r.x + r.w / 2, r.y + r.h + 30, 22, '#a99cc9');
  });
}

function drawEnd(ctx, run, t, mouse) {
  const won = run.screen === 'champion';
  if (won) {
    shadowText(ctx, '👑 CHAMPION OF THE SALT STAIR 👑', 640, 130, 58, '#ffd23c');
    shadowText(ctx, 'All 12 keepers felled. The last light is yours.', 640, 196, 30, '#f5ecd7');
  } else {
    shadowText(ctx, '🕯 YOUR CANDLE IS OUT', 640, 130, 64, '#e5484d');
    const foe = KEEPERS[Math.min(run.keeperIndex, 11)];
    shadowText(ctx, `${foe.name} keeps the stair. You felled ${run.depth} of 12 keepers.`, 640, 196, 29, '#f5ecd7');
  }
  const stats = [
    ['SCORE', run.score], ['KEEPERS FELLED', `${run.depth} / 12`],
    ['CARDS BURNED', run.cardsBurned], ['BEST CHAIN', `×${run.bestChain}`],
    ['DECK', `${run.deck.length} cards`], ['RELICS', run.relics.length],
  ];
  stats.forEach(([label, value], i) => {
    const x = 340 + (i % 3) * 300, y = 292 + Math.floor(i / 3) * 118;
    rr(ctx, x - 128, y - 46, 256, 96, 16);
    ctx.fillStyle = 'rgba(20,14,34,0.9)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a44a'; ctx.stroke();
    text(ctx, label, x, y - 18, 18, '#c9b8e8');
    shadowText(ctx, String(value), x, y + 20, 36, '#ffd23c');
  });
  const L = layout(run);
  button(ctx, L.buttons.again, 'LIGHT A NEW CANDLE', 'back to the title', won ? '#c2410c' : '#7c3aed');
}

export function draw(ctx, run, t, mouse) {
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
  drawBackground(ctx, t);
  if (run.screen === 'title') drawTitle(ctx, run, t, mouse);
  else if (run.screen === 'duel') drawDuel(ctx, run, t, mouse);
  else if (run.screen === 'draft' || run.screen === 'relic') drawOffers(ctx, run, t, mouse);
  else drawEnd(ctx, run, t, mouse);
  // Cards in flight (played card burning toward the foe).
  for (const f of fx.flights) {
    const k = f.t / f.life;
    const x = f.from.x + (f.to.x - f.from.x) * k;
    const y = f.from.y + (f.to.y - f.from.y) * k - Math.sin(k * Math.PI) * 90;
    const s = 1 - k * 0.45;
    ctx.save(); ctx.globalAlpha = 1 - k * 0.25;
    drawCard(ctx, f.card, x - 66 * s, y - 93 * s, 132 * s, 186 * s, { tilt: k * 0.5 });
    ctx.restore();
  }
  ctx.restore();
}
