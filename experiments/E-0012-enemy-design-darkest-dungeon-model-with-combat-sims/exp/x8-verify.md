# E-0012 X8 adversarial verify (2026-10-23)

This verify tries to refute `x8-merc-balance.md`. I re-read the code paths (engine turn loop, status spending, the `quick` emulation, overrides, policies), re-summarised X8's raw files, and ran a new battery on **new seeds 5001–5600** (600 designed squads per arm per level, Lv 1/5/10). That battery checks the final set, adds three controls, and gives exact paired CIs. Script: `exp/x8-verify.mjs` (copies X8's quest, calibration and policies; X8's script runs a CLI on import). Raw output: `raw/x8v-bat.txt`, `raw/x8v-rz.txt`.

```
node exp/x8-verify.mjs bat lvls=1,5,10 n=600 off=5000     # ~9 min on 4 cores
node exp/x8-verify.mjs rz lvl=5 n=60 off=5000 [ov=support] # rollout Z=2 vs Z=0.5 on forced-in support cards
```
Controls: **naiveQ** is the naive player also given the quick rule (the rule is a game rule, so the naive baseline has it too); it plays the first quick card in equip order. **xtra** gives the squad one free extra FULL heuristic action per round. **sup3** is the support override at 3.0 attacks of payoff (X8 tested 1.5). "final" = support+reachSoft+front+heal+taunt+exposed+dot.

## New-seed battery (quest %, paired Δ ± 95%)
| | Lv1 | Lv5 | Lv10 |
|---|---|---|---|
| heuristic, base | 67.2 | 72.5 | 78.8 |
| quickS, base (Δ vs heur) | 70.5 (+3.3 ±3.1) | 81.8 (+9.3 ±3.4) | 87.7 (+8.8 ±2.9) |
| quickS, final (Δ vs quickS base) | 71.8 (+1.3 ±3.4) | 82.5 (+0.7 ±3.4) | 84.0 (−3.7 ±3.1) |
| **xtra** (a free full action, Δ vs heur) | 89.0 (**+21.8** ±3.3) | 92.5 (**+20.0** ±3.4) | 94.2 (**+15.3** ±3.1) |
| naive base / naive final / **naiveQ final** | 45.2 / 48.3 / **56.2** | 24.5 / 27.5 / **42.2** | 18.3 / 19.7 / **31.3** |
| **T4 before** (heur − naive, base) | 22.0 ±4.2 | 48.0 ±4.2 | 60.5 ±4.0 |
| T4 as X8 computes it (quickS final − naive final) | 23.5 | 55.0 | 64.3 |
| **T4 fair** (quickS final − naiveQ final) | **15.7 ±4.0** | **40.3 ±4.3** | **52.7 ±4.1** |
| **T5 before** (designed − random, heur base) | 28.2 ±4.6 | 26.7 ±4.6 | 23.7 ±4.5 |
| **T5 after** (designed − random, quickS final) | 24.2 ±4.8 | 17.7 ±4.3 | 16.2 ±4.1 |
| h2 support (1.5) − h2 base | −1.0 ±2.0 | −1.3 ±2.5 | 0.0 ±2.0 |
| h2 **sup3** − h2 base / heur sup3 − heur base | −2.7 ±2.5 / 0.0 ±1.8 | −1.0 ±3.1 / +2.7 ±2.3 | +1.8 ±2.3 / +1.2 ±1.9 |

Quick/extra actions per quest: about 10–15 on top of about 60 merc turns, so the squad gets **about 20% more actions**.

## Claims
| # | X8 claim | verdict | evidence |
|---|---|---|---|
| 1 | About a quarter of the kit is dead, and it is the support half (ally buffs 22/29, self 18/23 dead at Lv5) | **CONFIRMED** | Re-summarised `raw/x8-cards.json`: ally-buff use 11/5/5%, self 10/6/6%, the same dead lists. |
| 2 | "Not policy blindness": the rollout used dead cards only 0–8 points more, with value within noise | **WEAKENED** | That is absence of evidence. Per-card n was 2–36 (±11–42 points). `rcards` keeps the heuristic's pick unless a K=8 paired gain beats Z=2, so a buff worth a few % can never pass. My rz check (48 forced-in support instances, Lv5): Z=0.5 doubles support use (6→12%), Δquest −4 ±14, Z=2 +10 ±12. Inconclusive both ways. The claim holds only as "no large hidden value". |
| 3 | Tempo is the cause; "a support turn loses whatever its size"; Embolden Ally −31 ±23 etc. under h2 | **CONFIRMED in direction, WEAKENED in wording** | At quest level, buffs at 3.0 attacks of payoff still move nothing (sup3 −2.7…+2.7, ±2–3). The xtra control agrees: a free action spent on support (quickS) is worth only about half a free action spent on anything (+3/+9/+9 vs +22/+20/+15). The per-card h2 losses are n=8–16 picks out of 13 cards × 3 policies, which is multiple comparisons. "Whatever its size" was tested to 3.0 only, with heuristic/h2 only, and in 3.5-round fights (T1 allows up to 5). Scope it: "in fights of about 3–4 rounds". |
| 4 | Strict-better siblings (Lance > Ice Shard, Arcing/Chain > Spark) dominate; Lance share 8.2→2.0% | **CONFIRMED (finding), WEAKENED (fix)** | The data matches. The 8.2→2.0% and 7.4→2.6% shares come from the REJECTED hard `reach` (`ov=all` uses `reach`, not `reachSoft`). Under the adopted soft rule Lance is 1.0 to ANY rank + Chilled against Ice Shard's 1.0 to ranks 1–3, so it is still the strictly better sibling; only the star differs (2★ vs 1★; findings E-0007 allows "at most a little stronger"). Lance's share under the final set was never reported. |
| 5 | Heals are the strongest class (+8…+12 per card, Dark Heal +18/+23/+20, about twice Heal Ally) | **WEAKENED** | "Value" = quest Δ vs an EMPTY slot. That measures irreplaceability, not power. Mercs hold 2.3 attacks, which cover for each other; the squad's one heal has no backup. The same metric gives Lv1 attacks +18 because Lv1 mercs have few cards (Close Fire Spray +40, Arcing Bolt +37). Dark Heal (0 cd, 1.2) vs Heal Ally (cd 1, 1.0) is a real structural gap, but "twice" also reflects what else Holy mercs carry (several heals and shields). |
| 6 | Skill power spread: top 3 − bottom 3 = 17.5/13.0/13.3 → 15.9/10.5/13.9 after the budget fix | **WEAKENED** | The top 3 includes Ancient Blood +12.2 ±17 (in 2% of squads). With about 28 coefficients at ±4–17, top 3 − bottom 3 carries roughly 6+ points of pure selection noise, and the before/after change is inside it. The well-sampled part holds: Dark, Lightning and Holy sit about +5…+13 at ±3. |
| 7 | Status numbers barely matter (each strip within ±2.3); Shocked the only steady sign; overlap 0.1% | **CONFIRMED** | `raw/x8-strip.txt` matches. My paired CIs for small perturbations are ±2–3 (discordance 5–10%), so Shocked −3/−2/−3 is probably real, and X8's ±5 is conservative (see 15). |
| 8 | Fix 1 quick support: quests +6/+10/+10 | **CONFIRMED (smaller at Lv1)** | New seeds: +3.3 ±3.1 / +9.3 ±3.4 / +8.8 ±2.9. |
| 8a | Quick rule: dead support cards 22/29 → ~0/4 at Lv5 | **CONFIRMED in substance, misreported** | "0/4" is the count among cards with n≥20 in a 150-quest run, so only 4 cards qualified (29 before). At n≥5 it is 2/30 ally-buff and 2/24 self. Use per turn is understated: each quick action emits a second `turn` event (about 11–14 extra per quest), so the denominator is inflated by about 15–20%. |
| 8b | Final table, **T4 smart − naive 21→26 / 46→55 / 56→64** | **REFUTED** | The naive arm never got the quick rule, but the rule is a game rule. With naive also using quick cards (naiveQ, +8/+15/+12 for it), T4 **falls**: 22→16, 48→40, 60.5→53. Lv1 T4 is even further below the ≥30 target. |
| 8c | Final table, T5 designed − random 27→25 / 22→20 / 17→16 | **WEAKENED** | New seeds: 28→24, 27→18, 24→16. Random squads gain more from a free support action (+9/+19/+13) than designed ones (+5/+10/+5), so the rule erodes C9/T5 by 4–9 points. |
| 8d | Final quest 69→75 / 72→83 / 78→86, HP1 20→19/17/16 | **CONFIRMED** | 67→72 / 73→83 / 79→84; HP1 18.1/18.0/15.9. |
| 9 | Overrides alone (h2) −4/−5/+2; the ~+10 rise is the quick rule | **CONFIRMED** | Raw `x8-ablate-reach` final matches. New seeds: on top of quickS the overrides add +1.3/+0.7/−3.7 (nothing). |
| 10 | 1b support (≥1.5 attacks, 3-round defense) alone is 0 | **CONFIRMED** | −1.0/−1.3/0.0 ±2. |
| 11 | 2 card budget (reachSoft + front) near neutral −3/−2/+1 | **CONFIRMED, with a note** | Matches the raw data. It is neutral by offsetting, not by pricing: 4 nerfs plus `front` alone at +1.3/+3.7/+6.3. `front` makes 58 edits, not the stated 54. |
| 12 | 3 sustain metered by cd/uses, "a stress price alone does not meter a heal, because stress is paid between quests" | **WEAKENED** | The rule touches one card (Dark Heal), so it is a class rule in name but an instance patch in effect. The stress premise was not measured: the sim has no cross-quest stress, so it prices stress at about zero. In the game D-0042 carries stress across quests, and D-0072 chose stress as Dark's price. DD itself meters heals by size (small heals, no cooldowns), not cooldown. "Never by stress alone" is a sim artifact until a quest chain with carried stress is simulated. |
| 13 | 4 taunt + Braced 30%: 0/+1/+1, use 15→32% | **CONFIRMED** (power-neutral; "teeth" still unshown) | Raw data matches. |
| 14 | 5 Exposed only, Mark a tag: power-neutral | **CONFIRMED** | Raw data matches; the readability case is a design argument, not a sim one. |
| 15 | 6 DoT 25%: 0/+1/+3 | **CONFIRMED neutral**; "pays interest" untested | Inside the paired CI. |
| 16 | Noise: a paired quest Δ at n=300 ≈ ±5 | **CONFIRMED (conservative)** | Exact paired CIs here: close arms have 5–24% discordant pairs, ±2–4 at n=600 (±3–5 at 300). Arms vs naive or random squads: ±4–5 at 600. |

## Mechanics checked (code paths)
- **Quick emulation** (`f.queue.unshift(u.id)`): no double DoT tick (`dotRound`), and cooldowns and round counts tick once (`last` check). Two small biases, both against quick: a self-buff gained in the quick turn loses its "fresh" flag, so it ticks one round early. **Empowered** is spent by any action (`if (emp > 1) use('Empowered')`), so an Empowered merc that takes a quick buff wastes it. The extra `turn` event inflates use-per-turn (8a).
- `h2pick`'s +0.5 for cooldown cards cancels `score`'s −0.5 cd penalty, so it adds no bias. `h2` equals `heuristic` at base numbers (n=1 buffs give extra=0); its output is identical.
- `withParams` copies P after the `dot` override mutates `P.dotShare`, and DoT potency is merc-only (`src.merc`), as claimed.

## Missed by X8
1. **The quick rule is mostly action economy.** It adds about 20% more squad actions. A free action spent on anything is worth twice what quick support delivers. The rule inflates squad power (X8 flags the recalibration) and also **shrinks both "skill matters" targets**: T4 by 7–8 points and T5 by 4–9 points (8b, 8c). It works against the designer's "team design / decisions rewarded".
2. **It conflicts with designer words in D-0041** (proposed, the designer's text): "everyone acts once per round", and speed is a coin flip so strats stay dynamic "(instead of buff A, then A attack)". A free buff before your attack each round is exactly "buff A, then A attack". X8's Open asks for a ruling but doesn't surface this. The findings ledger's open taunt item ("needs teeth (free action, damage cut)") supports a free action for tank tools only.
3. **The untested alternatives fit D-0041 better:** support as riders on attacks (X8's DD alternative), support that also deals reduced damage, or quick only for the round-1 opener. Test one of them against T4/T5 with naiveQ-style fair baselines.
4. **The value metric** (Δ vs an empty slot) measures irreplaceability (5). Measure value against the best alternative card instead (swap, not remove) before calling a class "strongest".
5. T7 (bullshit detectors), boss odds and T1 fight length were not re-measured after the quick rule, though the rule changes action count by about 20%.

## Verdict
X8's diagnosis holds: support is dead because a turn spent on it loses to an attack in short fights, statuses are weak, and reach plus heals dominate. Fix 1's headline benefit to decisions (T4) is an artifact of a baseline without the rule, and fairly measured it cuts both T4 and T5. Recommend that C12 not be proposed as "quick action" until a rider-style or reduced-damage-support variant is compared on fair baselines, with D-0041's "act once per round / not buff-then-attack" put to the designer. The heal-metering principle needs a carried-stress test before it can be stated as "never by stress alone".
