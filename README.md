# Harvest Hollow — Kebun Empat Musim

[![Make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/rwnliwan/harvest-hollow-garden/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/rwnliwan/harvest-hollow-garden/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A 2D canvas gardening game for the [make.fun "Make the best gardening game"](https://make.fun/c/best-gardening-game-20261201-2200) competition. One run is 20 days across four seasons (Semi, Panas, Gugur, Dingin). Plant seeds in 4 beds × 6 plots, keep the soil wet — moisture carries across days — and sell the harvest before winter ends. Crops in their bonus season sell for double.

## How to play

- **Plant:** pick a seed (click the seed list, or keys `1–5`), click an empty plot.
- **Water:** press `W` (or the Siram button) and click plots. Watering raises moisture by 50 (max 100); soil dries 25 per day and crops only grow while moisture is above 0.
- **Harvest:** press `H` and click a glowing, ready crop. Harvests auto-sell at the end of the day — in-season crops pay double.
- **Clear:** press `C` (or the Bersih button) and click pests and weeds. Pests stop growth; weeds spread to neighbouring plots.
- **End day:** `Space` or the Akhiri Hari button. Day 20 ends the season with a final score: coins + 10 per crop harvested.

## Crops

| Crop | Days to grow | Sells for | Bonus season |
| --- | --- | --- | --- |
| Lobak (radish) | 1 | 6 | Semi |
| Selada (lettuce) | 2 | 12 | Semi |
| Wortel (carrot) | 2 | 15 | Panas |
| Tomat (tomato) | 3 | 26 | Panas |
| Labu (pumpkin) | 4 | 45 | Gugur |

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in (writes `dossier.json` beside the game and screenshots):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Vanilla canvas + ES modules, system fonts only, zero network requests, no `eval`/`Function`/dynamic import, no service worker, no cookies. Screenshots are deterministic autopilot scenes (`shots.json`, `?shot=start|play|harvest|end&seed=1`).
