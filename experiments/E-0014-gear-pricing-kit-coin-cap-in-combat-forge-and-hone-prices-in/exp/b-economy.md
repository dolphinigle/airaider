# E-0014 B: gear in the economy (forge, materials, hone)

2026-10-24. Status: done (Claude). Nothing is committed; `raw/` holds the bulk output.

## Question

E-0013 C2 (D-0133 / D-0134) priced the whole gold system around a stand-in forge. B swaps that stand-in for the real equipment model (design/equipment.md) and asks two things. What forge price puts gear at about 20–30% of a sensible player's spend? Does it do that without moving the bank, spirals, Tier X pace or the wipe cost far from D-0133 / D-0134?

Designer steers taken in mid-run (coordinator, 2026-10-24):
- **The endgame chase:** "at end game the chase changes from finding high level materials to finding rare materials then forge and PRAY for good series of mods". A good series means more mods *and* mods that fit the build.
- **The hone is an uncommon quest drop.** Using one also costs gold, H = hh × P(kit level), with hh starting around 1–2. Other currencies stay out of the sim.

## Setup

- `exp/b-economy.mjs` copies `E-0013/exp/c2-economy.mjs`. Every change is marked `B:` in the code. Quests, tickets, the merchant, buildings, Prestige, the outcome model and the three players are C2's, unchanged.
- `exp/b-search.mjs` runs a grid or random search. Each cell plays the sensible and greedy players on the same seeds and is scored against the targets below.
- It is plain Node with a seeded RNG. The machine was heavily loaded (load ≈ 38 on 4 cores), so the grids used 250 runs and the chosen sheet used 1000.

```
cd experiments/E-0014-*/exp
node b-search.mjs grid f=0.15,0.3,0.5 fs=1,1.3,1.69 runs=250 tag=g1                         # raw/b-search-g1.txt  (engineGap 5.5, C2 spend order)
node b-search.mjs grid engineGap=8,11 f=0.15 fs=1 runs=250 tag=gap                           # raw/b-search-gap.txt
node b-search.mjs grid engineGap=8 f=0.2,0.35,0.5 fs=1.3,1.69 prFirst=0,1 runs=250 tag=g2    # raw/b-search-g2.txt  (before the ticket-ranking fix)
node b-search.mjs grid f=0.15,0.2,0.3 prFirst=0,1 runs=250 tag=g3                            # raw/b-search-g3.txt  (final model)
node b-search.mjs grid f=0.2,0.3 prFirst=6,8 runs=250 tag=g4                                  # raw/b-search-g4.txt
node b-search.mjs grid engineGap=5.5,8 prFirst=0,8 runs=300 seed0=200001 tag=g5               # raw/b-search-g5.txt  (final prices)
for hh in 0 0.25 0.5 1; do node b-economy.mjs one runs=300 hh=$hh; done                      # raw/b-probe-hh.txt
node b-economy.mjs one runs=1000 seed0=1 pol=main,greedy,cautious tag=rec                    # raw/b-rec-seed1.txt  (the chosen sheet = PAR defaults)
node b-economy.mjs one runs=1000 seed0=100001 pol=main,greedy,cautious tag=verify            # raw/b-verify.txt
node b-economy.mjs one runs=500 weeks=120 pol=main tag=w120                                  # raw/b-w120.txt  (endgame, weeks 81-120)
node b-economy.mjs trace seed=3                                                              # raw/b-trace-seed3.txt
```

## The model (what changed from C2)

| piece | rule | source |
|---|---|---|
| kit | level K, star, 0–4 mods, of which some *fit* the merc's build | equipment.md |
| start / hire | K 1–2, 1★, 0 mods | D-0135 |
| locker | 4 kits per merc. The worn kit is the best by the player's score. A 5th kit scraps the worst; a destroyed kit falls back to the best spare | D-0135 |
| material | from a material ticket (quest drop, the Mine, the Merchant at 2× value). Level = the ticket's level; star = the pull (floor + ½★ steps, C2's pull) | D-0131, D-0133 |
| buy | **1 × the value at the pulled star** (C2 charged the ticket's floor value). Like hiring, the player pulls only if it can pay the likely fee | D-0133 |
| forge | material + **F = f × P(K) × fs^(star−1)** → a kit at K = material level (capped by the Forge building: 3, +2 per level). Mod count is rolled from D-0141's table for the material star | equipment.md |
| mod fit | each rolled mod fits the build with p = 0.5. A fitting mod counts 1, a misfit 0.5, normalised so a random kit is worth exactly Part A's mod points. So "3 mods, all fit" is worth 1.33× an average 3-mod kit, and "3 misfits" 0.67× | Claude, stands in for trait weighting |
| hone | an **uncommon quest drop**: chance per won quest = hd × clamp((tier−1)/4, 0.25, 1), hd = 0.11. That is about 3% a quest at Tier I and 11% (1 in 9) from Tier V on; a retreat keeps it with the share cleared. Using one costs **hh × P(kit level)** gold. Success by kit star: 70/50/30/15/10%. A fail destroys the kit. The player holds at most 3; extras are lost | designer, D-0137 |
| merchant | C2's stock (recruit and material tickets ≤ 1.5★, +½★ at Tiers V and VIII). No hones | D-0133 |

### Win points (replace C2's +3 per gear tier)

These come from Part A (`raw/a-grid.txt`, on-level L4 quests). Points are for the whole squad at a 3★ quest; each merc adds its kit's points ÷ squad size.
- **Kit lag** d = merc Lv − kit Lv: −0 / 1 / 3.5 / 7 / 15 for d = 0–4, and −10 per level past that. d ≤ 0 counts 0. Quest-star factor 0.5 / 0.75 / 1 / 1.25 / 1.5.
- **Mods:** 0 / 2 / 4 / 5.8 / 7.4 for 0–4 mods, × the fit quality above. Quest-star factor 0.3 / 0.4 / 1 / 1.6 / 2.2 (Part A has 5★ at about 2.2× 3★).
- **engineGap** (calibration): C2's tables come from E-0013 A. Today's engine with an on-level, 0-mod kit (Part A) is easier: +5.5 pp at 3★ and about +11 at 5★ (Part A's grid against E-0013 A's L4 rows). That gap is added to every quest, × the mod star factor.
  - At the evidence value of 5.5, the squad sits about 6 points (3★) to 0 points (5★) below C2's, because C2 handed out +12 for a full stand-in kit. Part A says mods are worth only +2..7 at 3★.
  - **The chosen sheet uses engineGap = 8.** That puts income at week 80 back on C2's level (214 vs 213), so the price results compare like for like with D-0133. See finding 1.

### The sensible player's gear policy

The player scores a kit by its points at 3★, averaged over the merc's current level and the next one (look-ahead): kp = −lag + mod value. The gain from a new kit is the expected max(0, kp(new) − kp(worn)), taken over the pull, the mod roll and the fit roll. The locker keeps the old kit, so a bad roll costs only the gold. That max is the "pray" term.

The forge decision is per merc, for the active squad (top `cap` by level), at most one kit each a week:
- **Need-forge (step 3b, before buildings):** the expected gain is ≥ 3 points (θ), and ≥ μ = 3 points per P of cost. Lag 2 qualifies (gain ≈ 4.75), lag 1 doesn't (≈ 1.75). So does "clearly more mods" (≈ +2 mods). Among the options, the player picks the best gain − μ × cost/P: held tickets, then merchant materials (which pay the 2× ticket price on top).
- **Chase-forge (step 6, after Prestige):** any expected gain ≥ 0.5, best gain per gold, paid only from gold above a cushion. The cushion is 1.5 weeks of income, plus the next tier's price if its deed is met and the company is below Tier X. Past X, the chase and the Legendary tiers compete for the same gold.
- **Hone:** value hv = p × (gain from +1 level) − (1−p) × (kp(worn) − kp(best spare)).
  - The player hones when hv ≥ 0.3, hv − μ × H/P > 0, and that beats its best need-forge.
  - In step 6 it also hones from gold above the cushion if hv ≥ 0.3.
- **Bottlenecks:** if no material on hand makes a need-forge but an on-level 1★ one would, that counts toward the Mine (+1) and the Merchant (+0.5). If the merc is above the Forge building's level cap, it counts toward the Forge.
- **prFirst = 8 (spend-order change, see finding 2):** from Tier VIII up to X, a deed-ready Prestige tier is bought *before* step 3b.

- **Ticket holding (fix made after g2):** held material tickets (at most 4) are ranked by *use*, meaning the best expected kit score they would make for an active merc. Before the fix they were ranked by value, so 5★ tickets below the mercs' level crowded out on-level ones.

## Search

Score = the sum of the misses against: gear 20–30% · bank 1.5–2.5 weeks over weeks 20–60 · spiral ≤ 1% (greedy ≤ 5%) · Tier X reached in ≥ 70% of runs, median weeks 70–78 · Tier V at weeks 20–25 · 4-merc Long wipe fix 2–3 weeks. 250–300 runs per cell, so a spiral number moves 0.4 points per run.

**g1 (engineGap 5.5, C2 spend order).** Tier X never makes it, whatever the price.

| f | fs | gear % (w1-20/21-50/51-80) | T10 (reach) | spiral main / greedy | income @80 |
|---|---|---|---|---|---|
| 0.15 | 1 / 1.3 / 1.69 | 18 / 19 / 18 | – (42 / 43 / 42%) | 0.0–1.2 / 8.0–9.6 | 200 |
| 0.3 | 1 / 1.3 / 1.69 | 20 / 20 / 18 | – (34 / 31 / 37%) | 0.0–1.2 / 5.2–8.8 | 203–208 |
| 0.5 | 1 / 1.3 / 1.69 | 23 / 21 / 19 | – (18 / 17 / 16%) | 0.4–2.0 / 7.6–8.8 | 199–206 |

**Calibration (f 0.15, fs 1, C2 order).** engineGap 5.5 / 8 / 11 gives Tier X reach 42 / 57 / 80% and income at week 80 of 200 / 214 / 228.

**Spend order (final model, engineGap 8, fs 1.3).**

| f | prFirst | gear % | T5 | T10 (reach) · greedy reach | wipe fix | spiral main / greedy | score |
|---|---|---|---|---|---|---|---|
| 0.15 | 0 (C2 order) | 20 (23/21/17) | 21 | 78 (59%) · 25% | 2.52 | 1.6 / 2.8 | 3.0 |
| 0.15 | 2 (every tier) | 19 (20/20/18) | **17** | 73 (76%) · 40% | 2.54 | 1.2 / 4.4 | 1.6 |
| 0.2 | 0 | 20 (24/22/17) | 20 | 79 (55%) · 24% | 2.53 | 0.0 / 6.0 | 4.0 |
| 0.2 | 2 | 20 (22/21/18) | **17** | 74 (71%) · 38% | 2.51 | 2.4 / 8.4 | 4.2 |
| 0.2 | 6 / 8 | 19 / 19 | 20 / 20 | 73 (75%) / 73 (76%) | 2.55 / 2.52 | 0.4 / 8.4 · 0.8 / 5.2 | 2.0 / 0.5 |
| 0.3 | 0 | 21 (24/25/16) | 21 | – (49%) · 20% | 2.54 | 0.4 / 3.6 | 11.5 |
| 0.3 | 2 | 20 (22/23/17) | 18 | 74 (68%) · 32% | 2.58 | 0.0 / 2.8 | 1.1 |
| 0.3 | 6 | 20 (23/22/17) | 21 | 75 (70%) · 27% | 2.60 | 1.2 / 4.0 | 0.3 |
| **0.3** | **8** | **20 (24/23/16)** | **21** | **74 (72%) · 35%** | **2.52** | **0.4 / 3.6** | **0.1** |
| 0.35–0.5 | 2 (g2) | 17–21 | 17 | 75–79 (54–71%) | 2.48–2.63 | 1.2–2.8 / 3.2–8.4 | 2.3–7.0 |

**g5 (final prices, fresh seeds 200001+, 300 runs):**

| engineGap | prFirst | T10 (reach) | income @80 |
|---|---|---|---|
| 5.5 | 0 | – (30%) | 201 |
| 5.5 | 8 | – (48%) | 202 |
| 8 | 0 | 80 (53%) | 215 |
| 8 | 8 | 73 (74%) | 215 |

## Proposed price sheet

| item | rule | examples |
|---|---|---|
| **forge** | **F = 0.3 × P(kit Lv) × 1.3^(star−1)** | kit Lv 5: 1★ 60 · 3★ 101 · 5★ 171. Kit Lv 9: 1★ 90 · 3★ 152 · 5★ 257 |
| material buy | 1 × value at the pulled star (D-0133, unchanged) | Lv 9: 1★ 45 · 3★ 129 · 5★ 367. **A 5★ kit at Lv 9 costs ≈ 620 gold ≈ 3 weeks of income**; a 1★ kit at Lv 5 costs 90 |
| **hone** | uncommon quest drop: **11% per won quest from Tier V** (3% at Tier I, ramping up), no merchant stock. Using one costs **hh × P(kit Lv)** gold | the designer's hh 1–2 gives a hone at kit Lv 9 for 300–600 gold. At hh 1.5 nobody uses one (below) |
| everything else | D-0133 / D-0134 unchanged | |

**Two model changes it needs** (Claude's; the coordinator or designer should confirm):
1. **Spend order:** from Tier VIII up to X, a deed-ready Prestige tier is bought before the forge (`prFirst=8`). The rest of C2's list is unchanged.
2. **Combat calibration:** engineGap = 8 (see finding 1).

## Results: the chosen sheet against the D-0133 baseline (seeds 1–1000, 1000 runs)

D-0133 = E-0013 C2's recommended sheet (`c2-economy.md`), the same seeds.

| measure | D-0133 (C2) | **B sensible** | B greedy | B cautious | target |
|---|---|---|---|---|---|
| **gear share** (forge + materials + hones) | forge 14% (28/23/4) | **20% (24/23/16)** | 17% | 20% | 20–30% ✔ (low edge) |
| T3 / T5 / T10 median week | 8 / 23 / 75 | **5 / 20 / 74** | 6 / 23 / – | 5 / 23 / 79 | T10 ≈ 75 ✔ · T3 early ✘ |
| Tier X reached by week 80 | 74% | **72%** | 37% (C2 36) | 58% (C2 54) | ≥ 70% ✔ |
| bank, weeks of income, w10–60 / w80 | 1.7–2.1 / 3.5 | **1.7–2.1 / 2.4** | 1.8–2.1 / 2.3 | 1.7–2.1 / 2.4 | ≈ 2 ✔ |
| 4-merc Long wipe fix (+ lost pay) | 2.51 (+3.6) | **2.56 (+3.6)** | 2.46 | 3.22 | ≈ 2.5 ✔ |
| spiral (stuck) | 0.5% (0.9) | **1.0% (1.1)** | 4.6% (C2 4.2) | 0.1% | ≤ 1 / ≤ 5 ✔ (borderline) |
| win / retreat / wipe | 86/6/8 | 84/6/9 | 79/8/12 | 88/5/7 | |
| income/wk @10/40/80 | 60 / 172 / 213 | 70 / 173 / 212 | 71 / 171 / 215 | 67 / 145 / 172 | |
| spend shares rec/hire/merch/gear/bld/train/prest | 35/9/1/14/16/7/18 | **37/8/1/20/16/7/11** | 47/6/1/18/13/7/9 | 34/7/1/19/17/8/13 | |
| mid recovery / late prestige | 35 / 29 | 38 / 13 | 47 / 11 | 34 / 17 | |
| 5★ picked / top EV | 38 / 39 | 40 / 41 | 31 / 41 | 25 / 54 | |
| reserve used / expired (standouts) | 32 / 34 (50 / 36) | 32 / 33 (46 / 39) | | | |
| roster / beds @80 | 9.8 / 9.9 | 8.9 / 9.4 | 8.1 / 8.7 | 8.6 / 9.1 | |
| buildings @80 B/I/T/Forge/Merchant/Mine | 3/3/3/3/1/1 | 2.7/2.9/2.9/3.4/**1.0/1.0** | | | |

**Gear detail (sensible), weeks 10 / 20 / 40 / 60 / 80:**
- Top-4 kit lag: 1.4 / 2.0 / 2.1 / 1.7 / 1.6.
- Mods: 0.2 / 0.7 / 1.0 / 1.2 / 1.4, of which fit: 0.1 / 0.3 / 0.5 / 0.6 / 0.7.
- 17.5 kits forged a run (4.9 scrapped); 1.3 pulls a run left unpaid.
- Materials come from quests 9.5, the Mine 8.7 and the merchant 0.5.
- Mercs sat above the Forge building's cap for 98 merc-weeks a run. The Forge averages Lv 3.4 at week 80; its Lv 4 is gated at Tier VII.

### The endgame (weeks 81–120, 500 runs, `raw/b-w120.txt`)

| | w1–20 | w21–50 | w51–80 | **w81–120** |
|---|---|---|---|---|
| forges driven by lag / by mods | 4.3 / 0.3 | 7.0 / 1.1 | 3.1 / 1.6 | **3.8 / 6.1** |
| need- / chase-forges | 4.5 / 0.1 | 8.2 / 0.0 | 4.0 / 0.6 | **3.0 / 6.9** |
| gear share of spend | 24% | 23% | 16% | **35%** |
| prestige share | 7% | 10% | 13% | 20% |
| 4★+ materials pulled | 0.05 | 0.60 | 0.80 | 2.76 (one per ~14 weeks) |
| kits with ≥ 3 mods · with 3+ fitting mods ("jackpot") | 0.1 · 0.01 | 0.4 · 0.04 | 0.4 · 0.05 | 1.7 · 0.24 |
| hones got / used | 1.1 / 0.0 | 2.7 / 0.0 | 2.6 / 0.0 | 3.9 / 0.3 |

At weeks 100 / 120: top-4 Lv 9.2 / 9.8, top Lv 9.5 / 10; kit lag 0.7 / 0.9; mods 1.6 / 2.1 (fit 0.9 / 1.3); bank 2.8 / 3.6 weeks; Tier XI at week 97 (94% of runs), XII at week 117 (59%).

### Hones (sensible, final sheet, 300 runs)

| hh (gold = hh × P(kit Lv)) | hones dropped a run (w1-20/21-50/51-80) | used | succeeded / destroyed a kit |
|---|---|---|---|
| 0 | 1.1 / 2.7 / 2.7 (6.5 ≈ 1 per 12 quests) | 1.46 | 0.99 / 0.46 |
| 0.25 | same | 0.98 | 0.57 / 0.41 |
| 0.5 | same | 0.43 | 0.25 / 0.17 |
| 1 | same | 0.11 | 0.06 / 0.05 |
| **1.5 (sheet)** | same | **0.03** | 0.01 / 0.02 |

## Verify: the sheet on fresh seeds 100001–101000

| measure | seeds 1–1000 | seeds 100001–101000 |
|---|---|---|
| gear share, sensible (by phase) / greedy / cautious | 20% (24/23/16) / 17 / 20 | 20% (24/23/16) / 17 / 20 |
| T3 / T5 / T10 (reach), sensible | 5 / 20 / 74 (72%) | 5 / 20 / 75 (70%) |
| T10 reach, greedy / cautious | 37 / 58% | 36 / 56% |
| bank w10–60 / w80, sensible | 1.7–2.1 / 2.4 | 1.7–2.1 / 2.4 |
| wipe fix, sensible / greedy / cautious | 2.56 / 2.46 / 3.22 | 2.58 / 2.47 / 3.18 |
| spiral, sensible / greedy / cautious | 1.0 / 4.6 / 0.1 | 0.9 / 4.9 / 0.4 |
| spend shares, sensible | 37/8/1/20/16/7/11 | 37/8/1/20/16/7/11 |
| top-4 lag / mods @80 | 1.6 / 1.4 | 1.6 / 1.4 |
| 4★+ materials · jackpots by phase | 0.07/0.62/0.80 · 0.01/0.04/0.06 | 0.08/0.58/0.77 · 0.01/0.04/0.05 |

**Verdict: it holds.** Every row matches within noise.

## Findings

1. **Real gear is weaker than C2's stand-in, and Tier X reach depends heavily on squad strength.**
   - **What the evidence says:** C2 gave a full stand-in kit +12 win points. Part A gives mods +2..7 at 3★, and on-level lag costs 1–3.5.
   - **At the evidence calibration (engineGap 5.5):** income at week 80 drops to about 200, and Tier X reach falls to 30–48% *at any forge price*, even near-free gear (42%).
   - **Sensitivity:** engineGap 5.5 / 8 / 11 gives X reach 42 / 57 / 80%.
   - **The sheet's choice:** engineGap 8 puts week-80 income back on C2's level, so prices compare like for like.
   - **What to do:** D-0134's 74% rests on combat strength. Re-check it when the real outcome model replaces the A tables. Prices are not the lever.
2. **An open-ended forge needs Prestige ahead of it late in the game.**
   - **The problem with C2's order (forge before Prestige):** it worked because the stand-in forge ran out of tiers. Real kits never run out, so need-forges keep eating the gold saved for deed-ready tiers. Tier X reach is 49–55% at the sheet's price.
   - **The fix:** buy deed-ready Tiers VIII–X before the forge. That brings reach back to 72% and keeps Tier V at week 20–21.
   - **Doing it from Tier II is worse:** Tier V comes at week 17, harder stars arrive sooner, and spirals rise to 1.7 / 8.4%.
3. **Gear's share barely moves with price.** Across f 0.15–0.5 and fs 1–1.69 it stays at 18–23%.
   - **Why:** the sensible player buys fewer kits as they get dearer. Pricier gear mostly takes gold from Prestige: at f 0.5, Tier X reach is 54–56%.
   - **So:** about 20% is where gear lands inside 80 weeks. Reaching 25–30% would need a reason to forge more (stronger mods, more high-star materials), not a higher price.
   - **Past the campaign it is a real sink:** gear is 35% of spend in weeks 81–120.
4. **The designer's phase shift shows up, but only once levels plateau, which is after week 80.**
   - **Through week 80,** forging is lag-driven (14.5 of 17.5 kits).
   - **In weeks 81–120,** with the top four at Lv 9.2–9.8, mod-driven chase forges lead: 6.1 mod-driven against 3.8 lag-driven, and 6.9 chase against 3.0 need. Gear (35%) shares the endless-sink role with the Legendary tiers (20%).
   - **The bank still climbs** to 3.6 weeks by week 120, so the chase alone doesn't hold it.
5. **4–5★ materials are past jackpot-rare: the roll almost never lands.**
   - **Supply:** about 1.5 4★+ materials in 80 weeks, then one per ~14 weeks in the endgame.
   - **Results:** a kit with 3+ fitting mods appears 0.11 times in an 80-week campaign and 0.24 times in weeks 81–120 (about one per 170 weeks). 4-mod kits appear about 0.1 times per 40 endgame weeks.
   - **Two things waste the rare materials:**
     - a 5★ ticket usually drops from a quest *below* the top mercs' level, so its kit lags;
     - at 1× value, a 5★ material costs 1.22 P before the forge fee, so the player often can't afford it before the merc outlevels it.
   - **To make jackpots happen** (a design call):
     - have endgame materials drop at the top merc's level, or let material level stop mattering at the level cap, as the designer's steer says;
     - and/or give 4–5★ materials more sources (the Mine's or Merchant's top levels).
6. **At the designer's price (hh 1–2) the hone is almost never worth using.**
   - **Hones do drop:** about 6.5 in 80 weeks (≈ 1 per 12 quests, 1 per 9 from Tier V).
   - **Usage falls with price:** a sensible player uses 1.5 of them when they're free, 0.4 at hh 0.5, 0.1 at hh 1 and 0.03 at hh 1.5. Most overflow the 3-hone limit.
   - **Why:** a hone buys one kit level (worth 1–3.5 points), while a fail destroys the kit and drops the merc to an older spare that lags 2–4 levels. A reforge buys the same level for 0.3–0.6 P.
   - **The kits worth saving are the least likely to survive.** These are high-star kits with great mods, at 30 / 15 / 10% success. So hone EV is negative except on cheap 1–2★ kits, whose spare is nearly as good.
   - **Even in weeks 81–120** only 0.3 are used.
   - **The hone becomes a late gold sink only with a rule change**, for example:
     - a fail costs a level or a mod instead of the kit;
     - success odds don't fall with star;
     - a hone also lifts the kit above the merc's level for future levels, which Part A says is worth ≈ 0.
   - **Drop-rate tuning is moot until then.**
7. **The Merchant and the Mine are now *used* but still never *upgraded*** (both Lv 1.0 at weeks 80 and 120).
   - **The Mine supplies 46% of materials** (8.7 of 18.7 a run): on-level 1★ materials are what need-forges eat.
   - **The Merchant sells 0.5 materials a run** (1.9 in weeks 81–120), 0–2% of spend.
   - **Why no upgrades:** the bottleneck rule upgrades a building only when on-level material runs short, which is rare. The Mine's real upgrade, +½★ per level, isn't valued by that rule.
   - **What would fix D-0133's gap:** give the Mine and Merchant the high-star supply that finding 5 says is missing, and let the player value stars.

## Caveats

- **Placeholders that move results:**
  - the outcome model is C2's (E-0013 A tables plus a calibrated engineGap);
  - gear points are Part A's means on L4 on-level quests and are assumed to transfer to S/M shapes;
  - mod fit is a flat 50% coin; the player can't pick materials whose traits fit the build;
  - mod effects (+gold, +XP, less stress) are counted only as win points.
- **Player knobs not swept:** θ = 3, μ = 3, the chase cushion of 1.5 weeks, look-ahead 0.5, and holding 4 material tickets. Gear share is mostly the player's valuation, so these move it more than the price does.
- **Sample size:** grids at 250–300 runs (a spiral moves 0.4 points per run). The sheet and its verify ran at 1000 runs, the endgame at 500.
- **The model differs from C2 in places:**
  - T3 comes at week 5 (C2: 8, target 8–12): the stronger calibrated squad clears the early deeds sooner;
  - the late Prestige share is 13% (C2: 29%), because gear took 16 points of late spend.
- **Raw data:** `raw/b-rec-seed1.txt`, `raw/b-verify.txt`, `raw/b-w120.txt`, `raw/b-search-*.txt|jsonl`, `raw/b-probe-hh.txt`, `raw/b-trace-seed3.txt`. Also `raw/b-rec-prFirst2.txt`: a partial run at f 0.2 with prFirst from Tier II, sensible block only.
