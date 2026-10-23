# E-0012 round 3, Q1 adversarial verify (2026-10-23)

Part of E-0012, round 3. Checks `exp/q1-calibration.md`. Decided by Claude (designer: "for all the decisions pls just decide yourself"). Nothing committed; Q1's files untouched.
Script: `exp/q1-verify.mjs` (imports `ARMS`, `runCell` from Q1; `capSustain` copied verbatim because Q1 does not export it). Raw: `raw/q1v/`.

## Method
- **Fresh block:** seeds 4201-4800, n=600 quests per cell. Q1 never touched these seeds. Same arms as Q1's fresh-block headers:
  - A = dmg 0.25, dmgPerLv 0.045, bossDmg 0.7;
  - B = dmg 0.22, hpSlope 0.015, hpClass DD, bossHp 1.5, bossDmg 0.8, healCap 0.15;
  - Bsc = B plus the card-level sustain cap 0.15.
- Heuristic policy, designed squads, Lv 1/3/5/8/10 (`raw/q1v/report-s4200.txt`).
- **Ablations at Lv 8/10:**
  - B with uniform role HP;
  - B without the heal cap;
  - A plus healCap 0.15.
- **Boss anatomy at Lv 8/10:** rounds percentiles, and how each slog ends (win, loss by downs, 20-round cap). Split by mechanic (`raw/q1v/boss-*.txt`).
- **Heal and shield card sizes:** analytic, from equipped cards after the card rules, 200 designed squads per level (`raw/q1v/heal*.txt`).
- **2-pack boss retest:** bossHp 2 with a lower slope and higher boss damage, settings Q1 never tried (`raw/q1v/boss2.txt`).
- **Lab reproduction:** `lab quest lvl=10 n=600 seed0=3000`.
- ± = 95%. Quest ± is about ±4. Slog ± is a binomial over all fights, about ±0.5-0.7.

## Fresh block (4201-4800): A / B / Bsc
| | Lv 1 | Lv 3 | Lv 5 | Lv 8 | Lv 10 | target |
|---|---|---|---|---|---|---|
| quest | 71 / 67 / 67 | 76 / 77 / 76 | 70 / 76 / 72 | 74 / 77 / 71 | 70 / 74 / 69 | 60-80 |
| boss when reached | 73 / 69 / 69 | 79 / 77 / 76 | 72 / 76 / 72 | 76 / 77 / 72 | 74 / 75 / 70 | 70-85 |
| slog % (all fights) | 1.1 / 1.3 / 1.2 | 0.8 / 1.0 / 1.0 | 1.1 / 1.5 / 1.3 | 1.3 / **2.3** / **2.1** | 1.4 / **2.7** / **2.1** | < 2 |
| boss slog % | 3.5 / 4.3 / 4.1 | 3.1 / 3.7 / 3.7 | 3.8 / 5.5 / 4.7 | 4.6 / 8.8 / 7.8 | 4.4 / 10.1 / 7.7 | |
| spike % | 0.6 / 0.3 / 0.4 | 0.8 / 0.5 / 0.6 | 1.5 / 0.7 / 0.8 | 1.3 / 0.5 / 0.7 | 2.4 / 0.8 / 0.7 | < 5 |
| boss rounds | 6.7 / 6.8 / 6.8 | 6.8 / 7.0 / 7.0 | 7.0 / 7.6 / 7.4 | 7.3 / 8.0 / 7.8 | 7.2 / 8.2 / 7.9 | 6-10 |
| foe hits to down a merc | 5.7 / 5.8 / 5.8 | 5.4 / 6.1 / 6.1 | 4.8 / 6.0 / 6.0 | 4.6 / 5.9 / 6.0 | 4.2 / 5.9 / 5.9 | |
| mitigation % | 13 / 14 / 14 | 20 / 19 / 18 | 25 / 24 / 21 | 29 / 25 / 21 | 32 / 26 / 20 | |

**Paired quest differences:**
- B−A: −3 / +0 / +6 / +3 / +4 (±3-4).
- Bsc−B: −1 / −1 / −4 / −6 / −5 (±1-3).

**Ablations** (paired quest, slog % of all fights):

| | Lv 8 | Lv 10 |
|---|---|---|
| B without heal cap | 86, slog 1.2. B−it = −10 ±3 | 84, slog 1.7. B−it = −10 ±3 |
| B with uniform role HP | 80, slog 1.8. B−it = −3 ±3 | 73, slog 2.3. B−it = +1 ±4 |
| A plus healCap 0.15 | 59. It−A = −15 ±3 | 57. It−A = −13 ±3 |

**Slog % on the three fresh blocks** (Q1's fresh block 3001, its confirmation block 3601, then this block 4201):

| | Lv 8 | Lv 10 |
|---|---|---|
| B | 1.7 / 2.1 / 2.3 | 2.2 / 2.8 / 2.7 |
| Bsc | 1.3 / 1.8 / 2.1 | 1.7 / 2.1 / 2.1 |
| A | 1.0 / 1.3 / 1.3 | 1.7 / 1.4 / 1.4 |

On Q1's calibration block (`gridB-sc`), Bsc read 1.5 and 1.6.

## Claims
| # | Q1 claim | verdict | evidence |
|---|---|---|---|
| 1 | **Default = B.** Both arms pass T1-T3; B keeps the DD C8 shape; spikes are a third of A's; DD tie-break. | **WEAKENED** | T1-T3 pass, confirmed. The two sim reasons for B are true but **built in**. B has no damage slope, so foe hits to down a merc stay flat (5.8-6.1) by construction. B spikes less (0.8 vs 2.4 at Lv 10) because its Lv 10 foe hit is 0.22 of merc HP against A's 0.35; both arms sit far under 5%. The one target that tells the arms apart is **T7, and A wins it on 3 of 3 fresh blocks**: A 1.4-1.7 against B 2.2-2.8 at Lv 10. B is also 3-4 points *easier* than A at Lv 8-10, so B's extra slog is not explained by difficulty. B is a legitimate call on the designer's "model after DD", but the record should say that DD fidelity is the reason. The sims do not favour B. |
| 2 | **Without sc, the lab default fails T7 at Lv 8-10.** | **CONFIRMED** | 2.3 and 2.7 on this block. B fails at Lv 8-10 on every fresh block. **The shipped default fails a target.** |
| 3 | **With sc, Lv 10 sits at the line** (1.7 and 2.1, mean 1.9 ±0.4). | **WEAKENED** | This block reads 2.1 at Lv 10 and **2.1 at Lv 8**, so Bsc is over the line at both levels. Pooled Lv 10 over the three fresh blocks is 1.97 ±0.33. That is a coin flip on the line, not a pass. |
| 4 | **sc must cover every heal and shield card, self included.** | **WEAKENED** (mechanism) | Card growth replicates: ally-heal cards 0.07 → 0.49 per merc, pre-cap size 14 → 22% of max HP, shields 10 → 17%. But under the engine cap, ally heals already average 11-13%, and sc moves them only 13 → 12% at Lv 10. Self-heal cards are rare (0.01-0.04 per merc). sc's effect is mostly the **shield** cut, 17 → 12%. The simpler rule is "shields are capped like heals". sc also costs 4-6 quest points at Lv 5-10 and was **never recalibrated** (Bsc quest at Lv 8-10 is 69-71 here). It is a nerf plus a cap, not a neutral fix. One side bug: `capSustain` sizes a rider shield with the support skill's coins, but the rider fires on the attack's flip (another skill under `support 'rider'`). Measured on the real coins, the result is still about 12%. |
| 5 | **healCap 0.15 sits inside DD's 14-19% heal band.** | **WEAKENED** | DD's 14-19% is the *mean* heal size. 0.15 is a *ceiling*, so the realised mean is 11-13% (10-12% with sc), below DD's band. The heal cap is also B's **main lever**: removing it adds 10 quest points (84-86% at Lv 8-10). A plus the cap drops 13-15. hpClass is second-order (±3, not significant). The "DD math" that matters here is the heal cap. |
| 6 | **Boss stays at 1.5 packs.** DD's 2 packs "fails T7 under any HP slope". | **CONFIRMED in substance; "any" is overclaimed** | Q1 tried bossHp 2 only with healCap 0.2, slopes 0.015-0.025 and bossDmg ≤ 0.75. My retest gives bossHp 2 at heal cap 0.15: (slope 0.01, bossDmg 0.9) or (slope 0, bossDmg 1.0). Boss win falls to 40-62% and all-fight slog is still 2.1-4.0% at Lv 1-10. Raising boss damage does not cure it. 1.5 packs stands, judged by the 12-round slog line (see Missed 2). |
| 7 | **The rest of the slog belongs to the boss mechanics (hostage, core walls), not the math.** | **REFUTED** | Per-mechanic n is only 45-75 boss fights (±9-11 points), and the ranking does not replicate. On this block, B at Lv 10 slogs most in **mirror 18% and super 18%**, then core 15% and hostage 15%. At Lv 8 the order is core 30%, then hostage 13%. Every mechanic slogs under B except `regular`. A's per-mechanic slogs are 0-10% on the same quests. Of B's 60 Lv 10 boss slogs, 25 are wins, 30 are losses by downs and 5 hit the cap. That is a general fight-length property of B, which Q1's own mechanism sentence describes: flat damage turns a struggling squad's loss into a long fight. It is the math. |
| 8 | **Boss fights run 6.7-7.9 rounds.** | **CONFIRMED** | 6.8-8.2 here. The B p90 is 12-13 rounds. |
| 9 | **Attacks to kill rise 2.2 → 2.7, DD's +23%, with a size spread.** | **CONFIRMED** (partly by input) | 2.2 → 2.7 here. The size spread is the hpClass input times the measured damage per attack, so it matches DD by construction. |
| 10 | **Kill-before-acting is 6-14%; "the fix is speed, not HP".** | **Numbers CONFIRMED; the fix is untested** | A: Skirmisher 9-12%, Fodder 16-28%. B: 5-9% and 7-25%. Q1 never ran a speed arm, so "speed, not HP" is inference. |
| 11 | **The debuff layer is worth 8-9 quest points.** | **NOT RE-TESTED** | Consistent with findings.md ("7-8 points"). |
| 12 | **Unchanged fails:** T4 at Lv 1, T6 at Lv 10, rollout 83-93%. | **CONFIRMED** (stated plainly; not rerun) | B at Lv 1 is 67% on this block and 68% on the confirmation block, the low end of the band. |
| 13 | **Lab reproduces B's fresh rows.** | **CONFIRMED** | Lv 10 gives quest 80, boss 81, boss rounds 7.9, as in Q1. |
| 14 | **Stale `math=dd` preset.** | **CONFIRMED** | `DD_MATH` still sets hpSlope 0.025, bossHp 2, healCap 0.2. |
| 15 | **B+sc has the flattest odds.** | **REFUTED** | Quest range Lv 1-10 by block (3001 / 3601 / 4201): A spans 7 / 6 / 6 points, Bsc 4 / 8 / 9, B 5 / 11 / 10. A is as flat or flatter on 2 of 3 blocks. |

## Confounds found
- **Unequal search.** A was fitted from 14 combos (42 cells); B and Bsc from about 70 combos (over 200 cells) on the *same* calibration block. That is a winner's-curse risk favouring B. B regressed on the later blocks (slog up, Lv 1 down). By Q1's own fit score, A's best (2.0) still beats B's best (2.9).
- **The B arm changes five things at once:** slope location, size-class HP, heal cap, dmg and bossDmg. The ablation shows the heal cap carries most of the effect.
- **hpClass silently changes encounters.** `roleT` scales threat with the HP weight, so packs drop from 3.70 bodies (A) to 3.45 (B) at the same budget. B fights have fewer foe actions per round. This is part of the package but never reported.
- **Slog depends on difficulty.** Stronger squads slog less: B without the heal cap has slog 1.2-1.7 at quest 84-86. Arms need equal odds before their slog rates are compared. Here B is the easier arm and still slogs more.

## What Q1 missed
1. **Encounter design, the designer's latest ask.** All calibration ran on one quest shape: 3 full-budget rule packs + a random boss, every pack spending about 100% of its budget, no 3-unit or small fights, no fixed roster or mash. Research §A.5 and §B say DD runs about two thirds of hall fights at 3 units, and ours "lacks short fights". B makes regular fights longer (4.2 rounds at Lv 10). The K values must be re-checked once encounter size varies, and that work belongs to the encounter-design question (fixed roster vs AI flavours, full vs 3-unit groups, engine-set threat budget).
2. **The T7 slog line (12 rounds) is a regular-fight metric applied to bosses.** Bosses are sized for 6-10 rounds (T1), with a p90 of 12-13. About 40% of B's boss slogs are **wins**. Counted as boss fights past 15 rounds or capped, B at Lv 10 is 3.2% of boss fights, about 0.8% of all fights. The decision to make is what counts as a boss slog (a DD-style stall or enrage rule, or a boss-specific line), not more math tuning.
3. **The DD lever is the heal cap**, plus a matching shield cap. Slope location and size classes are second-order in this sim.
4. **sc needs recalibrating** (K.dmg) before it can be called a default.
5. **findings.md** (bullet "Foe HP from the merc's real hit ... with a level slope" on damage) contradicts the new B default. It needs a rewrite if B stands. Not done here; that is for the records step.
6. **D-0069's "foes scale by HP"** contrasts HP with *defense thresholds*. It does not arbitrate damage slope against HP slope. Only the DD mandate decides A vs B.

## Bottom line
B as the default is defensible **only** as the designer's DD mandate. On the sims, A meets T7 at Lv 8-10 on every block, and B (and narrowly Bsc) does not. The ship state (B without sc) fails T7 on 3 of 3 fresh blocks. Before any more K tuning:
- add a shield cap;
- define a boss-specific slog line, or a stall rule.
