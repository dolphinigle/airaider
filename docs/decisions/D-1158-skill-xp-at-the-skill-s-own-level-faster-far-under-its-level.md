---
id: D-1158
title: Skill XP at the skill's own level, faster far under its level cap
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the design is the designer's (D-1103 point 644); the numbers 0.5 and x2.5 and the reading of the levels are Claude's, flagged
supersedes: []
amends: [D-1094]
superseded-by:
evidence: []
sources: []
---

## Context

The designer (D-1103 point 644), verbatim:
- "how is skill XP determined? it should be (partly) determined by morale, if the morale is high and their level cap is FAR from their current level, Xp gain should be faster. but yea tell me how xp gain works righ tnow."
- "(the boos should be disabled ofc if they already hit their level soft cap)"
- "yeah xp gain is wonk. for example, cooking i only got +0.4 even though im level 1 after a skill check? -- the goal is this. there is the "expected week on that level" right? that should ONLy be true if the morale cap is like only 1 away. for example, say my merc is level 4, morale caps it at level 5. and requires 4 weeks. then yes 1/4 xp per week. but if my merc is level 3, morale caps at 5, the 3->4 should be faster."
- "we still want training grounds etc to be useful, so dont overdo it, but we want low lever skills to level up fast"
- "also i said morale cap, should have been skill elve cap (the minimum b/w morale cap and soft cap)"
- On the T1 length this made (D-1103 point 652): "its fine. the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each week but you never feels like you have too much rss"

**Why Cooking got +0.4.** Organic XP (D-1094 point 30) was read at the MERC's level: a week of a Job gave `organicXp(m.level)` = the bar at the merc's level / the key table's weeks there, and a quest gave the same, split evenly over the skills the merc used. On a Lv 4-5 merc that is 0.73-0.82 XP; split over two skills (its fight and the Cooking check) it is about 0.4, poured into a Lv 1 Cooking bar of 5 XP, so a Lv 1 skill on a Lv 5 merc took about 12 weeks of quests a level. The rule read the wrong level.

A first build (Claude's proposal: x (1 + 0.5 x the levels Morale supports past the merc's level), up to x3) halved T1 on the paper (T2 at week 21 against the table's 39.9): Morale's thresholds (R34) sit one or two levels under what a merc on the row below gets, so a merc playing the table always has that headroom, and the boost then applied to everyone. The designer's answer set the reference: the table's weeks are the pace with the cap ONE level up.

## Decision

- **The skill's own level.** A week of a Job gives the skill it works `organicXp(the skill's level)`: the bar at the skill's level / the key table's weeks there (`P.roster.levelWeeks`). A quest gives each skill it used `questWeeks(d) x organicXp(that skill's level) x the share passed / the skills used` (the split stays). A skill the unit does not hold reads the unit's level and gains nothing (D-1020).
- **The level cap and the headroom.** A skill's level cap is the lower of what Morale (a thrall's Terror; Obedience on a captive or thrall) lets it reach (`skillTop`) and its star's soft cap (`starCap`, D-0298; 5★ none): `skillLevelCap`. Its headroom h is the cap less its level, 0 at or past it (`skillHeadroom`).
- **The boost.** Each level a Job's or a quest's XP fills goes at x1 while h <= 1 (the table's pace), x (1 + 0.5 x (h - 1)) further under the cap, at most x2.5 (`boostAt`, `P.roster.xpHeadroom` { perLevel: 0.5, max: 2.5 }: **Claude's numbers, flagged, not derived**). A carry is converted level by level, so it slows as it nears the cap; at or past the star cap h is 0 and the cut (`pastCapXp`) applies alone, so the boost is off there, as the designer asked.
- **Lessons keep their own rate** (`P.training.xpPerWp` a point of the Trainer's work, its goal and its weeks preview unchanged), and Obedience (lessons only) has no boost.
- **Training stays worth it.** At x2.5, a week of work stays under a week of a lesson by a Trainer one level up, at every level (`10 x mercWp[L + 1]`): Lv 1 12.5 against 15 XP, Lv 2 8.8 against 20.5, Lv 3 4.4 against 26.3, Lv 4 1.8 against 32.2, Lv 10 13.8 against 90, Lv 20 2.4 against 385. A lesson also takes the trainee off its Job, so it buys speed at a week's work. Low skills still climb fast: a Lv 1 skill under a Lv 5 cap gains 12.5 XP its first week and reaches Lv 3 (5 + 7), then Lv 3 → 4 at x1.5, and the last level at the table's pace.
- **Screens.** The merc card's XP gauge reads " · x2" and its tip "XP x2 (3 levels under its cap, Lv 6): Job and quest XP" (the top skill); each skill's tip carries its own. In the text UI the card's top-skill XP line carries the same text, and each skill row " x2". The skill XP event says ", x2 under its cap".

## Consequences

- The paper's opening simulation (R118, `tools/balance/opening.mjs`) follows the rule. The leading merc reaches Lv 2 / 3 / 4 / 5 / 6 / 7 at weeks 2 / 2 / 4 / 12 / 20 / 31, against 2 / 3 / 7 / 16 / 27 / 38 before and the table's 1 / 3 / 7 / 18 / 28.9 / 39.9: **T1 is about 7 weeks shorter on the simulation (T2 at week 31, 9 before the table)**. Nothing was tuned back: Morale is meant to be the clock here, and the designer kept it (point 652). R118's old check (T2 within 2 weeks of the table) is retired for the designer's goal: every T1 week of the simulation shows progress (a purchase or a skill level), and its piles (each good's and the gold's largest stock in weeks of use) are shown, their threshold put to the designer (balance.md section 6 point 35). On today's paper week 15 shows none (after week 14's burst of named buys), so R118 stands broken on that week. No written key moves, because the table's weeks come from its purchases (R50). The simulation's opening moves (start.stock and start.gold, not applied: the playtest's temporary opening, D-1103 point 623, stays).
- Recruits catch up faster. These are the first weeks at Lv 3 / 4 / 5: R1 (hired week 4) 6 / 10 / 21 → 5 / 6 / 20; R2 7 / 11 / 22 → 6 / 7 / 18; R3 13 / 17 / 28 → 7 / 8 / 22; R4, the Survival merc, 11 / 15 / 26 → 7 / 9 / 16 (Lv 7 at week 34, was 48); R5, the Tailoring merc, hired at week 14 instead of 18, 20 / 24 / 35 → 14 / 16 / 21.
- balance.md R120 is the rule line, checked by `R120` (the lesson comparison); captives.md and training.md read the skill's level.
- Seen while tracing, not changed: the skill XP table's bar jumps at Lv 10 (141 XP, then 59 at Lv 11), from the lesson weeks' step at Lv 11 (`lessonWeeksAt`, D-1096 point 43). With the bar over the weeks, a Lv 10 skill gains 5.5 XP a week of work against 2.3 at Lv 11.

## Options considered

- Headroom against the merc's level from Morale alone, x (1 + 0.5 h): the first build. It sped every merc playing the table by x1.5-x2 and halved T1; the designer set the reference at one level.
- Dividing the base by the table merc's expected boost, which keeps the table's clock: rejected by the designer's reading ("that should ONLy be true if the morale cap is like only 1 away").
- A larger maximum (x3): Lv 1 work would tie a lesson by a Lv 2 Trainer (15 against 15), against "dont overdo it".
