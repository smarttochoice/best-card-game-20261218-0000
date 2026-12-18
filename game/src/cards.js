// The 108-card pool: 4 suits x 9 ranks x 3 forms. A card's suit is told by
// colour AND shape, its value and wax cost are printed large, and its form
// says what burning it does. Names are built from suit word-lists so every
// one of the 108 is its own card, not a reskin.

export const SUITS = [
  { id: 'ember', name: 'Ember', glyph: '▲', color: '#ff7a3c', deep: '#8a2f12', pale: '#ffd9b8',
    words: ['Coal', 'Spark', 'Flint', 'Hearth', 'Brand', 'Pyre', 'Cinder', 'Furnace', 'Sunfall'] },
  { id: 'tide', name: 'Tide', glyph: '●', color: '#3cb6ff', deep: '#124a8a', pale: '#c4e9ff',
    words: ['Foam', 'Ripple', 'Current', 'Brine', 'Wave', 'Undertow', 'Maelstrom', 'Abyss', 'Moonsea'] },
  { id: 'thorn', name: 'Thorn', glyph: '✦', color: '#5fe08a', deep: '#14532d', pale: '#d2f7dd',
    words: ['Seed', 'Sprout', 'Briar', 'Vine', 'Bramble', 'Thicket', 'Grove', 'Elderwood', 'Worldroot'] },
  { id: 'star', name: 'Star', glyph: '★', color: '#ffd23c', deep: '#8a6412', pale: '#fff3c4',
    words: ['Glimmer', 'Comet', 'Orbit', 'Nova', 'Eclipse', 'Zenith', 'Aurora', 'Supernova', 'Firstlight'] },
];

export const FORMS = [
  { id: 'strike', verb: 'Strike', text: (v) => `Deal ${v} damage` },
  { id: 'guard', verb: 'Ward', text: (v) => `Gain ${v} block` },
  { id: 'kindle', verb: 'Kindle', text: (v) => v >= 7 ? 'Draw 2, gain 1 wax' : v >= 4 ? 'Draw 1, gain 1 wax' : 'Draw 1 card' },
];

export function buildCardPool() {
  const pool = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 9; rank++) {
      for (const form of FORMS) {
        pool.push({
          key: `${suit.id}-${rank}-${form.id}`,
          suit: suit.id, rank, form: form.id,
          name: `${suit.words[rank - 1]} ${form.verb}`,
          cost: rank <= 2 ? 0 : rank <= 5 ? 1 : rank <= 7 ? 2 : 3,
          value: rank + (form.id === 'strike' ? 2 : 0),
          text: form.text(rank + (form.id === 'strike' ? 2 : 0)),
        });
      }
    }
  }
  return pool; // 4 * 9 * 3 = 108 unique cards
}

export const POOL = buildCardPool();
export const suitOf = (card) => SUITS.find((s) => s.id === card.suit);

// The 12-card starting deck: a readable spread of all four suits.
export function starterDeck() {
  const picks = [
    'ember-3-strike', 'ember-5-strike', 'ember-2-guard',
    'tide-3-strike', 'tide-4-guard', 'tide-2-kindle',
    'thorn-4-strike', 'thorn-5-guard', 'thorn-3-kindle',
    'star-6-strike', 'star-3-guard', 'star-4-kindle',
  ];
  return picks.map((k) => POOL.find((c) => c.key === k));
}

// Draft offers favour ranks near the keeper you just felled.
export function draftOffers(rng, keeperIndex, count = 3) {
  const lo = Math.min(2 + keeperIndex, 7);
  const candidates = POOL.filter((c) => c.rank >= lo && c.rank <= lo + 3);
  const offers = [];
  const used = new Set();
  while (offers.length < count) {
    const c = candidates[Math.floor(rng() * candidates.length)];
    if (!used.has(c.key)) { used.add(c.key); offers.push(c); }
  }
  return offers;
}
