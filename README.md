# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/airdropgodx24/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/airdropgodx24/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpatch Rows** is an original 2D canvas gardening game that runs entirely in the browser, offline, from static files. You tend 32 raised beds across a 28-day Late Summer season: plant seeds, keep the soil watered with the can in hand, harvest crops as they mature and sell the basket for coins. Earn 300 coins before the season turns to win.

Four invented crops pay off on different schedules: **Sunwheat** (3 days, fast and cheap), **Frostmint** (4 days, very thirsty), **Moonbean** (5 days, steady) and **Ember Pepper** (8 days, slow and dear). Soil moisture carries between days and only wet beds grow, rain waters everything, and a slow crop planted on day 24 will never mature — what you plant now against what the season still rewards is the whole game. All art is drawn procedurally on canvas and all sound is synthesised live with Web Audio; there are no image or audio files and no network requests.

## How to play

- **Mouse** — pick a tool below, click a bed to plant, water, harvest or dig
- **Keys 1–7** — Sunwheat, Moonbean, Ember Pepper, Frostmint, Watering Can, Harvest, Shovel
- **Space / E** — end the day (crops grow, moisture decays, weather turns)
- **S** — sell the harvest basket · **R** — new season
- Click a seed packet you already hold to buy another seed with coins
- Watch the season calendar, seed shelf and harvest basket on screen at all times

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`, writes `dossier.json`
- `game/src/config.js` — crop catalogue, growth tables, season constants
- `game/src/world.js` — beds, calendar and weather state
- `game/src/crops.js` — planting, watering, harvesting, end-of-day growth
- `game/src/inventory.js` — seeds, harvest basket, coins, buying and selling
- `game/src/render.js` — canvas drawing: beds, crops per stage, watering can in hand, HUD
- `game/src/input.js` — mouse and keyboard controls
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — game loop and wiring
