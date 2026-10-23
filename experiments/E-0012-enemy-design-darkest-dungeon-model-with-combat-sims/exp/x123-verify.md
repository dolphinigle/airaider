# E-0012 X123 adversarial verify (2026-10-23)

This record checks `x123-calibration.md` and `.mjs`. I edited neither file. I reran the key commands on new seeds and read the code paths behind each claim. Scratch drivers are in the session scratchpad and are not kept. Every number below comes from those reruns.

Sample sizes. Quests use designed squads and the heuristic policy unless stated. Fresh seeds are seed0 = 300, 1000 or 2000, so they do not overlap with X123's seeds 1–300. A ± value is a 95% interval for an unpaired rate: about ±5 at n=300, ±4 at n=600, ±6–9 at n=200. Differences between cells that share seeds are tighter than that.

## Verdicts

### X2: merc → foe landing
| claim | verdict | evidence |
|---|---|---|
| Analytic land table (flip≥2 is 0% at Lv 1; chance90 is a flat 70/45/15) | **CONFIRMED** | `land` rerun reproduces the table exactly. |
| At Lv 1, every equipped debuff is a dead button under the old rule | **WEAKENED** | Of 168 equipped hostile-debuff abilities at Lv 1, 93% are riders on damaging attacks, so the button still deals damage. Only 11 (7%) are dead buttons. The old rule kills the rider, not the button: debuff abilities were still 27% of actions under flip≥2 at Lv 1. |
| Heads-share rules hit the E-0006 cliff | **CONFIRMED** | Normal resist goes 98 → 100% and resistant 15 → 9%. This matches the findings.md lesson on threshold checks over coin pools. |
| Win effects within ~4 points: landing fixes dead buttons, it does not set difficulty | **CONFIRMED at today's calibration** | n=600 paired, hpM. Lv 1: flip≥2 61.2, flip≥1 63.5, chance90 65.8. Lv 3: 65.0 / 67.2 / 67.0. Lv 10: flip≥2 76.0, chance90 74.7. X123's own old-K table broke the 4-point line at Lv 3 (49 vs 58). |
| Verdict: "90% − resist", which is "Darkest Dungeon's own rule" | **WEAKENED** | (1) It contradicts accepted **D-0069** ("Statuses land on a separate skill flip … threshold, working 2") and `docs/design/mercs.md` line 9. X123 still made it the default in `params.mjs`, with no proposed decision. (2) Only the subtraction comes from DD. DD scales both sides (research/dd-enemies.md: foe status chance 100/120/140% and foe resists +20/+40 by tier; hero skill ranks add chance), so landing there is not flat by design. (3) A flat chance removes skill level from debuffs. Under flip≥2, a normal foe was hit 25% at Lv 3 and 79% at Lv 10; now it is 70% at every level. That works against "merc leveling is rewarded". (4) flip≥1 fits inside D-0069, because the threshold is only a working number. It costs about 2 points at Lv 1 and 0 at Lv 3, and it keeps coins and the leveling reward. |

### X3: foe → merc control
| claim | verdict | evidence |
|---|---|---|
| Control is rare in normal quests (~0.08 lost turns per fight) | **CONFIRMED, and stronger** | Measured 0.07–0.10. The stun-proof window does nothing in normal quests: `stunResist` 0.5, 1.0 and −5 give identical results, metric for metric (n=600 at Lv 1/5/10; n=300 for −5). |
| Stress-pack table | **CONFIRMED (numbers), WEAKENED (scope)** | Rerun at n=400 matches within 0.1. Every cell wins 100% with 14–18% HP lost, because 3 Guards (damage weight 0.6) plus a Bruiser are harmless. "Control stings but does not decide fights" was never tested against a stun + payoff pack, the combo players call unfair. |
| Locks are prevented by a rule, not by odds | **CONFIRMED (code)** | `lands()` (engine.mjs:215) subtracts `stunResist` 1.0 from a chance of at most 1 while StunResist is up. It is set at the stunned turn and ticks at that turn's end, so the merc acts in the next round before it can be stunned again. A 2-turn lock is impossible. The claim that "0.45 − 0.5 < 0 was the only guard" is correct. |
| `mercSaves` skips StunResist; saves roll for every foe status | **CONFIRMED** | engine.mjs:214. Lock rates 2.8–19%. Only this implementation is rejected; the save idea itself was never tested fairly. |
| K.chance 0.45 → 0.6 ("one number") | **CONFIRMED as stated; a design call** | It raises lost turns about 30% in the stress pack (1.05 → 1.38 at Lv 1) and buys nothing measurable except simplicity. DD's recovery is +50% stacking for one turn, so 1.0 for 2 rounds is stricter than DD. |
| C5 holds (foe 60% vs merc 70%) | **WEAKENED** | Merc stuns barely exist: Stun is on 1 of 168 equipped debuffs at Lv 1 and 31 of 382 at Lv 10. StunResist also applies to foes (`resistOf`), so the window weakens merc stunners too. That effect is 0 today only because the content is missing. C4 lists stun as a counter, yet the merc side of the rule is untested. |

### X1: the math
| claim | verdict | evidence |
|---|---|---|
| Speed drift: merc DEX heads grow +0.29 per level | **CONFIRMED** | 5.04 / 5.57 / 6.18 / 7.07 / 7.63 at Lv 1/3/5/8/10 (300 recruits; designed squads match). |
| M′/M is 0.89 → 1.05 → 1.15 | **CONFIRMED** | Exact. Growth is lumpy: Lv 1→2 adds +7%, Lv 2→3 adds +27%. |
| Sustain drift (mitigation 17 → 25%) | **CONFIRMED** | 17 → 26%; boss fights 36 → 49%. |
| Final table | **CONFIRMED within noise** | Seeds 301–600: quest 64 / 75 / 72 / 78 / 78 (X123: 69 / 72 / 72 / 79 / 78). Adding 600 more seeds gives about 66 at Lv 1 and 76 at Lv 10. Lv 1 boss-when-reached is 67–68, just below the 70–85 band. |
| One level-flat formula meets T1–T3 | **WEAKENED** | (1) Regular-fight win is 99.4–99.8, above the band at Lv 3–10 (X123 says so). (2) It needs hpM, which is **not in the files**. At the files' defaults the quest is 53 / 73 / 76 / 88 / 91 (seeds 301–600; X123 got 52 / 70 / 75 / 87 / 89), so T3 fails at Lv 1, 8 and 10 for every later experiment. (3) It needs `restHeal` 0.15, a mechanic the designer has not ruled on, already set as the default. With restHeal 0 the quest is 42 / 49 / 59 at Lv 1/5/10 (n=600), about 20 points lower. (4) It is calibrated on the heuristic. A rollout player gets quest 70 / 76 / 88 and regular-fight HP cost 15 / 13 / 10% (n=200), so for good play T2 fails from Lv 5 and T3 is above the band at Lv 10. |
| C8 shape is flat (2.2–2.4 hits to kill, ~6.7 hits to die) | **CONFIRMED** | 2.2 / 2.3 / 2.4 / 2.4 / 2.4 and 6.7 / 6.8 / 6.9 / 6.8 / 6.6. This is partly by construction (H was tuned to M′), so it shows the calibration holds, not that flatness emerges. |
| T4 heuristic − naive ≥ 30 | **CONFIRMED** | +24 / 33 / 46 / 48 / 59. Lv 1 is short. |
| T4 rollout ≥ heuristic | **WEAKLY CONFIRMED at Lv 5/10; not shown at Lv 1** | At n=40 the test had no power (±19). At n=200, paired seeds: +2.5 / +6 / +10 at Lv 1/5/10. Across all three samples the sign holds at Lv 5/10 (+6 to +15), and Lv 1 is about +2. The skill gap grows with level. |
| T5 designed − random ≥ 15 | **CONFIRMED** | +28 / 26 / 30 / 22 / 26. |
| T6 fails at high level, and the cause is the merc curve | **CONFIRMED** | 2 levels under: 48 at Lv 8, 52 at Lv 10. A 2-level gap in power (M′ × HP) is 1.50–1.68 at Lv 3–5 but 1.29 at Lv 10. Linear coin growth shrinks the relative gain per level about as 1/L. X123's "25% vs 9% a level" is rough (Lv 1→2 is only 7%), but the principle holds. |

## What X123 missed
1. **Decision conflict.** Changing `landRule` overrides an accepted decision (D-0069) and the living spec. It needs a *proposed* decision for the designer: flat chance vs flip≥1 vs a co-scaled rule. Until then the sim default should match D-0069, with chance90 as a test option.
2. **Unruled defaults leak forward.** `restHeal` 0.15 and the missing hpM fix both shape every later experiment: restHeal is worth about 20 quest points, and without hpM the ends are ±12% off and T3 fails at Lv 1/8/10. Either rule on restHeal and land M′ in `levelTable()` first, or have later experiments state both explicitly.
3. **An untested option that matches DD.** Land chance = base + per-skill-level bonus − resist, with foe resist rising with star or level (DD's tiers). It would keep debuffs rewarding leveling while staying near 70% on-level.
4. **Thin merc control.** Stun is nearly absent from merc kits, so "same rules both sides", C4 ("stun answers it") and C5 are untested on the merc side.
5. **The stress pack is harmless.** Test X3 again with a stunner plus a payoff or heavy hitter (a stun, then a big hit on the stunned merc) before calling control fair.
6. **Heuristic-only bands.** Skilled play leaves the T2 and T3 bands at mid and high levels. The targets should say which player they are for, or the band should be set between heuristic and rollout.
7. **T7 lock counts Stun only.** A hostage boss's held turns are tracked apart as `held` and never shown. They are X5's to judge, but T7 should report them.
