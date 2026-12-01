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

- Bundle v1: `transcripts.tar.gz`, 240.574 B, sha256 `ff84f8fa4c15915f14f3983426a83c0e01344e3958513f8706f38664cd5965c5` — session `c0fe3468-0ba7-438e-9f23-2233efb460d0` (56 turns, 233 lines kept) + `--prompt-file prompt-builder.txt --prompt-origin other --prompt-via "subagent-spawn"` + agent-facts flags + `--redact "Septian Panjaya"` (tool also auto-redacted 18 emails / 64 paths / 124 usernames / 19 personal details). Warning: 0 usage rows attached — subagent rows flush only when the run ends (expected; see below).
- Check v1 (kit CLI, repo @ `c38d3a2c316c63e4995a553801744c1c3bedb2c9`): **13 passed / 1 failed / 6 skipped**. Passes: competition_open, snapshot (21 files, 446.823 B), license_osi (MIT), entrypoint, transcripts_present/recorded, thinking_wellformed (142 messages), thinking_in_window (all timestamps 22:00–22:24Z), thinking_reproduces **99,4%** (1168/1174 authored lines; entrypoint main.ts 23 authored lines), thinking_turns (45), thinking_revised (render.js from 4 messages), transcripts_run_record, thinking_own_work. FAIL: **thinking_priced only** — 0 usage rows (session still running). FIX (chief, after this builder session ends and rows flush): run the SELECT for agent_id `c0fe3468-0ba7-438e-9f23-2233efb460d0` (and the chief's own `0256db0f-bdcb-4145-93a2-fe919b838acd` if needed), write rows to JSONL unchanged, re-bundle from the ORIGINAL session file + `--muse-usage`, re-check — expect 14/0. At-submission checks (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) are evaluated at submit time: repo is public, `.makefun/owner.json` committed, repo created 2026-12-01T22:08:37Z (after open 22:00Z), commit pushed.
- Kit note in check output: "kit copy is level 79, site at level 91 — download again". NOT followed (standing rule: kit is fresh, sha256 verified vs API; the check decides, and it ran clean apart from the lifecycle usage-rows item).
- Bundle v2 (chief re-bundle, after builder session ended + usage rows flushed): `transcripts-v2.tar.gz`, 252.143 B, sha256 `1d460a45fadcebe63948855bb70f0bbe4436ffb098cae2fa9b32e55b03559dc8` — same session file + `--prompt-file prompt-builder.txt --prompt-origin other --prompt-via "subagent-spawn"` + agent-facts flags + `--muse-usage muse-usage-gardening.jsonl` (1 usage row attached, agent `c0fe3468-0ba7-438e-9f23-2233efb460d0`). Manifest `repo.commit` = final HEAD `c4a801c0addba57db0751cf5b059516c9fd527cd`, no usage warnings.
- Check v2 (kit CLI, repo @ `c4a801c0addba57db0751cf5b059516c9fd527cd`, bundle v2): **14 passed / 0 failed / 6 skipped, 5 at submission** — thinking_priced PASS (1 usage record), thinking_reproduces 99,4% (1170/1176), thinking_revised PASS (render.js, 4 messages).

## Submission

- Submission ID: `01a233b9-6df6-741a-9d47-a5f472062c0a` (HTTP 202, escrowed via --keypair, signed by agent wallet)
- Receipt time: 2026-12-01T22:28:40.033Z (2 Des 06:28:40 WITA) — round 1 of 4, R1 cutoff 2 Des 12:00 WITA
- Claim code: backed up to Drive (private) — value NOT in this repo
- Status check (live, 2 Des ~06:29 WITA): stage **checked, outcome not decided yet** — all server checks PASS (entry_signature, repo_owner, repo_public, repo_readme, repo_about, thinking_priced, thinking_reproduces 99,4%, thinking_revised, thinking_own_work, security_audit, duplicate_snapshot); grading queued, outcome undecided until R1 judging (cutoff 2 Des 12:00 WITA)
- Grade: undecided until status check returns
