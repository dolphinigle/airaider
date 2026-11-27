---
id: E-0412
title: "The auto-player against the goods rework: seeded traces of the six golden seeds and six held-out ones, habit by habit"
date: 2026-11-28
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Why do the auto-player's companies empty (seeds 2 and 3 by week 20) or stall after D-1139, and which causes are habits no sensible player has (fixed in policy.ts) and which are the engine disagreeing with the paper?
verdict: Four habit failures (a clay soft-lock, lots of five at the stall, a Prestige-dip deadlock, gold spent on buildings while this week's water went unbought) explain the empty companies; fixed (D-1140), seeds 1-10 and 12 never empty and own about twice the purchases by week 60. The lag left behind the paper is mostly engine-vs-paper (E-0409's list); seed 11 still empties (a habit left: the last clay spent while the clay yield has no hand).
decisions: [D-1140]
commit:
---

## Question

D-1139's WP golden: seeds 2 and 3 empty by week 20 with 230-360 gold idle; at week 60 the companies hold 0-7 mercs at Lv 5-7 against the paper's Lv 8 and 12 manpower. balance.md section 1 step 7: a run that fails on a habit no person would have fixes the habit, never the numbers. These runs diagnose habits; they pick no number.

## Setup

Seeded runs of the auto-player (AI off), stepping `choices`/`autoPick`/`step` as the golden does (`v5/test/wp-golden-gen.ts`). Scripts here (from `v5/`: `npx tsx ../experiments/E-0412-*/<script>.ts <args>`):
- `trace.ts <seed> <weeks> [brief]`: per week each merc's level, gold, Prestige, each T1 good's stock (−used +made), the buys, where each hand worked, the leave lines.
- `hands.ts <seed> <from> <to>`: per week the hands and WP by building, the basic goods' stock / use.
- `built.ts <seeds> <weeks>`: the week each building first stands.
- `summary.ts <seeds> <weeks>`: at weeks 20 / 40 / 60 the mercs' mean / best level, the mean Morale-supported level, mercs, gold and purchases owned (research + buildings + upgrades); the weeks with no merc, the mercs who left, the weeks with over 150 gold. `SETH=materialSource=false,prestigeRevive=false,feedFirst=false` replays the habits before D-1140 (it reproduces the committed golden exactly: seed 2 252 gold at week 20, seed 3 355).

Seeds 1-6 (the golden) and 7-12 (held out, to check the fixes are not fitted to the golden).

## Result

**Causes, in the order found (each traced, then fixed one at a time):**

1. **Clay soft-lock (habit).** Every T1 purchase pays wood + clay (the Works line wood + stone); nothing the company starts with makes clay. The auto-player wanted only the next cost tier's materials, never bought the Work Yard's clay yield, and in week 2 spent the opening's 2.7 clay on seven buildings (Mess Hall, water yield, Farm, flax yield, Tavern, Bathhouse, Laundry). From then nothing could be built, the Market's build included; the researched-unbuilt pile took 45 a building off every research ("finish what it started"), so the Market waited to week 19 and water and vegetables ran out (seed 2: Drink and Food leaves weeks 13-18, 250 gold idle). Seed 3 the same, after its Prestige filled: the clay yield was short of Prestige, so nothing held the clay for it.
2. **Lots of five at the stall (habit).** A T1 unit is 15 gold; the auto-player bought every material and ration in lots of five (75 gold, the week's quest pay) for the 0.35 wood a purchase needs, so its purchases sat short of goods with 100+ gold (seed 1 weeks 4-30: two buys a month).
3. **Prestige-dip deadlock (habit).** After a winter dip the Prestige buildings' research was switched off as "unstaffed" (a staffed building under the dim makes 0, read as nobody working it), then never re-enabled: freeing Prestige served only a Prestige building's research, not its re-enable, and its pool left out every need building's entry (seed 5 held 12 of 12 from week 37 to 60, every hand at 1 WP, quests at Lv 1). Two more of the family: dips switched the waiting Prestige research off, so the next spring researched two more (seed 6 held seven researched-unbuilt, every other research 315 down, weeks 33-60); and the staffing counted the Library's Prestige while the squad took its Scribe (seed 4 week 58: held 115 → 19 of 45 in use, everything dimmed).
4. **Gold spent while this week's water went unbought (habit).** The tile painter took water tiles for build wood after the ration check, and buyAct spent the gold on the Laundry, the Common Room, the Infirmary and a room while the mercs were Thirsty (seed 7, weeks 13-16; it emptied by week 20 once 1-2 were fixed).

**Tried and reverted (worse on the golden seeds; the hands are the binding limit, E-0409's causes):** the five basic needs' makers wanted at once (the Tailor with the Laundry: seed 4 emptied at week 44); a need building's build held until its good is made (seed 2 emptied at week 57, seed 5 fell); this tier's materials as make-until targets (the Work Yard painted clay over water).

**Before → after** (`samples/before-habits-off.txt`, `samples/after.txt`; Lv = the mercs' mean / best level, m = mercs, P = purchases owned; on paper about 42 purchases by week 20 and 80 at the T1 peak, week 39.5):

| Seed | Week 20 | Week 40 | Week 60 | Empty weeks |
|---|---|---|---|---|
| 1 | Lv 4.3/5, 4 m, 75 g, P27 → Lv 3.8/5, 5 m, 124 g, P36 | 4.8/5, 4 m, 73 g, P27 → 4.9/6, 8 m, 136 g, P59 | 5.5/6, 4 m, −1 g, P31 → 5.8/7, 8 m, 169 g, P67 | none → none |
| 2 | 0 m, 252 g, P27 → 3.4/4, 5 m, 27 g, P35 | 0 m, 213 g → 4.8/6, 6 m, 109 g, P52 | 0 m, 143 g → 5.7/7, 6 m, 175 g, P57 | 18-60 → none |
| 3 | 0 m, 355 g, P26 → 4.4/5, 5 m, 128 g, P40 | 3.5/4, 2 m, 232 g → 4.7/6, 6 m, 132 g, P54 | 4.3/5, 4 m, 114 g, P34 → 5.3/7, 8 m, 123 g, P64 | 16-30 → none |
| 4 | 4.3/5, 4 m, 143 g, P26 → 3.8/4, 5 m, 154 g, P39 | 5.5/6, 4 m, 91 g, P40 → 4.4/6, 8 m, 89 g, P66 | 5.1/7, 7 m, 133 g, P44 → 5.5/7, 8 m, 140 g, P72 | none → none |
| 5 | 4.0/5, 4 m, 94 g, P27 → 4.0/5, 5 m, 132 g, P37 | 5.3/6, 4 m, 6 g, P27 → 4.7/6, 6 m, 66 g, P48 | 5.8/7, 4 m, 74 g, P46 → 4.9/7, 8 m, 108 g, P68 | none → none |
| 6 | 3.8/5, 4 m, 99 g, P32 → 3.0/4, 5 m, 105 g, P38 | 4.6/6, 5 m, 99 g, P47 → 4.0/5, 5 m, 164 g, P50 | 5.2/7, 5 m, 118 g, P49 → 5.0/6, 6 m, 96 g, P53 | none → none |
| 7 | 3.8/4, 4 m, P27 → 3.8/4, 4 m, P32 | 4.8/5, 4 m, P27 → 4.8/6, 5 m, P49 | 5.5/6, 4 m, P27 → 5.0/7, 6 m, P58 | none → none |
| 8 | 1 m, P27 → 4.0/5, 4 m, P34 | 0 m → 4.0/6, 6 m, P57 | 2 m, P27 → 4.5/7, 8 m, P60 | 13-58 → none |
| 9 | 4.3/5, 4 m, P34 → 4.0/4, 4 m, P38 | −130 g, P34 → 5.0/6, 6 m, 77 g, P44 | −825 g, P34 → 5.3/7, 6 m, 127 g, P60 | none → none |
| 10 | 4 m, P26 → 5 m, P37 | 4 m, P32 → 8 m, P60 | 7 m, P38 → 5.8/8, 8 m, P74 | none → none |
| 11 | 0 m, 285 g → 0 m, 280 g | 2 m → 2 m | 2 m, 191 g → 3 m, −34 g | 12-33 → 13-33 |
| 12 | 4 m, P28 → 5 m, P38 | 5 m, P47 → 8 m, P65 | 6 m, P55 → 5.4/8, 8 m, P73 | none → none |

Over the twelve seeds' 60 weeks: mercs who left 30 → 11 (9 of them seed 11's); weeks with over 150 gold 201 → 120 (36 of them seed 11's).

**The lag left (week 60 against the paper's Lv 7-8, 10-12 mercs, about 107 purchases):** 6-8 mercs at a mean Lv 4.5-5.8 (best Lv 6-8), 53-74 purchases. Traced to what E-0409's hand play lists (engine vs paper, not habits): the quest's 1x part comes as gold, so goods are bought at the stall's 1.5x (D-1100 point 23 books the squad's week as goods); recruits join at Lv 1 (R68, "not on paper") and make about 1 WP against the row's 3.2 at Lv 5; three starting mercs, two questing, leave one home hand (the paper's Lv 1 row has four); the Tailor needs stone and linen waits on the Cloth stall upgrade (no seed builds the Tailor by week 60, so Clothing stays unmet); a Prestige dim drops every worker to about 1 WP, which the paper never models.

## Verdict

The empty companies were habits (the material soft-lock, the stall's lots, the Prestige deadlock, this week's food unbought); fixed in D-1140 with no game number moved. The remaining lag behind the paper is E-0409's engine-vs-paper list; a habit should not cover it.

## Next

- Seed 11 (held out) still empties weeks 13-33: it bought the clay yield in week 2 but no hand worked the Work Yard (three mercs, two questing, the Scribe home), then spent its last clay on the Laundry, the Common Room and the Infirmary, so the Market (researched week 4) could not be built. The habit: a material whose maker made none last week counts as unsourced, and a source's research keeps its build's materials. Not done (wrapped up at the coordinator's word).
- Re-run `summary.ts` once E-0409's engine and paper fixes land.
