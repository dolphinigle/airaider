---
id: E-0049
title: v5 starter seed search: Strong wolfkin Two-handed founder
date: 2026-11-04
status: done
type: sim
question: Which 10 current game seeds start with a Strong 4-star wolfkin man using the Two-handed art sheet?
verdict: Found and verified ten matching founders through full newGame and the offline text UI.
decisions: []
commit: fc1ab004
---

## Question

Designer: "your first task after is to find a new game seed that has a wolfkin male with TWO HANDED as its highest star skill, and the STRONG trait at four star so i can use the seeds to play (find 10 seeds for me to hoose)".

Clarification: "tie is fine as long as the IMAGE is the wolfkin male with two handed".

Find ten real starter rolls on the current game. Two-handed may tie at the highest star if the engine selects `wolfkin-man/two-handed` art. The founder itself must be 4★, male wolfkin, and Strong. Findings cross-check: E-0016 found invented stat rolls misleading; use the real seeded generator and confirm each match through `newGame` and the text UI.

## Setup

AI off, no game changes. Run `node --import ./v5/node_modules/tsx/dist/loader.mjs experiments/E-0049-v5-starter-seed-search-strong-wolfkin-two-handed-founder/search.ts` from the repo root. Search ascending seeds using the engine's first-founder roll; verify each candidate against the complete `newGame({ seed })` and `artKey` before keeping it. Save compact summaries in `samples/seeds.json`; text-UI checks in `raw/` (ignored). Preserve all skill stars and traits so choices can be compared. Run `python3 experiments/E-0049-v5-starter-seed-search-strong-wolfkin-two-handed-founder/verify-cli.py` for the text-UI checks; it creates and removes only its own scratch saves.

## Result

Checked seeds 1–180,565; found ten matching founders. All ten pass full `newGame`, `artKey`, and CLI starter/card checks; the GUI uses the same `artKey` helper. No AI calls.

| Seed | Two-handed | Other battle skill | STR |
|---|---|---|---|
| 22628 | 5★ | Unarmed 2★ | 12 |
| 31757 | 4.5★ | Polearm 1.5★ | 8 |
| 39738 | 4.5★ | Weapon and Shield 3.5★ | 12 |
| 77295 | 4.5★ | Berserk 3.5★ | 9 |
| 96699 | 5★ | Unarmed 3.5★ | 8 |
| 111979 | 4.5★ | Berserk 4.5★ | 13 |
| 122194 | 5★ | Frost Magic 5★ | 8 |
| 135373 | 5★ | Shooting 4.5★ | 9 |
| 135496 | 5★ | Shooting 5★ | 12 |
| 180565 | 3.5★ | Holy Magic 3★ | 11 |

All founders are 4★, Strong, male wolfkin, and use `wolfkin-man/two-handed`. Two-handed may tie for the highest stars; its first position in `ALL_SKILLS` wins those ties. STR includes trait and race effects. Names are fallback text and may change with AI enabled.

## Verdict

The ten seeds meet the requested starting portrait and traits on commit fc1ab004. Pick by preferred skills and stats; this search does not rate their later campaigns. No rule or balance change.
