# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/smarttochoice/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/smarttochoice/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**SALT & CINDER — burn a card to light the next.** A card duel up the Salt Stair:
every card you play burns, and its ash is Flame — each later card this turn hits,
wards or kindles harder by the Flame standing when it is played, and chaining the
same suit feeds the Flame faster. Twelve keepers bar the stair, each telegraphing
its intent (attack, ward, charge, mend) so you can read it and counter it. Draft a
card after every win, claim a relic every third keeper, and take the last light
from the Salt King.

- **108 cards** — 4 suits (Ember ▲, Tide ●, Thorn ✦, Star ★, told by colour and
  shape) × 9 ranks × 3 forms (Strike, Ward, Kindle), each with its own name
- **12 keepers** with habits, from Mothkeeper Una to THE SALT KING
- **24 relics** that bend the rules of the burn
- **3 modes** — The Salt Stair, Endless Tide, Daily Candle (seeded)
- Mouse and keyboard (1–8 play cards, Space ends turn), synthesized sound,
  ember particles, card flight — no assets, no network

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. `main.ts` (Node 22)
hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes
the dossier with `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
