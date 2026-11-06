---
id: E-0100
title: Gold-avenue profiles on the bench (BT-009 first run, Job 6c): spread, quest, requests, craft, 3 seeds x 60 weeks
date: 2026-11-07
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the auto-player taught to use the Artisans' Hall (D-0421), what does each gold-avenue profile earn per week, and does every profile run clean?
verdict: All four profiles run clean (no stuck screens, no errors); quests still carry 70 to 97% of the gold, the Hall pays about 75 gold a week from week 30 on (craft profile 117), the Contracts Office about 6, so the avenues are far from balanced and the balancer has the numbers.
decisions: [D-0421]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0409 wants specialist (all-in one avenue) and spread play to both work. Before the balancer can tune node costs, the bench must be able to play each profile and print gold by avenue. This is the first run of the profiles; a profile that stalls, errors or earns nothing from its own avenue would show the bot is not valuing the gate (E-0068).

## Setup

`cd v5 && npm run -s cli -- bench --seeds 3 --weeks 60 --profile <spread|quest|requests|craft>` on seeds 1 to 3, AI off, the code of this worktree (branch code/night-2026-11-07, job 6c). Profiles are the auto-player's avenue weights (D-0421): spread 0.75 each, quest War Room 1.25, requests Contracts Office 1.25, craft Hall 1.25. Gold by avenue is read per step: quest pay from the run's banked gold, requests from the history line's `contracts.gold`, craft from `crafts.gold`, other = the rest of the gold coming in.

## Result

Gold in a week, mean over the 3 seeds (weeks 1 to 30 / 31 to 60):

| profile | quest | requests | craft | other | built |
|---|---|---|---|---|---|
| spread | 286 / 750 | 0.5 / 11 | 38 / 111 | 36 / 30 | Hall 3/3, Office 3/3; 118 crafts, 13,474 gold; 11 office deals |
| quest | 266 / 803 | 0 / 0 | 0 / 0 | 31 / 56 | neither building |
| requests | 257 / 756 | 1.9 / 10 | 0 / 0 | 45 / 43 | Office 3/3; 8 deals (7 Supply, 1 loan, 1 relic), 1,075 gold |
| craft | 263 / 597 | 0 / 0 | 38 / 117 | 49 / 115 | Hall 3/3; 128 crafts, 13,938 gold |

Home production (goods made, at the WP peg) is 50 to 60 gold-equivalent a week in weeks 1 to 30 and 80 to 220 after. Per seed the craft income ranged from 24 to 106 gold a week (seed 3 has fewer hands with a Pieces skill). Pass lines: no stalls and no errors in any profile; the currency-wall line fails in spread, quest and craft on some seeds (goods and gold walls on Mess Hall and Dormitory tiers), as in the earlier benches.

Behaviour seen on the way: the Hall is staffed by the unit with the best BASE Pieces skill; about two thirds of the requests are gated out by the Artisans' BASE skills (a request tests the skill of its own type), so a second Artisan with another skill matters more than raw labour; wings open around week 30 to 50 once the desk is proven.

## Verdict

The auto-player now plays all three avenues and every profile runs. Quests remain the bulk of the gold; the Hall is a real second stream (about a tenth to a fifth of income in the craft profile) and the Contracts Office a trickle. Nothing here is balanced; it is the baseline the balancer tunes (node costs and Prestige per node, Hall pay and labour, the office's offer rate). Decision D-0421.

## Next

Balancer pass on BT-009 with these four lines as the starting table; raw bench output is reproducible with the command above.
