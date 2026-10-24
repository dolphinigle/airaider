# E-0014 A: kits in combat (cap, lag, mods) (2026-10-24)

## Question

What kit coin cap cap(K) keeps on-level gear from biting? What do kit lag and mods cost or earn in quest win %? The answers feed the gear win points of the E-0013 C2 economy model (part B).

## Setup

- **Sim:** `exp/sim/` is a copy of the E-0012 sim, with its imports re-pointed and the E-0012 folder untouched. `exp/patch-engine.py` adds the gear hook points to the copy's `engine.mjs`. Every hook is a no-op for a merc without a kit. Check: with no cap, L4 Lv 5 3★ on seeds 40001-41000 gives **87%, the same as E-0013 A**.
- **Kits:** in `exp/gear.mjs`.
  - Kit level K caps the coins of every battle flip: damage, heal and shield flips. A riposte flips the card's capped coins.
  - Status-landing flips (skill-level coins) are below any cap, so the cap never touches them. Checks are uncapped and not simulated.
  - Lag d means kit level = merc level − d, floored at kit level 1. So at Lv 3, every d ≥ 2 is the same kit (K = 1).
- **Mods:** the material rule of D-0139/D-0143:
  - 1-3 traits (45/40/15%), drawn uniformly from the 21 concepts;
  - every mod that fits the merc has weight 1, and each trait adds +10, split among its fitting mods;
  - weighted draws, no mod twice.
  - "Fits" is read off the merc's equipped cards: a damage type it deals, heals, shields, cooldown cards, area attacks, debuffs it applies. Stat mods fit everyone.
  - Each merc rolls an ordered 4-mod list, and a kit with c mods takes the first c. So mod counts nest and cells are paired.
- **Quests:** E-0013 A's L4 shape, copied: 4 mercs; F C F C F F B (3 halls, a room, a crew boss); the builder wrapper, the 50/50 check node and the 15% breather.
  - 3★ = m 0.90, 5★ = m 1.09. Lv 3, 6 and 9, on-level: the squad level equals the quest level.
  - Designed squads, heuristic policy.
  - Seeds as in E-0013 A: quest s, squad s, fight rng s·7919+i. Mods come from rng(s·7777 + slot·131 + L). Every cell at one level and star shares squads, quests and fight rng.
- **n = 2000 quests per cell.** The Δ columns are paired differences (same quests) with 95% half-widths.
- **Traits** (mercs.md §Traits, D-0145-D-0148) are **ignored**: the sim has no merc traits.
- **Commands** (from `exp/`):
  ```
  node coins-probe2.mjs 300 0        # static cap table (designed squads + loose recruits), raw/a-cap-static.txt; seed offset 5000 = raw/a-cap-static-verify.txt
  node a-combat.mjs grid n=2000 seed0=100000                                                  # raw/a-grid.txt
  node a-combat.mjs grid n=2000 seed0=500000 lags=none,0,1,2,4 ones=4 modsN=0,1,2,4           # verify, fresh seeds, raw/a-verify.txt
  node a-combat.mjs screen n=1500 seed0=300000                                                # each mod alone, L6 3★, raw/a-screen.txt
  node a-kits-sample.mjs 6 300                                                                # sample kits + draw shares
  ```

### Mods: simulated, approximated, skipped

- **Simulated as written (44 mods):**
  - every stat mod (+1 STR/DEX/INT/CHA/CON/LUK feeds coins, HP, speed and heads as the sim's stats do);
  - every increased-damage mod, added to the STR increased pool (PoE additive): flat, the 5 types, 0-cd, cd, multi-foe, vs debuffed, vs bosses, vs shielded/armored, full HP, HP lost, round 1;
  - crit +5% and +5% below 50% HP; the once-per-fight re-flip (a damaging flip under 20% heads); +2 to one skill (random battle skill, before the cap); +2 max coins;
  - healing and shield increased (healer side) and received (target side), both before the sim's heal cap; healing on allies with a negative status; 30% overheal to shield; a 10% max-HP shield at fight start;
  - 10% max HP; 5% less damage taken; 15% less stress taken;
  - +1 speed coin, +3 speed coins in round 1, +1 below 50% HP; 8% act twice (an extra turn); 10% cooldown skip;
  - debuff resistance +10% / +20% DoT-type / +20% other, subtracted from the foe's land chance; +1 coin on debuff landing flips.
- **Approximated (4):**
  - *one random buff at fight start*: Raging, Haste, Braced, Blessed, Emboldened or Keen, for 2 counts;
  - *dodge charge* (both mods): there is no dodge in the sim, so a charge negates the next foe hit outright (DoTs excepted);
  - *15% status potency*: multiplies the pot of the merc's hostile statuses. That is meaningful for DoTs, Mark, Exposed and Weakened, and loose for speed shifts.
- **No combat effect (4), drawn but inert:** 10% XP, 10% quest gold, 20% Tavern stress relief, "debuff resistance capped at 75%" (resistances here never reach 75%).
- In the drawn mix, **about 10% of draws are inert** and 8% approximated (Lv 6 sample).

## Result 1: the cap

**cap(K) = floor(13 + 1.5·K):** 14, 16, 17, 19, 20, 22, 23, 25, 26, 28, 29, 31 for K = 1..12. That is about "a fresh merc's 13 coins, plus 1.5 per kit level", which tracks merc coin growth: a merc's mean battle flip goes from 11.5 at Lv 1 to 26 at Lv 12, about 1.4 a level.

**Static check** (each equipped card once; designed-squad mercs, the best 4 of 12; 300 squads per level; loose recruits after the slash; a second seed set agrees within about 1-2 points):

| merc Lv = K | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cap | 14 | 16 | 17 | 19 | 20 | 22 | 23 | 25 | 26 | 28 | 29 | 31 |
| smallest cap with ≤ 10% capped (designed) | 13 | 14 | 16 | 18 | 19 | 21 | 23 | 25 | 27 | 28 | 29 | 30 |
| cards capped % (designed / recruits) | 1 / 0 | 0 / 0 | 1 / 1 | 1 / 1 | 3 / 1 | 2 / 1 | 6 / 3 | 4 / 2 | 10 / 5 | 8 / 4 | 9 / 5 | 3 / 2 |
| largest overshoot (coins) | 2 | 1 | 2 | 2 | 3 | 4 | 4 | 4 | 5 | 5 | 6 | 5 |

**In play** (flips actually made, so weighted toward the big attacks a player uses; from the grid at lag 0):

| Lv | flips capped | coins lost per capped flip | win: no cap → on-level cap |
|---|---|---|---|
| 3 | 1-2% | 1.2 | −0.3 ±0.3 |
| 6 | 4% | 1.3 | −0.4 ±0.5 |
| 9 | 12% | 1.7 | −0.7 ±0.9 (3★) / −1.1 ±1.3 (5★) |

On-level gear bites rarely, by about 1-2 coins on average, and costs under 1 point of win at every level tested. **Flag:** Lv 9 runs at 12% of real flips, just over the 10% target, because the spread of merc coins widens with level and the used attacks are the high-coin ones. If 10% is strict at Lv 9+, **floor(13 + 1.6·K)** is the drop-in: the same values to K = 4, then +1 coin from K 5-9 and +2 from K 11, giving 27 at K 9 (static about 6%). The win numbers below would barely move (≤ 0.5 points at lag 0).

## Result 2: kit lag (grid, seeds 100001-102000, n = 2000)

Each cell: win % (paired Δ vs d = 0, 95%) · flips capped %.

| Lv | ★ | no cap | d = −1 | d = 0 | d = 1 | d = 2 | d = 3 | d = 4 | one merc d = 2 | one merc d = 4 |
|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 3 | 89.5 (+0.3) · 0 | 89.5 (+0.3) · 0 | **89.2** · 1 | 88.9 (−0.3 ±0.7) · 7 | 83.9 (−5.3 ±1.4) · 40 | = d 2 (K 1) | = d 2 (K 1) | 88.0 (−1.2 ±0.9) · 11 | = one d 2 |
| 3 | 5 | 67.8 (+0.3) · 0 | 67.8 (+0.3) · 0 | **67.6** · 2 | 67.8 (+0.1 ±1.0) · 7 | 60.3 (−7.3 ±1.9) · 40 | = d 2 | = d 2 | 66.5 (−1.1 ±1.3) · 11 | = one d 2 |
| 6 | 3 | 90.6 (+0.4) · 0 | 90.5 (+0.4) · 1 | **90.2** · 4 | 88.6 (−1.6 ±1.1) · 23 | 86.9 (−3.4 ±1.3) · 41 | 80.8 (−9.4 ±1.6) · 79 | 74.6 (−15.6 ±1.7) · 90 | 89.6 (−0.6 ±0.8) · 13 | 87.3 (−2.9 ±1.2) · 25 |
| 6 | 5 | 73.3 (+0.3) · 0 | 73.0 (0.0) · 1 | **73.0** · 4 | 71.0 (−2.0 ±1.6) · 23 | 67.8 (−5.3 ±1.8) · 41 | 56.8 (−16.3 ±2.0) · 78 | 47.3 (−25.8 ±2.2) · 90 | 71.5 (−1.6 ±1.2) · 13 | 67.1 (−5.9 ±1.8) · 25 |
| 9 | 3 | 85.5 (+0.7) · 0 | 85.3 (+0.4) · 2 | **84.9** · 12 | 84.3 (−0.6 ±1.3) · 21 | 82.2 (−2.7 ±1.5) · 50 | 79.7 (−5.3 ±1.6) · 65 | 70.1 (−14.8 ±1.8) · 89 | 83.5 (−1.5 ±1.1) · 21 | 81.8 (−3.1 ±1.5) · 31 |
| 9 | 5 | 66.3 (+1.1) · 0 | 66.0 (+0.9) · 2 | **65.2** · 12 | 63.4 (−1.8 ±1.6) · 21 | 59.4 (−5.8 ±2.0) · 49 | 54.9 (−10.3 ±2.1) · 78 | 45.8 (−19.4 ±2.2) · 88 | 63.4 (−1.8 ±1.5) · 21 | 59.6 (−5.7 ±1.9) · 30 |

- **Kit above level (d = −1) equals no cap**, and both sit 0.3-1 points above d = 0. That is the on-level bite of Result 1.
- **Lag is convex.** One level of lag is nearly free (0 to −2). Two levels cost −3 to −6. Four cost −15 at 3★ and −19 to −26 at 5★; by then 90% of flips are capped, by 3-4 coins each.
- **A lag-4 squad is not hopeless:** 70-75% at 3★, about 46-47% at 5★. For scale, one *merc* level under the quest costs 10-25 points (E-0013 A), so a 4-level kit lag hurts about as much as one merc level.
- **One lagging merc ≈ a quarter of the whole-squad effect:** d 4 gives −3 at 3★ and −6 at 5★, against −15/4 and −26/4. The per-merc "/ k" of the C2 model holds.

## Result 3: mods (same seeds; on-level kit, every merc c mods)

Each cell: win % (paired Δ vs 0 mods) · downs per merc.

| Lv | ★ | 0 mods | 1 | 2 | 3 | 4 | typical (Lv 3: 1, Lv 6: 2, Lv 9: 3) |
|---|---|---|---|---|---|---|---|
| 3 | 3 | 89.2 · 0.18 | 90.5 (+1.3 ±1.2) · 0.15 | 93.1 (+3.9 ±1.3) · 0.12 | 94.8 (+5.5 ±1.3) · 0.10 | 96.4 (+7.1 ±1.3) · 0.07 | +1.3 |
| 3 | 5 | 67.6 · 0.44 | 73.4 (+5.8 ±1.7) · 0.38 | 78.0 (+10.3 ±1.9) · 0.32 | 82.2 (+14.6 ±1.9) · 0.28 | 85.4 (+17.8 ±2.0) · 0.23 | +5.8 |
| 6 | 3 | 90.2 · 0.14 | 92.7 (+2.5 ±1.1) · 0.11 | 94.3 (+4.2 ±1.1) · 0.09 | 95.8 (+5.6 ±1.2) · 0.07 | 96.6 (+6.4 ±1.2) · 0.06 | +4.2 |
| 6 | 5 | 73.0 · 0.36 | 76.5 (+3.5 ±1.6) · 0.31 | 80.6 (+7.5 ±1.7) · 0.27 | 85.0 (+12.0 ±1.8) · 0.22 | 87.4 (+14.3 ±1.8) · 0.19 | +7.5 |
| 9 | 3 | 84.9 · 0.20 | 86.9 (+2.0 ±1.3) · 0.17 | 89.3 (+4.4 ±1.4) · 0.15 | 91.2 (+6.3 ±1.5) · 0.12 | 93.8 (+8.8 ±1.5) · 0.10 | +6.3 |
| 9 | 5 | 65.2 · 0.45 | 70.6 (+5.4 ±1.8) · 0.39 | 74.0 (+8.8 ±1.9) · 0.34 | 77.7 (+12.5 ±2.0) · 0.30 | 80.8 (+15.6 ±2.0) · 0.26 | +12.5 |

- **About +2 points per mod at 3★** (1.6-2.2) and **about +4 at 5★** (3.6-4.5), nearly linear up to 4 mods. 3★ bends near its 96-97% ceiling.
- **4 mods do not trivialize 5★:** 81-87%, which is about what a 2★ quest is bare. They bring 3★ to 94-97%, close to but under 98. Downs per merc roughly halve.
- Mods that add coins (stats, +2 skill) partly run into the on-level cap: capped flips go from 1.5% to 2.3% at Lv 3 and from 3.8% to 4.6% at Lv 6, with 0 to 4 mods.

## Mod screen (each mod alone on every merc it fits, L6 3★, n = 1500, seeds 300001-301500)

Each row is the squad-wide Δ win (95%) vs bare kits (base 90.5%). The mod goes on every merc it fits, so mods with a narrow fit (damage types, healing) read small. The full list is in `raw/a-screen.txt`.

| tier | mods |
|---|---|
| **+4 to +7** | +1 dodge at fight start* +6.6 · 10% max-HP shield at fight start +5.9 · random buff at fight start* +5.3 · up to 30% inc. damage by HP lost +5.3 · 15% inc. damage with 0-cd abilities +4.6 · 15% inc. Physical +4.0 · 8% act twice +4.0 |
| **+2 to +4** | dodge below 25%* +3.9 · 10% max HP +3.9 · +1 CON +3.3 · 25% inc. dmg in round 1 +3.1 · 10% inc. damage +2.9 · 5% crit +2.5 · +1 DEX +2.3 · 5% inc. dmg/heal/shield +2.3 |
| **+1 to +2** | +5% crit below 50% · vs shielded/armored · +1 STR · 5% less damage taken · vs bosses · debuff resistances (3 mods) · multi-foe · at full HP · healing/shields received · +1% heads · Frost |
| **about 0** (≤ +1, within noise) | vs debuffed · +2 skill · the other heal and shield mods · +1 speed coin · +1 LUK · +1 CHA/INT · Lightning/Fire/Chaos · speed in round 1 / below 50% · +2 max coins · potency* · cd-skip · +1 debuff coin · **re-flip** · Serene |

\* approximated.

Findings from the screen:
- **Fight-start effects are the strongest mods.** Dodge, shield and buff at fight start each give +5 to +7, because every fight's opening burst lands on them. The dodge mod is an approximation (a whole foe hit negated) and probably overstated.
- **Dead or near-dead in combat:**
  - The **re-flip (under 20% heads)** almost never triggers at 15-25 coins (P ≈ 0.1%). As written it is a dud. A threshold like "under 35%" would make it real.
  - **+2 max coins** is worthless on an on-level kit; it is the lag fixer, worth about 1.5 kit levels of cap.
  - **+1 debuff coin and potency** do little: landing is mostly gated by foe resist, not coins.
  - **Heal mods** are mostly eaten by the sim's 15% heal cap.
  - **Serene** has no combat effect in one quest; its value is stress across weeks, which the economy sim covers.
- **+1 INT, +1 CHA, the elemental types and the speed coins** read about 0 squad-wide. That is mostly because they fit few mercs, or because speed order rarely flips. Per merc that uses them, they would be worth a little.

## Verify: fresh seeds 500001-502000 (n = 2000)

Run: lags none/0/1/2/4, one merc d 4, mods 0/1/2/4. Paired Δ vs d = 0 (or vs 0 mods); grid values in brackets.

| Lv | ★ | no cap | d 1 | d 2 | d 4 | one merc d 4 | 1 mod | 2 mods | 4 mods |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 3 | +0.1 (+0.3) | 0.0 (−0.3) | −3.8* (−5.3) | = d 2 | −1.4 (−1.2) | +2.2 (+1.3) | +4.3 (+3.9) | +8.1 (+7.1) |
| 3 | 5 | +0.1 (+0.3) | −0.2 (+0.1) | −5.3* (−7.3) | = d 2 | −0.7 (−1.1) | +7.2 (+5.8) | +11.2 (+10.3) | +19.4 (+17.8) |
| 6 | 3 | +0.2 (+0.4) | −0.4 (−1.6) | −1.3 (−3.4) | −16.7 (−15.6) | −3.2 (−2.9) | +2.4 (+2.5) | +4.3 (+4.2) | +6.4 (+6.4) |
| 6 | 5 | +1.4 (+0.3) | −2.5 (−2.0) | −4.7 (−5.3) | −25.0 (−25.8) | −5.3 (−5.9) | +5.9 (+3.5) | +10.2 (+7.5) | +16.2 (+14.3) |
| 9 | 3 | +0.3 (+0.7) | −1.2 (−0.6) | −3.8 (−2.7) | −15.9 (−14.8) | −1.8 (−3.1) | +2.9 (+2.0) | +6.8 (+4.4) | +9.7 (+8.8) |
| 9 | 5 | +0.4 (+1.1) | −1.1 (−1.8) | −6.0 (−5.8) | −20.9 (−19.4) | −3.5 (−5.7) | +5.0 (+5.4) | +8.7 (+8.8) | +16.9 (+15.6) |

Base win at d = 0, 0 mods: 88.7 / 65.2 (Lv 3), 90.1 / 71.0 (Lv 6), 84.6 / 64.3 (Lv 9), against the grid's 89.2 / 67.6, 90.2 / 73.0, 84.9 / 65.2. Flips capped at d = 0: 2 / 4 / 12%, the same as the grid.

**The verify holds.** Every Δ agrees with the grid within its ±1-2. Averaged over both seed sets, at 3★:
- lag d 1 / 2 / 4: −1.0 / −2.8 (Lv 6-9) / −15.8;
- per mod: +2.0;
- 5★: about +4.2 per mod and −22.8 at d 4.

The quadratic lag fit is 0.93·d², rounded to 0.9. At d 2 the model runs about 1 point pessimistic; at d 4, 1 point optimistic.

## Gear win-point model for the economy sim (C2 `mercPts`)

C2 adds each merc's points divided by squad size k: `w += (starPts·(star−2) + gearPts·gear) / k`. So a points value is **the squad-wide effect when every merc has it**, and it is measured here at on-level 3★, where C2's base row comes from E-0013 A, which had no cap. Kit points per merc:

```js
// E-0014 A: d = kit lag (merc lvl − kit lvl, ≤ 0 → 0), mods = 0..4 on the worn kit
const kitPts = (m, par) => -par.lagPts * Math.max(0, m.lvl - m.kitLvl) ** 2 + par.modPts * m.mods;
// mercPts: w += (par.starPts * (m.star - 2) + kitPts(m, par)) / k;     PAR: lagPts: 0.9, modPts: 2
```

| | d = 1 | d = 2 | d = 3 | d = 4 | per mod |
|---|---|---|---|---|---|
| model (3★, squad-wide) | −0.9 | −3.6 | −8.1 | −14.4 | +2 |
| measured 3★ (Lv 3 / 6 / 9) | −0.3 / −1.6 / −0.6 | −5.3* / −3.4 / −2.7 | – / −9.4 / −5.3 | – / −15.6 / −14.8 | +1.8 / +1.6 / +2.2 |
| measured 5★ | −1.2 avg | −6.1 avg | −13.3 avg | −22.6 avg | +4.0 avg |

\* Lv 3 d 2 is the K 1 floor (cap 14 vs a mean flip of 14).

- **Optional star scaling** (5★ is about ×1.6 on lag and ×2 on mods): `lagPts × (1 + 0.3·(star−3))`, `modPts × (1 + 0.5·(star−3))`. Keep C2's winCap 98 as the ceiling.
- **The no-cap A tables equal d = 0 within 1 point,** so they need no on-level correction.
- **This replaces C2's stand-in `gearPts: 3` per gear tier.** For scale: a fully modded on-level kit (4 mods) is +8; a kit 4 levels behind is −14.

## Caveats

- **Heuristic player only.** E-0013 A found that rollout play adds +10 to +20 on L4. A skilled player sits nearer the ceiling, so gear is likely worth less to them at 3★ and still a fair amount at 5★.
- **L4 boss quests only.** Quest win tracks boss win (regular fights ~100%), so these points measure gear against bosses. Short and medium quests were not run. The C2 model applies the same points to every shape.
- **Random materials.** Mod value assumes uniform material traits. A player who forges with a material whose traits fit the merc gets more per mod; the screen shows the spread.
- **Merc traits ignored,** and **about 18% of draws are inert or approximated** (above). The dodge mods are the largest approximation.
- **Kit level is floored at 1,** so at Lv 3, lag ≥ 2 reads as K 1.
