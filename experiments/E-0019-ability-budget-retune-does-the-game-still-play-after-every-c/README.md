---
id: E-0019
title: Ability budget retune: does the game still play after every card is sized to 100 points
date: 2026-10-25
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: The retuned cards play with longer fights (rounds +20–40%), but the squad is weaker on Medium quests (bench 63% → 48% wins)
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

Against the last run (`fh-d0217`, same tools, same seeds):

| measure | before | after |
|---|---|---|
| campaign Short / Medium wins | 78% / 70% | 70% / 37% |
| quest bench Short / Medium / Long wins | 88% / 63% / 7% | 87% / 48% / 3% |
| rounds a fight: hallway / room / boss | 3.2 / 3.4 / 4.2 | 3.8 / 4.4 / 5.8 |
| deaths | one every 21.8 weeks | one every 17.1 weeks |
| Death's Door entries a Medium (bench) | 0.8–1.0 | 1.4–1.6 |
| weeks skipped | 23% | 28% |

- Fights last about a third longer (the open P2 asked for longer fights).
- Squads are weaker: Short holds, Medium falls about 15 points on the bench and more in the campaign (fewer Mediums taken, more retreats at the room).
- Likely causes: support cards lost their free 70% attack, and attacks with a status rider lost power to pay for it. The auto-player plays buffs poorly (it values damage now), so a human squad may lose less.

## Verdict

The retuned cards play: no breakage, longer fights. The squad lost power, mostly on Medium quests; whether to give some back (foe HP or damage) is a designer call, waiting in docs/NOW.md.

## Next

The designer plays the new cards; then decide whether Medium needs foe HP or damage back.
