// Feel: ember particles, floating damage numbers, card flight and screen
// shake. Everything is timed from the render loop, nothing blocks play.

export const fx = { particles: [], floaters: [], flights: [], shake: 0, flash: 0 };

export function burst(x, y, color, n = 26, speed = 260) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    fx.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: 0.7 + Math.random() * 0.7, t: 0, color, r: 2 + Math.random() * 4 });
  }
}

export function floater(x, y, text, color = '#fff', size = 34) {
  fx.floaters.push({ x, y, text, color, size, t: 0, life: 1.15 });
}

export function flyCard(card, from, to, onDone) {
  fx.flights.push({ card, from, to, t: 0, life: 0.42, onDone });
}

export function shake(amount) { fx.shake = Math.max(fx.shake, amount); }

export function stepFx(dt) {
  for (const p of fx.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 340 * dt; p.vx *= 0.985; }
  fx.particles = fx.particles.filter((p) => p.t < p.life);
  for (const f of fx.floaters) { f.t += dt; f.y -= 56 * dt; }
  fx.floaters = fx.floaters.filter((f) => f.t < f.life);
  for (const f of fx.flights) { f.t += dt; if (f.t >= f.life && f.onDone) { const cb = f.onDone; f.onDone = null; cb(); } }
  fx.flights = fx.flights.filter((f) => f.t < f.life);
  fx.shake = Math.max(0, fx.shake - dt * 26);
  fx.flash = Math.max(0, fx.flash - dt * 2.4);
}

export function drawFx(ctx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - (f.t / f.life) ** 2);
    ctx.font = `900 ${f.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,8,20,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  if (fx.flash > 0) { ctx.fillStyle = `rgba(255,214,140,${fx.flash * 0.35})`; ctx.fillRect(0, 0, 1280, 720); }
}
