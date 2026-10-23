# E-0013 C: the gold economy of the week loop (2026-10-24)

## Question

Which treatment price t, calm price s and recruit price r (each × P, the pay of an on-level 3★ 4-merc win) make losing cost gold without spiralling, and keep picks real choices? Targets: 25-40% of income unspent by week 40 (room for the forge and buildings later), one 4-merc wipe costs 0.6-1.0 P to fix, spiral rate < 5%.

## Setup

`exp/c-economy.mjs`: plain Node, no deps, seeded (mulberry32). No combat sim is run. A quest's outcome comes from part A's tables.

**Outcome model (from A):**
- Base win = A's self-check row for the quest's shape (squad size 1/2/3/4 → S1/S2/M3/L4) and star, retreat variant, interpolated over Lv 1/5/10 by the squad's mean level.
- Win-point shifts:
  - each merc under the quest: A's 3★ under-level penalty for 1 or 2 under (interpolated Lv 5 → 10; 3+ under extrapolated), divided by squad size;
  - each merc 1-2 above: +0.5 × the 1-under penalty / k (placeholder; A has no over-level rows);
  - each injured goer: −4 (placeholder);
  - each breakdown: −10.
- **Effective-win curve:** per shape, A's Lv 5 star rows plus its under-level rows, sorted by win. A shifted win reads off the curve: the retreat share of losses, downs per merc and stress per merc.
- Downs: a wipe injures every goer once. In a win (and in a retreat, see below) each goer is downed with p = (downs/merc − wipe share) / (1 − wipe share).
- Stress per goer = the curve's stress × U[0.5, 1.5].
- Beneath me (D-0105): 3 above, +25 per node and ×1.5 stress; 4+ above, +50 per node and ×2. Nodes: S1/S2 3, M3 5, L4 7.

**Rules used.** Designer-ruled rules cite their decision; the rest are working placeholders and parameters in `PAR`.

| rule | value | source |
|---|---|---|
| board | 3 quests a week, take ≤ 1, reserve ≤ 1 (a new reserve replaces it), unreserved quests expire at week end, a reserved quest at its expiry (1-3 weeks, uniform) | D-0122 |
| quest level | one at the roster's top, median and min level, ±1 jitter, ≥ 1 | brief |
| stars | 15/25/30/20/10% | brief |
| squad size | uniform 1..max; max 2 (wk 1-4), 3 (5-10), 4 (11+) | D-0052 ramp |
| retreat | injures nobody; +15 stress to every goer; downs taken before the retreat still injure (`retreatKeepsDowns=1`, Claude's reading; `=0` tested) | D-0125 + placeholder |
| breakdown at 100 stress | −10 win points, then stress 70 | placeholder (D-0079 unruled) |
| merc week | quest, rest (free, −8 stress), treat (−1 injury, T = t × P(merc Lv)) or calm (−50 stress, S = s × P(merc Lv)) | D-0122, D-0125 |
| XP | wins only; designer curve 1,2,2,3,3,4,5,10,20; quests 0/1/2/3/4+ below the merc pay 1/1/0.5/0.2/0 | D-0105, D-0102 |
| pay | P(L) = 100 × (1 + 0.25(L−1)) × star [0.6, 0.8, 1, 1.3, 1.7] × size [0.35, 0.55, 0.8, 1.0]; retreat 40%, wipe 20% | brief |
| materials | 5/8/12/18/25% by star on a win; L4 (boss) +1 on a win | brief |
| recruit | R = r × P(roster median), Lv 1, one a week | brief |
| start | 4 Lv 1 mercs, 300 gold, 40 weeks, 2000 runs a config | brief |

**Proxy player (`main`):**
- **Squad per quest:** mercs are eligible if stress < 80 and they carry ≤ 1 injury. They are ranked by their gold value on that quest: level fit in win points × pay, minus beneath-me and breakdown risk, minus the stress cost at S/50 per point, with a small tiebreak toward low stress and mercs who still earn XP. Healthy mercs come first; injured ones only fill.
- **Quest:** the one with the best EV = pay × (win + 0.4 retreat + 0.2 wipe) − expected injuries × T − expected stress × S/50. It sits the week out if the best EV ≤ 0.
- **Others:** treat injured mercs if the gold is there (highest level first), then calm those at ≥ 60 stress (highest first). Everyone else rests.
- **Reserve:** the best leftover with EV > 0 that is still alive next week, if it beats the current reserve's EV this week.
- **Recruit:** when the roster < 2 × the week's max squad size and gold ≥ R + 1 P(median).

**Variants:**
- `greedy` takes the highest-pay quest it can field.
- `cautious` takes only ≤ 3★ unless every merc is uninjured and under 60 stress.

**Metrics:**
- **Surplus** = gold at week 40 ÷ (300 + all quest income).
- **Spiral** = runs with 3+ weeks in a row of gold < P(median) and ≥ half the roster injured.
- **Real choice** = weeks where the second-best EV is ≥ 80% of the best.
- **Fix 4-wipe** = 4 treats + 4 calms = 4(t+s) P at the squad's level.

## Commands

```
cd experiments/E-0013-quest-design-board-node-lines-rewards-failure-economy-and-wr/exp
for p in main greedy cautious; do node c-economy.mjs sweep runs=2000 seed0=1 pol=$p > ../raw/c-sweep-$p.txt & done; wait           # the brief's grid: t .08/.12/.18/.25 × s .06/.10/.15 × r .5/1/1.5 (~90 s each)
for p in main greedy cautious; do node c-economy.mjs sweep runs=2000 seed0=1 pol=$p rs=2,3,4 > ../raw/c-sweep2-$p.txt & done; wait  # r extended (r ≤ 1.5 never limited recruiting)
node c-economy.mjs one t=T s=S r=1 runs=1000                          # T .35/.5/.75 × S .15/.25/.4 → raw/c-ext-ts.txt
node c-economy.mjs one t=0.15 s=0.10 r=1 stressScale=X rest=Y runs=1000  # X 1/1.5/2 × Y 0/4/8 → raw/c-ext-stress.txt
node c-economy.mjs one t=0.15 s=0.10 r=1 rosterPerSize=X runs=1000      # X 1.25/1.5/2/3 → raw/c-ext-roster.txt
node c-economy.mjs one t=T s=0.10 r=R bankCapP=B runs=1000 pol=main,greedy   # spend-down stand-in: T .08/.12/.18 × R 1/2/3 × B 2/3 → raw/c-bank-v2.txt
node c-economy.mjs one t=0.12 s=0.10 r=3 runs=1000 pol=main,greedy K=V     # sensitivity, one placeholder at a time → raw/c-sens.txt
node c-economy.mjs one t=0.12 s=0.10 r=3 runs=2000 seed0=100001 pol=main,greedy,cautious [bankCapP=3]   # self-check, fresh seeds
node c-economy.mjs trace t=0.12 s=0.10 r=3 seed=3                          # one run as text, week by week
```

## Results

### Surplus at week 40, % (main / greedy / cautious), seeds 1-2000

| t | s | fix 4-wipe (P) | r 0.5 | r 1 | r 1.5 | r 2 | r 3 | r 4 |
|---|---|---|---|---|---|---|---|---|
| 0.08 | 0.06 | 0.56 | 81 / 73 / 82 | 75 / 67 / 76 | 70 / 62 / 70 | 64 / 55 / 63 | 47 / 36 / 42 | 26 / 20 / 22 |
| 0.08 | 0.10 | 0.72 | 77 / 67 / 78 | 72 / 61 / 72 | 66 / 55 / 67 | 60 / 48 / 59 | 42 / 29 / 37 | 22 / 18 / 20 |
| 0.08 | 0.15 | 0.92 | 73 / 59 / 75 | 68 / 54 / 69 | 62 / 48 / 63 | 56 / 40 / 56 | 36 / 21 / 33 | 19 / 16 / 20 |
| 0.12 | 0.06 | 0.72 | 78 / 67 / 79 | 73 / 61 / 74 | 67 / 56 / 68 | 61 / 48 / 60 | 43 / 29 / 39 | 24 / 18 / 21 |
| **0.12** | **0.10** | **0.88** | 75 / 61 / 76 | 69 / 55 / 70 | 64 / 49 / 65 | 57 / 41 / 56 | **38 / 22 / 34** | 21 / 16 / 20 |
| 0.12 | 0.15 | 1.08 | 71 / 54 / 74 | 66 / 48 / 68 | 61 / 42 / 62 | 54 / 33 / 54 | 33 / 17 / 31 | 19 / 16 / 19 |
| 0.18 | 0.06 | 0.96 | 74 / 58 / 76 | 69 / 52 / 71 | 64 / 46 / 65 | 57 / 38 / 57 | 38 / 20 / 35 | 21 / 15 / 20 |
| 0.18 | 0.10 | 1.12 | 72 / 52 / 74 | 66 / 47 / 68 | 61 / 40 / 62 | 54 / 31 / 54 | 34 / 16 / 31 | 19 / 15 / 19 |
| 0.18 | 0.15 | 1.32 | 69 / 45 / 72 | 64 / 39 / 66 | 58 / 33 / 59 | 51 / 24 / 51 | 30 / 13 / 28 | 18 / 14 / 19 |
| 0.25 | 0.06 | 1.24 | 71 / 48 / 73 | 66 / 42 / 68 | 60 / 35 / 61 | 53 / 26 / 53 | 33 / 14 / 31 | 20 / 14 / 20 |
| 0.25 | 0.10 | 1.40 | 69 / 42 / 72 | 64 / 36 / 66 | 58 / 29 / 59 | 51 / 21 / 51 | 31 / 11 / 29 | 19 / 13 / 19 |
| 0.25 | 0.15 | 1.60 | 68 / 35 / 71 | 63 / 29 / 65 | 57 / 22 / 58 | 49 / 15 / 49 | 28 / 10 / 27 | 18 / 12 / 19 |

### Spiral rate, % (main / greedy / cautious)

| t | s | r 0.5 | r 1 | r 1.5 | r 2 | r 3 | r 4 |
|---|---|---|---|---|---|---|---|
| 0.08 | 0.06 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0.3 / 0 | 0 / 0.1 / 0 |
| 0.08 | 0.10 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0.1 / 0 | 0 / 0.1 / 0 | 0 / 0.1 / 0 | 0 / 0.2 / 0 |
| 0.08 | 0.15 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0.2 / 0 | 0 / 0.1 / 0 | 0.1 / 0.7 / 0 | 0 / 0.8 / 0 |
| 0.12 | 0.06 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0.3 / 0 | 0 / 0.4 / 0 | 0 / 0.7 / 0 | 0.1 / 1.1 / 0 |
| **0.12** | **0.10** | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0.4 / 0 | 0 / 0.5 / 0 | **0 / 1.7 / 0** | 0 / 1.1 / 0 |
| 0.12 | 0.15 | 0 / 0 / 0 | 0 / 0.1 / 0 | 0 / 0.8 / 0 | 0 / 1.0 / 0 | 0 / 2.7 / 0 | 0 / 2.5 / 0 |
| 0.18 | 0.06 | 0 / 0 / 0 | 0 / 0.4 / 0 | 0 / 1.3 / 0 | 0 / 3.0 / 0.1 | 0 / 6.4 / 0 | 0 / 5.3 / 0.1 |
| 0.18 | 0.10 | 0 / 0.1 / 0 | 0 / 0.5 / 0 | 0 / 2.3 / 0 | 0 / 5.0 / 0 | 0.1 / 8.8 / 0.1 | 0.1 / 7.6 / 0.1 |
| 0.18 | 0.15 | 0 / 0.1 / 0 | 0 / 1.5 / 0 | 0.1 / 4.9 / 0 | 0 / 9.3 / 0 | 0.1 / 11.5 / 0 | 0 / 10.8 / 0.1 |
| 0.25 | 0.06 | 0 / 0.9 / 0 | 0 / 3.8 / 0 | 0.1 / 8.6 / 0.1 | 0.5 / 17.3 / 0.1 | 0.4 / 23.3 / 0.3 | 0.5 / 17.1 / 0.7 |
| 0.25 | 0.10 | 0 / 1.2 / 0 | 0 / 5.4 / 0.1 | 0.1 / 14.0 / 0.1 | 0.4 / 22.1 / 0.4 | 0.2 / 26.5 / 0.2 | 0.3 / 21.9 / 0.2 |
| 0.25 | 0.15 | 0 / 2.5 / 0 | 0 / 9.3 / 0 | 0.3 / 19.9 / 0.1 | 0.3 / 31.3 / 0.1 | 0.4 / 31.1 / 0.1 | 0.1 / 22.4 / 0.3 |

Real choice, main: **48-53% of weeks in every config.** Prices barely move it; it only falls (16-35%) at t ≥ 0.35 with s ≥ 0.25, where risky quests stop paying.

### All columns, main, s = 0.10

| t | r | income/wk | spend treat / calm / recruit % | surplus % | roster n @10/20/40 | mean Lv @10/20/40 | benched % | injuries carried/merc | breakdowns/10 wk | fix (P) | spiral % | reserve used / expired % | real choice % | win / ret / wipe % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.08 | 1 | 110 | 21 / 42 / 37 | 72 | 6.0 / 8.0 / 8.0 | 2.4 / 3.3 / 5.0 | 0 | 0.08 | 1.0 | 0.72 | 0 | 24 / 31 | 50 | 77 / 10 / 13 |
| 0.08 | 3 | 106 | 11 / 22 / 67 | 42 | 5.4 / 6.9 / 8.0 | 2.6 / 3.5 / 4.7 | 0 | 0.09 | 1.2 | 0.72 | 0 | 25 / 31 | 50 | 76 / 11 / 14 |
| 0.12 | 0.5 | 109 | 34 / 45 / 21 | 75 | 6.0 / 8.0 / 8.0 | 2.4 / 3.3 / 5.0 | 0 | 0.07 | 0.8 | 0.88 | 0 | 25 / 31 | 51 | 78 / 10 / 12 |
| 0.12 | 1 | 109 | 28 / 37 / 34 | 69 | 6.0 / 8.0 / 8.0 | 2.4 / 3.3 / 5.0 | 0 | 0.07 | 0.8 | 0.88 | 0 | 25 / 31 | 51 | 78 / 10 / 12 |
| 0.12 | 1.5 | 109 | 24 / 32 / 44 | 64 | 6.0 / 8.0 / 8.0 | 2.4 / 3.3 / 5.0 | 0 | 0.07 | 0.8 | 0.88 | 0 | 25 / 31 | 51 | 78 / 10 / 12 |
| 0.12 | 2 | 108 | 21 / 27 / 52 | 57 | 6.0 / 7.9 / 8.0 | 2.4 / 3.3 / 4.9 | 0 | 0.08 | 0.9 | 0.88 | 0 | 25 / 31 | 51 | 78 / 10 / 12 |
| **0.12** | **3** | 105 | 15 / 20 / 65 | **38** | 5.3 / 6.8 / 8.0 | 2.6 / 3.5 / 4.7 | 0 | 0.09 | 1.0 | 0.88 | 0 | 25 / 31 | 50 | 77 / 10 / 13 |
| 0.12 | 4 | 102 | 12 / 16 / 72 | 21 | 4.9 / 5.8 / 7.7 | 2.6 / 3.7 / 4.5 | 0 | 0.10 | 1.2 | 0.88 | 0 | 26 / 32 | 50 | 76 / 11 / 13 |
| 0.18 | 1 | 107 | 36 / 32 / 31 | 66 | 6.0 / 8.0 / 8.0 | 2.4 / 3.3 / 4.9 | 0 | 0.07 | 0.6 | 1.12 | 0 | 24 / 32 | 52 | 79 / 9 / 12 |
| 0.18 | 3 | 102 | 20 / 18 / 63 | 34 | 5.2 / 6.6 / 8.0 | 2.5 / 3.5 / 4.6 | 0 | 0.08 | 0.8 | 1.12 | 0.1 | 25 / 32 | 51 | 78 / 10 / 12 |
| 0.25 | 1 | 104 | 43 / 28 / 30 | 64 | 6.0 / 8.0 / 8.0 | 2.3 / 3.2 / 4.9 | 0 | 0.06 | 0.4 | 1.40 | 0 | 25 / 32 | 52 | 81 / 9 / 10 |
| 0.25 | 3 | 100 | 23 / 16 / 61 | 31 | 5.2 / 6.5 / 7.9 | 2.5 / 3.5 / 4.6 | 0 | 0.07 | 0.6 | 1.40 | 0.2 | 26 / 32 | 51 | 80 / 9 / 11 |

### Probes (runs 1000, main unless named)

| probe | surplus % | notes |
|---|---|---|
| t .35-.75 × s .15-.40, r 1 | 58-70 | Income drops 90 → 37/wk and benched weeks rise to 22%: the player dodges the costs instead of paying them |
| stress ×1.5 / ×2 (t .15, s .10, r 1) | 63 / 59 (rest 8); 58 / 55 (rest 0) | Rest 0/4/8 moves surplus by only 3-4 points; an 8-merc roster rests 5 mercs a week |
| roster target 1.25 / 1.5 / 2 / 3 × max squad | 72 / 71 / 68 / 61 | A smaller roster carries 0.12 injuries/merc against 0.07, and still no spiral |
| spend-down stand-in (bank capped at 2-3 P(median) once the roster is full; the excess goes to "buildings") | 9-13 left | Main spiral 0-0.2% at t ≤ 0.18. Greedy at t .08 / .12 / .18: 0-0.6 / 0.2-3.1 / 4.8-13% |

### EV per star, healthy on-level Lv 5 squad, t .12 s .10 (EV in P, win % in brackets)

| shape | 1★ | 2★ | 3★ | 4★ | 5★ |
|---|---|---|---|---|---|
| S1 | 0.18 (92) | 0.25 (92) | 0.29 (84) | 0.31 (67) | 0.41 (66) |
| S2 | 0.26 (94) | 0.32 (91) | 0.35 (81) | 0.38 (69) | 0.48 (61) |
| M3 | 0.37 (96) | 0.46 (90) | 0.51 (83) | 0.53 (69) | 0.62 (58) |
| L4 | 0.45 (94) | 0.56 (90) | 0.63 (84) | 0.72 (74) | 0.72 (58) |

### Sensitivity at t .12, s .10, r 3 (runs 1000; main / greedy)

| change | surplus % | spiral % | breakdowns/10 wk | win / ret / wipe % (main) |
|---|---|---|---|---|
| none | 38 / 22 | 0 / 1.4 | 1.0 / 5.8 | 77 / 10 / 13 |
| retreat drops its downs (`retreatKeepsDowns=0`) | 39 / 27 | 0.1 / 0.5 | 1.1 / 5.2 | 77 / 10 / 13 |
| injured goer −8 (`injPts=8`) | 38 / 22 | 0 / 1.5 | 1.0 / 6.2 | 77 / 10 / 13 |
| no over-level bonus (`overBonus=0`) | 31 / 19 | 0 / 1.8 | 1.3 / 6.3 | 72 / 12 / 16 |
| stress ×2 (`stressScale=2`) | 24 / 14 | 0 / 5.2 | 1.9 / 16.7 | 79 / 10 / 11 |
| rest −4 | 37 / 21 | 0 / 2.0 | 1.1 / 6.0 | 77 / 10 / 13 |
| breakdown −20 points | 38 / 18 | 0 / 2.6 | 0.8 / 6.3 | 77 / 10 / 13 |
| calm at 50 | 37 / 22 | 0 / 1.2 | 0.9 / 5.5 | 77 / 10 / 13 |
| no level jitter | 38 / 25 | 0 / 1.9 | 1.2 / 5.4 | 77 / 10 / 13 |

## Observations

1. **t and s barely move the surplus.** At r ≤ 1.5, main keeps 57-81% in every config. Even t 0.75 with s 0.4 keeps 58%. The EV player prices the costs in and takes less risk, so higher prices come out of income (110 → 37/wk) rather than out of spending. Loss recovery (treat + calm) takes ≈ 20-25% of income for the sensible player.
   - Why so little: a wipe is 10-13% of quests, injuries run about 5 per 10 weeks on an 8-merc roster, and with 5 mercs resting each week, rest soaks up most stress.
2. **Recruiting is the one sink the player can't dodge, so r sets the surplus.** The roster has to reach 2× squad size.
   - At r ≤ 1.5, the roster grows as fast as the cap allows (6 / 8 / 8 in every config): gold never limits it.
   - At r = 3, it runs 5.3 / 6.8 / 8.0, a few weeks behind the target, so a recruit competes with treatment for gold. Surplus 38%.
   - At r = 4 it lags about 10 weeks and surplus is 21%.
3. **Losing does cost gold.** At the recommendation, a 4-merc wipe costs 0.88 P to fix (0.48 P of it injuries), plus the 0.8 P of pay it didn't earn. At week 20 that is about 143 gold against an income of 105 a week: roughly 1.4 weeks of income, plus most of a quest's pay.
4. **Risk is priced, and the sensible player wins out.**
   - Greedy earns less (96 against 105 a week), spends twice as much on treatment (20 against 10 a week), takes 6 breakdowns per 10 weeks against 1, ends at Lv 4.3 against 4.7, and keeps 22% surplus against 38%.
   - Cautious earns 95 and keeps 34%.
5. **Spirals need greed plus high t.**
   - Main never spirals (≤ 0.5% in every config).
   - Greedy passes 5% from t = 0.18 once r ≥ 2-3, and from t = 0.25 once r ≥ 1-1.5.
   - When the bank is spent down to 2-3 P (the buildings stand-in), greedy reaches 4.8-13% at t 0.18, against 0.2-3.1% at t 0.12.
   - So **t ≤ 0.12** is the safe side once buildings drain the bank.
6. **The bank piles up late.** At the recommendation, gold is 415 at week 10, 500 at week 20 and 1767 at week 40. Once the roster is full (about week 25), only treat and calm drain it (about 24 of 105 a week). Without buildings or the forge by mid-campaign, a wipe stops hurting.
7. **Stars: a healthy on-level squad's EV rises with the star,** and 5★ is best in every shape (L4 4★ ≈ 5★). Main takes a mean 3.35★ against the board's 2.85★.
   - Choice comes from roster state (injuries, stress, levels against the three quest levels) and size, not from the star. Real choice holds at about 50% of weeks whatever the prices.
   - If the designer wants 5★ to be a gamble rather than the default, its pay multiplier 1.7 is the knob. A ×1.5 would put L4 5★ level with 4★ (not run).
8. **Reserve:** about 24 reserves a run, because a leftover beats the current reserve most weeks. 25% are used, 31% expire unused and 40% are replaced. That is about 6 uses in 40 weeks. Time pressure is mild: three fresh quests a week usually beat yesterday's leftover.
9. **No benched weeks** (0-2%): with 4-8 mercs, one quest a week can always be fielded. Benching only appears at very high prices (t ≥ 0.5 with s 0.4), where the player sits out rather than pay.
10. **Placeholders that move the answer:**
    - stress scale (A's per-quest stress at ×2: surplus 24%, greedy spiral 5%, 17 breakdowns per 10 weeks for greedy);
    - the over-level bonus (0: surplus 31%, wipes 16%).
    - The others (injury −4, retreat downs, rest, breakdown size, calm threshold) move surplus ≤ 2 points for main.

## Recommendation

**t = 0.12, s = 0.10, r = 3.**

| piece | value | why |
|---|---|---|
| t, treat one injury | 0.12 × P(merc Lv) | Fix 4-wipe = 0.88 P, inside 0.6-1.0. The highest t that keeps greedy under 5% spiral, even with the bank spent down |
| s, calm 50 stress | 0.10 × P(merc Lv) | Calm costs about as much as treat (DD-like: both sinks matter). s 0.15 with t 0.08 is the alternative if stress relief should be the bigger sink (fix 0.92, surplus 36%) |
| r, a recruit | 3 × P(roster median) | The only lever that reaches the 25-40% target: surplus 38% main, 34% cautious, 22% greedy. Recruiting becomes a real gold decision (the roster lags its target by a few weeks) |

**What depends on placeholders:**
- A's tables (heuristic player, 15% breather, random family);
- the over-level bonus;
- stress per quest (A as measured);
- retreat +15 stress;
- the breakdown rule;
- the proxy's roster target (2× squad).

Also not modelled: no deaths, no buildings or forge yet, no CHA bonus, and levels give no edge beyond A's under-level rows. A DD-like stress rate (×2) would push the surplus to 24% and greedy's spiral to 5%: re-check s if stress gets tuned.

## Self-check: the recommendation on fresh seeds 100001-102000 (n = 2000)

| pol | income/wk | spend treat / calm / recruit % | surplus % | roster n @10/20/40 | mean Lv @10/20/40 | benched % | injuries carried/merc | breakdowns/10 wk | fix (P) | spiral % | reserve used / expired % | real choice % | win / ret / wipe % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| main | 105 | 15 / 20 / 65 | 38 | 5.3 / 6.8 / 8.0 | 2.5 / 3.5 / 4.7 | 0 | 0.09 | 1.1 | 0.88 | 0.0 | 25 / 32 | 50 | 77 / 10 / 13 |
| greedy | 96 | 25 / 21 / 54 | 23 | 5.2 / 6.4 / 7.8 | 2.5 / 3.3 / 4.3 | 0 | 0.22 | 5.8 | 0.88 | 1.7 | 17 / 36 | 51 | 59 / 18 / 24 |
| cautious | 95 | 12 / 18 / 70 | 34 | 5.2 / 6.5 / 8.0 | 2.6 / 3.6 / 4.7 | 2 | 0.07 | 0.5 | 0.88 | 0.1 | 26 / 34 | 50 | 82 / 8 / 10 |
| main, bank spent down to 3 P | 101 | 14 / 19 / 67 | 13 (19% to "buildings") | 4.8 / 6.0 / 8.0 | 2.6 / 3.6 / 4.5 | 0 | 0.10 | 1.2 | 0.88 | 0.1 | 26 / 32 | 50 | 76 / 11 / 13 |
| greedy, bank spent down to 3 P | 92 | 26 / 20 / 54 | 13 (8%) | 4.8 / 5.7 / 7.5 | 2.6 / 3.4 / 4.2 | 1 | 0.26 | 6.2 | 0.88 | 2.1 | 17 / 37 | 49 | 58 / 18 / 24 |
| cautious, bank spent down to 3 P | 92 | 12 / 17 / 71 | 14 (14%) | 4.7 / 5.7 / 7.9 | 2.8 / 3.8 / 4.6 | 3 | 0.08 | 0.6 | 0.88 | 0.1 | 26 / 35 | 49 | 81 / 8 / 11 |

**Verdict of the self-check:** it holds. The fresh seeds match seeds 1-2000 within 1 point on every column (main surplus 38 both times, greedy 23 against 22, spiral 0 / 1.7 / 0.1). Main max level at week 40 is 7.1, with about 12 materials per 40 weeks.
