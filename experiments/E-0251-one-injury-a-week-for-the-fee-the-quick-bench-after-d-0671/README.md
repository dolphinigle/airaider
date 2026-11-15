---
id: E-0251
title: One injury a week for the fee: the quick bench after D-0671
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After D-0671 (a Patient bed heals one injury a week for its fee, no Doctor, no work counted), where do E-0250's lines land: weeks benched by injury, won by difficulty, hard's shown odds, gold at 120, fees a week, rungs?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0671, D-0672]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/heal-weekly
---

## Question

The designer, 2026-11-15, verbatim: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon" and "isnt doctor a morale staff like server in common room?" (D-0671). Built (D-0672): one injury a Patient a week for the fee (15 + 8 × level, D-0670, unchanged), no Doctor, no injury work; the Visiting Surgeon event went with the heal work it doubled. A small rule change that moves the economy: one bench, the lines reported against E-0250's final table, the fee NOT tuned here (the balance pass decides).

## Setup

Worktree `code/heal-weekly`, AI off, under the heavy lock, from `v5/`. E-0250's scripts copied: `round.sh` (g120: games 6 x 120; b120: bench 6 x 120 --dump), `lines.mjs`, `summarise.mjs`, `fees.mjs`; `games.ts` adds the merc-weeks in a Patient bed and the heals (weeks benched a heal). One round, label `weekly`, no `--set`.

## Result

(running)
