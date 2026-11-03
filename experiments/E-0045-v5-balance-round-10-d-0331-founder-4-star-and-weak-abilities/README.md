---
id: E-0045
title: v5 balance round 10: D-0331 founder 4-star and weak abilities
date: 2026-11-03
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does D-0331 (a 4★ founder with two battle skills, weak half-power abilities filling every merc to two) keep the bench inside balance.md §2's pass lines and the quest win rates of round 9?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 0c939366
---

## Question

D-0331 changes the opening (a 4★ founder; only it is sure to fight) and gives every merc two abilities. The opening should get easier and quest odds should rise. What would change our minds: a pass line breaking, easy/medium/hard wins drifting far from round 9 (100/93/93%), or the early gap and stall lines getting worse because a starter set can roll only one fighter.

## Setup

`cd v5 && npm run -s cli -- bench --seeds 6 --weeks 240` at commit 0c939366, AI off. The auto-player's fighter pool still counts real battle skills only (policy.ts `fitFighters`), so weak-only mercs fill empty seats. Output in `raw/bench-r10.txt`. Compare with E-0044 (round 9).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
