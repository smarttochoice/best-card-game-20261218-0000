// Run and duel state. One world rule drives everything: a card you play
// BURNS, and its ash is Flame — every later card this turn hits, wards or
// kindles harder by the Flame standing when it is played. Chaining the
// same suit feeds the Flame faster. End the turn and the Flame dies.

import { starterDeck, draftOffers } from './cards.js';
import { KEEPERS } from './foes.js';
import { relicOffers } from './relics.js';
import { chooseIntent, resolveIntent } from './ai.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newRun(mode = 'ladder', seed = Date.now() % 2147483647) {
  const rng = makeRng(seed);
  return {
    mode, seed, rng, screen: 'title',
    deck: starterDeck(), relics: [], keeperIndex: 0, depth: 0,
    life: 46, maxLife: 46, score: 0, turns: 0, cardsBurned: 0, bestChain: 0,
    duel: null, offers: [], log: '', phoenixUsed: false,
  };
}

const has = (run, id) => run.relics.includes(id);

export function startDuel(run) {
  const base = KEEPERS[Math.min(run.keeperIndex, KEEPERS.length - 1)];
  const lap = run.mode === 'endless' ? Math.floor(run.keeperIndex / KEEPERS.length) : 0;
  const foe = { ...base, hp: base.hp + lap * 14, maxHp: base.hp + lap * 14, atk: base.atk + lap * 2, block: 0, hand: 5 };
  const drawPile = [...run.deck];
  shuffle(run.rng, drawPile);
  run.duel = {
    foe, drawPile, hand: [], discard: [], burned: [],
    wax: 3, maxWax: 3, flame: 0, block: has(run, 'salt-shield') ? 8 : 0,
    turn: 1, lastSuit: null, chain: 0, playedThisTurn: 0,
    intent: null, foePlayed: [], phase: 'player', banner: '',
  };
  drawCards(run, 5);
  run.duel.intent = chooseIntent(run);
  run.screen = 'duel';
  run.log = `${foe.name} bars the stair. ${foe.habit}.`;
  return run.duel;
}

function shuffle(rng, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }

export function drawCards(run, n) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (!d.drawPile.length) { d.drawPile = d.discard; d.discard = []; shuffle(run.rng, d.drawPile); }
    if (d.drawPile.length && d.hand.length < 8) d.hand.push(d.drawPile.pop());
  }
}

export function cardCost(run, card) {
  let cost = card.cost;
  if (card.suit === 'star' && has(run, 'star-lens')) cost -= 1;
  if (run.duel.playedThisTurn === 0 && has(run, 'cinder-boots')) cost = 0;
  return Math.max(0, cost);
}

// What burning this card does right now, Flame included. The renderer
// prints this number on the card, so the decision is always readable.
export function cardPower(run, card) {
  let power = card.value + run.duel.flame;
  if (card.form === 'strike') {
    if (card.suit === 'ember' && has(run, 'ember-lens')) power += 2;
    if (has(run, 'king-salt')) power += 1;
    if (run.life <= 10 && has(run, 'last-match')) power += 3;
  }
  if (card.form === 'guard' && card.suit === 'tide' && has(run, 'tide-lens')) power += 2;
  return power;
}

export function playCard(run, index) {
  const d = run.duel;
  const card = d.hand[index];
  if (!card || d.phase !== 'player') return null;
  const cost = cardCost(run, card);
  if (cost > d.wax) { run.log = `Not enough wax for ${card.name} (needs ${cost}).`; return null; }
  d.wax -= cost;
  d.hand.splice(index, 1);
  const power = cardPower(run, card);
  const events = [];
  if (card.form === 'strike') {
    const through = Math.max(0, power - d.foe.block);
    d.foe.block = Math.max(0, d.foe.block - power);
    d.foe.hp -= through;
    events.push({ kind: 'hit-foe', amount: through, card });
    run.log = `${card.name} burns for ${through} damage${d.flame ? ` (flame +${d.flame})` : ''}.`;
  } else if (card.form === 'guard') {
    d.block += power;
    events.push({ kind: 'guard', amount: power, card });
    run.log = `${card.name} wards you for ${power} block.`;
  } else {
    const draws = (card.rank >= 7 ? 2 : 1) + (has(run, 'paper-moon') ? 1 : 0);
    drawCards(run, draws);
    if (card.rank >= 4) d.wax += 1;
    events.push({ kind: 'kindle', amount: draws, card });
    run.log = `${card.name} kindles: draw ${draws}${card.rank >= 4 ? ', +1 wax' : ''}.`;
  }
  if (card.suit === 'thorn' && has(run, 'thorn-lens')) run.life = Math.min(run.maxLife, run.life + 1);
  // The burn: ash becomes Flame. Same suit as the last card feeds it double.
  const chained = d.lastSuit === card.suit;
  d.chain = chained ? d.chain + 1 : 1;
  run.bestChain = Math.max(run.bestChain, d.chain);
  d.flame += 1 + (chained ? 1 + (has(run, 'bellows') ? 1 : 0) : 0);
  d.lastSuit = card.suit;
  d.playedThisTurn++;
  run.cardsBurned++;
  d.burned.push(card);
  if (d.foe.hp <= 0) winDuel(run);
  return events;
}

export function endTurn(run) {
  const d = run.duel;
  if (d.phase !== 'player') return [];
  const events = resolveIntent(run);
  if (run.screen !== 'duel') return events; // died or phoenix
  d.turn++;
  run.turns++;
  d.wax = d.maxWax + (has(run, 'tallow-purse') ? 1 : 0);
  if (!has(run, 'iron-wick')) d.block = 0;
  if (!has(run, 'long-wick')) d.flame = 0;
  if (has(run, 'second-flame')) d.flame += 1;
  if (has(run, 'honeycomb')) run.life = Math.min(run.maxLife, run.life + 2);
  const keep = has(run, 'velvet-glove') ? 2 : 0;
  d.discard.push(...d.hand.splice(keep));
  d.lastSuit = null; d.chain = 0; d.playedThisTurn = 0;
  drawCards(run, 5 + (has(run, 'ash-ledger') ? 1 : 0) - d.hand.length);
  d.intent = chooseIntent(run);
  d.phase = 'player';
  return events;
}

export function hurtPlayer(run, amount) {
  const d = run.duel;
  let left = amount;
  if (has(run, 'cold-iron')) left = Math.max(0, left - 1);
  const through = Math.max(0, left - d.block);
  d.block = Math.max(0, d.block - left);
  run.life -= through;
  if (run.life <= 0) {
    if (has(run, 'phoenix-feather') && !run.phoenixUsed) {
      run.phoenixUsed = true; run.life = 10;
      run.log = 'The Phoenix Feather burns instead of you. Life 10.';
    } else {
      run.life = 0; run.screen = 'defeat';
    }
  }
  return through;
}

function winDuel(run) {
  const d = run.duel;
  run.score += 100 + run.keeperIndex * 25 + Math.max(0, d.foe.maxHp);
  run.depth++;
  const heal = 11 + (has(run, 'grave-salt') ? 4 : 0);
  run.life = Math.min(run.maxLife, run.life + heal);
  run.keeperIndex++;
  if (run.mode !== 'endless' && run.keeperIndex >= KEEPERS.length) {
    run.screen = 'champion';
    return;
  }
  // Every third keeper: choose a relic instead of a card.
  if (run.keeperIndex % 3 === 0) {
    run.offers = relicOffers(run.rng, run.relics).map((r) => ({ relic: r }));
    run.screen = 'relic';
  } else {
    run.offers = draftOffers(run.rng, run.keeperIndex, has(run, 'moth-lantern') ? 4 : 3).map((c) => ({ card: c }));
    run.screen = 'draft';
  }
}

export function takeOffer(run, index) {
  const offer = run.offers[index];
  if (!offer) return;
  if (offer.card) { run.deck.push(offer.card); run.log = `${offer.card.name} joins your deck (${run.deck.length} cards).`; }
  if (offer.relic) {
    run.relics.push(offer.relic.id);
    if (offer.relic.id === 'wax-heart') { run.maxLife += 8; run.life += 8; }
    run.log = `Relic claimed: ${offer.relic.name}.`;
  }
  startDuel(run);
}
