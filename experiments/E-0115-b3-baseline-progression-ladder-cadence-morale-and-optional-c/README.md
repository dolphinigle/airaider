---
id: E-0115
title: B3 baseline: progression, ladder cadence, Morale and optional-content metrics at HEAD (normal seeds 1-8 x 120)
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "At HEAD 58d23e64 (B2 habits, numbers as shipped), where do the B3 goals stand: Morale through the first winter, the ladder cadence, the ignoring player per rung, pens and forge use, BT-010 forge timing, idle hands and deaths?"
verdict: "Reproduces E-0113 line for line. Morale is not the wall in or after the first winter (Morale level 5.1 against level 3.6 at week 12; walled 6% weeks 9-24, 7% weeks 25-120, under the 10-40% band): XP paces levels. Ladder spacing cannot fix the cadence (46% of rungs in multi-rung weeks, gaps 8-20 weeks: Prestige comes in lumps, median weekly rise 16, p90 78, and plateaus); only a one-rung-a-week payout would (a rule). The ignoring player pays rungs 5-25 sooner (ratio 0.8-1.0) and trails from rung 30 (1.1-1.2). Pens end a week with captives in 0-48 of about 100 weeks, Pit lessons on 3 of 8 seeds, forges 2-6 a seed with Materials held at most 1 week and skill over the threshold on 26 of 30 forges. BT-010 holds by the threshold rule: skill past it changes nothing; below it an unaimed forge loses nothing and a heavy aim 0.15 star a level."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64
---

## Question

B3 tunes progression and the optional content (pens, forge). The B2 confirm (E-0113) has no weekly Morale, pens-held or forge-timing series, so this run re-benches the normal player with `b3-bench.ts` (E-0107's diag-bench plus a weekly row: Morale mean and min, level, Morale level, walled, hungry, idle, pens held, thralls, cells, Pit XP; the week each building first stood; each forge with best skill, threshold, Material star and Craftsmanship; a `--habits k=v` switch for player habits). The ignoring player's rungs come from E-0113's raw (same commit code, f093391f; nothing in v5/src changed since). The run must reproduce E-0113's normal report line for line, or the copy is wrong. Targets I hold the numbers against (stated before running): Morale-walled share 10-40% of mercs over weeks 9-24 and after; no merc leaves over Food in weeks 1-12; ladder: first rung weeks 2-4, under 25% of rungs paid in weeks paying 2 or more, no run over 8 weeks without a rung in weeks 1-120; ignore 10-40% later than normal per rung (median over seeds, rungs 10 to 40) and reaching every rung the normal player reaches by week 120 within the 120 + 40% weeks; pens hold captives at a week's end in most weeks after the Yard, Pit lessons on most seeds, buyers filled; forge: Materials not held waiting for skill.

## Setup

From v5/, AI off: `DIAG_OUT=$E/raw/normal-8x120.json npx tsx $E/b3-bench.ts --seeds 8 --weeks 120` at 58d23e64 (seeds 1-8, tuning seeds; held-out 101-108 untouched). Ignore: E-0113 raw/ignore-8x120.json. Summaries: `b3.mjs` (this folder).

## Result

`raw/normal-8x120.txt` matches E-0113's normal report on every line but the timings (the copy is faithful). Summary (`b3.mjs`):

**(a) Morale and levels (mercs).** Mean Morale weeks 9-11 (the first winter) by seed 3.8 2.1 2.2 1.4 3.1 0.5 4.0 1.4 (median 2.1), weeks 12-24 median 5.2. Morale-walled share weeks 9-24 by seed 7 8 6 12 3 6 6 15% (median 6%), weeks 25-120 median 7% (seed 7 26%). Mean level / mean Morale level at week 12: 3.6/6, 3.7/5.1, 3.5/5.1, 2.9/4.8, 3.1/8, 2.9/2, 4/8.2, 2.5/3; at week 30 5.5-7.0 / 8.9-10. Morale allows more levels than XP gives on 7 of 8 seeds at week 12 (seed 6: a merc at -3 Morale, 8 hungry merc-weeks in weeks 9-12, nobody left). First winter: no merc left over Food on any seed; hungry merc-weeks 0 on 7 of 8.

**(b) Ladder.** First rung weeks 2-4 on 8 of 8. Rungs by week 120 52 47 45 41 46 48 36 40 (median 45). Rungs paid in weeks paying 2 or more: 30-60% by seed. Longest run without a rung after the first: 8-20 weeks. Weeks with a rung: median 31 of 120.

Offline replay (`ladder-replay.mjs`, `ladder-late.mjs`: rungs recomputed from each seed's weekly Prestige held for another ladder formula; reproduces the bench's rung counts on 8 of 8 and 3 of 3 seeds): every spacing tried (linear 11-30, quad 0-0.5) leaves multi-rung weeks at 46-69% and the longest gap at 9-13 weeks (median) and 19-20 (max) in weeks 1-120, because Prestige held rises in lumps (weekly rises: median 16, p75 43, p90 78) and stands still for weeks. On E-0107's 240-week runs, weeks 121-240 pay a rung every 10.9-13.3 weeks with gaps of 24-29 weeks; quad 0.3 brings that to 8.0-10.0 weeks a rung with the same 23-26-week gaps (more rungs, same plateaus). A one-rung-a-week payout (a rule, not a number) would turn the same 45 rungs into 45 weeks with a rung (from 31), longest gap 11 (median).

**(c) BT-011.** Week each rung is first paid, median normal / ignore (E-0113's ignore run): rung 5 13/10, 10 22/18, 15 29/28, 20 41/36, 25 54/49, 30 60/69, 35 77/97, 40 94/97; ratio ignore/normal median 0.8, 0.8, 0.9, 1.0, 1.0, 1.2, 1.0, 1.1. The ignoring player does not reach the normal player's week-120 rung by week 120 on 6 of 8 seeds (it reaches 36 by week 104 and 40 by 115 on seeds 7 and 8).

**(d) Pens and forge.** Captive Quarters weeks 7-15, the Yard 8-28, the Pit 29-78, the Smithy 15-32. Weeks ending with captives in the pens after the Yard: 13, 0, 1, 30, 44, 0, 48, 33 of 92-112. Pit lesson XP 164, 0, 0, 265, 90, 0, 0, 0. Captives sold 203, to a buyer 49, upgraded 98. Forges 6 4 5 2 2 2 3 6 (first week 30-90, median 41); every Material held 0-1 weeks; roster skill minus the threshold at the forge: -1 once, 0 to 8 on the rest. First relic owned weeks 8-19 (the ladder prize).

**BT-010 (`bt010.ts`, `raw/bt010.txt`):** the engine's forgePreview for a Material of 2-5 stars with the best skill from threshold - 4 to threshold + 6. Over the threshold the expected Craftsmanship and its sd never change. Below it, an unaimed forge into an affinity Type (70% of the auto-player's forges) and a leaning Skill at 1 star lose nothing in expectation (sd +0.04 a level short); the heaviest aim (off-affinity, a non-leaning Skill at 2 stars, 1.5 stars of picks) loses 0.15 star a level short. Raising a skill 4 levels near the 5-star threshold (Lv 5 to 9: 552 skill XP at 10 a week of work) takes about 55 weeks, while a placed relic adds its star to Prestige held from the week it is placed. Waiting never beats forging now.

**(e) Idle hands, deaths, quests.** Idle mercs at End week 0-0.1 a seed. Never staffed (share of built weeks): Training Ground 100%, Alchemy Lab 97%, Training Pit 95%, Market 94%, Ritual Site 92%, Laboratory 84%, Shrine 79%. Deaths 0 5 2 8 1 3 3 2 (2.5 per 100 weeks), every one on a hard quest, a squad of 3, 21 of 25 on a won quest with the shown odds 54-96%. Quests: hard 46-54% of quests in every 30-week band, easy 20-26%; won easy 98-100%, medium 86-98%, hard 92-97%.

## Verdict

Morale is healthy, not low: it runs ahead of the levels XP gives through and after the first winter, so the Morale-walled share sits under the 10-40% band because XP, not Morale, paces levels. Ladder numbers are not the cadence lever (Prestige lumps and plateaus are): a designer question. The forge already resists hoarding by its threshold rule (BT-010 holds). BT-011 fails early (the ignoring player is ahead to rung 25) and the pens are mostly empty: the next tests are habits (E-0116 pens, E-0117 Smithy pull), then XP pace and deaths.

## Next

E-0116 (keep captives in free pens), E-0117 (the Smithy without the forge pull).