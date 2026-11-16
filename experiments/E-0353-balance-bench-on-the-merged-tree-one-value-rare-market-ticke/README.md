---
id: E-0353
title: "Balance bench on the merged tree: one value, rare Market tickets, the unlocks; the late game to week 240; item budgets inside the split basket"
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After D-0795 to D-0800 landed, where do the balance lines stand, what do weeks 121 to 240 look like, and can the item tier budgets make a Morale point's weekly cost rise from tier 2 to tier 4 inside the split basket?
verdict: The Morale point's cost can rise from tier 2 to tier 4 inside the split basket only by making every tier cheaper (itemWp 1 / 1.5 / 3.5 / 7, durables at full budget; the full tier-4 basket 5.68 -> 3.46 WP, what a top home worker nets late); with that and three habits every 6 x 120 and 12 x 60 line holds but Morale-walled (9%); the late game levels gold at about 2 weeks of income yet idles it on half the seed-weeks after 120, with no boost, gold level, star-up or Vault ever bought
decisions: [D-0805, D-0806]
commit: code/balance-2026-11-16c (from main 0bb1873be; merged main ac4c7839c)
---

## Question

Since E-0350's last round (R6) the tree gained: the Market rarely sells a ticket (D-0795), the forge, the beds and the equipped slot open by upgrade (D-0799, D-0801), the Smithy's Material (D-0797), one value for every price with the cheapest recipe and toggles charged on work used (D-0800). R6 already had hard's shown odds (64.8%) and gold at 120 (2,178) over their windows. The Fable review (E-0352) found nothing past week 120 was ever measured and that the split basket flattens the Morale cost curve (0.125 / 0.031 / 0.024 / 0.039 WP a point by tier). A result that would change our minds: the cost cannot be made to rise inside the split without breaking a line (evidence for the designer's question in D-0800), or the late game shows gold with nowhere to go.

## Setup

An Opus balancer on `code/balance-2026-11-16c` (worktree `/home/irvan/airaider-balance`), from main 0bb1873be. Every heavy job under the machine's lock, one at a time.

- **Instruments (bench code, `v5/src/cli/bench.ts`, section "The economy by band"):** gold held at each 30-week band's end and in weeks of gold income (a new `goldWk` column too); gold spent a week by category (wages, builds, upgrades, unlocks, gold levels, boosts, tiles, research, Market goods, tickets, premiums, forge, Vaults, healing fees, star-ups, enthrall); the gold's decay and what one more Guild Vaults level saves; the Morale cost curve from P (a merc's basket with every item to tier T on, the step WP a point, upkeep by level with the cheapest items first, each durable's marginal, against the bare Lv 20 worker); baskets by role (home worker, quester, idle: goods WP, item points, wage) and the top home worker's work (`workerWp`) and wage; production work no tile took; Market Unknowns seen and bought (plain, premium), Market and Trader weeks; deaths and injuries per 100 weeks and Morale-walled share by band; per seed the week each D-0799 unlock opened, relics forged (aimed) and placed, Vault levels. Board odds now split weeks 81-120 and 121+. The pass line "goal short of gold over 60%" replaced (D-0806).
- **Rounds** (`round.sh <label> b120|b60|b240|all [--set ...]`; raw in `raw/`, gitignored): bench 6 x 120, 12 x 60 and 3 x 240, each `--jobs 3`, with `summarise.mjs` (E-0350's). r0 the tree as it landed; h1, h2 habits on 12 x 60; n1 the final (habits, distinct Market wares, `--set morale.itemWp=[1,1.5,3.5,7],base.durableRate=1`). `early.ts` (E-0350's) traced seed 3 (`raw/early3-r0.txt`).
- **Curve search** (scratch, not kept as a script here; the bench prints the chosen curve): itemWp b2 1.25-3, b3 2-12, b4 4-40, durableRate 0.25-1, for rising steps (x1.15 a tier), monotone upkeep, no item lowering a basket and the full tier-4 basket under a top home worker's net.
- The coordinator stopped the pass after round n1 (the War Room and the Forge are being rebuilt, D-0802 to D-0804): hard's enemy budget, gold and the forge's habits were measured, not tuned.

## Result

### Final lines (n1) against R6 and the baseline

| line | window | E-0350 R6 | r0 (as landed) | **n1 (final)** |
|---|---|---|---|---|
| won e / m / h (6 x 120; reported) | | 97 / 91 / 93 | 100 / 92 / 93 | **100 / 93 / 93** |
| hard's shown odds wk 41-80 (6 x 120; 12 x 60); wk 121+ (3 x 240) | 50-62% | 64.8 | 55.6; 54.8; 72.6 | **55.7; 49.5; 68.7** |
| gold at 60 / 120 / 180 / 240 (band-end median) | 120: 1,500-2,000 | 1,211 / 2,178 (mean) | 1,242 / 3,092 (mean 2,850) / 3,361 / 3,050 | **1,947 / 1,549 (mean 2,147) / 4,097 / 4,602** |
| gold in weeks of income at 60 / 120 / 180 / 240 | at most 4 | | 1.4 / 2.4 / 2.4 / 1.6 | **1.7 / 1.1-1.5 / 1.7 / 1.9** |
| rungs at 60 (12 x 60 mean) / 120 / 240 | 25-30 / 37-40 | 28.6 / 38.8 | 27.5 / 36.8 / 47.3 (50, 57, 35) | **28.0 / 38.0 / 55.0 (57, 55, 53)** |
| lowest seed at 60 (12 x 60) | 20+ | 22 | 21 (seed 3) | **21 (seed 3)** |
| deaths / injuries per 100 wk (6 x 120) | | 0.7 / 84 | 0.6 / 73 | **0.6 / 72** (240: 0.3 / 64) |
| mercs left (Food, Drink) | none | 0 | 0 | **0** |
| Morale-walled | 10-40% | 9-10% | 11% (b60 9%) | **9%** (b60 10%, 240 8%) |
| outages, median a seed (linen / herbs; no medicine wk), 6 x 120 | | | 11 / 5; 1 | **6 / 3; 0** (240: 8 / 4; 0) |
| mercs at 120 / 240 | | 20 | 20 / 20 | 20 / 20 |
| idle gold after 120 (over 2,000, goal not short of gold) | under 5% | | 54% | **52%** |

### The new instrument lines

**Morale cost curve (one merc, every item to tier T on):**

| | itemWp | durableRate | WP a week T1-T4 | step WP a point T2 / T3 / T4 | upkeep Lv 10-19 | items lowering the basket |
|---|---|---|---|---|---|---|
| before | 1 / 2.5 / 5.5 / 14 | 0.25 | 0.75 / 1.85 / 3.01 / 5.68 | 0.0307 / 0.0240 / 0.0393 (falls, rises) | 0.85 ... 1.85, 1.83 (Lv 14 cheaper than 13) ... 3.97: not monotone | Food and Drink Woodenware, Barber, Surgery |
| after | 1 / 1.5 / 3.5 / 7 | 1 | 0.75 / 1.26 / 2.07 / 3.46 | 0.0142 / 0.0170 / 0.0203 (rising) | 0.86 / 0.96 / 1.02 / 1.26 / 1.31 / 1.51 / 1.76 / 1.92 / 2.22 / 2.70: monotone | none (durables +0.004 to +0.055) |

The top home worker (median) makes 2.2 / 3.3 / 4.0 / 4.5 / 5.0 / 5.7 / 6.0 / 6.0 WP a week by 30-week band (r0; n1 6.1 at weeks 211-240) on a wage of 6 to 26 gold; its net of the full tier-4 basket went from -2.1 WP (r0, weeks 211-240) to 0.0 (n1). Baskets by role are the same for home workers and questers (n1 weeks 211-240: 3.3 WP and 142 points a merc-week; r0 3.9 WP and 99 points); 81-83% of mercs work home, 15% quest, 2-5% idle.

**Gold spent a week by category (n1, 3 x 240; mean over seed-weeks):**

| weeks | wages | builds | upgrades | tiles | Market goods | tickets / premiums | forge | heal | other cats | total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1-30 | 54 | 33 | 174 | 13 | 109 | 2 / 0 | 2 | 33 | 13 | 432 |
| 31-60 | 146 | 45 | 436 | 30 | 146 | 0 / 0 | 8 | 49 | 6 | 866 |
| 61-90 | 223 | 34 | 511 | 64 | 273 | 0 / 0 | 1 | 67 | 3 | 1,176 |
| 91-120 | 289 | 9 | 518 | 62 | 352 | 0 / 0 | 13 | 88 | 3 | 1,333 |
| 121-150 | 347 | 18 | 570 | 81 | 327 | 1 / 0 | 7 | 86 | 5 | 1,442 |
| 151-180 | 408 | 13 | 894 | 65 | 599 | 0 / 0 | 5 | 109 | 3 | 2,095 |
| 181-210 | 462 | 0 | 994 | 121 | 874 | 0 / 0 | 4 | 104 | 3 | 2,562 |
| 211-240 | 510 | 0 | 761 | 85 | 1,162 | 2 / 26 | 1 | 57 | 0 | 2,604 |

Gold levels, boosts, Skill Star-ups and Guild Vaults: 0 in every band of every run. Unlocks (beds, forge): 1 gold a week in weeks 1-30. Gold in: 434 / 838 / 1,115 / 1,262 / 1,367 / 2,027 / 2,473 / 2,643 a week; decay of gold 7 to 48 gold a week, goods 0.4 to 9 WP. **Where late gold goes:** upgrades and the Market's goods at their real prices (2 x the making cost), about 70% of the spend; the rest wages. **A Guild Vaults level** would save 1.1 / 2.2 / 3.4 / 4.4 / 5.0 / 6.9 / 9.7 / 13.8 gold-equivalent a week by band: never bought (its first level 600 gold + 18 WP and Prestige).

**Production work no tile took** (share of the production workers' work): r0 12 / 6 / 16 / 14 / 21 / 28 / 30 / 42%; n1 12 / 11 / 19 / 20 / 22 / 21 / 28 / 33% by band (none of it below a skill gate). Tiles bought: 13 to 124 gold a week.

**Relics:** forged 26 on 6 x 120 r0 (2-6 a seed), aimed at a Skill 0%; placed 44; n1 3 x 240: 7, 15, 5 forged, 12, 20, 10 placed (n1 aimed 100% with the aim habit, since reverted: D-0805).

**Market Unknowns** (bought / seen): r0 6 x 120 plain 0/65, premium 0/9, Trader at work 26 of 720 seed-weeks; n1 6 x 120 plain 4/60, premium 0/14, Trader 31; n1 3 x 240 plain 5/66, premium 2/16, Trader 29 of 720. A plain one sells only when a room or pen is free (rooms are full from about week 30).

**Unlock weeks** (Patient beds / Relic forge / equipped slot), r0 6 x 120: 8 / 20 / 10, 10 / 25 / 9, 10 / 93 / 8, 12 / 20 / 9, 14 / 23 / 10, 10 / 19 / 10 (12 x 60 adds beds at 34 on seed 11 after the habits round, forge never on seeds 3 and 10 by week 60).

**Guild Vaults levels bought:** 0 on every seed of every run.

### Habits (12 x 60, before / after; D-0805)

| run | change | rungs at 60 by seed | plain tickets bought / seen | gold at 60 mean |
|---|---|---|---|---|
| r0 | as landed | 29 29 21 31 26 28 31 29 26 29 23 28 | 0 / 47 | 1,333 |
| h1 | all habits + the staffing gate on re-enable | 29 30 **11** 26 23 27 **14** 32 29 **7** **14** 29 | 9 / 57 | 5,257 |
| h2 | h1 without the re-enable gate | 28 30 21 29 27 27 31 32 29 23 24 28 | 7 / 52 | 1,603 |
| n1 | h2 + D-0806's numbers + distinct wares | 30 29 21 29 29 29 33 31 26 27 22 30 | 7 / 55 | 2,192 |

Seed 3's trap (r0 `early3-r0.txt`): weeks 12-33 the roster holds at 12 mercs, every need building at tier 1, Prestige held about equal to in use; each week the dip frees an unstaffed Prestige building's research (Armory, Museum, Colosseum) and the next week re-enables it, while 1,000-2,100 gold sits and recruits are let go; the Smithy's forge opens in week 93 and the pens never. On 3 x 240 it ends at 35 rungs with 19,123 gold (r0); with n1's numbers 53 rungs and 4,602 gold.

### After round n1 (no bench)

Main merged three times on the branch (the UI polish, the Forge building D-0802 / D-0807, the War Room's hard and nightmare upgrades D-0804), and the designer's numbers folded in by the coordinator's word, unbenched: Materials `unknownKinds.material` 2 -> 15 (D-0808; a Material is a rare find by its star now, as a unit, not by its kind), Dormitory rooms [4, 8, 12, 16, 20] -> [4, 8, 12, 15, 17] and cells [2, 4, 8, 12, 16] -> [2, 2, 4, 8, 10] (D-0809; the room and cell steps read their caps from P, so no screen shows the ledger's old "Rooms up to 6" words and no tier-1 cell node appears), the Trader's plain ticket 0.35 -> 0.5 / 0.75 / 1.0 by Market tier 2 / 3 / 4 (D-0811; the stall's line prints this Market's chance). The bench's spend now reads the Forge's pay at the week's resolution. D-0805's Trader-for-tickets habit (40, a hand that would idle, while a room or pen is free and gold covers a ticket) is kept: at 50-100% a week the Trader's ticket is worth more than at 35%, and the habit still yields to every working place. The next bench reads all of this.

## Verdict

1. **The rising Morale cost fits inside the split basket, but only cheaper at every tier.** The split averages its items' tier budgets, so keeping today's tier-2 basket (1.85 WP) and making the step rise needs a tier-4 basket of about 6.2 WP, past what a top home worker makes net of wage late (3.6 to 4.35). itemWp 1 / 1.5 / 3.5 / 7 with durables at full budget gives rising steps (0.014 / 0.017 / 0.020), monotone upkeep and a tier-4 basket of 3.46 WP; it holds every line it touches except the Morale-walled floor (9% against 10%).
2. **Durables at a quarter lowered a basket when switched on**; at full budget none does (D-0806).
3. **The late game levels gold relative to income** (1.5-2.2 weeks held) but income keeps rising, so the hoard grows (4,600 median at 240, one seed 13,500) and half the seed-weeks after 120 hold over 2,000 gold with the goal not short of gold. Late gold goes to upgrades and the Market's goods; no boost, gold level, star-up or Vault is ever bought.
4. **The auto-player now buys a rare ticket when it can house it** and staffs the Trader for tickets; it rarely can (rooms full).
5. Hard's shown odds sit at 49.5-55.7% at weeks 41-80 (inside, near the floor on 12 x 60) and 68.7% after 120: reported, not tuned (D-0804).

## Next

1. **The Prestige flip on seed 3** (both sets, every round): a research of an unstaffed Prestige building disabled and re-enabled each week while the roster sits at 12. Gating the re-enable deadlocks (h1); the next try is the room's price or the dip's choice (free a Prestige building that is staffed last), on 12 x 60.
2. **The late sink.** Boosts, gold levels and star-ups go unbought in 240 weeks while gold idles: their payback rule (`boostPaybackWeeks` 30) or price, or the Guild Vaults (a level saves 14 gold-equivalent a week at weeks 211-240 for 600+ gold and Prestige): the designer's question in D-0800 point 7 stands.
3. **Tiles late:** a third of the production work finds no tile by weeks 211-240; the `tileUnused` habit or the tile price.
4. **Morale-walled under 10%** after the cheaper baskets: if play reads Morale as too easy, the item points or the Morale-per-level table, not the budgets.
5. After the Forge (D-0802) and War Room (D-0804) builds: the forge's aim habit (0% aimed; aiming measured 96-100% with the habit) and hard's odds with the new board.
