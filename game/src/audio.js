// Tiny WebAudio synth: card snap, burn whoosh, hit thud, ward chime,
// victory arpeggio. No audio files, no network. Starts on first input.

let ctx = null;
export function wakeAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  snap: () => tone(880, 0.07, 'triangle', 0.1, -420),
  burn: () => { tone(180, 0.34, 'sawtooth', 0.05, 520); tone(1200, 0.2, 'sine', 0.05, 600); },
  hit: () => tone(110, 0.22, 'square', 0.14, -60),
  ward: () => { tone(660, 0.16, 'sine', 0.1); tone(990, 0.22, 'sine', 0.08, 0, 0.07); },
  kindle: () => { tone(523, 0.12, 'triangle', 0.1); tone(784, 0.16, 'triangle', 0.1, 0, 0.08); },
  hurt: () => tone(90, 0.3, 'square', 0.16, -40),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, 0, i * 0.11)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.12, 0, i * 0.15)),
};
