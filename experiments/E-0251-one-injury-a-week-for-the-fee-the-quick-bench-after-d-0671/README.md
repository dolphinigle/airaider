---
id: E-0251
title: One injury a week for the fee: the quick bench after D-0671
date: 2026-11-15
status: planned            # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After D-0671 (a Patient bed heals one injury a week for its fee, no Doctor, no work counted), where do E-0250's lines land: weeks benched by injury, won by difficulty, hard's shown odds, gold at 120, fees a week, rungs?
verdict: Unbenched by the designer's call ("if we're going to balance several things its better to just bench one at the end"): the one balance pass at the end reads D-0671's lines; the scripts here (E-0250's, plus bed-weeks a heal in games.ts) are ready for it
decisions: [D-0671, D-0672]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/heal-weekly
---

## Question

The designer, 2026-11-15, verbatim: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon" and "isnt doctor a morale staff like server in common room?" (D-0671). Built (D-0672): one injury a Patient a week for the fee (15 + 8 × level, D-0670, unchanged), no Doctor, no injury work; the Visiting Surgeon event went with the heal work it doubled. A small rule change that moves the economy: one bench, the lines reported against E-0250's final table, the fee NOT tuned here (the balance pass decides).

## Setup

Worktree `code/heal-weekly`, AI off, under the heavy lock, from `v5/`. E-0250's scripts copied: `round.sh` (g120: games 6 x 120; b120: bench 6 x 120 --dump), `lines.mjs`, `summarise.mjs`, `fees.mjs`; `games.ts` adds the merc-weeks in a Patient bed and the heals (weeks benched a heal). One round, label `weekly`, no `--set`.

## Result

Not run. The designer, 2026-11-15, verbatim: "if we're going to balance several things its better to just bench one at the end". The one balance pass at the end reads this rule's lines (weeks benched a heal, won by difficulty, hard's shown odds, gold at 120, fees a week, rungs) against E-0250's final table, with these scripts (`round.sh weekly g120` / `b120`, then `lines.mjs`, `fees.mjs`, `summarise.mjs`; `games.ts` prints the merc-weeks in a Patient bed a heal).

## Verdict

Unbenched; the end-of-night balance pass decides.
