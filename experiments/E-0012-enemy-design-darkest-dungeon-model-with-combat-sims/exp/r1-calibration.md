# E-0012 round 2, R1: calibration on the round-2 baseline (2026-10-23)

Part of E-0012 (`round2-brief.md` "Re-test", R1). The sims are design tools, not the game. Each result is stated as a principle. The numbers are this sim's calibration. Script: `exp/r1-calibration.mjs` (imports the sim, owns no rules). Raw output: `raw/r1-*.txt` (gitignored).

## Questions
1. **Landing (merc → foe statuses).** Compare flip ≥ 1 (D-0069 with threshold 1), flip ≥ 2 (D-0069 as written), coscale (DD style) and chance (90 − resist). Measure land rates, debuff use, the quest effect, and how much leveling still helps. Which rule fits D-0069 and works?
2. **Math.** Find K.hp, K.dmg and bossHp so that one formula meets T1–T3 at Lv 1/3/5/8/10 for designed squads. Do it twice: (a) restHeal 0.15, (b) restHeal 0.
3. Report T4, T5, T6 (in levels and in power), T7 and the C8 shape. Report targets for the heuristic and for rollout, and propose which player the bands are for.
4. Side table: stars on the new math.

## Setup (fixes for what the round-1 skeptics flagged)
- **Quests** are lab.mjs's: 3 rule packs at 1★ plus a random boss, fixed kits, seed `s*1009+L*13`. Every cell at a level uses the same seeds (paired). Δ values are **paired** differences, with a 95% half-width from the per-seed differences.
- **Fit and holdout.** K grids ran on seeds 1–300. Final numbers come from fresh seeds 601–1200, n=600. The slope choice was checked on 1,200 seeds.
- **Rollout** n=150 at Lv 1/5/10. Each rollout cell has paired heuristic and naive cells on the same 150 seeds (`(rn)` rows). Rollout runs in chunks of 25 seeds that are merged back.
- **Equal baselines.** Naive, random and off-level rows play the same quests under the same rules. Only the policy, the squad or the merc level changes.
- **land%** is the expected chance at the moment of use, read from `engine.landChance` against the real target. **deb%** is the share of merc actions that use a hostile-debuff ability.
- **C8 shape** is read from the event stream: merc attacks to kill a standard foe (H ÷ merc damage per attack action), foe attacks to down a merc, and mitigation (the share of damage taken that heals and shields undo).
- ± is a 95% interval: about ±4 on a quest rate at n=600, ±7 at n=150, ±3–4 on a paired Δ.

```
node exp/r1-calibration.mjs land                                   # analytic landing table
node exp/r1-calibration.mjs x2 n=600 [seed0=600]                   # landing rules × Lv 1/3/5/8/10 (old K; re-run at final K on seeds 601-1200)
node exp/r1-calibration.mjs grid n=300 lvls=1,5,10 hp=2.6,2.9 dmg=0.22,0.25,0.28 bossHp=1.2,1.35,1.5            # flat K, rest 0.15
node exp/r1-calibration.mjs grid n=300 lvls=1,5,10 hp=2.6,2.75 dmg=0.25,0.27 bossHp=1.1,1.25 dmgLv=0,0.015,0.025 # + level slope
node exp/r1-calibration.mjs grid n=300 lvls=1,3,5,8,10 hp=2.6 dmg=0.25,0.26,0.27 bossHp=1.15,1.25 dmgLv=0.015,0.02
node exp/r1-calibration.mjs grid n=1200 lvls=1,3,5,8,10 hp=2.6 dmg=0.25 bossHp=1.15 dmgLv=0.02,0.025,0.03       # slope pick
node exp/r1-calibration.mjs grid n=300 rest=0 lvls=1,5,10 hp=2.6 dmg=0.16,0.18,0.2,0.22 bossHp=0.9,1.05,1.2    # (b) no breather
node exp/r1-calibration.mjs grid n=300 rest=0 lvls=1,3,5,8,10 hp=2.6 dmg=0.2,0.21,0.22 bossHp=0.95,1.05 dmgLv=0.015,0.02,0.025
node exp/r1-calibration.mjs final n=600 rn=150                     # (a) at the new defaults → raw/r1-final-a025.txt
node exp/r1-calibration.mjs final n=600 rn=150 rest=0 base='{"K":{"dmg":0.21,"bossHp":1.05},"dmgLv":0.02}'   # (b) → raw/r1-final-b.txt
node exp/r1-calibration.mjs final n=600 rn=150 lvls=5,10 rl=5,10 base='{"dmgLv":0.03}'                       # midpoint-band variant
node exp/r1-calibration.mjs t6 n=400 seed0=600 ; node exp/r1-calibration.mjs stars n=600 seed0=600          # (slope 0.02)
```

## 1. Landing

**Analytic** (`raw/r1-land.txt`). The table gives the mean land chance of the debuffs real recruits have equipped (300 per level), against an on-level normal foe (resist 0.2) / an on-level resistant foe (0.45). **d** = the share of equipped debuffs that can never land.

| rule | Lv 1 | Lv 2 | Lv 3 | Lv 4 | Lv 5 | Lv 6 | Lv 8 | Lv 10 |
|---|---|---|---|---|---|---|---|---|
| chance 90 − resist | 70/45 | 70/45 | 70/45 | 70/45 | 70/45 | 70/45 | 70/45 | 70/45 |
| **flip ≥ 1** (D-0069) | 40/28 | 41/28 | 61/42 | 72/50 | 76/53 | 79/54 | 80/55 | 80/55 |
| flip ≥ 2 (D-0069 working) | 0/0 **d100** | 1/1 d96 | 25/17 d23 | 47/32 | 61/42 | 72/49 | 77/53 | 79/54 |
| coscale | 70/45 | 65/40 | 66/41 | 67/42 | 67/42 | 69/44 | 67/42 | 67/42 |

The skill level of equipped debuffs tracks merc level (1.0 / 2.2 / 4.4 / 7.5 / 9.5 at Lv 1/3/5/8/10). About half of Lv 1 mercs and three quarters later equip a debuff.

How leveling pays off in landing:
- **flip ≥ 1:** 40 → 76% from Lv 1 to Lv 5 against the same kind of foe, then flat at 1 − resist.
- **coscale:** flat on-level. Against lower content it rises: a Lv 1 foe is hit 70 / 76 / 87 / 100% by Lv 1/3/5/8 mercs, and a 3★ costs −10.
- **chance:** never changes with level.
- **flip ≥ 2:** has the leveling curve but is dead at skill Lv 1–2 (fails C11).

**Quest battery at the final K** (`raw/r1-x2-final.txt`, heuristic, designed, n=600 paired, seeds 601–1200). Δ is quest success vs chance90.

| rule | Lv 1 | Lv 3 | Lv 5 | Lv 8 | Lv 10 | in-fight land% Lv 1 → 10 | deb% Lv 1 → 10 |
|---|---|---|---|---|---|---|---|
| chance90 (quest %) | 69 | 75 | 70 | 73 | 74 | 66 → 67 | 29.5 → 39.5 |
| flip ≥ 1 | −3 ±3 | −2 ±3 | −1 ±3 | +3 ±4 | +3 ±3 | 37 → 77 | 28.8 → 40.4 |
| flip ≥ 2 | −6 ±3 | −6 ±3 | −1 ±3 | +2 ±3 | +4 ±3 | 0 → 76 | 27.9 → 40.3 |
| coscale | 0 | 0 ±1 | 0 ±1 | 0 ±2 | +1 ±2 | 65 → 64 | 29.5 → 39.4 |

The battery at the old K (`raw/r1-x2.txt`, seeds 1–600) agrees: flip ≥ 1 −1 / −2 / +3 / +1 / −1.

**Verdict: flip ≥ 1, which is D-0069 with the threshold at 1.** It is now the sim default (`landRule: 'flip'`, `landHeads: 1`).
- It fits D-0069, because the threshold there is a working number. It is within 3 quest points of the flat rule at every level, and it keeps coins and the leveling reward.
- Debuff use barely moves (≤ 1 point), because 93% of equipped debuffs ride on attacks (x123-verify). A miss loses the rider, not the button.
- Its cost is at Lv 1–2: a pure debuff card lands 40% (resistant foes 28%), below the 60–75% band. It reaches 70% by Lv 4.
- **Principle: landing fixes dead buttons and pays off leveling. It does not set difficulty** (≤ 3–6 quest points between any two working rules). Pick it for feel and for D-0069, not for balance.
- coscale is DD's frame (it scales against foe level and star). It fits D-0069 only if the designer drops the flip. If coins must stay in landing, flip ≥ 1 is the rule.
- flip ≥ 2 stays rejected: every Lv 1 debuff is dead.

## 2. Math

**Why one flat K pair fails (C8).** The heuristic's quest success at a fixed K drifts up **+12 to +15 points from Lv 1 to Lv 10** (`raw/r1-grid-a1.txt`, at every K tested). The cause is merc sustain: heals scale with coins and foe damage with merc HP, so the mitigation share grows 18% → 27% (boss fights 35% → 51%).
- With a flat formula, a centred Lv 1 makes Lv 10 too easy. The best flat cell (hp 2.6, dmg 0.25, boss 1.35) gives quest 64 / 75 / 80 and boss 66 / 75 / 80 at Lv 1/5/10, so the boss is below band at Lv 1 and the quest is at the edge at Lv 10.
- **Fix in the formula, not in stars:** foe hit F(L) = K.dmg × (1 + **K.dmgPerLv** × (L − 1)) × mercHP(L). The foe hit tracks merc *effective* HP (HP grown by sustain), just as foe HP tracks the merc's real hit M′. It is still one formula with level-flat constants.

**Slope pick** (n=1,200 per cell, hp 2.6, dmg 0.25, boss 1.15; `raw/r1-grid-slope-n1200.txt`). Quest % at Lv 1/3/5/8/10:
- slope 0.02: 69 / 73 / 71 / 76 / 75
- **slope 0.025: 69 / 70 / 70 / 72 / 73** (the flattest; the default)
- slope 0.03: 69 / 70 / 68 / 69 / 67 (Lv 10 boss at 70)

### (a) restHeal 0.15: the default. hp 2.6, dmg 0.25, dmgPerLv 0.025, bossHp 1.15
Holdout seeds 601–1200, n=600 (`raw/r1-final-a025.txt`):

| Lv | quest | boss when reached | regular win | regular HP lost | rounds reg / boss | spike | lock | slog (boss fights) | r1 down | held |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 67 ±4 | 69 | 98.8 | 20% | 3.7 / 6.2 | 1.2 | 0 | 0.8 (2.1) | 0 | 1.4 |
| 3 | 70 ±4 | 73 | 98.7 | 20% | 3.6 / 6.1 | 1.9 | 0 | 0.6 (1.4) | 0 | 1.9 |
| 5 | 70 ±4 | 72 | 99.0 | 21% | 3.6 / 6.5 | 1.5 | 0 | 0.9 (2.9) | 0 | 1.6 |
| 8 | 71 ±4 | 72 | 99.5 | 21% | 3.6 / 6.4 | 2.1 | 0 | 0.5 (1.9) | 0 | 1.7 |
| 10 | 73 ±4 | 75 | 99.0 | 20% | 3.7 / 6.6 | 2.2 | 0 | 1.1 (3.4) | 0 | 1.7 |
| target | 60–80 | 70–85 | 93–99 | 15–35% | 3–5 / 6–10 | <5 | <1 | <2 | ~0 | – |

**T1–T3 are met at all five levels, with three edges.**
- Lv 1 boss is 69, one point under band and within noise. On 1,200 seeds it is 71.
- Lv 8 regular win is 99.5, just high.
- Boss fights run 6.1–6.6 rounds, at the low end of T1.

Before (round-2 baseline, flip ≥ 1): quest 69 / 75 / 79 / 84 / 85.

### (b) restHeal 0, no breather: kept ready. hp 2.6, dmg 0.21, dmgPerLv 0.02, bossHp 1.05
Holdout n=600 (`raw/r1-final-b.txt`):

| Lv | quest | boss | regular win | regular HP lost | rounds reg / boss | spike | slog | mitigation |
|---|---|---|---|---|---|---|---|---|
| 1 | 61 ±4 | 63 | 98.7 | 16% | 3.7 / 6.1 | 0.5 | 0.6 | 23% |
| 3 | 67 ±4 | 69 | 99.0 | 16% | 3.6 / 6.0 | 0.4 | 0.8 | 26% |
| 5 | 64 ±4 | 67 | 98.7 | 17% | 3.6 / 6.3 | 0.9 | 0.7 | 29% |
| 8 | 70 ±4 | 72 | 98.8 | 16% | 3.6 / 6.1 | 1.1 | 0.6 | 33% |
| 10 | 75 ±3 | 76 | 99.2 | 15% | 3.7 / 6.3 | 1.0 | 0.7 | 37% |

The holdout came in about 5 points below the fit seeds. On the grid, bossHp 0.95 adds about 4–6 points, which puts the quest at about 65–80, but boss fights then last 5.5–5.8 rounds (below T1).

**Principle: without a breather, T1 (boss length), T2 (fight cost) and T3 (boss odds) pull against each other.**
- The squad reaches the boss hurt, so the boss must be small (≈ 1 pack), and short.
- Regular fights cost only 15–17%, the bottom of T2. A merc that starts hurt has less HP to lose, and heals land fully, so mitigation is 23–37% vs 18–27% in (a).
- (b) works, but it is a narrower fit.
- The breather is a design ruling (designer). (a) is the default; (b) is one `k.dmg=0.21 k.bossHp=1.05 restHeal=0` away.

### Heuristic vs rollout, and which player the bands are for
Paired, n=150 seeds 601–750:

| | Lv 1 | Lv 5 | Lv 10 |
|---|---|---|---|
| (a) heuristic / **rollout** quest | 66 / **76** | 69 / **75** | 71 / **83** |
| (a) rollout − heuristic | +10 ±7 | +6 ±7 | +13 ±7 |
| (a) rollout regular HP lost | 17% | 15% | **12%** |
| (b) heuristic / rollout | 58 / 68 | 66 / 85 | 76 / 90 |
| (a) at slope 0.03: heuristic / rollout | – | 69 / 73 | 64 / 83 |

**Proposal: set the bands for the midpoint between heuristic and rollout (a competent human), and check both ends: heuristic ≥ 60, rollout ≤ 85.**
- The heuristic is a floor: rollout finds +6 to +13 points with the same cards, and the gap grows with level (more tools, more choices).
- Rollout is a near-ceiling with perfect information, and too slow for every cell.
- Calibrating on the heuristic leaves a skilled player at 83% at Lv 10, and findings.md says 80%+ reads as foregone.
- At the defaults, midpoints are about 71 / 72 / 77. **slope 0.03** gives about 71 / 71 / 74, with the heuristic at 69 / 68 / 67, all still in band. Switch to 0.03 if the bands move to the midpoint.
- Under rollout, T2 drops below 15% from Lv 5 (12% at Lv 10). Good play is supposed to cost less, so T2 should be a heuristic band only.

## 3. T4, T5, T6, T7, C8 at the defaults (a)
| Lv | T4 heuristic − naive (paired) | T4 rollout − heuristic | T5 designed − random | T6 2 under / on / 2 over |
|---|---|---|---|---|
| 1 | **+18 ±4** | +10 ±7 | +28 ±5 | – / 67 / 96 |
| 3 | **+27 ±4** | – | +21 ±5 | 20 / 70 / 97 |
| 5 | +39 ±4 | +6 ±7 | +19 ±4 | 24 / 70 / 95 |
| 8 | +49 ±4 | – | +19 ±5 | **40** / 71 / 92 |
| 10 | +55 ±4 | +13 ±7 | +17 ±4 | **42** / 73 / **88** |

- **T4 (decisions matter):** met from Lv 5. It is short at Lv 1–3 (+18, +27), because a Lv 1 kit has about two real choices. Rollout ≥ heuristic holds at every level (+6 to +13).
- **T5 (team design matters):** met at all five levels (+17 to +28). The gap shrinks with level as random squads gain tools.
- **T6 in levels fails at Lv 8–10.** Two levels under wins 40–42%, above the "at most half" line of 35–37. Two levels over at Lv 10 wins 88%, under 90.
- **T6 in power units holds at every level** (`raw/r1-t6-a.txt`, n=400, slope 0.02). Power = M′(L) × mercHP(L), offence × durability.

| Lv | one level = power × | quest halves at power ratio | quest reaches 90% at | quest at ×0.67 | quest at ×1.5 |
|---|---|---|---|---|---|
| 1 | 1.12 | – | 1.36 | – | 97 |
| 3 | 1.26 | 0.78 | 1.25 | – | 98 |
| 5 | 1.19 | 0.75 | 1.19 | 25 | 98 |
| 8 | 1.15 | 0.73 | 1.19 | 27 | – |
| 10 | 1.09 | 0.73 | 1.15 | – | – |

  **Principle: the fight responds to power the same way at every level** (the quest halves at ×0.73–0.78 power and reaches 90% at ×1.15–1.25). T6 fails in levels only because a level is worth ×1.26 power at Lv 3 and ×1.09 at Lv 10. That is the merc curve (x123), not the foe math. **Restate T6 in power:** "×0.67 power → quest ≤ half; ×1.5 → ≥ 90%" (measured 25–27% and 97–98%). Alternatively, steepen the late merc curve: the designer's call on what a level should feel like.
- **T7 (never bullshit):** met everywhere. Spike 1.2–2.2% (< 5). Lock 0. Slog 0.5–1.1% of all fights (boss fights 1.4–3.4%). Round-1 downs 0. Held 1.4–1.9% of fights. Random squads spike more (2.5–5.3% at Lv 10): bad team design is where the bullshit lives, which is C9 working.
- **C8 (level keeps the fight's shape):**

| Lv | attacks to kill a standard foe | foe attacks to down a merc | mitigation (boss fights) | rounds reg / boss |
|---|---|---|---|---|
| 1 | 2.2 | 5.9 | 18% (35%) | 3.7 / 6.2 |
| 3 | 2.3 | 5.8 | 20% (40%) | 3.6 / 6.1 |
| 5 | 2.3 | 5.7 | 22% (45%) | 3.6 / 6.5 |
| 8 | 2.4 | 5.2 | 26% (50%) | 3.6 / 6.4 |
| 10 | 2.4 | 5.2 | 27% (51%) | 3.7 / 6.6 |

  Hits to die fall 5.9 → 5.2 **by design**: that is the slope paying for sustain growing 18 → 27%. Net damage per fight (regular HP lost) stays at 20–21% at every level, and so does fight length. **Principle: keep the *net* shape flat (rounds, HP lost, odds), not the raw hit counts. Sustain is a merc tool that grows ("more tools", C8), and foe damage must grow with it, or the late game goes soft.**

## 4. Side table: stars on the new math (Lv 1/3/5/8/10, n=600 paired, slope 0.02; `raw/r1-stars-a.txt`)
| | Lv 1 | Lv 3 | Lv 5 | Lv 8 | Lv 10 |
|---|---|---|---|---|---|
| 1★ packs (quest %) | 67 | 73 | 70 | 76 | 77 |
| x4 schedule: one foe per regular pack at 2★ / 2★ / 3★ / 4★ / 5★, **on top of** the budget | −4 ±3 | −5 ±3 | −5 ±3 | −7 ±3 | −9 ±3 |
| stars=mix, **paid from** the budget | +2 ±4 | 0 ±4 | +3 ±4 | +2 ±4 | 0 ±4 |

- **Paid from the budget, stars are threat-neutral** (Δ 0 to +3). T8's pricing holds on the round-2 math. The small plus means dealt mods are priced slightly high, by about 2 points. Regular wins rise to 99.4–99.6%, because fewer, starrier foes fight worse than their price.
- **On top of the budget, the x4 schedule is a level tax** (−4 → −9, growing with level). It would erase the residual drift, but **that drift is now handled by the formula** (the slope). If both were used, the late game would be 6–9 points too hard.
- **Principle (x4-verify): stars should be readable danger the player opts into or reads on the card, paid from the budget, not a hidden difficulty curve.** Recommend stars=mix (budget-paid) as the late-game texture. If a quest needs more danger, put stars on top only as a shown elite pack that pays its reward (C10).

## Verdicts
1. **Landing: flip ≥ 1 (D-0069 compatible), now the default.** It is within 3 quest points of the flat 90 − resist rule, and it keeps coins and the leveling reward (40 → 80% over Lv 1 → 6). Lv 1 pure debuffs land 40%, which is weak but alive. A *proposed* decision is needed only if the designer prefers DD's coscale (no flip) or wants D-0069's threshold fixed at 1.
2. **Math: a flat K pair cannot meet T1–T3 at both level ends.** Merc sustain grows about 1.5× faster than merc HP. **One formula with a level slope on foe damage can:** H = 2.6 × M′(L), F = 0.25 × (1 + 0.025 (L − 1)) × mercHP(L), boss = 1.15 packs. Quest 67–73, boss 69–75, regular HP lost 20–21%, rounds 3.6–3.7 / 6.1–6.6 at Lv 1–10, T7 clean.
3. **T3's regular-win band (93–99) sits at its top edge (98.7–99.5)** whenever the quest is in band. That is C3 working: regular fights cost, quests kill. Proposal: either accept regular win ≤ 99.5, or replace the band with "regular-fight cost 15–35% and a quest loss usually comes in the boss or the third fight".
4. **No breather (b) works but fits narrowly** (quest 61–75, boss 63–76, boss fights about 6 rounds, cost at the floor). The breather is the designer's ruling.
5. **Bands for the midpoint between heuristic and rollout** (proposal). At the midpoint, slope 0.03 is the better fit.
6. **T6 belongs in power units:** the response is level-flat in power (halves at ×0.73–0.78).

## Final params (set)
- `sim/params.mjs`: `landRule: 'flip'`, `landHeads: 1` (were `'chance'` / 2). `restHeal` stays 0.15.
- `sim/enemies.mjs` K: `dmg: 0.25` (was 0.22), **`dmgPerLv: 0.025`** (new), `bossHp: 1.15` (was 1.5). `hp` stays 2.6.
- **PENDING, outside my files:** `enemies.mjs F()` must apply the slope:
  `export const F = L => K.dmg * (1 + (K.dmgPerLv || 0) * (L - 1)) * mercHP(L);`
  Until this line lands, the lab's defaults run a **flat** 0.25, which is too easy from Lv 3 on (≈ +8 quest points at Lv 5, +12 at Lv 10, per `raw/r1-grid-a2.txt`: flat vs slope 0.025 at the same dmg). `exp/r1-calibration.mjs` detects whether F applies the slope and applies it itself if not, so its numbers are the intended formula either way.
- Kept ready: (b) `restHeal 0, k.dmg=0.21, k.bossHp=1.05, dmgPerLv 0.02` (or bossHp 0.95 for about +5 quest points, at the cost of shorter bosses). Midpoint bands: `dmgPerLv 0.03`.

## Open
- Lv 1 T4 (+18) is short. That is kit size, not foe math. R2 support rules might add Lv 1 choices.
- Boss length sits at the bottom of T1 (6.1–6.6). R3's mechanics may lengthen it; re-check bossHp after R3.
- The t6 and stars tables ran at slope 0.02. At 0.025 the late cells move by 1–4 points, and no verdict changes.
