---
id: D-1064
title: "Thrall needs' goods (2/4/4/4 a need, lower-tier goods allowed higher), the Torture Chamber's toggles (hides, iron, spirit essence), the peg counts the mercs' staff service, thralls never leave"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1063, D-1060, D-1061]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

D-1063 set the thrall rework (Prison, Torture Chamber Control vs Defiance, three needs Food / Discipline / Wellbeing) with Claude's draft goods at 4 / 13 / 13 / 14 a tier, counted from the mercs' goods options only. The Production Chains artifact (claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq, source `docs/production-chains.html`) carries the list below (v178).

## Decision

The designer, verbatim, in order (2026-11-19):
- "Next, goods. how many goods per tier per type needed for the 3/4 to be roughly equal with mercs?"
- "ok next suggest the goods. pls take are not to include higher tier goods in lower tier. unlike mercs, captive goods can use lower tier goods for hgihers (eg T2 item on T3). before that lets do the easy one first, for the Torture Chamber what are the toggle ables"
- "ok do leather, iron, spirit essence."
- "btw for the quantity you suggest (the 4/1/1), merc needs have entertainer slots right? did you put that into calculation?"
- "for example, say goods account to 80% of merc needs and 20% are from entertainer. and thrall requires 80% merc goods. in that case it should have the SAME amount)"; "ok yours sounds good"; "but for now suggest 2/2/2, 5/5/5, 6/6/6, 6/6/6"
- "ok thats too much i think. i think im ok with 1/3/3/3 (t1-t2-t3-t4) for all three needs. we can just make them consume DOUBLE of it"; "but ok maybe"; "2/4/4/4 maybe?"
- "rags should be flax." then "ok i think your original is better. veg/water, wood/flax, then herb/linen."
- "hides -> leather"
- "t4 food: roast, meal, glassware, wine. need practice weapons in discipline.  need boots, gloves, cloak in wellbeing."
- "need woodenware in food"
- "ok looks good."
- On the Torture Chamber's T2 toggle, leather or hides: "(1): hides."
- On starving thralls: "(2) yea thralls dont leave"

1. **The peg counts the staff service** (designer). A thrall's goods = ¾ x a merc's whole Morale upkeep: its Morale goods + its Morale staff service + its wage (thralls have no service, so goods pay it all). At the tier peaks (Lv 6 / 11 / 16 / 21, the key table): 1.76 / 5.09 / 9.85 / 16.45 WP a week (was 1.76 / 4.47 / 8.01 / 12.69 with goods and wage only). For a thrall item to draw a merc item's draw it needs 4 / 19 / 37 / 56 options to the tier (Claude's arithmetic).
2. **Counts: 2 / 4 / 4 / 4 items a need a tier** (designer), 6 / 18 / 30 / 42 to the tier; each item's slice is derived (about 0.67x / 1.06x / 1.23x / 1.33x a merc item of its tier). No good above its tier; a lower-tier good may serve a higher tier (designer). One good per item, each good in one need.
3. **The goods** (Claude's draft with the designer's swaps, accepted):

   | Tier | Food (Thrall Mess) | Discipline (Discipline Yard) | Wellbeing (Captive Yard) |
   |---|---|---|---|
   | T1 | vegetables, water | wood (hauling), flax (scutching) | herbs, linen (rags) |
   | T2 | gruel, fish, milk, woodenware (bowls) | rope (binds), stone (breaking), planks (hauling), leather (straps) | basic clothes, soap, bandages, salve |
   | T3 | bread, meat (scraps), cheese, beer | iron tools (irons), poison (venom), cages, practice weapons (cudgels) | wool (blankets), potion, pottery (chamber pots), boots |
   | T4 | roast (reward), meal, glassware, wine | steel tools, beasts, dark essence, fire essence (brands) | medicines, tea (herbal), cloak, gloves |

4. **The Torture Chamber's toggles** (designer): T2 **Rawhide Whips** (hides), T3 **Chains** (iron), T4 **Binding Rites** (spirit essence); one a tier, as the Training Ground's.
5. **Thralls never leave** (designer): an unmet need only lowers Terror, which caps the thrall's level.

## Consequences

- Replaces D-1063 point 5's counts and lists. Amends D-1060 / D-1061's peg: U is a merc's Morale goods + its staff service (the staff service was outside U while the master's service stood in for it; D-1063 retired that).
- The balancer derives the dread slices, the Terror table and the Torture Chamber's toggle draws from this on paper (balance.md section 0).
