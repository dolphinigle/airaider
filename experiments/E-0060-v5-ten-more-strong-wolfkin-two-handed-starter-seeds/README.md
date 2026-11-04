---
id: E-0060
title: v5 ten more Strong wolfkin Two-handed starter seeds
date: 2026-11-04
status: done
type: sim
question: Which ten additional seeds produce the requested Strong four-star wolfkin male with highest-star Two-handed art under D-0345?
verdict: Ten additional distinct matching founders verified with full newGame and the actual offline CLI.
decisions: []
commit: 5d771575
---

## Question

Designer: "find 10 more". Keep the same requirements as E-0059: 4★ founder, Strong, wolfkin male, Two-handed selected art and highest-star skill (ties allowed). Exclude all previously offered seeds in E-0049 and E-0059.

Findings cross-check: follow E-0049/E-0059 by checking artKey and full newGame, then the real offline CLI. E-0016 requires seeded real rolls rather than invented representative stats.

## Setup

Reuse E-0059's search.ts and verify-cli.py, starting at seed 113944. Keep scripts and JSON samples here. Current engine at 5d771575 includes D-0345 count weights. AI off; no spend or servers.

Rerun from repo root:

```sh
./v5/node_modules/.bin/tsx experiments/E-0060-v5-ten-more-strong-wolfkin-two-handed-starter-seeds/search.ts
python3 experiments/E-0060-v5-ten-more-strong-wolfkin-two-handed-starter-seeds/verify-cli.py
```

## Result

Searched seed range 113944–248620 (134,677 seed values). Found ten new matches, excluding every seed previously offered in E-0049 and E-0059. All satisfy the founder star, race, gender, Strong, highest-star Two-handed and selected-art checks in the real engine. Every match also passed the actual offline CLI new-game and merc-card checks. No game code changed; no AI calls.

| Seed | Two-handed stars | STR | Other battle skill | Rolled work skills |
|---|---|---|---|---|
| 123162 | 5 | 9 | Weapon and Shield | 3 |
| 176482 | 5 | 10 | Holy Magic | 2 |
| 179772 | 5 | 15 | Frost Magic | 3 |
| 183937 | 3.5 | 9 | Shooting | 2 |
| 184886 | 4 | 12 | Lightning Magic | 2 |
| 189140 | 4.5 | 15 | Unarmed | 2 |
| 201501 | 3 | 9 | Unarmed | 3 |
| 209066 | 4.5 | 11 | Single Weapon | 2 |
| 237955 | 5 | 10 | Animal Companion | 3 |
| 248620 | 4.5 | 11 | Single Weapon | 2 |

Full attributes, traits, skills, battle moves and companion summaries: `samples/seeds.json`. CLI transcripts stay in gitignored `raw/`.


## Verdict

Ten further playable choices satisfy the same requirements under D-0345. Both current batches remain valid; use the table to choose. Re-search after future generator changes that alter seeded draws.
