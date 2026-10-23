# E-0012 R2 adversarial verify (2026-10-23)

This verify tries to refute `r2-support.md`. I re-read the code paths it relies on: `P.support` and `P.healMeter` in `engine.mjs` (`cardRules`, `toRider`, `basicOf`, `riderSets`, the rider sub-call in `useAbility`, quick in `act`), the naive and heuristic policies, `betweenQuests`, and the chain. I recomputed between-arm intervals from R2's raw files and ran a new battery on **fresh seeds 3001–3600** (n = 600 paired, designed squads, heuristic, Lv 1/5/10, R2's matched K from `raw/r2s-match.json`).

Script: `exp/r2-verify.mjs`. It runs R2's own `cell` command for the replication. New arms run in a copy of R2's harness, which reproduces R2's cell exactly (sanity Δ = 0.0 at every level). Raw output: `raw/r2v-*.json|log`.
```
node exp/r2-verify.mjs rep ; node exp/r2-verify.mjs new ; node exp/r2-verify.mjs chain ; node exp/r2-verify.mjs fb ; node exp/r2-verify.mjs sum
```
New controls:
- **riderStrip** is rider with the riding support removed: the 0.7 attack stays and nothing rides on it.
- **heal80cd** makes ally heals ×0.8 and keeps their cooldowns. R2's `size` arm also deletes every heal cooldown.
- **chain swap**: in 3-quest chains, Dark Heal holders play with Dark Heal or with the equip rule's next pick.

## Fresh-seed replication (R2's cell, seeds 3001–3600; Δ paired ±95%)
| Lv 1 / 5 / 10 | quest vs none (residual) | raw power (K×1) | ΔT4 vs none | ΔT5 vs none | dead support slots | boss rounds |
|---|---|---|---|---|---|---|
| none | 72.8 / 71.5 / 73.0 | · | (T4 19 / 42 / 54) | (T5 29 / 21 / 17) | 29 / 76 / 66% | 6.0 / 6.2 / 6.1 |
| quick | −3.5 / −0.5 / +0.3 (±3–4) | +5.5 / +10.7 / +10.8 | −3.0 / +2.0 / −0.2 (±4–5) | −0.7 / +0.5 / −1.5 (±5) | 5 / 8 / 10% | 5.9 / 5.9 / 5.9 |
| rider | −3.2 / −0.7 / −1.0 | +10.7 / +8.2 / +6.3 | +1.5 / +1.8 / −0.7 | **−9.2 ±5.0** / −1.7 / −2.2 | 5 / 12 / 9% | **5.6** / 6.0 / 6.0 |

The same between-arm deltas, recomputed from R2's own raw data (`r2s-main.json`, which R2 did not report as paired Δ): rider ΔT5 −4.0 / −1.8 / −2.2, pooled over levels **−2.7 ±2.9**. Quick ΔT4 +6.3 / +3.5 / −0.3, pooled +3.2 ±2.8. Quick ΔT5 pooled +3.4 ±2.9.

## Claims
| # | R2 claim | verdict | evidence |
|---|---|---|---|
| 1a | Every rule revives support (dead slots none 22/70/70% → rider 6/10/16%, quick 6/7/10%) | **CONFIRMED** | Fresh: none 29/76/66% → rider 5/12/9%, quick 5/8/10%. **The riderStrip control shows the revival is real, not just a free attack.** With the riding support removed, dead slots return to 20/77/68% and support share falls from 21/20/13% to 10/6/4%. The heuristic plays rider cards for the buff. The riding support is worth **+2.7 / +5.3 / +5.0** quest points (±3–4, pooled about +4.3 ±2), so the support content matters. |
| 1b | At matched difficulty no rule hurts T4 or T5 | **T4 CONFIRMED; T5 WEAKENED for rider** | T4: every arm is within ±5 of none on both seed sets. T5: rider is below none in all 6 cells (R2 −4.0/−1.8/−2.2, fresh −9.2/−1.7/−2.2). Pooled, that is about **−3.5 ±2**, mostly at Lv 1. R2 called its own −2…−4 "within noise" per cell, but did not pool it. Cause (code): at Lv 1, **100%** of rider cards use `basicOf`'s plain fallback, so a misplaced support merc still gets a 0.7 hit (`fb` below). That erodes C9 / the designer's "team design is rewarded". |
| 1c | x8-verify's "quick cuts T4 and T5" does not hold at matched difficulty | **CONFIRMED** | Pooled over both seed sets, quick ΔT4 ≈ +1.4 ±2 and ΔT5 ≈ +1.4 ±2. Neither cuts nor raises. |
| 1d | At Lv 1 every rule raises T4 by about 6 (a 2–3-card kit gains a second choice) | **REFUTED** | Fresh: quick −3.0 ±4.7, rider +1.5 ±4.9. R2's +6 was one seed set's noise. Lv 1 T4 stays 16–20 under every arm, far under T4's ≥ 30. |
| 1e | Raw power: quick +10/+12/+10, rider +13/+10/+6 (falling with level) | **CONFIRMED** (quick weaker at Lv 1) | Fresh: quick +5.5/+10.7/+10.8, rider +10.7/+8.2/+6.3. |
| 1f | Matched residual −3…+3 | **CONFIRMED** | Fresh residuals −3.5…+0.3. Lv 1 runs about 3 low for both rules, at the edge of noise. |
| 2 | Swap: the 4-card kit is flat; only heals (+5…+10) and quickTank's tank cards (+5/+7) beat their replacement; debuff-only −4…−6 | **PLAUSIBLE, not re-run** | The method is sound (paired, the equip rule's next pick). Two caveats. First, about 60 cells at ±3–5 means a few "+5" cells are expected by chance, and quickTank tank +5/+7 is one such pair, never replicated. Second, it uses the heuristic only, so a card that needs foresight reads as flat. "Liveness, not unique value, is the bar" is a design argument the data allows but does not prove. |
| 3a | Heal meter: size 0.8 is power-neutral and keeps T4; cooldown costs 3 points; "meter by size, not by cooldown" | **WEAKENED (confounded)** | R2's `size` arm does two things: ×0.8 **and deletes every ally heal's cooldown** (`meterHeal`: `const { cd, ...o }`). The clean arm (×0.8 with cooldowns kept, heal80cd) costs **−1.5 / −4.2 / −5.8** (±2–3) in quest and T4, which is worse than R2's cooldown arm (−3). Size80's neutrality is cooldown removal (worth about +3…+4) paying for the 20% cut. What the data shows is this: trading cooldowns for smaller heals is power-neutral and makes healing more frequent (heal share 8.5 → 10.1%), which is DD-like. It does not show size as a meter, because the trade removes a meter. |
| 3b | Size 0.8 cuts Dark Heal's lead as much as the cooldown does | **WEAKENED** | R2's own numbers: Lv 5 +22 → +13 / +12. At Lv 10, +19 → +15 / +17 at ±8 (n 132), which is noise. |
| 3c | Size 0.6 overshoots (−7…−9 quest and T4) | **CONFIRMED** (from R2's raw; not re-run) | The same confound applies (cooldowns also removed), so ×0.6 with cooldowns kept would cost even more. |
| 4a | Carried stress makes D-0072's price a real cost: free → priced −5…−7 chain points, 2× Breakdowns, use −¼ | **CONFIRMED** | R2's `r2s-chain.txt` matches. The no-stress-heal control is exactly 0. My chain run: free vs priced +5.9 / +5.5 (with Dark Heal arms). |
| 4b | "A stress price does meter a heal"; X8's premise refuted | **WEAKENED** | The premise was a sim artifact (no carry), as x8-verify said. **But the price does not take away the card's dominance.** Chain swap, holders, fresh seeds: with Dark Heal vs its next-best card, the whole 3-chain is won **+19.8 ±5.9 (Lv 5) / +18.7 ±5.5 (Lv 10)** at the written price, vs +25.0 / +22.9 when free. The price removes about a fifth of the lead. R2's chain is also a worst case. Between quests there are only stress −10 and 50% of missing HP, and D-0042's "rest in buildings at base" is not modelled. The price's weight as a meter is set by an unruled base-economy number. Part of the price ×2 effect is policy: the heuristic reads `stressCost` with a fixed weight (`policy.mjs` `v -= stressCost*0.25…`). |
| 4c | Price ×1 + cd 1 costs as much as doubling the price | **CONFIRMED, but scoped** | Most of the cost lands in link 1 (holders won 73 vs 80% in link 1). The cooldown is an in-quest meter, not a chain effect. |
| 5 | Readability rules on, power-neutral | **not re-tested** | Already confirmed by x8-verify. R2's Lv 1 T4 −6 ±6 watch item stands. |

## Verdict items
| R2 verdict | verdict | why |
|---|---|---|
| V1 C12 "support rides on action (rider)" is the recommended rule | **WEAKENED** | Liveness and T4 hold, and the support part has real value (1a). Two problems remain. (i) **It conflicts with `docs/findings.md` "Doesn't work: Generic attacks on non-weapon skills" (E-0007: non-weapon skills should buff the merc's weapon or spell attacks).** `basicOf` falls back to a generic plain hit for **100% / 64% / 42%** of equipped support cards at Lv 1/5/10 (fresh squads, `fb`). The top skills are Leadership, Defender, Precision, Concentration and Performance, so most rider cards are exactly the generic attack the ledger rejects. (ii) It erodes T5 by about 3–4 points (1b), for the same reason. A rider that fits both findings rides on the merc's **own weapon or spell attack**, not on a new generic hit: the buff is attached to an attack card the merc already plays. That variant is untested. |
| V2 Rider fits D-0041; quick is ruled out by D-0041's words | **CONFIRMED in logic** | One card is one action, by construction (`act`: the rider sub-call is part of one `useAbility`; no second turn). Quick is a second card in the same turn. The ruling stays with the designer: quick is equal to rider on T4 and T5 in the sim (1c), so the case against it is D-0041 alone, not the numbers. |
| V3 Recalibrate: K.dmg ≈ 0.30, dmgPerLv ≈ 0.012; boss at the bottom of T1 | **CONFIRMED** | 0.25 × slope × match = 0.298 / 0.314 / 0.331, so 0.30 + 0.0125/Lv. Fresh boss rounds under rider 5.6 / 6.0 / 6.0 (T1 6–10). Spikes 2.5–2.9% (< 5). |
| V4 The kit is flat; debuff riders next | **PLAUSIBLE** | See claim 2. The next step should use the weapon-rider form (V1 (i)), not more generic attacks. |
| V5 Meter heals by size and campaign carry, not by cooldown | **WEAKENED** | 3a: size 0.8 is neutral only because it also deletes cooldowns. 4b: the stress price is a real cost but leaves Dark Heal +19 points over its alternative across a whole chain. Supported version: smaller, cooldown-free heals are a power-neutral, DD-like trade, and carried stress is a real but weak price whose size depends on base rest. |

## Missed by R2
1. **Generic-attack conflict with the findings ledger** (V1). R2 checked D-0041 but not `docs/findings.md`. The rider as built gives non-weapon skills a plain attack in most slots.
2. **T5 erosion under rider** shows up only when the cells are pooled (−3.5 ±2). The Lv 1 mechanism is the generic fallback.
3. **The `size` arm is two changes** (×healSize plus cooldown removal). It needs the heal80cd control before "size, not cooldown" can be stated.
4. **Dark Heal stays the dominant card across chains** (+19/+20 chain points at price ×1). The stress price alone does not make it a choice. Any class fix is the designer's call (the size of the Dark price, or base rest cost).
5. **Lv 1 T4 is 16–20 under every arm** (target ≥ 30). "Keeps T4" keeps a failing target there. No support rule fixes it.
6. Not run (R2 lists most of these itself): rollout under rider, riderPower 0.6/0.8, rider at matched K with stars, and base stress relief in chains. The T4 "better of two naive habits" is chosen per cell after the fact, a small max-selection bias that lowers T4 for non-none arms (harmless here: rider's naive and naiveAtk differ by ≤ 5).
