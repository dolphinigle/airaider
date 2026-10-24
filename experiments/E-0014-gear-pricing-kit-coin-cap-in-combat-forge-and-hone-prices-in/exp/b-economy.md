# E-0014 B: gear in the economy (forge, materials, hone)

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
node b-search.mjs grid engineGap=8 f=0.2,0.35,0.5 fs=1.3,1.69 prFirst=0,1 runs=250 tag=g2    # raw/b-search-g2.txt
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
- **prFirst (spend-order change, see finding 2):** a deed-ready Prestige tier ≤ X is bought *before* step 3b.

(results below)
