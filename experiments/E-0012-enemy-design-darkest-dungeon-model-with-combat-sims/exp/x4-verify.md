# E-0012 X4 adversarial verify (2026-10-23)

This record checks `x4-mods.md` and `x4-mods.mjs`. I edited neither file. `exp/x4-verify.mjs` imports X4's own cells (`fightCell`, `questCell`, `FIXES`) and reruns them on fresh seeds. It also adds probes that read what a mod actually does in a fight.

Commands: `node exp/x4-verify.mjs v-run <set>`, where set is `probes | price | stars | quests | packs | decide | combos-orig | combos-prop`.

Seeds and sample sizes:
- Fights and quests use fresh seeds 20001+, all at Lv 5. Fights n=2000, quests n=2000 (X4 used 600), all paired against a baseline on the same seeds.
- Decide uses seeds 40001–40600, n=600 (X4 used 300), heuristic vs rollout.
- `combos-orig` replays X4's own seeds 1–6000 so that every unwinnable fight can be read. X4 printed only 12 of its 65.
- The 95% ranges are paired: ±0.1–0.4 points on squad HP lost, about ±1–1.7 points on quest success.

## Verdicts

### §1 Mod prices
| claim | verdict | evidence |
|---|---|---|
| HP-lost threat × per mod (±0.05) | **CONFIRMED** | Fresh seeds put every price within 0.06 of X4's. Volatile 1.62 (X4 1.56), Riposting 1.67 (1.61), Relentless 1.88 (1.88), Brutal 1.29, Hasted 1.27, Commander 1.26, Bulwark 1.25, Enraged 1.20, Charging 1.18, Regenerating 1.15, Armored 1.14, Executioner 1.02, Splitting 1.05. Fixed Volatile 1.41, fixed Riposting 1.32. Control: rebuilding the subject with no mod gives Δ 0.00, so `variant()` matches the pack's foe. |
| Quest threat × column (±0.3) | **REFUTED as a measurement** | At n=600 the quest curve is flat between m 1.5 and 2 (72 → 71). Readings there swing by ±0.5 or more. At n=2000 the quest prices agree with the HP prices, not with X4's quest column: Volatile ≈1.43 (X4 1.17), Riposting ≈1.39 (1.34), Brutal ≈1.27 (1.12), Relentless ≈2.0 (1.43), Executioner ≈1.15. Quest curve: m 1 / 1.5 / 2 gives 78.6 / 74.2 / 69.6. Treat X4's quest column as noise. That includes "Armored 1.25", "Warded 1.00", "Commander 0.99" and "Charging 0.99". |
| "A mod that taxes every fight with no answer is expensive" | **CONFIRMED, and stronger** | It holds on quests too. Volatile costs −3.8 ±1.4 quest points and Riposting −3.4 ±1.3, both about as much as a ×1.5 foe (−4.4). Fixed Volatile costs −2.0 ±1.2. |
| Defense and sustain mods cost about 1.15; speed is priced like damage | **CONFIRMED (Lv 5 only)** | Armored 1.14, Regenerating 1.15. Hasted 1.27 ≈ Brutal 1.29. Hasted is a flat +3 speed while speed bands rise +0.29 a level, so its price is not level-flat. It was never measured off Lv 5. |
| Executioner "almost never fires", so it is free: cut | **WEAKENED** | Its +50% applies to 4.2% of its hits on mercs in single fights from full HP, but to **19.6%** in quests with HP carried (n=1000). Quest price is about 1.15 (−1.3 ±0.9, n=2000), close to Armored. "Rarely fires" is an artifact of the from-full-HP bed. Cutting it is still defensible, but on a different ground: it asks for no decision. |
| Splitting: "a full line never has room"; the fixed version "splits when room appears" | **REFUTED (the mechanism)** | It splits in **46%** of fights. The original and FIXES Splitting run the same code: neither checks the crossing moment. Both return when HP > 50% or there is no room, and both split on any later hit. So "fixed also 1.03" reran the same mod. Splitting is cheap because a split halves the remaining HP into two bodies and adds **no HP**, only one weak extra actor. The cut-or-rework verdict stands. The principle becomes: *a mod that redistributes HP without adding any is nearly free.* |

### §2 Stars
| claim | verdict | evidence |
|---|---|---|
| E7 table: a 5★ is about 4.8× a 1★, so T8 fails | **CONFIRMED** | 5★ with E8-dealt mods is 4.89× (X4 4.83). Spike 2.65%, slog 2.90%. |
| Threat is multiplicative; `threatOf()`'s √ underprices stars | **CONFIRMED** | `enemies.mjs:279/282` uses √(HP × dmg). That is the code, not a measured result. |
| Proposed table measures 1.27 / 1.55 / 1.97 / 2.34; T8 passes | **CONFIRMED** | Fresh seeds: 1.27 / 1.56 / 2.01 / **2.42**, with steps ×1.27 / 1.23 / 1.29 / 1.20. It passes, but sits near the top of the 2–2.5 band. 5★ spike 1.10%, slog 0.35%. |
| "Higher stars get stranger, not much bigger" | **CONFIRMED, already a finding** | This is findings.md (E-0007): "higher stars should be weirder, at most a little stronger". X4 re-derives it for foes. Under the proposed table the frame alone gives 1.27 / 1.32 / 1.46 / 1.50 (X4 raw), so above 2★ a star is almost purely its mod count. |

### §3 Bullshit at 5★
| claim | verdict | evidence |
|---|---|---|
| "Relentless was in **every** original unwinnable fight" | **REFUTED** | X4's own seeds 1–6000 reproduce exactly 65 unwinnable fights. **Relentless is in 41 of 65.** Its own raw output already lists three without it (e.g. Brute: Volatile+Hasted+Regenerating). The true common factor is the **frame**: 53 of 65 are Brutes, 9 are Bruisers and 3 are Guards. Regenerating appears in 30 and is in 19 of the 24 without Relentless. "Boss only" for Relentless is still supported: about +7 loss points, 63% of unwinnables, price 1.9–2.0. |
| "E8's dealing rules barely matter" | **WEAKENED (scope)** | It was tested only at 5★, where two E8 rules are off by construction: tempo+dmg is gated only at ≤3★, and Relentless is allowed at 5★. The ×1.6 cap and the never-immune clamp *cannot* bind while the ≤1-per-tag rule is on. The biggest single dmg mod is ×1.5 (Executioner) and the highest defense is 0.25 + 0.3 = 0.55 < 0.6. So "identical with the cap off" is a tautology. It is not evidence that the cap is useless; the cap is redundant **with** the tag rule. The rules at 3–4★ (the Relentless gate) were never tested. |
| "≤ 1 dmg mod is the rule that works" | **CONFIRMED, and stronger** | Probe on 5★ fixed Charging: alone, 15% of shown hits exceed half the target's max HP. With Brutal added (no-rules dealer), **51%** do, 26% are ≥60%, and the max is 133%. |
| Charging fix: "a telegraphed hit caps at ½ a merc's max HP and never crits" | **WEAKENED: the cap is not a cap** | The no-crit part works (`critOf` + `special.crit: -1`). The cap does not hold. Of 2317 fixed Charged Blows on 5★ subjects, **15.3% exceed ½ of the target's max HP, 7.8% are ≥ 60%, and the max is 100%** (a full healthy merc). Under the proposed table: 14.3%, 7.0% and 86%. Cause in code: `FIXES.Charging` clamps the *base* to 0.5 × `mercHP(L)`, the level average. `damageOf` then applies dealMult, moreOf and the target's takenMult (Exposed and similar) after the clamp, and low-CON mercs sit below the average. The fix still cut the big-hit add from +15 to +5.5 points. The principle X4 wants needs: *a cap applies to the final number against the target's own max HP.* |
| Regenerating compounded with stars; fix: scale on the 1★ body | **CONFIRMED (code)** | `MODS.Regenerating` heals 10% of `u.maxHp`, the starred HP. The fix divides by `K.stars[star].hp`. |
| Vampiric needs the same 1★-scaling fix | **WEAKENED (low value)** | Vampiric heals 50% of the damage it *deals*. Star damage is ×1.15 in both tables, so the fix changes its healing by about 13%. The residual unwinnable fights (Brute + Vampiric/Regenerating + Armored/Bulwark/Riposting) come from sustain on a 3.0-HP-weight, size-2 body. See Missed 2. |
| After fixes, cuts and the proposed table: spike 1.03, slog 0.27, big60 1.95, unwinnable 0.05% | **CONFIRMED** | Fresh seeds, n=4000: spike 1.07, slog 0.20, big60 2.10, **0 unwinnable** (11 losses), win 99.7%. |
| Locks are 0; no mod adds control | **CONFIRMED** | No mod applies Stun (Steadfast only resists it). Locks are 0.00–0.02% in all rows. |

### §4 Decisions
| claim | verdict | evidence |
|---|---|---|
| No mod raises the rollout − heuristic gap beyond noise | **CONFIRMED** | Fresh, n=600, proposed table + fixes: gap 6.2 (plain), 6.7 (×1.5 HP), Bulwark 6.7, Relentless 6.6, Armored 6.6, Regenerating 6.5, each ±0.6–0.7. |
| "Target choice is where mods differ" (Bulwark 8 → 12, Armored/Warded, Regenerating/Mender) | **WEAKENED** | Under rollout, kill-first does not move for Bulwark (6.8 → 7.7, ±2), Armored (22.7 → 22.7) or Regenerating (32 → 31). X4's own shifts were within ±3–5 at n=300. The heuristic "kill it later" for Armored/Warded is plain tankiness: a 1★ ×1.5 HP foe also drops 33 → 17–18% (X4 raw and fresh). Only **Relentless** shifts (37 → 50%, ±4 each), and X4 cuts it. So **no kept mod creates a measured decision in this sim.** Bulwark's 33 → 7–10% is the heuristic reading `takenMore`. That is real, but it is a reaction, not a puzzle. |
| Charging's "guard the shown target" needs a player who reads the mod | **WEAKENED (detail)** | The heuristic does read intents: `policy.mjs:37` adds the intent's damage ×1.2 to the target's incoming, which drives shield, guard and Braced values. Charging's answer is partly modelled. Volatile's "who lands the kill" is not modelled. |

### §5 Packs by progress
| claim | verdict | evidence |
|---|---|---|
| Stars in the last fight cost about 2 points more than in the first | **CONFIRMED** | Lv 5, n=2000 paired: 2×4★ in fight 1 −3.5, in fight 3 −6.3, so fight 1 − fight 3 = **+2.8 ±1.7**. X4's three cells were each within noise; the pooled sign is now real. |
| About 5–8 quest points per +1 foe-threat per pack; spikes ≤ 1.7%, slogs ≤ 2.4% | **CONFIRMED (Lv 5)** | 2×4★ in one fight (+2 × ~1.0 threat): −3.5 to −6.3. Spikes 1.1–1.2%, slogs 1.0–1.2%. |
| Stars-per-pack schedule by level (Lv 1–3 no mods … Lv 9–10 a 5★) | **WEAKENED (provisional)** | (1) It is set on the uncorrected `levelTable()` and the unruled `restHeal` 0.15 (x123-verify: worth ±12% HP and about 20 quest points). (2) The Lv 1 baseline is already 56%, below T3's 60–80, before any star. (3) It mostly pays down merc drift (X1). That drift belongs in the level math (M′ fix, sustain). If stars do that job, they become a hidden level tax and a star stops meaning "danger you can read". Re-derive the schedule after the M′ fix, as X4 itself says. |

## What X4 missed
1. **C4's 40% rule is not enforced in the sim, and X4 restates it as a dealing rule anyway.** `K.maxHit` clamps the *base* before crit and mods (`enemies.mjs:23` says so). An untelegraphed hit ≥ 40% of the target's max HP shows up in **7.0% of plain 1★ fights**, 14.6% with one proposed-table 5★, and 21% under E7. Either C4 means "base hit" and should say so, or the engine clamps the final number. This is the same class as the Charging cap: *caps belong on the final damage against the target.*
2. **The leftover bullshit is a frame × sustain interaction, and X4 does not name it as a principle.** 62 of 65 original unwinnable fights and all 9 post-fix ones are Brute/Bruiser bodies with heal and defense mods. Star HP multiplies role HP weight (Brute 3.0 × star). Healing, as a share of the pool or of damage dealt, then scales on the biggest pool in the pack. Candidate principle: *sustain mods heal in level units (H(L)), never a share of the foe's own pool; at most one sustain-or-defense mod on a size-2 or high-HP role.* Untested.
3. **Rewards were not re-priced (C10).** `K.stars` reward stays 1 / 1.5 / 2.2 / 3 / 4, while proposed threat is 1 / 1.27 / 1.56 / 2.0 / 2.4. Under the new table a 5★ pays about 1.7× its danger. Rewards should follow measured threat, or the gap should be a deliberate design call.
4. **Squad-aware dealing goes against the designer's goal.** "Deal Steadfast only when the squad has stuns" counters the player's build. That is a gate in spirit (C6), and it punishes team design (C9, "team design is rewarded"). Keep X4's other option: deal blind, price 1.0.
5. **The proposed table also changes X5.** The `regular` boss is a 5★ Brute with 3 dealt mods (`enemies.mjs:327`), so a new table weakens it as well. The quest baseline rose 78.6 → 80.8 with the table alone (same seeds, different cells). X5 needs a rerun under the final table.
6. **"Unwinnable" is an upper bound.** Rollout plays out with the mod-blind heuristic, so it cannot plan around Volatile, Riposting or Regenerating (burst, Bleed to halve it). Fights that rollout loses in 3 of 3 replays may be winnable by a player who reads the mod. The direction of this bias supports X4's cuts, but the 0.05% → 0% figure is a bound, not a count.
7. **Price-aware dealing (recommendation 6) is untested,** and so are the dealer rules at 3–4★, where the Relentless gate and the tempo+dmg gate actually bind.

## Bottom line
Prices, the star table and the post-fix bullshit numbers replicate on fresh seeds. Three of X4's explanations are wrong:
- Relentless was not in every unwinnable fight; the common factor is a big body with sustain.
- Splitting does have room and splits; it simply adds no HP.
- The Charging cap does not cap: 15% of shown hits still exceed half a merc.

Executioner's "never fires" comes from testing single fights from full HP. The quest-price column is noise. Recommendations that still hold: the proposed star table, Relentless boss-only, ≤ 1 dmg mod, scaling mods on the 1★ body, the Riposting and Volatile fixes, and cutting Splitting and Executioner (on new grounds). Recommendations that need rework:
- The Charging fix needs a cap on the final damage against the target.
- Steadfast should be dealt blind.
- Star rewards need re-pricing.
- The star schedule waits on the M′ fix.
