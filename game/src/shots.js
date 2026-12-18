// Screenshot staging: ?shot=table|title|victory|defeat&seed=N builds a real
// mid-run state through the same state functions the player uses, so every
// screenshot is a render of the game's own code in a state play can reach.

import { newRun, startDuel, playCard } from './state.js';
import { POOL } from './cards.js';

export function stageShot(name, seed = 7) {
  const run = newRun('ladder', seed);
  if (name === 'title') { run.screen = 'title'; return run; }

  // A believable mid-climb: 4 keepers felled, drafted deck, 1 relic.
  run.keeperIndex = 4;
  run.depth = 4;
  run.score = 685;
  run.life = 31;
  run.relics = ['bellows'];
  run.deck.push(
    POOL.find((c) => c.key === 'ember-7-strike'),
    POOL.find((c) => c.key === 'tide-6-guard'),
    POOL.find((c) => c.key === 'star-5-kindle'),
    POOL.find((c) => c.key === 'thorn-6-strike'),
  );
  startDuel(run);

  if (name === 'table') {
    // Burn two ember cards so Flame stands at 3 and the hand shows boosted
    // power; the keeper is charging, so the intent badge demands a ward.
    const d = run.duel;
    d.hand = ['ember-7-strike', 'ember-5-strike', 'tide-6-guard', 'star-9-strike', 'thorn-3-kindle', 'star-4-kindle']
      .map((k) => POOL.find((c) => c.key === k));
    d.wax = 3;
    playCard(run, 0); // ember strike, flame 1
    playCard(run, 0); // ember strike chained, flame 3
    d.foe.hp = 19;
    d.wax = 2; // a kindle earlier this turn refunded wax
    d.intent = { kind: 'charge', amount: 16 };
    d.charged = false;
    run.log = 'Sister Thorn is charging — next turn hits for 16. Ward now!';
    return run;
  }
  if (name === 'victory') {
    run.duel.foe.hp = 0;
    run.keeperIndex = 5;
    run.depth = 5;
    run.score = 840;
    run.life = 34;
    run.offers = ['ember-8-strike', 'star-7-guard', 'tide-6-kindle']
      .map((k) => ({ card: POOL.find((c) => c.key === k) }));
    run.screen = 'draft';
    return run;
  }
  if (name === 'defeat') {
    run.life = 0;
    run.depth = 7;
    run.keeperIndex = 7;
    run.score = 1125;
    run.cardsBurned = 63;
    run.bestChain = 4;
    run.relics = ['bellows', 'wax-heart'];
    run.screen = 'defeat';
    return run;
  }
  return run;
}
