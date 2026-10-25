---
id: E-0019
title: Ability budget retune: does the game still play after every card is sized to 100 points
date: 2026-10-25
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0221, D-0222, D-0223, D-0224, D-0226, D-0227, D-0230]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Every base battle card was resized to the ability budget (D-0221 → D-0223), cards that couldn't carry 100 were cut, every skill filled to 10+ (D-0224, 314 cards), support cards lost their attack rider, and the tokens moved to the 50% baseline (D-0226, D-0228 → D-0230). Does the campaign still play (win rates, deaths, fight length) next to the last run (`v4/test/balance/out/fh-d0217`)? What would change our minds: wins or fight length moving far from the last run.

## Setup

- `npx tsx test/balance/run.ts --seeds 12 --weeks 20 --label budget-d0224` → `v4/test/balance/out/budget-d0224.txt` / `.json`; `npx tsx test/balance/quests.ts --n 50` → `out/Q-budget-d0224.txt`. Engine only, no AI; the auto-player (`src/cli/policy.ts`) plays.
- Card scoring: `npx tsx test/balance/abilities.ts` → `out/abilities.md` (314 of 314 within ±15%).
- A cold review of every card in plain words (two Opus reviewers).

## Result

(Running.)

## Verdict

## Next
