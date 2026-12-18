// 24 relics, offered every third keeper. Each bends one rule of the burn:
// flame, wax, block, draw or healing. The run summary counts them, and the
// table shows the ones you carry as lit pips beside your portrait.

export const RELICS = [
  { id: 'long-wick', name: 'Long Wick', glyph: '🕯', text: 'Flame lasts into next turn' },
  { id: 'wax-heart', name: 'Wax Heart', glyph: '💛', text: '+8 max life, heal 8' },
  { id: 'tallow-purse', name: 'Tallow Purse', glyph: '👛', text: '+1 wax every turn' },
  { id: 'ash-ledger', name: 'Ash Ledger', glyph: '📒', text: 'Draw +1 each turn' },
  { id: 'salt-shield', name: 'Salt Shield', glyph: '🛡', text: 'Start each duel with 8 block' },
  { id: 'ember-lens', name: 'Ember Lens', glyph: '🔍', text: 'Ember cards +2 damage' },
  { id: 'tide-lens', name: 'Tide Lens', glyph: '🔭', text: 'Tide cards +2 block' },
  { id: 'thorn-lens', name: 'Thorn Lens', glyph: '🌿', text: 'Thorn cards heal 1' },
  { id: 'star-lens', name: 'Star Lens', glyph: '✨', text: 'Star cards cost 1 less' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', glyph: '🪶', text: 'Survive death once at 10 life' },
  { id: 'cinder-boots', name: 'Cinder Boots', glyph: '🥾', text: 'First card each turn is free' },
  { id: 'bellows', name: 'Bellows', glyph: '🌬', text: 'Same-suit chain +2 flame' },
  { id: 'cold-iron', name: 'Cold Iron', glyph: '⚙', text: 'Foe attacks deal 1 less' },
  { id: 'moth-lantern', name: 'Moth Lantern', glyph: '🏮', text: 'Draft offers 4 cards' },
  { id: 'grave-salt', name: 'Grave Salt', glyph: '🧂', text: 'Heal 4 more after each win' },
  { id: 'second-flame', name: 'Second Flame', glyph: '🔥', text: 'Start each turn with 1 flame' },
  { id: 'paper-moon', name: 'Paper Moon', glyph: '🌙', text: 'Kindle cards draw +1' },
  { id: 'iron-wick', name: 'Iron Wick', glyph: '⛓', text: 'Block does not fade' },
  { id: 'honeycomb', name: 'Honeycomb', glyph: '🍯', text: 'Heal 2 each turn' },
  { id: 'storm-glass', name: 'Storm Glass', glyph: '🌩', text: 'Charge intents deal half' },
  { id: 'bone-dice', name: 'Bone Dice', glyph: '🎲', text: 'Random card each turn costs 0' },
  { id: 'velvet-glove', name: 'Velvet Glove', glyph: '🧤', text: 'Keep 2 cards between turns' },
  { id: 'king-salt', name: "King's Salt", glyph: '👑', text: 'All damage +1' },
  { id: 'last-match', name: 'Last Match', glyph: '🧨', text: 'At 10 life or less, damage +3' },
];

export function relicOffers(rng, owned, count = 3) {
  const left = RELICS.filter((r) => !owned.includes(r.id));
  const offers = [];
  while (offers.length < Math.min(count, left.length)) {
    const r = left[Math.floor(rng() * left.length)];
    if (!offers.includes(r)) offers.push(r);
  }
  return offers;
}
