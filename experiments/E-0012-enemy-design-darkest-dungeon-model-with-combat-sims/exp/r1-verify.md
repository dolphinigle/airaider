# E-0012 round 2, R1 adversarial verify (2026-10-23)

This record checks `exp/r1-calibration.md` and `.mjs`. I edited neither file and no sim file. I reran R1's own commands on **fresh seeds 1201–1800**, a second fresh block (1801–2400) for my own tests, and read the code behind each claim. My driver is `exp/r1-verify.mjs` (commands `heal`, `deb`, `c3`, `boss`). It owns no rules and applies the level slope the same way R1 does, because `F()` is still flat. Raw output: `raw/r1v-*.txt`.

± is a 95% interval: about ±4 on a quest rate at n=600, ±6–7 at n=150, and ±3–4 on a paired Δ. All cells use designed squads and the heuristic unless stated.

## Verdicts

### 1. Landing
| claim | verdict | evidence |
|---|---|---|
| Analytic land table (flip ≥ 1 40 → 80%, flip ≥ 2 dead at Lv 1, coscale flat on-level) | **CONFIRMED (code)** | `landA` mirrors `engine.landChance`. The flip path is `tail(skill, p, heads) × (1 − resist)` (engine.mjs:251–258). The foe's `level` and `star` are set (engine.mjs:79), so coscale really co-scales. In-fight land% on fresh seeds: flip ≥ 1 is 37 / 60 / 72 / 76 / 77. |
| flip ≥ 1 is within 3 quest points of chance90 at every level | **CONFIRMED** | Fresh n=600 paired (`r1v-x2`): +1 / +2 / +2 / +2 / +2 (±3–4). R1's Lv 1 −3 was seed noise. flip ≥ 2 is −2 / −2 / +1 / +3 / +3. |
| "Landing fixes dead buttons and pays off leveling; it does not set difficulty" | **WEAKENED: true, but R1's battery could not have found otherwise** | Power check (`r1v-deb`, n=600 paired, seeds 1801–2400). Against chance90, "never lands" is −4 / −5 / −7 and "always lands" is +3 / +3 / 0 at Lv 1/5/10. **The whole merc → foe debuff layer is worth about 7–8 quest points.** No landing rule between 0 and 100% can move the quest more than that. So the ≤ 3-point result is a ceiling set by how little debuffs matter in the sim. It says nothing on its own about the rule. |
| Verdict: flip ≥ 1, compatible with D-0069 | **CONFIRMED, with a feel caveat R1 didn't state** | D-0069 says "heads ≥ a threshold, working 2", so 1 is a working number. But from skill Lv 4+ the flip is near-certain: with 5–10 coins needing one head, P > 0.95. In practice landing becomes a single resist roll, and the coin flip is theatre from mid-game on. The designer should hear that before ruling between flip ≥ 1 and coscale. The default change also needs the *proposed* decision that x123-verify already asked for. R1 says a decision is needed "only if" the designer prefers coscale. Changing the working threshold is a design-facing change either way. |

### 2. Math
| claim | verdict | evidence |
|---|---|---|
| A flat K drifts up +12 to +15 from Lv 1 to 10 | **CONFIRMED, and larger** | Fresh n=600 (`r1v-grid`): flat 68 / 74 / 78 / 85 / 85, i.e. **+17**. |
| Cause: merc sustain outgrows merc HP | **CONFIRMED (mechanism)** | `heal` (analytic, 300 recruits per level). The best ally heal per use ÷ mercHP is 0.17 / 0.19 / 0.22 / 0.26 / 0.28 (×1.64). The share of recruits with a heal is 10 / 19 / 28 / 39 / 43%. Mitigation is 18 → 28% (fresh). Part of the growth is damage reduction, not heals: with the slope, F/mercHP rises ×1.225 but hits-to-die falls only 6.0 → 5.0 (×1.2). |
| Slope 0.025 meets T1–T3 at Lv 1–10 | **CONFIRMED** | Fresh holdout n=600 (`r1v-final`): quest 68 / 69 / 69 / 74 / 71, boss 70 / 72 / 71 / 75 / 73, regular HP lost 20–21%, rounds 3.6–3.7 / 6.2–6.5. R1's "holdout" was not clean: its slope pick (n=1,200, seeds 1–1200) contains the holdout seeds 601–1200. The fresh block fixes that, and the result stands. |
| Slope 0.025 is "the flattest" | **REFUTED (wording), verdict unchanged** | R1's own n=1,200 table: 0.025 spans 69–73 (4 pts) and 0.03 spans 67–70 (3 pts). On fresh seeds 0.025 is 68–74 and 0.03 is 66–73. Neither is flatter beyond noise. 0.025 is chosen for **centring** (mid-band), not flatness. |
| The slope does not distort T4 (implicit) | **CONFIRMED** | I suspected the slope inflated T4 by punishing naive play. It doesn't (`r1v-c3`): heuristic − naive is +20 / +42 / +56 with the slope and +20 / +43 / +55 flat. Both policies lose the same 7–12 points to the slope. |
| C8 restated as "keep the *net* shape flat" | **CONFIRMED as data, OPEN as design** | Net HP lost and rounds are flat. But design-v1 C8 says "the same number of hits to kill and to die" and X1 says "one level-flat formula". The slope breaks both by design (die in 6.0 → 5.0). Changing a stated principle is the designer's call. It needs a proposed decision, not just a sim default. |
| (b) restHeal 0 works but fits narrowly | **CONFIRMED** | Fresh (`r1v-final-b`): quest 62 / 67 / 66 / 74 / 71, boss 65 / 70 / 70 / 76 / 74 (Lv 1 under band), boss rounds 5.8–6.3 (Lv 3 under T1), regular HP lost 16–17%. |
| PENDING: `F()` must apply the slope | **CONFIRMED, and it is a live hazard** | enemies.mjs:72 is still `K.dmg * mercHP(L)`. Every other round-2 script and `lab.mjs` now runs flat 0.25 with bossHp 1.15. That is quest 85% at Lv 8–10 (fresh flat row), outside T3. R2–R4 numbers at high level are too easy until that line lands. `r1-calibration.mjs` and `r1-verify.mjs` patch it locally; nothing else does. |

### 3. Bands, T4–T7, C8
| claim | verdict | evidence |
|---|---|---|
| Rollout beats heuristic by +6 to +13, and the gap grows with level | **WEAKENED** | Fresh n=150 paired: +7 ±7 at Lv 1 (not significant) and +9 ±6 at Lv 10. The sign holds at Lv 10. "Grows with level" is not shown at n=150. |
| Midpoint bands, with checks heuristic ≥ 60 and rollout ≤ 85 | **WEAKENED** | On fresh seeds, rollout at Lv 10 is **87 ±5**, so the proposed check fails at the defaults. The 80% cite from findings.md is about *displayed odds* ("players read 80%+ as certain"), not quest success rates, so it is weak support for the band. Choosing which player the bands serve is the designer's call. |
| T4 short at Lv 1–3, met from Lv 5 | **CONFIRMED** | +19 / +26 / +42 / +53 / +56. |
| T5 met at every level | **CONFIRMED** | +26 / +25 / +21 / +25 / +21. |
| T6 in levels fails at Lv 8–10 | **CONFIRMED, slightly worse** | 2 under: 38 / 39 at Lv 8 / 10. 2 over at Lv 10: **85** (R1: 88). |
| T6 holds in power units ("the fight responds to power the same way at every level") | **CONFIRMED but largely by construction** | Fresh n=400 (`r1v-t6`): the quest halves at ×0.74–0.78 power. But foe H ∝ M′ and F ∝ mercHP, so "power = M′ × mercHP" is the formula's own unit. A level-flat response in it mostly restates the calibration (x123-verify said the same of C8). The upper end is not shown at Lv 10 (×1.16 → 86%, never 90 within range). It also hides the designer-facing fact: **a level is worth ×1.26 power at Lv 3 and ×1.09 at Lv 10**, so leveling's reward shrinks about as 1/L. The designer's goal says "merc leveling is rewarded". Restating T6 so it passes moves the target. That belongs to the designer, as a proposed decision on the merc curve. |
| T7 clean | **CONFIRMED** | Spike 1.3–2.3%, lock 0, slog 0.7–1.1%, r1down 0, held 1.5–2.3% (fresh). |
| T3 regular win at the top edge = C3 working | **CONFIRMED, and quantified** | `r1v-c3`: 90–92% of quest losses happen at the boss. Squads reach it at 73–76% HP. **Attrition is worth +17 to +23 boss-win points**: the same boss fight with a fresh squad wins 94–95%, against 71–76% carried. Fights do cost what the quest remembers. But the boss alone, at full HP, is near-foregone: 94–99%, and 98–99% under (b). |

### 4. Stars
| claim | verdict | evidence |
|---|---|---|
| Budget-paid stars are threat-neutral | **CONFIRMED** | Fresh n=600 at slope 0.025 (R1 ran 0.02): +1 / +2 / +2 / +1 / +2 (±4). Caveat: `stars='mix'` draws extra rng, so later packs and the boss mechanic differ between arms. The pairing is loose and the CI is close to unpaired. |
| x4 schedule on top = a level tax | **CONFIRMED** | −4 / −4 / −7 / −6 / −9 (±2–4). The label "(+1 foe)" in the script is wrong: it *upgrades* one foe in place. |

## What R1 missed
1. **The landing test had a ceiling of about 7 points.** Merc debuffs as a whole swing the quest by 7–8 points (never vs always lands). So "landing doesn't set difficulty" is guaranteed, and the class question is open. **In DD, debuffs (stun, blight, mark) decide fights. Here they barely do.** That bears on the designer's "synergies etc." and C7. A principle to test in R2/R4: a status layer that matters is part of what makes setup + payoff readable.
2. **Boss length and boss odds were tuned with one knob.** Only bossHp was varied, so lowering it to 1.15 bought T3 by pushing T1 to its floor (6.1–6.6; 5.8 on my block). That also contradicts the brief's adopted frame ("HP ≈ 1.5 packs"). `r1v-boss` (n=600 paired, Lv 1/5/10):

   | arm | quest Δ vs bossHp 1.15 | boss rounds |
   |---|---|---|
   | bossHp 1.5 | −15 / −12 / −11 | 7.0 / 7.4 / 7.7 |
   | bossHp 1.5 + boss damage ×0.8 | −5 / −3 / −2 | 7.0 / 7.3 / 7.5 |
   | bossHp 1.5 + boss damage ×0.65 | +4 / +3 / +7 | about 7.2 |

   **Principle: tune boss length with HP and boss odds with damage.** bossHp 1.5 with boss damage about ×0.75 should land T1 mid-band and keep T3. There is no K knob for boss damage today (the boss hit is F(L)). The test scaled ability numbers only, not hook-made moves (Doom, Frenzied Sweep).
3. **The 'regular' boss ignores K.bossHp** (enemies.mjs:354: a 5★ Brute at its own HP). It is about 10% of random bosses, so the bossHp knob is weaker than it looks.
4. **The pending `F()` line leaks forward** (see §2). It is the same class of problem as x123-verify's "unruled defaults leak forward". Until it lands, any round-2 result at Lv 5+ that uses lab defaults is about 8–15 points too easy.
5. **Seed-block variance is bigger than ±4 suggests.** The same cell (Lv 1, defaults) reads 67 / 68 / 72–73 on seeds 601–1200 / 1201–1800 / 1801–2400. One-point band edges ("boss 69, one under") are not findings.
6. **Decisions owed.** These are design-facing changes R1 made as sim defaults without a proposed decision: (a) landing threshold 1, (b) C8 / X1 rewritten as net shape plus a level slope, (c) T6 restated in power units, (d) heuristic/rollout midpoint bands. Each changes what the designer's targets mean.

## Bottom line
R1's numbers replicate on fresh seeds. The slope formula, the (a)/(b) tables, stars, T4, T5 and T7 all hold. What fails is part of its framing:
- The landing verdict rests on an under-powered test.
- "Restate T6 / C8" moves the designer's targets instead of reporting the failures they found. The leveling reward shrinks with level, and the slope breaks literal C8.
- The bossHp cut solved T3 at T1's expense, when a separate damage knob decouples them.
- The `F()` slope line must land before any other round-2 result at Lv 5+ is trusted.
