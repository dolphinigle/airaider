# E-0013 C2: pricing the whole gold system (2026-10-24)

## Question

`exp/c2-spec.md` fixes the structure of the gold system: quests with prestige-gated stars and lengths, value-budget rewards (tickets + gold), recruit and material tickets, fees after a pull, the merchant, buildings with slots and levels, the Training Hall, and Company Prestige. What number does each `?` need so that the sim meets the spec's targets? Where does the structure itself break?

The targets, from the spec:
- Losing is painful: a 4-merc Long wipe costs ≥ 1.5 weeks of income to fix.
- Spirals stay under 3% for a sensible player and under 10% for a greedy one.
- No idle bank: under about 3 weeks of income once the roster is full.
- Prestige pacing: Tier III at weeks 8–12, Tier V at 20–25, Tier X at 60–80. Each tier takes a few weeks of saving, not one quest.
- Hiring is the main early sink. Roster growth trails the bed cap a little.
- Recovery takes 30–50% of mid-game spend.
- 5★ is a gamble. The reserve bites.

## Setup

`exp/c2-economy.mjs` is plain Node with no deps and a seeded RNG (mulberry32). It runs 80 weeks × 1000 runs per config, for three players: sensible (`main`), greedy and cautious. It extends `exp/c-economy.mjs`:
- **Copied unchanged from C:** the outcome model. That is A's win/retreat/wipe, downs and stress tables by shape, star and level, the under-level penalty, the effective-win curve, beneath-me stress (D-0105), breakdowns at 100 stress, rest −8, and XP on wins only with the designer's curve.
- **New in C2:** everything in the spec.

`exp/c2-search.mjs` is a random search over the prices, scored against the targets. It was used only to find the region. Every reported number below comes from c2-economy runs at 1000 runs per config.

### Rules from the spec (as built)

| piece | rule |
|---|---|
| unit | P(L) = 100 × (1 + 0.25(L−1)) = an on-level 3★ Medium at level L |
| star odds by tier | I–II 70/30/0/0/0 · III–IV 50/35/15/0/0 · V–VI 35/35/22/8/0 · VII–VIII 25/32/25/13/5 · IX+ 20/30/27/15/8 |
| squad cap by tier | I: 2 · II: 3 · III+: 4. Board quests never exceed it |
| length menu | 1–2 mercs Short; 3 Short or Medium; 4 Medium or Long. Long needs Lv ≥ 4 or ★ ≥ 3. Chance of the longer option = 0.3 + 0.06(L−1) + 0.1(★−1), clamped to 0.05–0.9 |
| A's shape per quest | Short ≈ S1 (1 merc) or S2 (2–3 mercs); Medium ≈ M3; Long ≈ L4 (boss) |
| value | V = P(L) × star [0.6, 0.8, 1, 1.25, 1.5] × length [Short, Medium, Long] |
| reward split | the drops are rolled when the quest is made and shown on the card; gold = V − ticket values |
| outcomes | win: all of V. Retreat: gold × share cleared, +20 stress per goer, no injury from the retreat itself (D-0125). Wipe: 20% of the gold found so far (D-0126), and an injury on every goer |
| tickets | recruit R(s) = r0 × g^(2(s−1)); material M(s, L) = m0 × P(L) × g^(2(s−1)); "at least s★" in ½★ steps |
| after the pull | hire H = h × P(median roster Lv) × g^(2(star−1)); material buy B = b × M |
| merchant | 4 items +2 per level, restocked weekly; price = value × k; recruit tickets up to 2★, materials up to 1.5★, each cap +½★ at Tier V and again at Tier VIII |
| buildings | Barracks 6 beds +2/level (max 5). Infirmary 2 beds +1 (max 4). Tavern 2 seats +1 (max 4). Merchant (max 4). Forge gear ≤ Lv 3, +2/level (max 5). Mine (max 4). Level k costs c × P(company Lv) × 1.8^(k−1). Level caps by tier: I 1, III 2, V 3, VII 4, IX 5 |
| week actions | quest, rest, Infirmary (−1 injury, t × P(merc Lv)) or Tavern (−50 stress, s × P(merc Lv)) (D-0129). Level-ups take no week |
| Training Hall | a level-up costs u × P(new Lv), paid when the XP is there. Unpaid XP banks |
| Prestige | tier k costs p0 × P(top merc Lv) × growth^(k−2) and needs its deed. Deeds are the spec's table: finish 3; win a 3-merc Medium; beat a boss; boss at Lv 5; win a 4★; boss at Lv 7; win a 5★; boss at Lv 9; 5★ Long at Lv 10 |

### Assumptions beyond the spec (Claude's; each one is a PAR key)

1. **Merc star and gear move the odds.** The spec gives merc stars no combat effect, so the sim needs a stand-in. Each merc adds +2 win points per ★ above 2★, and gear adds +3 per tier; both are divided by squad size, so the squad gets the mean. Full T4 gear on the squad = +12 points.
2. **Forge stand-in.** Equipment design will replace this. Gear tiers 1–4 sit at gear levels 1/3/5/7. A tier needs the merc at that level and the Forge able to make it, so T3 needs Forge Lv 2 and T4 needs Forge Lv 3. Only the active squad (the top `cap` mercs by level) gets gear, one piece per tier. Forging costs f × P(1) × {1, 2.3, 4, 8}, which equals f × P(gear Lv) × {1, 1.53, 2, 3.2}, and consumes one bought material. The material's star doesn't matter.
3. **Drops.** A non-boss ticket drops with chance Short 0.20 / Medium 0.35 / Long 0.30 (on top of the boss ticket), +0.05 per ★ above 1. 45% are recruit tickets, 55% material. The ticket floor is star − 1 + {0, ½, 1} by length, clamped to 1–5★, so a 5★ Long gives a 5★ ticket. Tickets are capped at 75% of V: the highest ticket steps down ½★ until they fit. A pull lands on the floor 60% of the time, +½★ 25%, +1★ 10%, +1½★ 5%.
4. **Retreat and wipe pay.** Share cleared ~ U[0.2, 0.8]. On a retreat, a non-boss ticket is kept with that probability. A wipe keeps no tickets.
5. **R(s) is in flat gold** (r0 = 20 = 0.2 P(1)), as the spec writes it. Recruits arrive at Lv 1.
6. **The merchant always stocks one plain 1★ recruit ticket** (the safety net).
7. **Mine.** It makes 0.5 tickets a week at Lv 1 (one every 2 weeks), +0.25 per level, with the ★ +½ per level.
8. **Company level** (for building costs) = floor of the top-4 mean level. All buildings start at Lv 1 for free.
9. **Deeds count from the last tier bought.** "Finish 3 quests" = 3 wins.
10. **Tickets.** At most 3 of each kind are held; the rest sell back at 15% of value (DD's sell-back).
11. **Start.** 3 Lv 1 mercs (1.5–2.5★) and 100 gold. The XP curve past Lv 10 continues 40, 80, … (no level cap, D-0122).
12. **Recovery.** The core is the top cap+2 mercs by level, and they go first. Others are treated only if 0.5 P of gold is left over.
13. **Spiral definition.** 3+ weeks in a row with ≥ half the roster injured and gold under the cost of treating them all. "Stuck" = 3+ weeks unable to field a full squad of fit mercs, with the same gold test. C's test (gold < 1 P) was dropped: here early income is only ≈ 0.4 P a week, so that test fires on a healthy bank.

### Structural changes (each one is a switch in PAR and is measured below)

The spec allows a structural change only where the sim shows a break.

| change | key | why (evidence below) |
|---|---|---|
| **Prestige growth ×1.6 → ×1.4** per tier; the Legendary tiers past X use the same ×1.4 | `prGrowth` | At ×1.6, Tier X is reached by week 80 in only 22% of runs and Tier V takes until week 29. Pacing comes from the deeds and from income, and income grows only about ×3.5 from week 10 to week 80 (60 → 213 a week). Costs that grow 1.6^8 = 43× outrun it |
| **The deed quest:** if the next deed is unmet, the Notice Board redraws its top-level slot so that some quest on the board fulfils the deed, at least every 2 weeks | `deedEvery=2` | Without it, deeds that need a newly unlocked star (4★ at 8%, 5★ at 5%) or a 5★ Long at Lv 10 wait on luck. Tier X reach falls to 2%, and the bank piles up to 12 weeks of income by week 80, because the gold has nothing to buy. This follows DD's "always one Apprentice quest on the board" |
| **Legendary tiers past X cost gold only** (no deed) | `legendFree=1` | The spec doesn't give post-X deeds. With a deed on them, late gold idles (bank 3.9–5.9 weeks at week 80) |
| **Recovery slots below the squad cap count as a bottleneck**, so that a 4-merc wipe can recover in one week | `slotNeed=1` | Without this, the Infirmary and Tavern never level (they are rarely blocked week to week), buildings stop soaking gold, and the bank reaches 4.7 weeks |
| **Barracks need is capped at 2.5 × squad cap (10 beds)** | `rosterTarget=2.5` | Under the bare rule "beds full and a ticket in hand", the player builds Barracks to Lv 5 and keeps 13+ mercs |

### Players

- **Sensible (`main`) picks quests by EV:** V × win + retreat/wipe gold − expected injuries × t P − expected stress × s P/50, + 0.5 P × win if the quest meets the next deed.
  - Squads come from C's ranking, including the +star/gear points.
  - It sits out if the best EV ≤ 0.
  - Reserve: the best leftover by *healthy-squad* EV, if it beats the current reserve.
- **Spending:** the user's priority list in order. Training is inserted as 3a, ahead of the forge, because the list didn't place it.
  1. Keep back next week's recovery for the core, plus 0.5 P.
  2. Hire when beds are free and a ticket is in hand. The player buys the merchant's plain ticket only when the roster is below cap + 2.
  3. (a) Level-ups, highest level first; (b) the forge for the active squad, buying a material from a held ticket, else from the merchant.
  4. Building levels whose bottleneck counter has fired.
  5. Prestige when affordable and the deed is met.
  6. Otherwise save.
- **Greedy:** the highest-V quest it can field at ≥ 50% shown win. This is a change from C: C's greedy took 3%-win quests, and that made every spiral number meaningless.
- **Cautious:** C's rule, ≤ 3★ and no boss unless the whole roster is healthy.
- All three spend the same way.

## Commands

```
cd experiments/E-0013-quest-design-board-node-lines-rewards-failure-economy-and-wr/exp
node c2-economy.mjs one runs=1000 seed0=1 pol=main,greedy,cautious tag=rec > ../raw/c2-rec-seed1.txt          # the recommended sheet (PAR defaults)
node c2-economy.mjs one runs=1000 seed0=100001 pol=main,greedy,cautious tag=selfcheck > ../raw/c2-selfcheck.txt # self-check, fresh seeds
node c2-economy.mjs sweep KEY=v1,v2,... runs=1000 tag=KEY > ../raw/c2-sweep-KEY.txt                         # 1-D sweeps (main + greedy), KEY in
#   k=1.25,1.5,2,2.5,3  c=0.2,0.3,0.4,0.6,0.8  u=0.05,0.1,0.2,0.3  p0=0.06,0.09,0.12,0.16,0.2,0.3  prGrowth=1.2,1.3,1.4,1.5,1.6
#   s=0.1,0.15,0.2,0.25,0.3,0.35  t=0.08,0.1,0.12,0.15,0.2,0.25  h=0.1,0.25,0.5,1  f=0.1,0.2,0.3,0.5
#   lenF=0.55/1/1.6,0.55/1/1.8,0.67/1/1.67,0.45/1/2,0.6/1/1.5
node c2-economy.mjs sweep startMercs=2,3,4 runs=1000 > ../raw/c2-probe-start.txt
node c2-economy.mjs sweep deedEvery=0,2,3 runs=1000 > ../raw/c2-probe-deedEvery.txt
node c2-economy.mjs sweep deedLv=5/7/9/10,5/7/9/9 runs=1000 > ../raw/c2-probe-deedLv.txt
node c2-economy.mjs sweep legendFree=0,1 slotNeed=0,1 runs=1000 > ../raw/c2-probe-struct.txt
node c2-economy.mjs sweep p0=0.03,0.06,0.12 prGrowth=1.6 deedEvery=0 legendFree=0 slotNeed=0 rosterTarget=2 runs=1000 > ../raw/c2-probe-spec16.txt   # the spec's structure as written
node c2-economy.mjs trace seed=3 > ../raw/c2-trace-seed3.txt                                                  # one run as text
for i in 0 1 2 3; do node c2-search.mjs shard=$i n=90 runs=200 tag=r1 & done; wait                          # search rounds r1-r4 (raw/c2-search-*.jsonl)
```

A config runs in about 3 s per player at 1000 runs.

## Results: the recommended sheet, seeds 1–1000

### Against the targets

| target | sensible | greedy | cautious | verdict |
|---|---|---|---|---|
| Tier III at weeks 8–12 (median [p10, p90]) | 8 [5, 13] | 11 [5, 22] | 8 [5, 13] | ✔ |
| Tier V at weeks 20–25 | 23 [18, 31] | 29 [20, 42] | 25 [19, 35] | ✔ sensible |
| Tier X at weeks 60–80 (share reaching it by week 80) | 75 [65, –] (74%) | – (36%) | 79 (54%) | ✔ sensible, borderline |
| 4-merc Long wipe: fix in weeks of income (+ the lost pay) | 2.51 (+3.6) | 2.36 (+2.9) | 3.13 (+4.7) | ✔ ≥ 1.5 |
| spiral < 3% sensible, < 10% greedy (stuck in brackets) | 0.5% (0.9) | 4.2% (5.0) | 0.4% (0.3) | ✔ |
| bank < ~3 weeks of income once the roster is full | 1.7–2.1 at weeks 10–60; 2.7 at week 70; 3.5 at week 80 | 1.8–2.0; 3.3 at week 80 | 1.8–2.1; 3.3 at week 80 | ✔ until week 70; late saving for Legendary tiers |
| recovery 30–50% of mid-game spend | 35% | 44% | 31% | ✔ |
| hiring is the main early sink | 8% (recovery 28, forge 28, training 20) | 8% | 8% | ✘, see observation 4 |
| roster trails the bed cap a little | 5.5/6 · 6.0/6 · 6.7/7.2 · 8.3/8.9 · 9.8/9.9 (weeks 10/20/40/60/80) | | | ✔ |
| each tier takes a few weeks of saving | 4.6–12 weeks at each tier (about 4 of them waiting on the deed); a tier costs 0.5–0.8 weeks of income at II–VI, 1.0–2.7 at VII–X, 4.2 at XI | | | ✔ in weeks per tier, ✘ in price, see observation 2 |
| 5★ is a gamble | picked 38% of the weeks a 5★ is offered; it is the top EV 39% of the time, mean EV rank 2.1; picked 59% with a healthy roster vs 33% hurt | 32%, 41% top | 25% (0% when hurt) | ✔ |
| the reserve bites | 47 reserves a run: 32% used, 34% expire. Standouts (boss/5★): 13.6 a run, 50% used, 36% expire | 28 / 36; standouts 47 / 39 | 33 / 34; standouts 34 / 45 | ✔ |

### Detail (sensible player)

| week | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 |
|---|---|---|---|---|---|---|---|---|
| tier, median [p10, p90] | 3 [2, 3] | 4 [3, 5] | 5 [4, 6] | 6 [5, 7] | 7 [6, 8] | 8 [7, 9] | 9 [8, 11] | 11 [9, 12] |
| bank, weeks of income (mean / p90) | 1.9 / 2.6 | 1.8 / 2.4 | 1.7 / 2.4 | 1.8 / 2.7 | 1.9 / 2.8 | 2.1 / 3.3 | 2.7 / 4.4 | 3.5 / 6.2 |
| gold income a week (trailing 8) | 60 | 106 | 147 | 172 | 189 | 199 | 205 | 213 |
| roster / beds | 5.5 / 6 | 6.0 / 6 | 6.1 / 6.3 | 6.7 / 7.2 | 7.4 / 7.9 | 8.3 / 8.9 | 9.3 / 9.6 | 9.8 / 9.9 |
| top-4 mean Lv / top Lv | 3.1 / 3.9 | 4.8 / 5.5 | 6.3 / 6.8 | 7.3 / 7.8 | 7.9 / 8.1 | 8.4 / 8.8 | 8.8 / 9.0 | 9.0 / 9.0 |

| spend share by sink, % | recovery | hiring | merchant | forge (+materials) | buildings | training | prestige | spend ÷ gold income |
|---|---|---|---|---|---|---|---|---|
| weeks 1–20 | 28 | 8 | 5 | 28 | 5 | 20 | 7 | 96% |
| weeks 21–50 | 35 | 6 | 0 | 23 | 20 | 8 | 9 | 100% |
| weeks 51–80 | 36 | 12 | 0 | 4 | 16 | 4 | 29 | 98% |
| whole run | 35 | 9 | 1 | 14 | 16 | 7 | 18 | 157 gold/wk |

Other measures:
- **Outcomes:** win/retreat/wipe 86/6/8; 4.0 injuries and 1.1 breakdowns per 10 weeks.
- **Quests taken:** length S/M/L 33/30/37; stars 25/34/24/10/7.
- **Value split:** gold 159 + tickets ≈ 42 a week of value (tickets ≈ 21% of V); sell-back 5 gold a week.
- **Hiring:** 6.8 hires a run (0.5 pulls turned away).
- **Leveling and gear:** 46 level-ups; 16 gear pieces forged (top-4 gear T4 by week 80).
- **Buildings at week 80:** Barracks 3, Infirmary 3, Tavern 3, Forge 3, Merchant 1, Mine 1.
- **What holds Prestige back:** the deed in 35% of weeks, the gold in 15%, both in 10%.

## Sweeps (one key at a time from the sheet; seeds 1–1000; main, plus greedy spiral)

| key | value | T3 / T5 / T10 wk (X reach %) | bank wk @60 / 80 | early hire / mid recovery / late prestige % | wipe fix (wk) | spiral main / greedy % | roster @80 |
|---|---|---|---|---|---|---|---|
| **p0** | 0.06 | 6 / 20 / 71 (83) | 2.3 / 3.6 | 7 / 37 / 27 | 2.57 | 1.3 / 3.8 | 9.7 |
| | 0.09 | 7 / 21 / 73 (76) | 2.2 / 3.4 | 8 / 37 / 26 | 2.55 | 1.1 / 3.6 | 9.7 |
| | **0.12** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.16 | 11 / 28 / 78 (62) | 2.0 / 3.5 | 8 / 34 / 31 | 2.47 | 1.2 / 4.4 | 9.9 |
| | 0.2 | 13 / 34 / – (50) | 2.0 / 3.5 | 8 / 33 / 33 | 2.44 | 0.4 / 3.7 | 9.9 |
| | 0.3 | 16 / 41 / – (12) | 2.0 / 3.4 | 9 / 32 / 35 | 2.43 | 0.1 / 1.7 | 10.0 |
| **prGrowth** | 1.2 | 7 / 21 / 71 (82) | 2.4 / 3.0 | 8 / 38 / 27 | 2.58 | 1.1 / 4.1 | 9.5 |
| | 1.3 | 8 / 22 / 72 (79) | 2.2 / 3.1 | 8 / 37 / 26 | 2.56 | 1.2 / 3.7 | 9.6 |
| | **1.4** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 1.5 | 8 / 25 / 79 (56) | 2.1 / 3.9 | 8 / 34 / 31 | 2.50 | 0.6 / 2.7 | 9.9 |
| | 1.6 (spec) | 9 / 29 / – (22) | 2.1 / 4.1 | 8 / 33 / 36 | 2.50 | 0.5 / 3.3 | 10.0 |
| **c** | 0.2 | 8 / 30 / 70 (85) | 3.5 / 5.1 | 8 / 34 / 48 | 2.49 | 0.2 / 2.8 | 10.0 |
| | 0.3 | 8 / 25 / 71 (81) | 2.3 / 4.2 | 8 / 35 / 38 | 2.51 | 0.5 / 3.3 | 9.9 |
| | **0.4** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.6 | 8 / 23 / 80 (50) | 2.2 / 2.7 | 8 / 37 / 14 | 2.56 | 0.4 / 3.6 | 8.9 |
| | 0.8 | 8 / 22 / 76 (66) | 2.4 / 2.6 | 8 / 37 / 12 | 2.60 | 0.8 / 3.7 | 8.2 |
| **s** (calm) | 0.1 | 8 / 22 / 71 (77) | 3.6 / 6.4 | 7 / 22 / 50 | 1.40 | 1.7 / 1.5 | 10.0 |
| | 0.15 | 8 / 23 / 71 (82) | 2.6 / 5.0 | 8 / 27 / 43 | 1.75 | 0.5 / 2.1 | 10.0 |
| | 0.2 | 8 / 23 / 72 (78) | 2.2 / 4.1 | 8 / 31 / 35 | 2.15 | 1.1 / 3.6 | 9.9 |
| | **0.25** (DD) | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.3 | 8 / 24 / 78 (61) | 2.0 / 3.1 | 8 / 39 / 23 | 2.93 | 0.6 / 4.5 | 9.7 |
| | 0.35 | 8 / 24 / – (47) | 2.0 / 2.8 | 8 / 42 / 18 | 3.36 | 0.5 / 6.1 | 9.4 |
| **t** (treat) | 0.08 | 8 / 23 / 74 (74) | 2.1 / 3.7 | 8 / 35 / 29 | 2.36 | 0.3 / 2.0 | 9.9 |
| | **0.1** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.12 | 8 / 23 / 75 (72) | 2.1 / 3.3 | 8 / 36 / 28 | 2.69 | 1.5 / 7.1 | 9.8 |
| | 0.15 (DD) | 8 / 24 / 76 (65) | 2.0 / 3.2 | 8 / 37 / 26 | 2.93 | **4.2 / 13.7** | 9.7 |
| | 0.2 | 8 / 25 / 79 (58) | 2.0 / 2.9 | 8 / 37 / 23 | 3.32 | 9.3 / 29.4 | 9.7 |
| | 0.25 | 8 / 25 / 79 (54) | 2.0 / 2.9 | 8 / 39 / 22 | 3.78 | 15.8 / 44.4 | 9.5 |
| **h** (hire) | 0.1 | 7 / 22 / 71 (85) | 2.4 / 4.2 | 3 / 35 / 39 | 2.45 | 1.0 / 3.0 | 10.0 |
| | **0.25** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.5 | 7 / 27 / – (48) | 2.5 / 3.4 | 11 / 36 / 23 | 2.81 | 1.1 / 4.7 | 7.3 |
| | 1 | 6 / 55 / – (3) | 2.9 / 3.2 | 1 / 34 / 14 | 3.23 | 0.7 / 1.4 | 6.8 |
| **u** (training) | 0.05 | 7 / 21 / 73 (79) | 2.3 / 4.1 | 7 / 36 / 34 | 2.52 | 0.8 / 3.7 | 9.9 |
| | **0.1** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.2 | 12 / 29 / – (47) | 1.9 / 2.6 | 8 / 34 / 18 | 2.56 | 2.1 / 4.4 | 9.4 |
| | 0.3 | 9 / 40 / – (14) | 1.8 / 2.1 | 8 / 33 / 11 | 2.60 | 2.2 / 8.6 | 8.5 |
| **f** (forge) | 0.1 | 9 / 23 / 72 (80) | 2.5 / 4.1 | 8 / 36 / 36 | 2.49 | 0.8 / 3.4 | 9.9 |
| | **0.2** (DD) | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.3 | 7 / 23 / 79 (55) | 2.0 / 3.0 | 7 / 35 / 20 | 2.56 | 0.9 / 3.2 | 9.6 |
| | 0.5 | 6 / 22 / – (25) | 2.0 / 2.4 | 7 / 36 / 11 | 2.57 | 1.0 / 4.7 | 9.1 |
| **k** (merchant) | 1.25 | 8 / 22 / 74 (76) | 2.1 / 3.5 | 7 / 35 / 30 | 2.49 | 0.9 / 4.2 | 9.9 |
| | 1.5 | 8 / 23 / 74 (76) | 2.1 / 3.7 | 7 / 35 / 29 | 2.49 | 1.2 / 3.3 | 9.9 |
| | **2** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 2.5 | 8 / 24 / 76 (70) | 2.0 / 3.4 | 8 / 35 / 27 | 2.55 | 1.4 / 4.4 | 9.8 |
| | 3 | 8 / 24 / 76 (68) | 2.0 / 3.4 | 9 / 35 / 27 | 2.54 | 1.0 / 5.2 | 9.8 |
| **lenF** S/M/L | 0.55/1/1.6 (spec) | 8 / 24 / 80 (54) | 2.1 / 3.0 | 8 / 37 / 20 | 2.76 | 0.8 / 4.5 | 9.5 |
| | **0.55/1/1.8** | 8 / 23 / 75 (74) | 2.1 / 3.5 | 8 / 35 / 29 | 2.51 | 0.5 / 4.2 | 9.8 |
| | 0.67/1/1.67 (DD) | 7 / 22 / 75 (72) | 2.1 / 3.6 | 7 / 34 / 28 | 2.57 | 0.5 / 3.9 | 9.9 |
| | 0.45/1/2 | 9 / 24 / 72 (80) | 2.3 / 3.8 | 8 / 34 / 35 | 2.37 | 1.2 / 4.9 | 9.9 |
| | 0.6/1/1.5 | 8 / 24 / – (49) | 2.1 / 2.9 | 8 / 37 / 19 | 2.78 | 0.5 / 4.7 | 9.5 |

### Structural probes (main / greedy)

| probe | T3 / T5 / T10 (X reach %) | bank wk @60 / 80 | spiral main / greedy % |
|---|---|---|---|
| **The spec as written** (×1.6, no deed quest, deed-gated Legendary tiers, no slot need, Barracks to 13+), p0 0.03 / 0.06 / 0.12 | 6 / 22 / – (3) · 7 / 24 / – (2) · 9 / 30 / – (2) | 11.3 / 23.4 · 9.7 / 20.8 · 7.2 / 16.2 | ≤ 0.6 / ≤ 3.8 |
| deed quest off (`deedEvery=0`) / every 2 / every 3 | 8 / 25 / – (2) · 8 / 23 / 75 (74) · 8 / 24 / 75 (70) | 2.8 / 12.4 · 2.1 / 3.5 · 2.1 / 3.9 | 0.1 / 3.8 · 0.5 / 4.2 · 0.4 / 3.5 |
| Legendary deed-free / recovery-slot need, off-off · off-on · on-off · on-on | X reach 77 · 74 · 77 · 74 | 3.0 / 5.9 · 2.1 / 3.9 · 3.0 / 4.7 · 2.1 / 3.5 | 0.9 · 0.5 · 0.7 · 0.5 |
| X deed at Lv 9 instead of Lv 10 | 8 / 23 / 73 (80) | 2.1 / 3.3 | 0.5 / 4.2 |
| start with 2 / 3 / 4 mercs | 9 / 26 / 78 (59) · 8 / 23 / 75 (74) · 7 / 22 / 73 (79) | 2.0 / 3.2 · 2.1 / 3.5 · 2.1 / 3.6 | 1.0 / 3.8 · 0.5 / 4.2 · 1.1 / 2.2 |

## Observations

1. **The spec's structure breaks on Prestige, and the fix is structural, not a price.** With ×1.6 growth, no p0 gets Tier X by week 80 (2–3% reach), and the bank climbs to 16–23 weeks of income: the gold has nothing to buy while the deeds wait.
   - **The cause:** income grows only ×3.5 over the campaign, from 60 to 213 gold a week. Costs grow 1.6^8 × P(top) ≈ 90× from Tier II to X.
   - **What fixes it:** ×1.4 growth, the deed quest, gold-only Legendary tiers, and recovery slots that count as a bottleneck.
   - **D-0130's own numbers can't all hold here.** "Tier X ≈ 150 quest pays" is more than the whole 80-week campaign at one quest a week. This needs a designer ruling (a proposed decision).
2. **Prestige is paced by its deeds, and gold is the second gate.**
   - **Time:** each tier takes 5–12 weeks; about 4 of those are spent waiting for the deed quest and winning it.
   - **Price:** at II–VI a tier costs only 0.5–0.8 weeks of income (Tier II = 18 gold, Tier V ≈ 66). Tier X is ≈ 530 gold, about 2.7 weeks.
   - **The trade-off:** raising p0 to 0.2 makes tiers cost real saving, but pushes Tier V to week 34 and Tier X out of reach (p0 sweep). Pacing and "a tier is a few weeks of saving" pull in opposite directions under this spending order, where Prestige gets only the leftovers.
   - **The designer picks the side.** The sheet takes pacing.
3. **t is the spiral knob, and DD's 0.15 is too high here.** At t 0.15 the sensible player spirals 4.2% and the greedy one 13.7%; at 0.20 they reach 9 / 29%. t 0.10 keeps 0.5 / 4.2% and still costs 2.5 weeks of income to fix a 4-merc Long wipe.
   - Stress carries the pain instead: s = 0.25 (DD's value) puts recovery at 35% of mid-game spend.
   - Lower s empties the sink: at s 0.1, the wipe fix drops to 1.4 weeks and the bank reaches 6.4 weeks.
4. **Hiring can't be the main early sink at DD-cheap fees.**
   - **Why:** Barracks Lv 1 holds 6 beds and the company starts with 3 mercs, so there are only about 3 early hires.
   - **What raising h does:** at h 0.5–1, the player hires less (roster 7 at week 80) and pacing collapses (Tier V at weeks 27–55). Hiring's early share never passes 11%.
   - **The real early sinks:** recovery (28%), forge (28%) and training (20%).
   - **To make hiring the early sink:** structurally, start with 1–2 mercs and fewer beds. Starting with 2 mercs costs 3 weeks on Tier V, and hiring's overall share stays at 9% (probe).
5. **The merchant is not a sink for a sensible player** (1% of spend, k 1.25–3 changes nothing). Quests and the Mine supply the tickets; the merchant only fills the safety net (the plain recruit after a wipe) and the odd material. If it should bite, it needs stock that nobody else sells; the later gear-upgrade items are the obvious candidate.
6. **The Mine and Merchant buildings never get levelled** under "remove a bottleneck": materials are never short. Barracks, Infirmary, Tavern and Forge reach Lv 3. Late gold goes to Prestige (29% of late spend), recovery (36%) and the Legendary tiers.
7. **Lengths.** The spec's Long 1.6 leaves Tier X at 54% reach. Long 1.8 gives 74%, and DD's own ratio 0.67/1/1.67 does the same (72%). Short stays low (0.55), which keeps squad quests the money.
8. **Merc levels gate the late deeds.** The top merc reaches Lv 9.0 by week 70 and never Lv 10 by week 80, because the designer's curve asks for 20 wins from 9 to 10. The X deed (5★ Long at Lv 10) is met only through quest-level jitter. Moving it to Lv 9 lifts X reach from 74% to 80%.
9. **5★ and the reserve work as intended.** 5★ is the top-EV pick in only 39% of the weeks it shows up, and is taken 59% of the time with a healthy roster against 33% hurt. Standout reserves are used 50% of the time and expire 36%. Greedy takes 5★ less than sensible does, because it chases the biggest V among quests it can win at ≥ 50%.

## Recommended price sheet

Every `?` from the spec, filled in. P(L) = 100 × (1 + 0.25(L−1)). The example gold values assume Lv 5 (P = 200) unless noted.

| `?` | value | example |
|---|---|---|
| length factors Short / Medium / Long | **0.55 / 1 / 1.8** | Lv 5 3★: Short 110, Medium 200, Long 360; 5★ Long at Lv 9 = 810 |
| star factors (spec) | 0.6 / 0.8 / 1 / 1.25 / 1.5 | |
| chance of the longer length | 0.3 + 0.06(L−1) + 0.1(★−1), clamped to 0.05–0.9 | |
| ticket drops | boss always 1; extra ticket Short 20% / Medium 35% / Long 30%, +5% per ★ above 1; 45% recruit, 55% material; floor = ★ − 1 + {0, ½, 1} by length; tickets ≤ 75% of V | 3★ Medium drops a 2½★ ticket 45% of the time |
| r0, g | **r0 = 20 gold, g = 1.3** per ½★ (×1.69 per ★) | R: 1★ 20 · 2★ 34 · 3★ 57 · 4★ 97 · 5★ 163 |
| m0 | **0.15** | M (1★, Lv 5) = 30; 3★ = 86 |
| h (hire) | **0.25** | median Lv 3: 1★ 38 · 3★ 107 · 5★ 306 |
| b (material buy) | **1.0** × M | 1★ Lv 5 material: 30 |
| k (merchant premium) | **2.0** (no measurable effect from 1.25 to 3) | plain 1★ recruit ticket: 40 |
| merchant stock | 4, +2 per level (spec); always one plain 1★ recruit ticket | |
| f (forge) | **0.2** → 20 / 46 / 80 / 160 per piece (DD's ladder) | one squad's full T1–T4 kit ≈ 1,224 gold + 4 × 4 materials |
| t (treat) | **0.10** P(merc Lv) | Lv 5: 20 |
| s (calm −50) | **0.25** P(merc Lv) (DD) | Lv 5: 50; 4-merc Long wipe fix = 1.4 P = 2.5 weeks of income |
| u (level-up) | **0.10** P(new Lv) | Lv 4→5: 20; Lv 9→10: 33 |
| c (building level) | **0.4** P(company Lv) × 1.8^(k−1) | company Lv 5: Lv 2 144 · Lv 3 259 · Lv 4 467 · Lv 5 840 |
| Mine | 1 ticket per 2 weeks at ≤ 1★; +0.25 tickets/week and +½★ per level | |
| p0 (Prestige) | **0.12** P(top merc Lv) | Tier II (top Lv 3) 18 · III 29 · V 66 · VII 161 · IX 379 · X 531 · XI 806 |
| **growth per tier** (structural) | **×1.4** (spec ×1.6), and the same past X | |
| deeds (tune) | the spec's table unchanged (II finish 3 … X 5★ Long at Lv 10) | X at Lv 9 is the lever if Tier X needs to come sooner |
| **deed quest** (structural) | the Notice Board offers a quest that meets the next deed at least every 2 weeks | |
| **Legendary II+** (structural) | gold only, ×1.4 per tier | |
| **building bottleneck** (structural, player-side) | Infirmary / Tavern slots below the squad cap count as one; Barracks need stops at 10 beds | |
| start | 3 mercs at Lv 1, 100 gold | |

## Self-check: the sheet on fresh seeds 100001–101000 (n = 1000 per player)

| measure | seeds 1–1000 | seeds 100001–101000 |
|---|---|---|
| T3 / T5 / T10 (X reach), sensible | 8 / 23 / 75 (74%) | 8 / 23 / 75 (70%) |
| greedy / cautious T10 reach | 36% / 54% | 34% / 56% |
| bank @40 / 60 / 80, sensible | 1.8 / 2.1 / 3.5 | 1.8 / 2.1 / 3.5 |
| 4-merc Long wipe fix (wk), sensible / greedy / cautious | 2.51 / 2.36 / 3.13 | 2.55 / 2.36 / 3.11 |
| spiral, sensible / greedy / cautious | 0.5 / 4.2 / 0.4 | 0.9 / 4.1 / 0.3 |
| spend shares, sensible (rec/hire/merch/forge/bld/train/prest) | 35/9/1/14/16/7/18 | 35/9/1/14/16/7/18 |
| mid recovery / late prestige | 35 / 29 | 35 / 28 |
| 5★ picked / top EV | 38 / 39 | 38 / 39 |
| reserve used / expired; standouts | 32 / 34; 50 / 36 | 32 / 34; 49 / 36 |
| roster / beds @80 | 9.8 / 9.9 | 9.8 / 9.9 |

**Verdict: it holds.** Every column matches within noise (spiral ±0.5 points, X reach ±4). The two misses repeat: hiring is not the main early sink, and tiers II–VI cost under a week of income.

## Caveats

- **Placeholders that move results:**
  - the outcome model rests on A's tables (heuristic player, 15% breather);
  - the merc-star and gear win points are stand-ins;
  - the forge is a stand-in until equipment design.
- **The player model:**
  - the spending priority list puts Prestige 5th, which is why the deeds pace it;
  - a player who saves for Prestige first would see different shares.
- **Not modelled:**
  - permadeath;
  - CHA quest gold;
  - selling mercs or swapping in a higher-star recruit when beds are full;
  - check-node design.
- **Raw data:**
  - `raw/c2-rec-seed1.txt`, `raw/c2-selfcheck.txt` and `raw/c2-trace-seed3.txt`;
  - `raw/c2-sweep-*.{txt,json}`, `raw/c2-probe-*.txt` and `raw/c2-search-*.jsonl`.
