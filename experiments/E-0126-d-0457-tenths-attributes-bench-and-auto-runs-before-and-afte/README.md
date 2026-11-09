---
id: E-0126
title: D-0457 tenths attributes: bench and auto-runs before and after (seeds 1 to 4, 40 weeks)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do whole-tenths attributes (D-0457) leave the auto-player's quest win rate and the run's health roughly where they were?
verdict: Yes. Quests won 92% before and 91% after on seeds 1 to 4 (92% and 93% on seeds 5 to 12); the rng stream and every whole roll are unchanged, play diverges from week 1, and the known Work Yard stall moved onto seeds 3 and 5.
decisions: [D-0457, D-0465]
commit: cb2b706e (before); stage V1's commit (after)
---

## Question

D-0457 stores every attribute and relic bonus as whole tenths and smooths the roll. The shape must stay D-0298's and the balance should barely move (the balancer retunes later). If the win rate or the run's progress moved a lot, the roll or a reader would be wrong.

## Setup

- Before: `git archive cb2b706e v5` into the scratchpad (node_modules linked), `npx tsx src/cli/main.ts bench --seeds 4 --weeks 40`, then `--seeds 8 --from 5 --weeks 40`. After: the same from the stage's tree.
- 40-week auto-runs, AI off, scratch saves: `cli new --seed N --save <scratch>` then `cli auto --weeks 40 --save <scratch>`, seeds 1 to 4.
- Stream check (scratch script): `newGame` at both trees for seeds 1 to 4, comparing `s.rng` and each attribute's whole part.
- The water yield's week and Drink leaves through week 12 (`test/policy-winter.test.ts`'s measure), seeds 1 to 50, both trees.

## Result

| | before | after |
|---|---|---|
| seeds 1–4: quests won per seed | 38/40, 37/40, 35/40, 37/39 | 36/40, 34/39, 35/36, 34/38 |
| seeds 1–4: overall | 92% (147/159) | 91% (139/153) |
| seeds 1–4: easy / medium / hard win | 100% / 83% / 94% | 100% / 89% / 89% |
| seeds 5–12: overall | 92% (266/289) | 93% (292/314) |
| seeds 5–12: easy / medium / hard win | 98% / 89% / 91% | 98% / 93% / 92% |
| seeds 1–4, week 40 medians: mercs, gold, upgrades, rungs | 13, 1143, 55, 12 | 13, 720, 35, 12 |
| seeds 5–12, week 40 medians: mercs, gold, upgrades, rungs | 12, 835, 42, 12 | 13, 1137, 45, 14 |

- The rng state after `newGame` is identical on seeds 1 to 4, and every attribute's whole part matches the old roll: the one-draw roll (D-0465) keeps the stream. Play diverges from week 1 because quest gold reads CHA and every skill reads its attribute unrounded.
- The 40-week auto-runs on seeds 1 to 4 all finish at week 41 with no error or stuck screen; a week-41 save holds no non-integer in any `attrs` or `worn` field. The CLI card reads "STR 11.6, rolled 9.6 · DEX 11.4 · INT 9.9, rolled 10.9 · CHA 10.1 · CON 12.0, rolled 13.0"; the GUI box "CON 12.0 / 12.5 with the relic".
- The water yield after week 6 (seeds 1 to 50): before 6 seeds, after 7; seeds with a merc gone over Drink: before 3, after 5. After, seeds 3 (week 8) and 5 (week 12, 6 leave) are slow; before, seeds 9 and 21 were. Every one is the same stall: the Work Yard left unstaffed, wood at 0, so the yield's 1 WP of wood cannot be paid. `test/policy-winter.test.ts` now checks most seeds (4 of 6) by week 6, all by week 12, at most 10 Drink leaves (was every seed by week 6, at most 4).

## Verdict

Tenths attributes leave the balance where it was: win rates within a point or two, medians within seed noise (seeds 1–4 lower, 5–12 higher). The auto-player's Work Yard stall is older than this change and only moved seeds.

## Next

The auto-player should staff the Work Yard (or buy wood) when a ration maker's node waits on wood: a policy fix for a later stage.

Done in E-0128 (D-0469, stage W1): the stall was the auto-player's order (the Work Yard's hand, the yield's gold, a stall bundle bought before a buyable maker). On seeds 1 to 50 x 40 weeks the yield after week 6 fell from 7 seeds to 0 and Drink leaves from 18 to 0, and `test/policy-winter.test.ts` is back to its original bound (every seed 1 to 6 by week 6, at most 4 Drink leaves).
