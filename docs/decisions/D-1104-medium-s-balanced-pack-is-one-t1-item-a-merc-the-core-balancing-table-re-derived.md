---
id: D-1104
title: "Medium's balanced pack is one T1 item a merc (hard two T1 + one T3, nightmare T1 + T3 + T4 as they are); the Core Balancing Table re-derived"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: []
amends: [D-1019]
superseded-by:
evidence: []
sources: []
---

## Context

R42 prices a quest's budget with its balanced pack: (mercs × the merc WP + the pack's items ÷ the Arsenal's Effectiveness) × the multiplier. Until now medium's pack was one T1 item for the whole squad (`QUEST.medium.pack = [1]`), so at R9's squad of 2 one merc carried an item and the other none. The designer, verbatim (2026-11-22, with D-1103 point 75):

"pls rebalance the core balancing table so that quests on MEDIUM difficulty is balanced assuming all mercs there are given an item, for hard, two mercs with T1 item and one with T3, for nightmare, one T1, one T3, and one T4. afaik on medium its currently balanced by only having an item on one merc."

## Decision

1. **Medium's balanced pack is one T1 item a merc of the squad** (the designer's ruling): two at the squad of 2 (T2, where medium is the weekly quest), three from Lv 12.
2. **Hard and nightmare stay as they are** and already read that way: hard [1, 1, 3] (two T1 + one T3), nightmare [1, 3, 4] (T1/T2 + T3 + T4), both dealt from T3 / T4 where R9's squad is 3, so each is one item a merc.
3. **The representation (Claude's):** the pack is read per merc. `QUEST.medium` keeps `pack: [1]` and gains `perMerc: true` (tools/balance/tunables.mjs); the engine reads `P.quest.packPerMerc` (written by balance-apply) in `packWp(difficulty, size)` (quest/board.ts), so a card's budget prices one T1 for each merc of its own squad. A fixed `[1, 1]` was rejected: the paper prices medium at squad 3 too (R42's check at Lv 14 / 19, R44's choice of the weekly quest in T3-T4) and the board deals medium cards to squads of 3, where `[1, 1]` would leave a merc unpacked, against the ruling.
4. **R42's check** now computes the pack apart from `quest()` (per merc for medium), checks the per-merc flag with the table, and checks that every packed difficulty's pack is one item a merc of R9's squad at every level it can be packed.

## Consequences

Derived (no other tunable moved; `--check` clean, every rule passing):
- **Medium's budget:** Lv 6 20.1 WP (201 gold; was 17.7 / 177), Lv 11 45.6 WP (456; was 40.8 / 408); the items' share of it 23% / 21% (was 13% / 12%). Its surplus on a win 10.8 / 24.4 WP (was 9.5 / 21.8), expected 7.5 / 16.8 (was 6.6 / 15.1). (At Lv 6 the weekly quest is still easy: medium is played from Lv 7, R44.)
- **T2's rows:** the expected quest surplus 9.0 / 12.6 / 16.8 WP at Lv 7 / 9 / 11 (was 8.0 / 11.3 / 15.1); progress a week 12.8 / 18.0 / 24.1 (was 11.3 / 16.0 / 21.4); its share of the company's week 27% → 15% over T2 (was 24% → 13%); the multiplier the 25% check would need 2.05x at Lv 7 (was 2.16x).
- **T2's price (R49):** 12.0 WP, 120 gold, goods part 4 wood + 80 gold (was 10.7 / 107: 3.6 wood + 71); the tile autoGold 120 (was 107).
- **The T2 walkthrough:** 23.9 weeks a level (was 24.0); purchases a level 24.6 / 26.7 / 31.7 / 37.0 / 38.3 at Lv 7-11 (was 24.6 / 26.8 / 31.8 / 37.2 / 37.9), backlog 0 at the peak; the gold left at the peak (Lv 11) 344 (was 351), carried into T3.
- **Wages (R55, 10% of progress at the T2 middle):** 0.26 gold a point of base work (was 0.23). The engine's whole-gold wage then reaches 1 gold a merc a week at Lv 3 (base 2: round(0.52) = 1, was round(0.46) = 0), so **the starting gold, the T1 ledger's lowest point, is 75 (was 55)**; the T1 ledger starts Lv 2 / 3 on 62 / 55 gold (was 42 / 35) and ends T1 on 40 (was 35).
- **Thralls (R37, R38):** the upkeep counts the wage, so Y1 0.202 (was 0.190) and the dread sizes 0.202 / 0.661 / 1.420 / 2.938 (was 0.190 / 0.620 / 1.332 / 2.756); Terror to reach a level moves by up to 1; the cell relic's Blessed Terror 1.01 (was 0.95).
- **The Contracts Office (R53):** T2's side incomes 6.3 WP a week, S 3.2 an offer, its W for toggles 4.7 (was 5.6 / 2.8 / 4.2).
- **The ladder (R41, R78, R87):** rung prices move by up to 3 (rung 9 is 121, was 120); the generic 3★ and 4★ raises land on rungs 90 and 183 (were 91 and 185); the 2★ recruit boxes are worth 128 / 180 / 209 (were 113 / 160 / 187) and the 3★ box rung 241 (was 214), a week of progress where they land.
- **Loot:** the Lv 11 anchor relic's Material 164 gold (was 146); T2's relics from loot 16.2 (was 16.6), still short of the slots' 31.2 (accepted, D-1099 point 24).
- Hard and nightmare budgets, T1, T3 and T4's prices and surpluses are unchanged.

Engine and tests: `packWp(difficulty, size)` reads `P.quest.packPerMerc`; engine.test.ts's budget check now prices medium at one T1 a merc (squads of 2 and 3); report-xp.test.ts's quiet week also clears the week's level-ups (seed 6's auto-played week 3 levelled a merc with the 75 starting gold); the WP golden regenerated (first change on every seed week 1 start, gold 55 → 75).

The zero-context audit of the whole rule list (balance.md section 1 step 5, a fresh Opus agent with balance.md and the paper) found no break from this change. Fixed in this pass: stale Status lines (R26, R47-R49, R61, R63, R75) and the contents' rule range. Put to the designer: balance.md section 6 point 4 (Squads of three opens in T2 in the engine while R9's squad is 3 from Lv 12). Left for the next pass, older than this one: the paper's easy card prices R9's squad of 3 from Lv 12 while the engine caps easy at 2 (D-0984), which lifts the easy reward the Value bands and Skill XP scale read (R66, R75); T4's gold part goes under 0 (the 1x part netted against gold alone while the pull's goods past the goods part are dropped, R45 / R47); the budget still reads the card's level offset that R88 drops; several checks compare the derivation with its own writes (only `apply` reads params.ts), and a few constants in derive.mjs have no owner.

Pages: balance.md R42 (its table, the designer's words, the check and the status) and the status lines that read T2 (R37, R38, R41, R45-R49, R87); quests.md's balanced pack line. Not touched: the Quest Play artifact's quest table (`docs/design/quest-play.artifact.html`, "Medium ... one T1"), which the coordinator is editing elsewhere; it needs "one T1 a merc" on merge.
