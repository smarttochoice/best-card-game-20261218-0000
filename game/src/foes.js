// The 12 Keepers of the Salt Stair. Each telegraphs its intent — attack,
// ward, charge or mend — so the player can read and counter it. Later
// keepers hit harder, ward more, and charge for bigger turns.

export const KEEPERS = [
  { name: 'Mothkeeper Una', title: 'Keeper of the First Step', hp: 20, atk: 4, glyph: '🦋', hue: '#c9a7ff', habit: 'attacks steadily' },
  { name: 'Brother Brine', title: 'Keeper of Low Water', hp: 24, atk: 5, glyph: '🐚', hue: '#3cb6ff', habit: 'wards when hurt' },
  { name: 'The Wickwife', title: 'Keeper of Short Candles', hp: 28, atk: 5, glyph: '🕯', hue: '#ffd23c', habit: 'charges, then strikes' },
  { name: 'Old Man Ash', title: 'Keeper of Cold Hearths', hp: 32, atk: 6, glyph: '🌫', hue: '#b8c4d4', habit: 'mends himself' },
  { name: 'Sister Thorn', title: 'Keeper of the Hedge', hp: 36, atk: 7, glyph: '🌹', hue: '#5fe08a', habit: 'wards, then punishes' },
  { name: 'Captain Salt', title: 'Keeper of the Drowned Bell', hp: 40, atk: 7, glyph: '⚓', hue: '#7dd7ff', habit: 'attacks in volleys' },
  { name: 'The Glassblower', title: 'Keeper of Thin Walls', hp: 44, atk: 8, glyph: '🔮', hue: '#ff9ad5', habit: 'charges often' },
  { name: 'Mother Ember', title: 'Keeper of the Long Burn', hp: 48, atk: 8, glyph: '🔥', hue: '#ff7a3c', habit: 'never wards, all fire' },
  { name: 'The Cartographer', title: 'Keeper of Wrong Maps', hp: 52, atk: 9, glyph: '🧭', hue: '#ffe29a', habit: 'reads your flame' },
  { name: 'Widow Starling', title: 'Keeper of the Ninth Roost', hp: 56, atk: 9, glyph: '🐦', hue: '#a7b8ff', habit: 'mends and strikes' },
  { name: 'The Undertaker', title: 'Keeper of Small Graves', hp: 62, atk: 10, glyph: '⚰', hue: '#9a8fb8', habit: 'wards deep, hits late' },
  { name: 'THE SALT KING', title: 'Keeper of the Last Light', hp: 72, atk: 11, glyph: '👑', hue: '#ffd23c', habit: 'everything, harder' },
];

export const MODES = [
  { id: 'ladder', name: 'THE SALT STAIR', text: 'Climb 12 keepers. Draft a card after each win.' },
  { id: 'endless', name: 'ENDLESS TIDE', text: 'Keepers return stronger forever. How deep?' },
  { id: 'daily', name: 'DAILY CANDLE', text: 'One seeded stair for everyone, today only.' },
];
