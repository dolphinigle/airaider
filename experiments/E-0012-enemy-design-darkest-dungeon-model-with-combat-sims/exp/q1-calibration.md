# E-0012 round 3, Q1: DD-aligned calibration (2026-10-23)

Part of E-0012, round 3. Decided by Claude (the designer delegated: "for all the decisions pls just decide yourself"; "model after DD if unsure"). Nothing committed. Script: `exp/q1-calibration.mjs` (imports the sim; arms are K/P overrides, each knob spelled out). Raw: `raw/q1-*.txt`, cell cache `raw/q1-cache/`.

## Question
On the round-3 baseline (rider support, heals ×0.8 with no cooldown, R6 cap order, R12 speeds, boss frame), which level math should be the default?
- **A, current math.** The level slope is on foe damage (`K.dmgPerLv`). Role HP weights are uniform. The boss is 1.5 packs. Heals are not capped. Recalibrated for the round-3 rules.
- **B, DD-aligned math** (research A.4-A.5):
  - the slope is on foe HP (`K.hpSlope`; D-0069 "foes scale by HP");
  - a foe hit is a flat share of merc HP (`dmgPerLv 0`);
  - role HP weights follow DD size classes (`K.hpClass`);
  - merc heals are capped against the target's max HP (`P.healCap`);
  - the boss aims for about 2 packs.

## Method
- Designed squads, heuristic player, quests are lab's (3 rule packs at 1★ plus a random boss, `buildQuest` seed s·1009 + L·13).
- Seed blocks, each n=600 quests, ± = 95%:
  - **calibration** 2401-3000 (grids, `raw/q1-grid*.txt`);
  - **fresh** 3001-3600 (full battery, `raw/q1-final{A,B,Bsc}.txt`);
  - **confirmation** 3601-4200 (heuristic only at all 5 levels, `raw/q1-conf*.txt`).
- Rollout: n=120 at Lv 1/5/10, paired with the heuristic on the same seeds.
- Fit criterion: quest and boss near the band centres (70 / 77.5) at every level, with penalties outside T1 (boss 6-10 rounds), T7 (slog < 2%) and T2.
- Blocks differ by 3-5 quest points in the same cell. For example, A at Lv 1 reads 69 / 73 / 69 on the three blocks.
- Lab check: at the new defaults, `lab quest lvl=5|10 n=600 seed0=3000` reproduces B's fresh rows exactly (79 / 80).

## Calibration
- **A:** dmg 0.25, dmgPerLv **0.045** (was 0.025), bossDmg **0.7**, bossHp 1.5.
  - At dmgPerLv 0.025, quest rose from 66 to 81 between Lv 1 and Lv 10.
  - 0.045 flattens it to 69 / 73 / 73.
- **B, DD as written** (hpSlope 0.025, bossHp 2, healCap 0.2): fails at every K tried.
  - Boss fights run 8.2-10.5 rounds.
  - Boss slogs (more than 12 rounds) are 8-26% of boss fights, which makes 2.2-6.6% of all fights.
  - At bossHp 1.75: Lv 10 boss slogs are 16-18% and the all-fight slog rate is 4.4%.
  - Every arm with bossHp ≥ 1.75 failed T7 at Lv 5-10 (`raw/q1-gridB1.txt`, `q1-gridB4.txt`).
- **B, calibrated:** dmg **0.22**, hpSlope **0.015**, hpClass DD, bossHp **1.5**, bossDmg **0.8**, healCap **0.15**.
  - healCap 0.15 sits inside DD's 14-19% heal band.
  - hpSlope 0.025 or 0.02 lengthened Lv 10 bosses into slogs.
  - hpSlope 0.01 lets quest odds climb to 83 at Lv 10.
  - bossHp 1.35-1.4 did not fix the Lv 10 slog either (1.8-2.3%).
- **B+sc, a test option:** the same cap (`capSustain`, sc=0.15) applied to **every** merc heal and shield card, self cards included. The engine caps only ally heals.
  - Why it is needed: equipped heal cards grow from 0.10 to 0.52 per merc between Lv 1 and Lv 10, and their expected size from 15% to 23% of max HP. Shields grow from 10% to 17%.
  - The engine cap does not touch shields or self-heals.
  - Paired on the calibration block, sc moves Lv 10 from quest 77 to 71, from slog 2.3 to 1.6, and from mitigation 28% to 22%.

## Results (fresh block 3001-3600; A / B / B+sc)
| | Lv 1 | Lv 3 | Lv 5 | Lv 8 | Lv 10 | target |
|---|---|---|---|---|---|---|
| quest | 73 / 75 / 74 | 79 / 79 / 77 | 74 / 79 / 78 | 76 / 80 / 76 | 72 / 80 / 75 (±3-4) | 60-80 |
| boss when reached | 75 / 76 / 75 | 80 / 80 / 77 | 77 / 79 / 79 | 79 / 81 / 77 | 76 / 81 / 76 | 70-85 |
| regular fight HP lost | 20 / 20 / 20 | 20 / 19 / 19 | 23 / 20 / 20 | 22 / 19 / 20 | 23 / 20 / 21 | 15-35 |
| rounds, regular | 3.4 / 3.6 / 3.6 | 3.5 / 3.7 / 3.7 | 3.7 / 3.9 / 3.8 | 3.6 / 4.0 / 3.9 | 3.9 / 4.2 / 4.1 | 3-5 |
| rounds, boss | 6.6 / 6.7 / 6.7 | 6.7 / 7.0 / 7.0 | 6.9 / 7.4 / 7.2 | 6.9 / 7.6 / 7.4 | 7.2 / 7.9 / 7.7 | 6-10 |
| spike % (all fights) | 0.5 / 0.7 / 0.7 | 1.0 / 0.6 / 0.6 | 1.6 / 0.7 / 0.7 | 1.6 / 0.4 / 0.6 | 2.4 / 0.7 / 0.7 | < 5 |
| slog % (all fights) | 0.9 / 1.0 / 1.1 | 0.8 / 0.8 / 0.9 | 0.6 / 1.2 / 1.2 | 1.0 / **1.7** / 1.3 | 1.7 / **2.2** / 1.7 | < 2 |
| slog %, confirmation block | 0.8 / 0.9 / 1.0 | 0.6 / 1.3 / 1.0 | 1.1 / 1.5 / 1.2 | 1.3 / **2.1** / 1.8 | 1.4 / **2.8** / **2.1** | < 2 |
| quest, confirmation block | 69 / 68 / 68 | 75 / 77 / 76 | 73 / 78 / 76 | 74 / 79 / 76 | 71 / 74 / 70 | 60-80 |

Lock is 0 and round-1 downs are 0 in every cell. Regular fights win 98-99.7%.

- **T4, heuristic − naive (±4):**
  - A: +27 / +43 / +52 / +55 / +54.
  - B: +28 / +38 / +46 / +50 / +55.
  - B+sc: +28 / +37 / +46 / +48 / +51.
  - **All three fail at Lv 1.**
- **T4, rollout − heuristic (n=120, ±6-8) at Lv 1/5/10:**
  - A −1 / +9 / +17 (rollout 73 / 87 / 82);
  - B −1 / +7 / +18 (rollout 77 / 89 / 93);
  - B+sc +1 / +3 / +13 (rollout 77 / 84 / 83).
  - Rollout ≥ heuristic holds everywhere. A rollout player sits above the 80% band at Lv 5-10 in every arm, B most of all.
- **T5, designed − random (±5):** A +31 / 22 / 25 / 20 / 18; B +31 / 23 / 25 / 21 / 28; B+sc +29 / 22 / 26 / 24 / 27. All pass.
- **T6 in levels.** Each cell is 2 levels under against the limit of half the on-level rate, then 2 levels over (target ≥ 90):

  | | Lv 3 | Lv 5 | Lv 8 | Lv 10 |
  |---|---|---|---|---|
  | A | 19 ≤ 39 / 100 | 17 ≤ 37 / 96 | 37 ≤ 38 / 94 | **41 > 36** / **87** |
  | B | 15 / 99 | 23 / 99 | **42 > 40** / 95 | **48 > 40** / **89** |
  | B+sc | 15 / 99 | 21 / 97 | 38 = 38 / 93 | **41 > 37** / **85** |

  All three fail at Lv 10 because a level is worth less there.
- **T6 in power units.** The quest halves at ×0.76-0.81 merc power at Lv 3-8 in all three arms. One level is worth ×1.25 power at Lv 3 and ×1.09 at Lv 10, so at Lv 10, two levels under (×0.78) never halves the quest.
- **C8 shape (regular fights):**
  - **A:** attacks to kill a standard foe stay at 2.2-2.3, but **foe hits to down a merc fall from 5.6 to 4.2** (−25%). The damage slope chases mitigation, which grows from 13% to 32%.
  - **B / B+sc:** foe hits to down a merc stay at **5.9-6.0 at every level**. Attacks to kill rise from 2.2 to 2.7 (+23%, DD's "C fights ~20-25% longer").
    - By size: Fodder 1.1-1.3, Skirmisher 1.3-1.6, back-liners 1.6-1.9, Bruiser 3.8-4.5, Guard 4.2-5.1, Brute 7.8-9.3. DD: small 1.5-2, mid 3.5-4.5, large 6-10.
    - Boss 13-16 attacks; DD's is 18-20.
  - Mitigation: B 13→28%, B+sc 13→22%.
- **Kill before acting** (starting foes in regular fights, killed before their first own turn):

  | | Skirmisher | Fodder | all foes |
  |---|---|---|---|
  | A | 9-14% | 17-26% | 7-11% |
  | B+sc | 6-11% | 8-25% | 5-9% |

  E4's "kill it before it acts" barely exists in any arm. Speed 6, plus 0.29 a level, puts the Skirmisher ahead of most mercs (DEX heads ~5-7), so mercs rarely get the first move. The fix is speed (R12), not HP.
- **Merc debuff layer** (always lands − never lands, paired, ±3-4) at Lv 1/5/10:
  - A +9 / +13 / +6;
  - B +8 / +9 / +8;
  - B+sc +8 / +9 / +8.
  - About 8-9 quest points in every arm, flatter under B. The default flip ≥ 1 rule captures +3 at Lv 1 and +9 to +12 at Lv 5-10 under B+sc.
- **Where boss slogs come from** (`raw/q1-bossmech-*.txt`, Lv 10, n=600). Slogs as a share of boss fights:

  | | hostage | core | breaker | other mechanics |
  |---|---|---|---|---|
  | B | 22% | 10% | 11% | 4-9% |
  | B+sc | 12% | 12% | 5% | 2-9% |
  | A | 6% | 6% | 6% | 2-12% (phase is 12%) |

  Hostage holds and regrowing core walls stretch fights. B's flat foe damage turns a struggling squad's loss into a long fight, where A's damage slope ends it.

## Verdict
1. **Default = B, the DD-aligned math.** It is set in the files: `K` dmg 0.22, dmgPerLv 0, hpSlope 0.015, hpClass = DD size classes, bossHp 1.5, bossDmg 0.8; `P.healCap` 0.15.
   - Both arms pass T1-T3.
   - B keeps C8's shape the way DD does: hits to down a merc stay flat, and kill counts spread by size. Its spike rate is a third of A's at high level.
   - B+sc has the flattest odds: 74-78 on the fresh block, 68-76 on the confirmation block.
   - The designer's tie-break applies: "model after DD if unsure".
2. **B needs one more rule, a build item for the sim owner:** the heal cap must cover every merc heal and shield card, self included.
   - Make it a card rule sized at 15% of max HP, as `capSustain` in `q1-calibration.mjs` does.
   - Without it, the lab default (B with the engine's ally-heal cap only) **fails T7 at Lv 8-10**: slog 1.7-2.8% on two fresh blocks, against < 2.
   - With it, Lv 10 sits **at the line**: 1.7 and 2.1, mean 1.9 ±0.4. A is 1.4-1.7.
   - The rest of the slog belongs to the boss mechanics (hostage, core walls), not to the math. A DD-style stall rule or a shorter hostage hold is the next lever (out of Q1).
3. **Boss size:** DD's 2 packs fails T7 under any HP slope, so the boss stays at 1.5 packs. With its escort it is about 1.9 packs of HP, and fights run 6.7-7.9 rounds; the task asked for 7-10.
4. **Unchanged fails, plainly:**
   - T4 at Lv 1: +27/+28, short of +30, in every arm.
   - T6 at Lv 10 in every arm: 2 levels under wins 41-48% against ≤ 37-40, and 2 levels over wins 85-89% against ≥ 90.
   - The rollout player wins 83-93% at Lv 5-10.
   - Fast fragile foes are almost never killed before they act (6-14%).
5. **Stale preset:** `lab math=dd` (`enemies.DD_MATH`) still applies the uncalibrated research preset (hpSlope 0.025, bossHp 2, healCap 0.2) on top of the new defaults. Arm A is `k.dmg=0.25 k.dmgPerLv=0.045 k.bossDmg=0.7 k.hpSlope=0 healCap=0` plus `hpClass` null (code only).

## Limits
- `capSustain` is a card-level stand-in. It sizes each card by expected heads against the merc's own max HP, not the target's.
- R12 speeds are still not re-priced in threat.
- Only designed squads were calibrated. Random squads are the T5 check only.
- The confirmation block ran the heuristic only.
- The record's numbers come from three seed blocks that differ by 3-5 points in the same cell.
