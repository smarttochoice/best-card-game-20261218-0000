// Keeper AI: one telegraphed intent per turn — attack, ward, charge or
// mend — chosen from the keeper's habit and the state of the duel, so the
// player can read it, ward against the big turn, or burn fast before a mend.

import { hurtPlayer } from './state.js';

export const INTENTS = {
  attack: { glyph: '⚔', label: 'ATTACK', color: '#ff6b6b' },
  ward: { glyph: '🛡', label: 'WARD', color: '#7dd7ff' },
  charge: { glyph: '🔥', label: 'CHARGING', color: '#ffb03c' },
  mend: { glyph: '✚', label: 'MEND', color: '#5fe08a' },
};

export function chooseIntent(run) {
  const d = run.duel;
  const foe = d.foe;
  const hurt = foe.hp < foe.maxHp * 0.45;
  const roll = run.rng();
  if (d.charged) return { kind: 'attack', amount: foe.atk * 2, charged: true };
  if (hurt && foe.habit.includes('mend') && roll < 0.55) return { kind: 'mend', amount: 8 + run.keeperIndex };
  if (hurt && foe.habit.includes('ward') && roll < 0.6) return { kind: 'ward', amount: 8 + run.keeperIndex };
  if (foe.habit.includes('charge') && roll < 0.4) return { kind: 'charge', amount: foe.atk * 2 };
  if (roll < 0.18) return { kind: 'ward', amount: 6 + run.keeperIndex };
  if (roll < 0.3) return { kind: 'charge', amount: foe.atk * 2 };
  return { kind: 'attack', amount: foe.atk + Math.floor(run.rng() * 3) };
}

export function resolveIntent(run) {
  const d = run.duel;
  const intent = d.intent;
  const events = [];
  d.foePlayed = [];
  if (intent.kind === 'attack') {
    let amount = intent.amount;
    if (intent.charged && run.relics.includes('storm-glass')) amount = Math.ceil(amount / 2);
    const through = hurtPlayer(run, amount);
    events.push({ kind: 'hit-player', amount: through });
    run.log = `${d.foe.name} strikes for ${amount}${through < amount ? `, ${amount - through} warded` : ''}.`;
    d.charged = false;
  } else if (intent.kind === 'ward') {
    d.foe.block += intent.amount;
    events.push({ kind: 'foe-ward', amount: intent.amount });
    run.log = `${d.foe.name} wards for ${intent.amount} block. Burn through it or kindle up.`;
  } else if (intent.kind === 'charge') {
    d.charged = true;
    events.push({ kind: 'foe-charge', amount: intent.amount });
    run.log = `${d.foe.name} is charging — next turn hits for ${intent.amount}. Ward now!`;
  } else {
    d.foe.hp = Math.min(d.foe.maxHp, d.foe.hp + intent.amount);
    events.push({ kind: 'foe-mend', amount: intent.amount });
    run.log = `${d.foe.name} mends ${intent.amount} life.`;
  }
  return events;
}
