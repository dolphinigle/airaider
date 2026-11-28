---
id: D-1161
title: The early manpower limit 10, the limit 36 at Lv 21, rooms and cells priced in the designer's bands of ten
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # the 10, the 36 and the bands are the designer's; the derivation (the limit row, the smoothing, the rungs, the rooms the paper counts) is Claude's
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1144]          # D-1144's reading of point 611 (the plateau 9, the end 35) and its room caps (the manpower row at each peak)
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1144 read point 611 ("first one from 8 -> 9, susequent ones just +1 to everything") as an early limit plateau of 9 at Lv 4 and, past Lv 4, the company's row + 1 (35 at Lv 21). The rooms' tier caps were the company's manpower row at Lv 2 and at each tier peak (3 / 8 / 18 / 27 / 34), so in T1 the 9th place waited on a room behind the Dormitory's T2 step. D-1103 point 648 took it up.

## Decision

The designer, verbatim (D-1103 point 648): "we increased manpower by about 1 to 9 right early? so new room price should remain same 1->9. actually lets just use 10 for good number. can you show me manpower progression compared to the core balancing table? pls derive the new room prices from it". Then, on the table by level: "the above table should finish as 36." Then, on the rooms: "1-10, 11-20, 21-30, 31-40, 41+ instead". Then: "thrall rooms should be the same".

1. **The limit** (`tools/balance/tunables.mjs`): `MANPOWER_LIMIT` { 1: 5, 2: 6, 3: 7, 4: 10 } (Lv 4 was 9); past Lv 4 the larger of 10 and the company's row + `MANPOWER_LIMIT_OVER` (1); `MANPOWER_LIMIT_TOP` 36 at Lv 21 (the designer's), with Lv 17-20 smoothed linearly from Lv 16's 28 (principle 12, rounded, never under the row + 1). The limit by level, Lv 1-21: 5, 6, 7, 10, 10, 10, 11, 13, 15, 17, 19, 20, 22, 24, 26, 28, 30, 31, 33, 34, 36 (was 5, 6, 7, 9, 9, 9, 11, ... 35).
2. **The rooms' price bands** (`ROOM_BANDS` [10, 20, 30, 40], the designer's): a Dormitory room up to 10 costs the T1 price, 11-20 T2, 21-30 T3, 31-40 T4, past 40 the T4 price x `extraRoomGrowth` a room past it; the Prison's cells take the same bands. The rooms (and cells) at build stay the row at Lv 2, 3 (D-1144). `base.dormRooms` and `base.cells` [3, 8, 18, 27, 34] -> [3, 10, 20, 30, 40]. This replaces the coordinator's first reading of point 648 (each tier's cap the limit at its peak, 10 / 19 / 28 / 35).
3. **The rungs** re-derived so the limit follows (R41, R77): rung prices unchanged; manpower added: rung 1 +2 -> +3 (the limit 10 from week 6 on the table), and the later adds move to bring the row + 1 and the smoothed T4 rows (36 at the end). E-0411's rung placement re-run: `rungs.json` unchanged (the rungs' Prestige and pay weeks did not move), so E-0406's rewards stand. On the merge with main (D-1160's Broker's Hall at T2, 319 rungs) both were re-run: `rungs.json` follows D-1160's rung weeks (main had not re-run it), and E-0406's table moves rung 317 to Lv 20 (89 gold, was 106) and the Lv 20 potion from rung 282 to 283; rung 318 stays D-1160's 1★ random Skill XP.
4. **The rooms the paper counts as purchases** (Claude's): the company's manpower row, counted in the tier it reaches each count (5 / 10 / 9 / 7 rooms in T1-T4, unchanged), not the bands' sizes: the company buys the rooms its mercs need. A room the row adds early in T2 (rooms 9-10) costs the T1 band's price in the engine; the paper counts it at T2's, a little dear.
5. **The table for the designer** is the generated `manpower` block of `docs/design/balance.md` (section 5, "Manpower and rooms"): by level the company's row, the limit and the band and price of the room that houses the limit's last place. New rule R121 (the bands; R120 is D-1158's on main); R77 rewritten.

## Consequences

- Keys moved: `base.dormRooms`, `base.cells`, `prestige.ladder.rungs` (manpower only). Not applied: `start.stock` / `start.gold` (the designer's temporary opening, points 623 / 625); the derived opening gold moves 1215 -> 1585 on the paper (the opening simulation hires to the higher limit with rooms at the T1 price), still parked.
- On the merged tree (main with D-1158's XP rework and D-1160): the opening simulation's limit is 10 from week 13 (rung 1, was 9), the 8th / 9th / 10th mercs come at weeks 15 / 16 / 22 (main: the 8th at week 14, no 9th in T1), every T1 week shows progress (main: week 15 none), the level weeks unchanged (2 / 2 / 4 / 12 / 20 / 31); the derived opening gold 650 -> 790, still parked.
- Before the merge: in T1 every limit place has a room at the T1 price (the 9th and 10th rooms no longer wait on the Dormitory's T2 step). The opening simulation (R118) re-run: the levels' weeks unchanged (Lv 2 / 3 / 4 / 5 / 6 / 7 at weeks 2 / 3 / 7 / 16 / 27 / 38), the limit 10 from week 7, the 9th merc at week 19 (rung 8's recruit) and the 10th at week 29 (an Inn week); their wages, rooms and tiles are the opening gold's +370; no grace week spent; `--check` clean but the parked start.* line.
- Checks: `--check --fresh` clean but the parked start.* apply line; tsc 0; the full suite passed except the WP golden, which was regenerated after each seed's first differing week was read as this change: seed 1 week 37, seed 3 week 51 and seed 6 week 50 hire a 9th merc into a room at the T1 price (the Dormitory's T1 cap 8 -> 10), seed 4 week 32 buys that room, and seed 2 week 36 holds its Arsenal for it. On the merged tree the golden was regenerated again after the same read (against main's): seed 3 week 51 hires a 9th merc into a T1 room, seeds 5 / 6 (weeks 37 / 48) buy a T1 room, seed 4 week 38 buys rooms at T1 instead of the Dormitory's T2 step, seed 2 week 50 makes a different purchase that week (a hide spent, not a wood); seed 1 unchanged in its 60 weeks.
- `balance.md`: R77 rewritten, R121 new (R120 was taken on main by D-1158), R8 / R41 / R118 statuses, section 6 point 28 settled, the new generated `manpower` block; the generated blocks this moves (manpower, prestige, opening, tunables, winter, simulation) rewritten, the others left as they were.
- R77 settles section 6 point 28 (D-1144's reading of point 611).
