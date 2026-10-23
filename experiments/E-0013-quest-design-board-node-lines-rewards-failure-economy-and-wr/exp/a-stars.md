# E-0013 A: what a quest's stars do to its threat budget (2026-10-24)

## Question

Which quest-budget multiplier m should each quest star (1★ to 5★) set, so that an on-level squad wins about 97 / 92 / 85 / 75 / 62% of quests, with no retreat? Does one star → m mapping hold across quest shapes (set by squad size) and levels, or does it need a term per shape? What do the injuries (downs), stress and a retreat rule look like along the way? Do individual foes' stars (D-0116) rise as m rises?

## Setup

- **Sim:** the E-0012 sim, imported unchanged (`exp/a-stars.mjs` imports `../E-0012-…/sim/*.mjs`; no E-0012 file edited, no module copied).
- **Rules:** the files' defaults, which are the decided round-3 rules plus the decided DD-aligned math of D-0115: flat foe hit 0.22 × merc HP, hpSlope 0.015, hpClass, a boss of 1.5 packs at bossDmg 0.8, healCap 0.15, the 15% breather (restHeal) between fights, and riders and heals per D-0121.
  - **Not `lab.mjs math=dd`.** That flag applies `enemies.DD_MATH`, the *uncalibrated* orientation preset: a 2-pack boss, hpSlope 0.025, healCap 0.2. D-0115 rejected the 2-pack boss, and SCHEMA calls the preset "uncalibrated". Q1 calibrated the DD shape and made it the default, and Q2 and Q3 ran on that default.
- **Policy:** heuristic. Rollout is run on a small subset (below).
- **Squads:** the designed squad (the best 4 of 12 recruits). For k < 4 mercs, the best ordered k-subset by teamScore (Q2's kSquad).
- **Encounters (D-0119):**
  - the bestiary roster (6 designs per family), 1 family per quest, drawn at random;
  - memory 2;
  - kits fixed;
  - foes 1★ unless the builder spends budget on stars.

**Quest shapes.** F is a fight, C a check node. ??? counts as a check.

| shape | squad | nodes | fights | base budget (m = 1) |
|---|---|---|---|---|
| S1 | 1 merc | F C F | solo, solo | 0.5 = budgetFor(1). D-0119: a squad of 1 faces 1 foe (bodies 1) |
| S2 | 2 mercs | F C F | hall, hall | 1.77 = 1.25 × budgetFor(2) (D-0119) |
| M3 | 3 mercs | F C F C F | hall, hall, room | 2.83 = 4·(3/4)^1.2. This is q2-verify's fit, which gives ×1.25 of the Lanchester budget at k = 2. The sim's own `mercs=k` (Lanchester, 2.60) is known to under-budget small squads |
| L4 | 4 mercs | F C F C F F B | hall, hall, hall, room, boss | 4 |

**How each fight is built:**
- **Hall:** 0.85 × base, 3 bodies. **Room:** 1.0 × base, free fill up to 4 ranks. **Solo:** 1 body.
- **m multiplies every fight's budget.** On the boss, m sets boss HP × √m and boss damage × √m (threat ∝ HP × damage), and the escort budget × m.
- **Boss:** the D-0117 frame plus the crew rule, the only rule that is "in". The crew's HP pays the escort budget.

**Builder wrapper.** This is a local rule, needed because a fixed body count caps what a budget can buy:
- Each fight kind tries shapes in order: hall [3 bodies, free, 2, 1]; room [free, 4, 3, 2].
- It takes the first shape that spends 90-109% of the budget, else the one closest to the budget.
- Without the wrapper, a free-fill room at m = 1.5 spends only 78% of its budget: it runs out of ranks, and with stars = 1, free fill never buys stars. With the wrapper, a fixed body count lets stars spend the rest, as D-0116 says.

**Check node:**
- 50% pass.
- 50% fail: one random merc loses 10% of max HP, never going below 1.
- It comes after the breather of the fight before it.

**Retreat variant.** Before each fight after the first, the squad retreats if any merc has been downed in this quest, or if the squad's mean HP share is under 35%. It is computed on the same runs. That is exact, because play is identical up to the retreat decision.

**Seeds.** Quest s = seed0+1 … seed0+n. The quest rng is s·1009 + L·13, as in lab.mjs. Squad seed s, fight rng s·7919 + i, check rng s·104729 + 5. Cells are paired across m, sharing squads, fight rng and checks; only the packs differ.

**What is counted:**
- win / wipe (a lost fight; a wipe in the sim is a loss of the quest);
- downs per merc per quest (each down is 1 injury, D-0024; a wipe's final downs count);
- the share of mercs with at least 1 down;
- stress per merc at the end;
- fights reached;
- fill (pack threat ÷ budget);
- mean foe star, foes at 3★ or more, mods per foe;
- regular-fight HP lost;
- boss win when reached.

## Commands

```
cd experiments/E-0013-…/exp
node a-stars.mjs sweep n=1000                                                   # 4 shapes × m 0.7-1.5 × Lv 1/5/10, seeds 20001-21000 (~10 min, 4 cores)
node a-stars.mjs sweep n=1000 shapes=S1 ms=2,2.5,3,4,5,6                       # small shapes never got hard in 0.7-1.5: extended m
node a-stars.mjs sweep n=1000 shapes=S2,M3 ms=1.75,2,2.25,2.5,3
node a-stars.mjs map n=1000 seed0=40000 'map=S1:2.31,S2:1.53,M3:1.2,L4:0.74;S1:2.55,S2:1.68,M3:1.32,L4:0.82;S1:2.8,S2:1.85,M3:1.45,L4:0.9;S1:3.08,S2:2.04,M3:1.6,L4:0.99;S1:3.39,S2:2.24,M3:1.75,L4:1.09'   # self-check, fresh seeds
node a-stars.mjs map n=1000 seed0=40000 'map=S1:2.8,S2:1.85,M3:1.45,L4:0.9' offs=-1,-2                  # 3★ with squads 1 and 2 levels under
node a-stars.mjs map n=150 seed0=40000 lvls=5 pol=rollout 'map=M3:1.45,L4:0.9;M3:1.75,L4:1.09'           # rollout subset (+ the same with pol=heuristic, paired)
node a-stars.mjs cell '{"shape":"L4","L":5,"m":0.9,"n":1000,"seed0":40000,"pol":"heuristic","noCheck":true}'   # probes: noCheck / noBoss (also M3 noCheck, L4 noBoss at m 1.45)
node a-stars.mjs compact shapes=L4 ms=0.7,0.8,0.9,1,1.1,1.2,1.35,1.5            # the compact tables below (reads the cache in raw/a-cache/)
```

Raw output: `raw/a-sweep.txt`, `raw/a-ext-*.txt`, `raw/a-selfcheck.txt`, `raw/a-off.txt` and `raw/a-rollout*.txt` hold the full per-level tables. `raw/a-cache/` holds the cells as JSON.

## Results: sweep (heuristic, on-level, n = 1000 per cell, ± about 3 at 50-80% and about 1-2 above 90)

Win % is given at each level. The other columns are at Lv 5; Lv 1 and Lv 10 sit within about 3 points of Lv 5 on every column except stress, which grows with level. "Retreat" is the variant's win / retreat / wipe split.

### L4: 4 mercs, 3 halls + room + crew boss

| m | win % Lv 1 / 5 / 10 | wipe % | downs/merc | mercs ≥1 down % | stress/merc | fights reached | retreat win / ret / wipe % | foe ★ mean | foes ≥3★ % | mods/foe | reg HP lost % | boss win % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.7 | 98 / 97 / 97 | 3 | 0.05 | 5 | 10 | 5.00 | 97 / 1 / 3 | 1.19 | 2 | 0.08 | 9 | 97 |
| 0.8 | 95 / 95 / 93 | 5 | 0.09 | 8 | 15 | 5.00 | 93 / 2 / 5 | 1.18 | 0 | 0.03 | 10 | 95 |
| 0.9 | 87 / 84 / 85 | 16 | 0.22 | 21 | 22 | 5.00 | 82 / 5 / 14 | 1.26 | 1 | 0.01 | 13 | 84 |
| 1.0 | 74 / 72 / 73 | 28 | 0.37 | 34 | 29 | 5.00 | 68 / 10 / 22 | 1.45 | 4 | 0.04 | 14 | 72 |
| 1.1 | 65 / 63 / 62 | 37 | 0.48 | 43 | 36 | 4.99 | 57 / 17 / 26 | 1.61 | 11 | 0.12 | 16 | 64 |
| 1.2 | 53 / 51 / 48 | 49 | 0.63 | 55 | 44 | 4.97 | 44 / 27 / 30 | 1.80 | 20 | 0.24 | 18 | 53 |
| 1.35 | 38 / 35 / 33 | 65 | 0.84 | 70 | 56 | 4.91 | 28 / 39 / 33 | 2.07 | 31 | 0.41 | 21 | 38 |
| 1.5 | 25 / 22 / 23 | 78 | 0.98 | 81 | 63 | 4.83 | 18 / 44 / 39 | 2.47 | 46 | 0.71 | 23 | 26 |

### M3: 3 mercs, hall + hall + room, no boss

| m | win % Lv 1 / 5 / 10 | wipe % | downs/merc | mercs ≥1 down % | stress/merc | fights reached | retreat win / ret / wipe % | foe ★ mean | foes ≥3★ % | mods/foe | reg HP lost % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.7 | 100 / 100 / 100 | 0 | 0.00 | 0 | 2 | 3.00 | 100 / 0 / 0 | 1.31 | 4 | 0.04 | 8 |
| 0.9 | 100 / 100 / 100 | 0 | 0.01 | 1 | 6 | 3.00 | 99 / 1 / 0 | 1.18 | 5 | 0.10 | 14 |
| 1.0 | 98 / 100 / 99 | 0 | 0.02 | 2 | 8 | 3.00 | 99 / 1 / 0 | 1.17 | 1 | 0.05 | 17 |
| 1.1 | 98 / 99 / 99 | 1 | 0.04 | 4 | 11 | 3.00 | 97 / 2 / 1 | 1.10 | 0 | 0.01 | 19 |
| 1.2 | 96 / 98 / 97 | 2 | 0.06 | 6 | 12 | 3.00 | 96 / 2 / 2 | 1.19 | 0 | 0.00 | 21 |
| 1.35 | 91 / 92 / 91 | 9 | 0.16 | 15 | 19 | 3.00 | 88 / 6 / 7 | 1.30 | 2 | 0.02 | 25 |
| 1.5 | 83 / 84 / 83 | 16 | 0.27 | 25 | 24 | 2.98 | 79 / 9 / 12 | 1.49 | 7 | 0.08 | 29 |
| 1.75 | 64 / 62 / 63 | 38 | 0.52 | 47 | 35 | 2.90 | 55 / 20 / 25 | 1.82 | 22 | 0.27 | 34 |
| 2.0 | 54 / 53 / 49 | 47 | 0.64 | 56 | 41 | 2.81 | 44 / 28 / 28 | 2.33 | 40 | 0.55 | 37 |
| 2.5 | 37 / 36 / 35 | 64 | 0.79 | 71 | 50 | 2.57 | 29 / 32 / 39 | 3.20 | 73 | 1.30 | 42 |
| 3.0 | 26 / 27 / 26 | 73 | 0.86 | 78 | 55 | 2.39 | 20 / 33 / 47 | 3.89 | 93 | 1.95 | 46 |

### S2: 2 mercs, hall + hall

| m | win % Lv 1 / 5 / 10 | wipe % | downs/merc | mercs ≥1 down % | stress/merc | retreat win / ret / wipe % | foe ★ mean | foes ≥3★ % | reg HP lost % |
|---|---|---|---|---|---|---|---|---|---|
| 0.7 | 100 / 100 / 100 | 0 | 0.00 | 0 | 1 | 100 / 0 / 0 | 1.31 | 15 | 5 |
| 1.0 | 100 / 100 / 100 | 0 | 0.00 | 0 | 2 | 100 / 0 / 0 | 1.17 | 0 | 14 |
| 1.35 | 99 / 100 / 100 | 0 | 0.00 | 0 | 5 | 100 / 0 / 0 | 1.61 | 13 | 18 |
| 1.5 | 95 / 96 / 96 | 4 | 0.08 | 8 | 9 | 94 / 2 / 3 | 1.41 | 11 | 28 |
| 1.75 | 92 / 93 / 94 | 7 | 0.12 | 12 | 17 | 90 / 4 / 6 | 1.15 | 1 | 34 |
| 2.0 | 76 / 71 / 72 | 29 | 0.37 | 36 | 23 | 69 / 8 / 23 | 1.28 | 1 | 43 |
| 2.25 | 67 / 62 / 61 | 38 | 0.47 | 44 | 27 | 58 / 14 / 28 | 1.56 | 3 | 47 |
| 2.5 | 53 / 50 / 52 | 50 | 0.60 | 56 | 30 | 45 / 18 / 37 | 1.78 | 16 | 52 |
| 3.0 | 33 / 27 / 28 | 74 | 0.81 | 77 | 36 | 24 / 20 / 56 | 2.08 | 31 | 61 |

At m 0.7-0.9, fill is only 72-77%: with 2 mercs a hall can't buy 3 bodies, so it falls back to 1-2 foes.

### S1: 1 merc, solo + solo

| m | win % Lv 1 / 5 / 10 | wipe % | downs/merc | stress/merc | retreat win / ret / wipe % | fill % | foe ★ mean | foes ≥3★ % | reg HP lost % |
|---|---|---|---|---|---|---|---|---|---|
| 0.7-1.5 | 99 / 99 / 99 | 1 | 0.01 | 3 | 99 / 0 / 1 | 201 → 94 | 1.00 | 0 | 15 |
| 2.0 | 98 / 98 / 98 | 2 | 0.01 | 3 | 98 / 1 / 1 | 75 | 1.20 | 0 | 16 |
| 2.5 | 97 / 95 / 96 | 5 | 0.04 | 5 | 92 / 5 / 3 | 72 | 1.41 | 20 | 24 |
| 3.0 | 77 / 71 / 72 | 29 | 0.26 | 13 | 65 / 18 / 17 | 85 | 1.76 | 18 | 38 |
| 4.0 | 66 / 61 / 61 | 39 | 0.35 | 16 | 53 / 24 / 23 | 77 | 2.39 | 37 | 42 |
| 5.0 | 39 / 37 / 36 | 63 | 0.58 | 24 | 28 / 30 / 43 | 82 | 2.04 | 39 | 54 |
| 6.0 | 33 / 30 / 32 | 71 | 0.65 | 26 | 24 / 26 / 50 | 83 | 2.72 | 39 | 55 |

## Observations

1. **Levels don't matter, shapes do.** At a given m, win % at Lv 1, 5 and 10 agree within about 3 points in every shape; Lv 10 is the lowest by 1-4 points for L4 at m ≥ 1. One m per star and shape therefore works at every level. The shapes, though, sit far apart. At m = 1, L4 wins 73%, while M3, S2 and S1 win 99-100%.
2. **Why the shapes differ: the boss carries the risk.** L4's regular fights cost 9-16% squad HP each, and win % tracks boss win almost exactly (quest win ≈ boss win when reached). M3, S2 and S1 have no boss. They only get dangerous when every fight is big: at their 3★ m, a regular fight costs 27-38% of squad HP, against L4's 12%. Short quests buy their risk with **bigger fights**, and S1/S2 fights at 4-5★ cost 37-47%, past the 15-35% band of D-0115.
3. **The star ladder is the same in every shape: about ×1.1 budget per star.** Taking each shape's 3★ m as its base, the m that hits each target is about 0.78-0.83 / 0.91-0.95 / 1 / 1.07-1.10 / 1.21-1.22 × the base, for L4, M3 and S2 alike. That is close to 1.1^(★−3).
4. **S1 is lumpy, because it is one foe.**
   - Under m 2, its budget is below the cheapest foe: a fixed 1★ cheap foe, 99% win, flat. This is the sim's budgetFor(1) = 0.5, against a cheapest single foe of about 0.7.
   - Above m 2, win % moves in steps as the single foe's role or star flips, with a cliff between m 2.8 (92-95%) and m 3.0 (71-77%). No m gives 85%.
5. **Foe stars rise with m only once bodies run out.**
   - L4 halls are fixed at 3 bodies, and rooms fill 4 ranks by m ≈ 1. Up to m 1.0, the extra budget buys heavier roles: mean foe ★ is 1.2-1.45 and ≤ 4% of foes are 3★+.
   - From m 1.1, the budget goes to stars: m 1.2 has 20% of foes at 3★+ (0.24 mods per foe); m 1.5 has 46% (0.71 mods).
   - M3 does the same from m 1.75 (22%) to m 3 (93%, about 2 mods per foe).
   - So **quest 1-3★ show mostly as more or heavier foes, and quest 4-5★ show as starred, modded foes.** In L4, a 5★ quest has about 10% 3★+ foes; in M3, 22%.
   - At small budgets, the star count is not monotonic: a 3-body hall at m 0.7-0.8 often stars cheap roles to fill.
6. **Injuries and stress.** On-level downs per merc per quest rise from about 0.05 at 97% win to about 0.45 at 62% win, a ratio that is about the same in every shape. Mercs with ≥1 down go from 5% to 42%. Most downs in a loss are the final wipe. Stress at the end runs about 10 → 35 per merc in L4, and less in short quests.
7. **Retreat** (rule: any down so far, or mean HP < 35%):
   - It turns about a quarter to a third of wipes into retreats, and costs 2-6 win points, because some retreating squads would have won.
   - It cuts downs per merc by 10-30%.
   - At L4 3★ (m 0.9): 82 / 5 / 14 against 84 / – / 16. At 5★ (m 1.1): 57 / 17 / 26 against 63 / – / 37.
   - In L4 the last check is before the boss, so it mostly catches squads that lost a merc in the halls.
   - The rule is blunt. "Any down" fires on a single down even when the squad is fine.

## Recommendation

**One star ladder × one base per shape:** m = base(shape) × 1.1^(★ − 3).

| shape | base (3★ m) | 1★ | 2★ | 3★ | 4★ | 5★ | 3★ budget per regular fight |
|---|---|---|---|---|---|---|---|
| L4 (4 mercs, boss) | 0.90 | 0.74 | 0.82 | 0.90 | 0.99 | 1.09 | hall 3.06, room 3.6 |
| M3 (3 mercs) | 1.45 | 1.20 | 1.32 | 1.45 | 1.60 | 1.75 | hall 3.5, room 4.1 |
| S2 (2 mercs) | 1.85 | 1.53 | 1.68 | 1.85 | 2.04 | 2.24 | hall 2.8 |
| S1 (1 merc) | own table | 2.4 | 2.6 | 2.8 | 3.0 | 4.0 | solo 1.4 |

Per-shape terms are needed. The ladder (×1.1 per star) is shared, but the base differs by ×2 from L4 to S2. The reason is the boss, not squad size. Probe on fresh seeds at Lv 5: L4 without its boss wins 99.8% at m 0.9 and 91% at m 1.45, close to M3's 87% at 1.45. So the per-shape term is better stated as **"a quest with a boss: base 0.9; a quest without one: its fights × 1.45-1.85 (more mercs, fewer fights → lower)."** S1 can't take the ladder smoothly. Either give a 1-merc quest its own small star table, keyed on the single foe's star and role and not on budget, or accept steps.

## Self-check: the recommended mapping on fresh seeds 40001-41000 (n = 1000 per cell, heuristic, on-level)

| shape | ★ | m | win % Lv 1 / 5 / 10 | target | Lv 5: wipe % | downs/merc | mercs ≥1 down % | stress/merc | retreat win / ret / wipe % | foe ★ mean | foes ≥3★ % | reg HP lost % | boss win % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L4 | 1 | 0.74 | 95 / 96 / 94 | 97 | 4 | 0.07 | 7 | 12 | 94 / 2 / 4 | 1.12 | 2 | 9 | 96 |
| L4 | 2 | 0.82 | 93 / 92 / 90 | 92 | 8 | 0.12 | 11 | 16 | 90 / 3 / 7 | 1.18 | 1 | 11 | 92 |
| L4 | 3 | 0.90 | 87 / 87 / 83 | 85 | 13 | 0.20 | 19 | 21 | 84 / 5 / 11 | 1.25 | 1 | 12 | 87 |
| L4 | 4 | 0.99 | 79 / 78 / 73 | 75 | 22 | 0.29 | 28 | 26 | 74 / 9 / 17 | 1.42 | 3 | 14 | 79 |
| L4 | 5 | 1.09 | 67 / 65 / 64 | 62 | 35 | 0.46 | 42 | 35 | 58 / 18 / 25 | 1.59 | 10 | 16 | 66 |
| M3 | 1 | 1.20 | 97 / 98 / 98 | 97 | 2 | 0.06 | 6 | 12 | 96 / 3 / 2 | 1.19 | 0 | 21 | - |
| M3 | 2 | 1.32 | 92 / 94 / 93 | 92 | 7 | 0.14 | 13 | 16 | 90 / 5 / 5 | 1.24 | 2 | 24 | - |
| M3 | 3 | 1.45 | 85 / 87 / 87 | 85 | 13 | 0.21 | 20 | 21 | 83 / 8 / 9 | 1.44 | 5 | 27 | - |
| M3 | 4 | 1.60 | 74 / 75 / 74 | 75 | 25 | 0.36 | 33 | 28 | 69 / 14 / 17 | 1.64 | 13 | 31 | - |
| M3 | 5 | 1.75 | 62 / 67 / 62 | 62 | 34 | 0.47 | 42 | 34 | 58 / 20 / 22 | 1.83 | 22 | 34 | - |
| S2 | 1 | 1.53 | 94 / 96 / 96 | 97 | 4 | 0.09 | 8 | 10 | 94 / 3 / 3 | 1.33 | 9 | 28 | - |
| S2 | 2 | 1.68 | 92 / 94 / 95 | 92 | 6 | 0.12 | 12 | 15 | 91 / 4 / 6 | 1.10 | 1 | 34 | - |
| S2 | 3 | 1.85 | 83 / 85 / 86 | 85 | 15 | 0.22 | 21 | 19 | 81 / 8 / 11 | 1.21 | 0 | 38 | - |
| S2 | 4 | 2.04 | 73 / 72 / 75 | 75 | 28 | 0.36 | 34 | 23 | 69 / 10 / 22 | 1.31 | 2 | 43 | - |
| S2 | 5 | 2.24 | 66 / 66 / 64 | 62 | 34 | 0.44 | 41 | 26 | 61 / 14 / 25 | 1.55 | 3 | 47 | - |
| S1 | 1 | 2.31 | 97 / 95 / 95 | 97 | 5 | 0.04 | 4 | 5 | 92 / 5 / 4 | 1.39 | 19 | 24 | - |
| S1 | 2 | 2.55 | 98 / 96 / 95 | 92 | 4 | 0.04 | 4 | 5 | 92 / 5 / 3 | 1.39 | 19 | 23 | - |
| S1 | 3 | 2.80 | 95 / 92 / 92 | 85 | 9 | 0.06 | 6 | 6 | 84 / 10 / 6 | 1.81 | 20 | 28 | - |
| S1 | 4 | 3.08 | 76 / 73 / 74 | 75 | 28 | 0.24 | 24 | 11 | 67 / 19 / 15 | 1.74 | 17 | 37 | - |
| S1 | 5 | 3.39 | 74 / 71 / 72 | 62 | 29 | 0.26 | 26 | 11 | 66 / 19 / 16 | 1.91 | 18 | 38 | - |

**Verdict of the self-check:**
- **L4, M3 and S2 hold**, every cell within about ±3-4 of its target. The worst misses: L4 1★ at 94-96 (0.70 gives 97), L4 5★ at 64-67 (about 1.12 would give 62), and S2 1★ at 94-96.
- L4 Lv 10 runs 3-5 points under Lv 1/5 at 3-4★.
- **S1 fails the ladder,** as predicted (1★ ≈ 2★, 3★ too easy, 4★ ≈ 5★). This S1 row used the ladder values 2.31-3.39, so the S1 "own table" above (2.4 / 2.6 / 2.8 / 3.0 / 4.0) is read off the sweep and is not verified. Its 3★ sits on the cliff.

## Squads below quest level (3★ m, fresh seeds, n = 1000)

| shape | on-level Lv 5 / 10 | 1 under Lv 5 / 10 | 2 under Lv 5 / 10 |
|---|---|---|---|
| L4 (0.9) | 87 / 83 | 64 / 73 | 31 / 56 |
| M3 (1.45) | 87 / 87 | 78 / 77 | 51 / 69 |
| S2 (1.85) | 85 / 86 | 72 / 79 | 53 / 67 |
| S1 (2.8) | 92 / 92 | 87 / 89 | 76 / 82 |

A level under costs about 10-25 points at Lv 5, and about as much as 2 stars. At Lv 10 it costs less, because late merc levels are worth only ×1.09 power (D-0115's known T6 miss). Under-level squads take more injuries: L4 at 2 under has 0.86 downs per merc at Lv 5.

## Rollout subset (Lv 5, n = 150, paired with heuristic on the same seeds)

| shape | ★ | m | heuristic win % | rollout win % | Δ (paired) | rollout downs/merc (heur) | rollout retreat win / ret / wipe % | rollout boss win % |
|---|---|---|---|---|---|---|---|---|
| M3 | 3 | 1.45 | 87 ±5 | 92 ±4 | +5 | 0.16 (0.22) | 88 / 4 / 8 | - |
| M3 | 5 | 1.75 | 61 ±8 | 68 ±7 | +7 | 0.45 (0.55) | 62 / 18 / 20 | - |
| L4 | 3 | 0.90 | 86 ±6 | 96 ±3 | +10 | 0.08 (0.21) | 94 / 3 / 3 | 96 |
| L4 | 5 | 1.09 | 65 ±8 | 85 ±6 | **+20** | 0.23 (0.46) | 78 / 12 / 10 | 86 |

**Skill pays most on boss quests.** The rollout player gains +10 to +20 on L4, against +5 to +7 on M3: it reads the telegraphs and kills the crew (D-0117). So for a skilled player, the L4 ladder compresses, to 96% at 3★ and 85% at 5★. Star odds on boss quests depend on skill more than star odds on boss-less quests do. That is DD-like and probably fine: stars price risk for the average player. But the top of the ladder (5★) needs a bigger step on boss quests if skilled players are to feel it.

## Caveats

- The **check node** is a stand-in (50/50, −10% HP on one merc). Measured against no checks (fresh seeds, Lv 5, 3★): L4 87 → 87, M3 87 → 89. So it barely matters at this size, and the real check design decides whether checks matter.
- **Base budgets for 3 mercs and for the boss scaling are Claude's picks:** 4·(k/4)^1.2, and √m on boss HP and damage with escorts × m. The ladder result does not depend on them: the shape base absorbs them.
- **Foe family is random per quest.** Q2 found family alone moves quest odds by about 20 points. A shown family (D-0119) will spread a star's real odds around these means unless the per-family factor lands.
- **The breather is 15%** (sim placeholder, not ruled). Q2-verify showed that the hall count and the risk shift strongly with it. This run did not test m under a smaller breather. Expect every base to fall if the breather shrinks.
- The heuristic plays decently, but it is not a skilled player. Rollout shows the size of the skill gap above.
- n = 1000 per cell gives ± about 3 at 60-85%. The self-check deviations are at that noise level.
