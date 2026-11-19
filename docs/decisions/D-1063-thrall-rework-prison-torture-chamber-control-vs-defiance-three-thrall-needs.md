---
id: D-1063
title: "The thrall rework: the Prison houses captives and thralls; the Torture Chamber's Thrall masters give Control against the thralls' Defiance; three thrall needs (Food, Discipline, Wellbeing); the cell relic mirrors the room relic"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: [D-0816]
amends: [D-1060, D-0812, D-0300, D-0857]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

D-1060 pegged a thrall's upkeep at ¾ of a merc's and gave the direction that a Thrall master's WP sets the thrall WP it can handle (1 master to 4 thralls at equal levels), its design to come. Today (before this record) a Thrall master works the Torture Chamber (4 places, Intimidation, mercs only), its WP serves the Discipline dread as service points shared among the thralls, and a headcount rule (D-0816: masters x 4 / thralls) cuts every thrall's Discipline; thralls have two dreads, Keep (Captives' Yard) and Discipline (Torture Chamber), with 5 / 12 / 21 / 31 options to tier 1-4.

## Decision

The designer, verbatim, in order (2026-11-19):
- "ok. key concepts: (1) we're going to retire making thrallmaster add discipline. Thrallmaster purpose should just be for managing thralls. (2) you need to pick which building should have thrallmaster job. (3) need to make thrallmaster unlimietd job slots. for (2) and (3), please list all the current captive/thrall buildings the full list. thrallmaster needs its own effectivneess boost etc. (4) we are pegging thrall morale needs to 3/4 of merc. thrall have no "entertainment" slots (ie no terror-pvoiding jobs). calculate how many goods in comparison to mercs it needs so each goods draw around the same amt as merc draw a good (eg wood at teach tier). and how many it already have right now. (5) thrallmaster WP shortfall should now just act as a global TERROR penalty. any other thing i might miss or havent properly redesigned? pls check"
- "ok do this: First, change captive quarters to Prisons (just rename), it should mirror dorm, but for both Captives and Thralls. Then, torture chamber should be the "new" building for Thrallmasters, it grants thrall capacity (like manpower capacity), but unlike manpower which counts number of people, thrall capacity governs the maximum THRALL POWER SUM that you can hold without penalty. we cant' simply sum levels, since thrall power grows non linearly with level. it should be summed so that the match checks out according to the table. in essence, torture chamber WP x effectiveness = thrall power cap. It should have its own toggles, upgrades, the usual. Then, the Discipline building should be renamed. ok im not strong on t hese names, pls suggest the new names for these buidlings."
- "thrall's POWER (ok name is wrong, should pick a new name) is basically the table's merc * effectiveness at that level."
- "low terror caps the thralls levels, making them less effective. same as morale."
- "cell relic should be the same effect as merc relic, just replacing morale with terror"
- "for options: ok i think we need three "morale" for thralls to make it more sperad out, instead of KEEP and DISCIPLINE. pls suggest. maybe one is like food/drink, one is like restraints/punishment, last one is like hygiene/clothing/meds?"
- On Claude's names Control (the cap) and Defiance (a thrall's power): "yes control vs defiance is a good idea."
- On Claude's pick that Defiance reads the earned level, not the Terror-capped one: "yes defiance should read its earned level."
- "ok just keep it simple then. Food, Discipline, Wellbeing."
- "Prison, Torture Chamber, (food one should not be kitchen stuff, rather, its place where thralls eat, so name it such). Discipline Yard maybe? for discipline? Captive Yard is good. Training Pit good. Colosseum good."
- On Claude's "Thrall Mess": "ok Thrall Mess good."
- After the compact, as the build started: "same with most buildings the torture chamber should have repeatable upgrades too yea?" (Claude: yes; the Thrall master places are a repeatable slot node, +1 a click at goods and gold with no Prestige, as every unlimited Job, D-0455; and gold levels at T4, as every building.)

1. **The buildings** (designer's names):

   | Building | Was | Does |
   |---|---|---|
   | **Prison** | Captive Quarters | Housing, mirroring the Dormitory, for both captives and thralls: the thralls' cells and the captives' pens (the pens move here from the Yard), the cell relics. No Job. |
   | **Torture Chamber** | (its Discipline role leaves) | The **Thrall master** Job (Intimidation, mercs only), **unlimited places**; gives **Control**. Its own Effectiveness like every building: tier steps, toggles, relic slot, gold levels. |
   | **Thrall Mess** | new | Serves the thralls' **Food** need. |
   | **Discipline Yard** | the old Torture Chamber's goods | Serves **Discipline**. No workers. |
   | **Captive Yard** | Captives' Yard | Serves **Wellbeing**; keeps the Warden and the Interrogation Room (D-0857). |
   | Training Pit, Colosseum | unchanged | |

2. **Masters no longer serve a need** (designer, point 1). Their purpose is handling thralls.
3. **Control and Defiance** (designer; names Claude's, accepted).
   - A thrall's **Defiance** = the key table's Merc WP at the thrall's **earned level** (base WP x (1 + the row's Effectiveness)): Lv 1 1, Lv 6 3.85, Lv 11 9, Lv 16 18.7, Lv 21 38.5.
   - **Control** = 4 x the WP of the Thrall masters at work (home this week) in the Torture Chamber, their WP at its Effectiveness. The 4 is D-1060's peg (Claude's fitting of "torture chamber WP x effectiveness = thrall power cap"): a master at the row's level and the row's Effectiveness makes the row's Merc WP and so handles four thralls of that level at every row.
   - **Shortfall** (designer: "a global TERROR penalty"): every thrall's Terror x min(1, Control / the thralls' summed Defiance) (Claude's fitting). Low Terror caps a thrall's level as low Morale caps a merc's (designer), so a shortfall costs the thralls' work.
4. **Three thrall needs replace Keep and Discipline** (designer): **Food**, **Discipline**, **Wellbeing**. No entertainment and no service: thralls get Terror from goods (and the cell relic) only.
5. **The goods** (designer's rule: each draws about what a merc's good draws; the counts are Claude's arithmetic; the lists are Claude's draft, the balancer's to adjust). Options to the tier = a merc's x a thrall's share of a merc's goods (¾ x (Morale goods + wage) / Morale goods, about 0.76-0.78): merc 5 / 22 / 39 / 57 → thrall **5 / 17 / 30 / 43** (T1 kept at the mercs' same 5 goods; thralls arrive from T2). Today 5 / 12 / 21 / 31, each drawing 78% / 56% / 54% / 54% of a merc item.

   | Tier | Food | Discipline | Wellbeing | To the tier |
   |---|---|---|---|---|
   | T1 | vegetables, water | wood (hauling) | herbs, linen | 5 |
   | T2 | gruel, milk, fish, juice | rope, leather, stone (breaking), planks (hauling) | basic clothes, soap, bandages, salve | 17 |
   | T3 | bread, meat, cheese, beer | iron tools, poison (venom), cages, salt | boots, wool (blankets), potion, woodenware, wood (yard bath) | 30 |
   | T4 | meal, spirits, wine, roast | steel tools, beasts, dark essence, fire essence (branding), belts and clasps (collars) | cloak, medicines, gloves, pottery | 43 |

   Games leave (no entertainment).
6. **The cell relic mirrors the room relic** (designer): the same effect with Terror for Morale, the room relic's per-point formula on the Terror table, and its traits (e.g. Blessed) add Terror.

**Claude's choices** (flagged to the designer):
- The Captive Yard (where captives are broken) becomes a child of the Torture Chamber in research, so Control exists before the first thrall; the Thrall Mess and the Discipline Yard are children of the Prison.
- Masters away (quest, loan, lesson) give no Control that week, as before; both UIs show "Control 23 / Defiance 36: Terror at 64%" on the Torture Chamber, the thralls' Terror list, End week and the plan warning.
- The auto-player staffs masters until Control covers Defiance.

## Consequences

- **Supersedes D-0816** (the headcount, a shortfall cutting Discipline). Amends D-1060 (its point 3 direction is now this design), D-0812 point 3 (masters' work no longer shared as service), D-0300 (each thrall need's one building: Thrall Mess, Discipline Yard, Captive Yard), D-0857 (the pens belong to the Prison).
- **To build:** the renames, the Thrall Mess, the Discipline Yard with the old Chamber's items, the Torture Chamber's unlimited Thrall master places and its Effectiveness sources, Control / Defiance and the Terror penalty, three dreads, the cell relic, both UIs, the auto-player habit; `P.captives.thrallsPerMaster` becomes the Control multiplier 4.
- **To balance on paper** (balance.md section 0; thralls stay pegged to mercs): the Terror table re-derived with no master's service (goods only, three needs); the dread slices at the new option counts so each draws a merc item's draw; the Torture Chamber's Effectiveness on the row (its toggles' goods); the cell relic per point; `--check`'s peg (a master + 4 thralls net 4/3 a manpower point) read through Control.
