---
id: D-1059
title: "Thralls pegged as a fair merc alternative (the same net WP per point of manpower); captive drops with the pens; a room relic's working levels ÷ the increment; the Prestige price at the walkthrough's buy rate"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1055, D-1056, D-1057]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The designer, verbatim: "are thralls balanced too?" The designer's peg, verbatim: "thralls should work by PEGGING them to merc. they are merc alternative". On paper, a thrall took half a merc's manpower (D-0843, the designer's), paid no wage and drew 30% fewer goods, so it netted about 2.1 times a merc a point of manpower: a thrall company was strictly stronger. Two more defects:
- A room relic gave half its anchor: a working level is the increment (0.5 WP), not 1 WP.
- T4's Prestige in use passed held at Lv 21 (4,959 against 4,802): the price spread the purchases by level count, and the grind's doubled Lv 20 bought more.

## Decision

1. **The fair peg.** A thrall's Terror goods = its work − a quarter of a Thrall master's week (D-0816) − `thrallHousing` × a merc's net (work − Morale goods − wage). The two then net the same WP per point of manpower. The dread item sizes come from it at the T1 middle row, scaled by P(mid_t) / P(mid_1) as the mercs' are: 0.30 / 0.99 / 2.13 / 4.41 WP. Terror to reach is the Morale curve. The T1 limit: the five T1 dread items hold 1.5 WP of the 2.2 a fair thrall draws at Lv 6, so a late-T1 thrall still nets more until T2's items.
2. **Captives stay in the game.** With the pens built, an Unknown drop is a captive at the recruit's weight: a thrall is the merc's alternative, at the rate the manpower row asks for recruits (`unknownKinds` 11 / 11 / 89). Other sources once the pens stand: the Market's captive tickets, the Prestige ladder's captive prizes after the two recruit tickets (D-1028), events. With no pens no captive is dealt, so the thrall company stays optional and nothing is taken away.
3. **The room relic** (engine `roomSkillTenths`): the star table's share × the merc's base WP ÷ `wpPerLevel` working levels. It gives the building relic's share at every level: 1★ 5% at Lv 11, 3★ 10% at Lv 16, 5★ 22.7% at Lv 21, meeting the anchors with no per-tier conversion.
4. **The Prestige a purchase holds** is sized at the walkthrough's buy rate (the tree's purchases a week × the holding share) over the weeks so far, rounded down to whole Prestige (1 the least): 1 / 2 / 9 / 23. In use stays under held at every level (Lv 21: 4,672 against 4,802). `--check` flags any walkthrough row whose in use passes held.

## Consequences

The thrall peg at Lv 6 / 11 / 16 / 21 is in E-0376. The housing (0.5) and four thralls a master stay the designer's (D-0843, D-0816); the peg sizes the thrall's upkeep around them.
