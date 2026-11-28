# The engine's T1 rules the opening simulation reads (E-0414)

Read from the code by two read-only agents at main 57bdc40af (paths under `v5/src/engine/`); constants printed with tsx calls of the engine's own functions, no week played. Condensed.

## Start and economy
- `newGame` (index.ts:147): 130 gold, the written stock; Dormitory, Work Yard, War Room built; the Library researched, unbuilt; 2 tiles a production building; 1 place a Job; Dormitory rooms `dormRooms[0]`.
- Starters (roster/index.ts `starters`): 3; the founder a Guaranteed 4★ battle lean (Melee / Ranged / Magic); every merc Nature and Athletics 1★, every skill Lv 1. `starterSkills` [Lore, Cooking, Leadership] handed to a starter lacking it at minStar (Lore 2★, Cooking 1½★, Leadership 2★), order non-fighters first then fighters from the last: Leadership goes to the founder. Survival, Tailoring, Doctor not guaranteed (Survival specific since D-1080).
- Work (base/wp.ts, rules.ts:303): W = 1 + 0.5 (effLevel − 1), effLevel = the Job skill's trained level (capped by Morale's support) x attribute and INT factors; x the building's E (the T2 step +10%). A tile takes up to 1 WP; tiles 10 + 1·k gold.
- Jobs: Work Yard Athletics, Farm Nature, Garden Nature (Prestige), Library Lore (max 1), Inn Recruiter Leadership (mercs only), Hunter's Lodge Survival, Tailor Tailoring. Need buildings' staff open at T2.
- Yields: Work Yard wood, water, clay (no gate); Farm vegetables, flax (Nature 2); Lodge herbs, hides (Survival 3). Linen ← 1 flax + 1 WP (2.1).
- Costs (base/tree.ts, actions.ts): research ◆1, no gold; Build 14 gold + 0.7 WP materials, no Prestige; nodes (yields, stall families) ◆1 + 14 g + 0.7 WP; rooms 5-8 14 g + 0.7 WP, ◆0. Research and ◆ buys need a Prestige building standing and the free Prestige (held − in use) at the time of buying: nothing ◆ in week 1 (held is 0 until the first End week). A thing bought works the same week.
- Prestige (base/week.ts:252-288): held = floor(Σ staff WP x 10 + the Library bonus 0.2 x 53.4 x 10 x x/(x + 551), x = in use), recounted each End week; a Librarian at Lore L makes 10 (1 + 0.5 (L − 1)). Dims newest first, one ◆1 entry a point short.
- Stall (base/stall.ts, D-1138): the Market opens T1 Food and Drink (vegetables, herbs, hides, ...) and T1 Materials; linen behind "Stall: Cloth and Remedies, T1"; price value x 1.5 x 10 gold (15 a T1 unit, linen 31.5), food x2 in a halt week.
- Needs: a served T1 item 10 x X1 (3.79) Morale; an unbuilt basic need still draws its ration; unmet Clothing −1.9 (no linen), Medicine none.
- Calendar: halt weeks 9-11, 21-23, 33-35; the Farm's, Pasture's and Lodge's Food goods stop.
- Decay (base/decay.ts): goods 0.575%, perishable 3.45%, gold floor(2.3%) a week.
- Wages: round(0.39 x W(level)): Lv 1 0, Lv 2-6 1, Lv 7 2 gold.

## People
- Level = the top skill's level. A Job week gives the worked skill skillXpNeed(merc level) / levelWeeks(merc level) XP; a skill above Morale's support gets none, at it banks one bar; past the star cap (max(5, round(4★ + 1))) x0.2 / 0.02 / 0.002. Recruits: Lv 1, every skill Lv 1.
- Quest XP: the same on the fight skill (questWeeks easy 1), split over the skills used.
- Easy card: squad 2 once the 2nd fighter's merc level ≥ 2; card level the squad's battle level (raw world level 1 for rungs 0-7); budget size x W x (1 + War Room E) x 1.75 x 10 gold; 70% gold, 30% a pull.
- Reward check: about 30% of the reward on it; pass = clamp(0.85 + 0.9 (effLevel / quest level − 1), 5%, 95%); the lean picks a curio the squad answers. data/locations.json: a gold curio carries Melee 6%, Ranged 0%, Magic 8%, Spirit 13% of locations; some skill of the squad's about 42%.
- Ladder (base/ladder.ts): a rung pays at End week once held reaches it; rung 0 a 4★ recruit, rung 8 a recruit, rung 20 a captive (a recruit with no pens); manpower base 5; the limit follows held with everyone home (D-1076); over the limit every unit supports 6 levels fewer a point over.
- Inn: one Recruiter (Leadership); a staffed week gives one recruit ticket at the next week's deal; hiring is free, needs a room.
