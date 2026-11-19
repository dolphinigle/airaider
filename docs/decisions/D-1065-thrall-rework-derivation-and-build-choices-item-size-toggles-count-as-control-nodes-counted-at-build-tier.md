---
id: D-1065
title: "The thrall rework's derivation and build choices: a dread item draws one size (the peak's upkeep over the options, never under the tier below's), the Torture Chamber's toggles add Control as a Prestige building's add Prestige, a node is counted no earlier than its building's build tier"
status: proposed
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1062, D-1063, D-1064]
superseded-by:
evidence: [E-0378]
sources: []
---

## Context

E-0378 built D-1063 and D-1064 and balanced them on paper (balance.md section 0). Every number below is derived from a key-table row; these are the choices the records did not state, flagged to the designer. None is a designer ruling.

## Decision

**Derivation (tools/balance/derive.mjs):**
1. **A dread item draws one whole size at its building's spending level, as a merc item does** (D-1048), no longer the sum of slices from its own tier up (D-1062's engine). D-1064 point 2 sizes each item as one draw at its tier, which the slice model cannot express.
2. **Its size:** Y_t = a thrall's upkeep T at the tier's peak ÷ the dread options to the tier (6 / 18 / 30 / 42), so every option on at the peak draws the whole upkeep (D-1064: "we can just make them consume DOUBLE of it"); never under the tier below's, D-1048's rule (raising a building's spending level never lowers what an item gives). With the designer's counts, T2's fill (5.10 / 18 = 0.283) is 4% under T1's (1.76 / 6 = 0.294): a Lv 7 thrall on the six T1 items would drop to Lv 6 when its building is raised to level 2 (16.98 Terror against 17). Written: 0.294 / 0.294 / 0.328 / 0.392 WP.
3. **Terror to reach** = Morale's method on T alone (no master's service, D-1063): 17 at Lv 7, 50 at Lv 12, 157 at Lv 21.
4. **The Torture Chamber's toggles count as every toggled building's output does on paper** (the Prestige staff's in keyRow): their goods (base × the row's toggle net) are turned into Control. The row's Effectiveness already holds the toggles' net, so the Chamber runs at E − tog with them off and E + tog with them on (shown twice). On, a master at the row handles 4 (1 + E + tog) / (1 + E) thralls of its level: 4 through T1, 4.17 at Lv 7 to 5.54 at Lv 21, the group netting 1.338 to 1.367 of the mercs a point of manpower (D-1061's 4/3 plus the toggle's ordinary gain). Off, 3.83 to 2.46, the group netting under the mercs at Lv 9 and from Lv 12 on (0.73 to 0.97). `--check` asserts the "on" state from the written params. The multiplier stays the designer's constant 4 (D-1060).
5. **A thrall's ration** (a dread need with no building serving) draws its tier-1 dread item, 0.294 WP, not a merc's 0.45 (the engine's `rationDraw` used the merc size; E-0378 audit).
6. **A Blessed cell relic** adds half a tier-1 dread item's Terror (1.47), the room relic's rule (half a tier-1 item's Morale) on the Terror table; the cell relic per point is the room relic's formula on Terror's table (1.47). The room relic's per point now reads the Morale table as written (107 at Lv 16, so 1.78), as the cell relic reads Terror's; it read the pre-hull table (112, so 1.87) and the two did not mirror (E-0378 audit).
7. **A node is bought no earlier than its building stands**: counted, priced and holding Prestige at its own tier or its building's build tier, the later (the engine's `nodeCost` priced a T2 building's Fittings at the T1 price; the slot and room copies already used the build tier). In the count that sets weeks a level: 22 nodes of T2 and T3 buildings (their Fittings, the Smithy's, Shrine's, Laboratory's and Forge's T2 tier steps, the Smithy's Coal Hearth, the Forge's Master's Bench, the Captive Yard's Interrogation Room) were counted as purchases of a tier before their building can be built. T1 had 72 purchases, now 58: Lv 7 comes at week 24.8 (was 30.4 on main); xp to next, start gold (110 → 100), stock, tile prices and the rungs re-derive from it.

**Build (the builder's choices):** the thralls' Food is keyed `ThrallFood` in the engine and shown "Food"; the Thrall Mess and the Discipline Yard are built at the T2 price like the Captives group; with no Torture Chamber, Control is 0 and Terror falls to 0; the Control shortfall shows as its own row in a thrall's Terror list; the auto-player staffs masters until Control covers the Defiance (plus a Lv 1 thrall while a captive waits), researches the Torture Chamber at the first captive, the Captive Yard after it, and the Thrall Mess and the Discipline Yard at 2 thralls; the pens' door is on the Prison.

**Paper consequences shown to the designer** (balance-numbers.md "thralls"): a thrall needs every option of its tier on to climb past the tier's peak (a merc about 4 items; by D-1063's own measure, a merc item's real draw `levelWp`, a thrall item draws 65 / 20 / 10 / 6% of one at T1-T4, so "each good draws about what a merc's good draws" holds only on D-1064's per-option measure); captives arrive about one every 25-30 weeks (weighted as recruits, D-1057), so whole masters sit under-used at T3 and the thrall company nets +2.6 / -7.8 / +44.6 WP a week against mercs on the same manpower at the T2 / T3 / T4 peaks (+2.6 / +15.2 / +93.7 at the exact masters); the optional thrall company's nodes (41 / 27 / 26 of the T2-T4 purchases) count in every company's weeks a level, as the dread items did before.

## Consequences

- `morale.dreadLevelWp`, `terrorForLevel`, `cellRelicPerPoint`, `forge.traits.Blessed.terror`, `captives.controlPerWp`, `captives.defiance` written by `tools/balance-apply.mjs`, each traced in `--trace`.
- The time table moved for everyone (point 6 and the thrall rework's new purchases together: T1 72 → 58, T2 177 → 195, T3 194 → 211, T4 166 → 173; Lv 21 at week 665 against 632).
