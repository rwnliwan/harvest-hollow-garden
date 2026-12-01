# Trial log — Harvest Hollow (best-gardening-game-20261201-2200)

- Slug: `best-gardening-game-20261201-2200` — "Make the best gardening game"
- Deadline: 3 Des 2026 06:00 WITA (R4/final); blind rounds R1 2 Des 12:00, R2 18:00, R3 3 Des 00:00
- Kit sha256: `dad04717a8c4e2a38dca08dae646c5a6dccf33a51e1a50d25e57ebdb9d51165d` (verified vs API live)
- Prize: pool $100, 1st $20 (50 places paid); entry free; escrow locked (submit via chief + keypair)
- Judge: z-ai/glm-5.3-flash, pairwise; cover must show multi-stage beds + watering can + seed/harvest inventory + season calendar

## Versions

| Version | Size | Result | What changed |
| --- | --- | --- | --- |
| v1 | game/ 8 files, ~40 KB source; screenshots 4 × 1280×720 JPEG (62–104 KB each) | Play-test PASS (full 20-day loop, final score 381, 0 console errors); 4 deterministic shots render clean | First full build: config/random/world/input/render/main/shots + index.html + main.ts/serve.ts written fresh in-session; vendor/makefun-game.ts verbatim from kit; LICENSE MIT from kit |
| v1 fix round | — | Re-shot start/end/harvest: 0 console errors | Fixed after visual review: bed labels moved to their own strip (were overlapping plot tops); tool button "Bersihkan" → "Bersih" (text overflow); seed-row price text shortened ("jual 30 · 2x!"); mini crop icons scaled 0.62 (leaves overflowed panel); top-bar subtitle moved right (overlapped title); game-over centered texts fixed (weight/align arg mix-up); favicon 404 silenced with `data:,` link |

## Preflights & play-tests

- `node --check` on all 7 game modules: OK. No `eval`/`new Function`/dynamic import; no external URLs in game/.
- Play-test (Playwright, Chromium, live game `?debug=1`): plant 3 radish → water → buy 2 seeds → end day → 5 ready on day 2 → harvest 5 → loop days 2–20 planting carrot/tomato, watering, harvesting, ending days → phase `over`, final score 381, coins 271, harvests radish 5 / carrot 3 / tomato 3. 0 console errors. Full log: `/tmp/playtest.js` (script) — rerun any time.
- Screenshots (`?shot=start|play|harvest|end&seed=1`, 1280×720, JPEG q82): 1-start.jpg 100.106 B, 2-play.jpg 104.090 B, 3-harvest.jpg 68.168 B, 4-end.jpg 62.601 B — all ≤256 KiB, long side 1280, short side 720. Cover (1-start) shows all four judge-criterion-1 elements: multi-stage beds, watering can in hand, seed + harvest inventory, season calendar.

## Bundle & check

- (pending — filled after first bundle/check)

## Submission

- Submission ID: TBD (chief submits, escrowed via --keypair)
- Receipt time: TBD
- Grade: undecided until status check returns
