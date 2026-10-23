# E-0012 round 2, R4: foe rules as principles (2026-10-23)

Part of E-0012 (round2-brief.md "R4"). The sims are design tools, not the game. Each section states a **principle**; the foes are test data.

## Setup
`exp/r4-foe-rules.mjs` imports the sim and owns no rules. Every variant is a local copy of a foe def, a local probe foe, a local dealer or a local policy bias. No sim file was edited.
- **Baseline** = the round-2 defaults (C4 caps on the final hit vs the target's own max HP, the new star table, mods scaled on the 1★ body, the pack builder, `landRule` flip ≥ 1, `restHeal` 0.15) **plus the R1 level slope** (F = 0.25 × (1 + 0.025 (L − 1)) × mercHP). `enemies.mjs F()` is still flat, so the script scales `K.dmg` per level, the same way r1-calibration does. It checks whether F() has been fixed and skips the patch if so.
- Designed squads and the heuristic player unless stated. **Fresh seeds 3001+**, never used by round 1 or R1. Every arm in a table uses the same seeds (paired). Designed squads are cached as pool indices in `raw/r4-squads-L*.json`; I checked them against `squad()`.
- ± is a 95% interval. A paired Δ uses the per-seed differences. Spikes, slogs and the other T7 detectors come from `metrics.mjs`.
- Raw output is in `raw/r4-*.txt`. Commands are in the script header (`reach`, `packrule`, `pair`, `big`, `fast`, `size`, `budget`, `stars`).

Mistakes from earlier rounds that this round avoids:
- Confounds are held equal within each comparison: reach arms keep the same foe stats, and size arms keep the same total HP and damage.
- Baselines are fair. The no-pair pack keeps the Marker's hit. Plain scaled foes form the threat curve.
- Samples are large: n = 600 to 3000.
- The x67-verify "focus" player had a bug: its `acted` flag never set. Here the focus player reads `f.queue`.

---

## (a) Spikes: narrow reach × several heavy hitters

**Probe packs** (`raw/r4-reach.txt`, n=2000 full-HP fights per cell). Each pack has k heavy hitters and (4 − k) fillers. A heavy hitter has 1 H of HP, speed 4 and a single hit of 1.3 F, about 36% of an average merc. A filler hits 0.5 F at any rank. With no heavies the pack costs 20–23% HP, the same as a real pack.

Spike % (a merc at ≥ 70% HP downed or put at Death's Door before it acts again):

| heavies | reach | Lv 1 | Lv 5 | Lv 10 |
|---|---|---|---|---|
| 0 | – | 0.1 | 0.1 | 0.2 |
| 1 | any width | 0.1–0.4 | 0.2–0.4 | 0.3–0.5 |
| 2 | any rank / ranks 1–3 | 1.7 | 2.4–2.6 | 2.4–2.8 |
| 2 | ranks 1–2 / 3–4 | 2.1 | 2.9 | 3.1–5.0 |
| 2 | **rank 1 only** | 2.9 | **4.5** | **5.8** |
| 3 | any rank | 5.7 | 8.4 | 8.0 |
| 3 | ranks 1–3 | 6.6 | 9.8 | 10.6 |
| 3 | ranks 1–2 | 10.8 | 14.8 | 15.4 |
| 3 | ranks 3–4 | 12.3 | 17.6 | 20.9 |
| 3 | **rank 1 only** | **22.7** | **36.5** | **37.9** |

The ± on these rates is ±0.2 to ±2.1.
- **One heavy hitter never spikes, whatever its reach.** The final-hit cap of 40% of the target's own HP makes a spike need at least two hits in one window. 95% or more of spike windows have 3+ sources.
- **Spikes grow with the heavy count, and narrow reach multiplies the growth.**
  - Going from 2 to 3 heavies triples to quadruples spikes even at full reach.
  - At 3 heavies, a 1-rank window multiplies spikes by about 4.5.
  - Narrow reach also lowers total HP lost by 1 to 4 points: the damage is the same, only concentrated on fewer mercs. The cost is **who** gets hit, not how much.
- **A back-line window (ranks 3–4) is worse than a 2-rank front window.** The fragile mercs stand there.
- The shape holds at every level, because the probe hit scales with F.

**Real rule packs** (1★ and `mix`, fixed kits, n=2000 per level):
- 37–58% of packs have no narrow heavy (a single hit ≥ 1.0 F with reach ≤ 2 ranks), 35–51% have one, 5–15% have two, and about 1% have three.
- Spikes: 0.3–1.0% with 0–1 narrow heavies; 0.4–3.1% (±1–2.5) with two.

**The pack rule in real quests** (`raw/r4-packrule.txt`, n=1000 paired, Lv 1/5/10):

| arm | narrow heavies per pack | Δquest | Δregular spike | ΔHP lost |
|---|---|---|---|---|
| as built | 0.49–0.79 | – | (0.6 / 1.0 / 1.2%) | – |
| cap: re-roll a pack with 2+ | 0.38–0.56 | +1 to +3 (±1–2) | −0.1 to −0.3 (±0.2) | −0.5 to −1.1 |
| widen narrow heavies to 3 ranks | 0 | +0 to +2 (±2) | −0.2 to +0.1 | ±0.2 |

At budget 4 with 1★ foes, neither rule is needed: real spikes are 0.6–1.2%, far under T7's 5%. The spike source becomes live when **stars or elites add heavy hits** (the 2–3 heavy rows above).

**Principle (replaces x67's "clamp by target HP" and refines x67-verify's "narrow reach × several foes").** Spikes come from **coincident heavy hits**, and narrow reach is the multiplier. Count heavy hitters per pack the way stunners are counted:
- **At most 2 heavy hitters per pack** (a single hit ≥ ⅓ of an average merc's HP, after star and mod).
- **At most 1 of them narrow** (reach ≤ 2 ranks).
- Widening a single heavy's reach is not needed: one heavy never spikes, and two with any reach stay ≤ 3%.
- The count is cheaper than banning narrow reach. A 1-rank Heavy Strike keeps its DD flavour as a readable threat to the tank.

## (b) Setup + payoff pairs

The pack is Bruiser / Payoff / Marker / Striker (fixed human kits, no resists), Lv 5, n=1000 paired, full HP and 50% HP (`raw/r4-pair.txt`, `raw/r4-pair-shown.txt`). Variants:
- **none**: the Mark is removed but the Marker keeps a hit of the same size; no payoff bonus.
- **zero**: the round-1 zero-damage Mark.
- **hit**: the Mark rides a Throw-sized hit (60%), payoff +80%.
- **hitPriced**: as hit, but payoff +25%, so payoff × Mark ≈ the cap.
- **hitStrong**: Mark 90% for 3 rounds, payoff +150% and eager.
- **hitBefore**: the payoff acts before the Marker, so the player gets a one-round answer window.
- **hitShown**: hitStrong with the payoff's move shown at round start.

Answer policies add a +6 bias to: attacks on the Marker, attacks on the Payoff, or protecting the Marked merc (guard, brace, taunt, shield, heal, cleanse).

| variant | HP lost | spikes % | payoff hits on a Marked merc per fight (capped) | kill Marker first ΔHP | kill Payoff first ΔHP | protect the Marked ΔHP |
|---|---|---|---|---|---|---|
| none | 28.1 | 1.8±0.8 | – | +2.2±0.5 | +1.5±0.5 | 0 |
| zero | 26.0 | 2.1±0.9 | 0.12 (95%) | +3.1 | +1.5 | −0.0±0.2 |
| hit | 28.4 | 2.5±1.0 | 0.13 (99%) | +2.4 | +1.6 | −0.0 |
| hitPriced | 28.4 | 2.6±1.0 | 0.13 (44%) | +2.5 | +1.7 | −0.0 |
| hitStrong | 28.4 | 3.0±1.1 | 0.29 (100%) | +2.0 | +1.7 | −0.2±0.2 |
| hitBefore | 30.6 | 1.8±0.8 | 0.06 | +2.0 | +1.0 | −0.1 |
| hitShown | 28.1 | 1.7±0.8 | 0.11 (100%) | +2.2 | +1.5 | −0.2 |

Win from 50% HP is 99% in every row.

Rollout (a skilled player), 120 paired seeds:
- It gains −6.9 / −7.2 / −6.7 HP over the heuristic in none / hit / hitStrong, the same gain with or without a pair.
- It kills the Marker first 19–23% of the time vs the heuristic's 20–21%.
- It protects the Marked merc slightly more: 0.19 → 0.25 per fight, 0.42 → 0.67 for strong.

Findings:
- **The pair fires 0.06–0.29 times per fight.** Fights last 3.6 rounds, the Mark lands 60% of the time, and the Marker or the Payoff often dies first. So the pair adds no attrition: HP lost is 28.4 vs 28.1 without it.
- **No answer beats default play.**
  - Kill the setup: +2.0 to +3.1 HP worse.
  - Kill the payoff: +1.0 to +1.7 HP worse. The same bias costs +1.5 in the no-pair pack, so this is the general cost of tunnel vision, not a pair effect.
  - Protect the Marked: ±0.2.
  - Rollout's edge does not depend on the pair.
- **The final-hit cap eats the combo.** 95–100% of Marked payoff hits hit the 40% cap. Pricing the payoff so the combo just reaches the cap (hitPriced) changes nothing measurable.
- **The pair's only measurable effect is a small spike tax,** +0.7 (hit) to +1.2 (strong) points over no pair, within ±1.3. Showing the payoff's move removes it (1.7%): the heuristic answers a shown hit.

**Principle.** A two-step pair cannot carry a decision in a 3–4 round fight. It fires too rarely, and the cap caps its size. Treat Mark/payoff pairs as **readability, not difficulty**: the Mark tells the player who is in danger. The safety rules are:
1. The Mark rides a hit.
2. The cap applies after Mark and `moreVs` (already in the engine).
3. A payoff aimed at a Marked merc shows its move. This is the one variant that removes the spike tax.

**T9 restated:** "Against a setup + payoff pack, the pair never adds spikes over a same-threat pack (shown payoff), and the Mark is read as a telegraph: protecting or moving the Marked merc never loses to ignoring it." Fight-deciding synergy needs **persistent foe state** instead of a two-step combo: auras (Commander, Mender), guards, stunners, healers. Their answer is kill-first, and that state lasts the whole fight. This is untested here; R3 and the brief's aura rules are where to test it.

## (c) Sustain and defense mods on big bodies

The bed is a harsh one: a 5★ subject on top of a full pack, i.e. subject + 1★ Striker + Caster (Bruiser subjects also bring a Skirmisher), monster kits, no resists. n=3000 full-HP fights plus 3000 from 50% HP, paired. **Unwinnable** = the heuristic loses and 3 of 3 rollout replays lose; the first 25 losses per cell are checked. Mods already scale on the 1★ body (the round-2 baseline). "Measured ×" is the HP-lost threat, read off plain 1★ copies scaled ×m. Raw: `raw/r4-big.txt`, `raw/r4-big-levelunit.txt`, `raw/r4-big-vamp.txt`.

For reference, plain Brutes give: m 2 → 0.6% loss, m 3 → 3.6%. A subject priced ×2.5 should lose about 2%.

| Lv 5, 5★ Brute | price | measured × | loss % | slog % | loss from 50% | unwinnable |
|---|---|---|---|---|---|---|
| Regen + Armored + Bulwark | 2.45 | 2.42 | **8.4±1.0** | **17.2±1.4** | 38 | **4 of 25** |
| Vampiric + Armored + Riposting | 2.54 | **3.46** | **8.7±1.0** | 3.9 | 53 | 0 of 25 |
| Regen + Armored + Brutal | 2.53 | 2.78 | 6.9±0.9 | 4.8 | 42 | 3 of 25 |
| Regen + Brutal + Hasted | 2.82 | 2.78 | 5.1±0.8 | 2.2 | 44 | 3 of 25 |
| Mender + Armored + Warded | 2.31 | 2.24 | 1.4±0.4 | 0.5 | 28 | 0 |
| Armored + Bulwark + Brutal (no sustain) | 2.75 | 2.05 | 0.6±0.3 | 0.7 | 18 | 0 |
| Brutal + Hasted + Commander | 3.09 | 2.22 | 1.0±0.4 | 0.3 | 28 | 0 |
| dealt (today's rules) | 2.52 | 2.35 | 2.5±0.6 | 1.4±0.4 | 27 | 0 of 25 |
| **dealt, ≤ 1 sustain-or-defense mod** | 2.50 | 2.20 | **1.3±0.4** | **0.7±0.3** | 24 | 0 of 25 |
| **Regen in level units** (10% of H(L)) + Armored + Bulwark | 2.45 | 1.96 | **1.1±0.4** | **2.8±0.6** | 20 | **0 of 25** |
| Regen(L) + Armored + Brutal | 2.53 | 2.28 | 1.8±0.5 | 0.8 | 29 | 0 |
| Regen(L) + Brutal + Hasted | 2.82 | 2.30 | 1.3±0.4 | 0.4 | 31 | 0 |
| Vampiric(L) + Armored + Riposting | 2.54 | 3.19 | 5.3±0.8 | 2.1 | 48 | 2 of 25 |
| Vampiric(L) + Armored + Bulwark | 2.41 | 2.10 | 3.1±0.6 | **6.3±0.9** | 26 | 2 of 25 |
| Armored + Riposting + Brutal (no sustain) | 2.90 | 3.14 | 2.9±0.6 | 0.8 | 39 | 2 of 25 |

- In today's dealt arm, 52 of 75 losses carry 2+ sustain/defense mods. With the ≤ 1 rule, 0 of 39 do.
- At Lv 10 the pattern is the same and slightly milder (`raw/r4-big.txt`): Regen + Armored + Bulwark 6.0% loss / 14.5% slog → 0.7 / 2.0 with Regen(L); dealt 1.7 → 1.1 with the rule.
- **The 5★ Bruiser has no tail.** Every combo loses ≤ 1.1% and slogs ≤ 1.0%, at Lv 5 and Lv 10.

Findings:
- **The leftover tail is self-sustain on a big pool.**
  - Regenerating scales on the 1★ *role* body. On a Brute (3.0 H) that heals 0.3 H a turn, about 0.8 of a merc's hit, so it undoes most of one merc's attack every round.
  - Add a defense mod (slower kills) or damage/tempo (more attrition) and the fight slogs or is lost. That includes up to 16% of losses that rollout can't win either.
- **The HP-lost price can't see this tail.** Regen + Armored + Bulwark measures 2.42 against a price of 2.45 on HP lost, yet slogs 17%. Its threat is in the variance, not the mean.
- **Healing in level units removes it for Regenerating.** The fixed version heals a share of the *standard* foe H(L), not of the role's pool: 8.4 → 1.1% loss, 17 → 2.8% slog, 0 unwinnable.
- **Vampiric stays a problem even in level units.** Paired with defense it slogs (6.3%). Paired with Riposting it is under-priced (3.2–3.5× measured vs 2.5).
- **Riposting on a big body is under-priced on its own** (Armored + Riposting + Brutal 3.14 vs 2.90). A long-lived body is hit every round, and every hit can trigger it.
- **Defense without sustain is fine** (Armored + Bulwark + Brutal: 0.6% loss). The problem is the pair *sustain × anything that stretches the fight*.
- **The dealing rule "≤ 1 sustain-or-defense mod" brings dealt 5★ Brutes back to the plain-equivalent tail** (1.3% vs about 2%), with no unwinnable fights found.

**Principles.**
1. **Sustain is priced in level units, never as a share of the foe's own pool or hit.** Regenerating = a share of H(L); Vampiric and Mender capped at the same per-turn amount (the cap is untested).
2. **On size-2 / high-HP-weight bodies (HP w ≥ 2), at most one sustain-or-defense mod, and never Vampiric or Riposting.** Their value grows with the body's lifetime.
3. **Price variance, not just mean.** A mod pair whose slog or loss tail exceeds the plain foe of equal price is bullshit even when its HP-lost price is right. Screen every new mod against the tail, as here.

## (d) Fast band × player intent

Two Skirmishers (fixed kit) sit at speed = the merc mean + an offset, with HP = w × H, plus a 1★ Striker. n=1000 paired (`raw/r4-fast.txt`).
- The merc round-speed mean is 5.06 / 6.14 / 7.54 at Lv 1/5/10: DEX heads, re-flipped every round per D-0041, with ±1.6 swing per round.
- The current Skirmisher sits at **mean + 2** (7.0 / 8.2 / 9.6) with HP 0.7.

Share of fast foes killed before their first action, Lv 5. Cells show heuristic / focus-the-fast-foe player; Lv 1 and Lv 10 are within ±8:

| speed vs merc mean | HP 0.5 | HP 0.7 | HP 1.0 |
|---|---|---|---|
| −2 | 56 / 71 | 35 / 55 | 16 / 32 |
| −1 | 42 / 54 | 24 / 40 | 10 / 20 |
| **0** | **28 / 35** | 14 / 24 | 5 / 10 |
| **+1** | **14 / 17** | 6 / 10 | 2 / 4 |
| +2 (today) | 6 / 8 | **2 / 4** | 0 / 1 |
| +3 | 3 / 3 | 1 / 1 | 0 / 0 |

The ± is ±1 to ±2.
- **"Kill it before it acts" is dead today**: 2–4% at mean + 2 with HP 0.7. It is level-flat in offset units, because `K.speedPerLv` 0.29 matches the merc growth (+0.28 per level measured).
- **Player intent matters only where the race exists.**
  - Focusing the fast foe saves 1.0–1.8 HP points (±0.3) at offset ≤ 0 with HP ≤ 0.7.
  - It saves 0.6 at +1, and 0.0–0.3 at +2 or above.
  - Reading turn order (hit it only if it hasn't acted this round) gives the same numbers as always focusing it, because a fast foe has almost always not acted yet when a merc is up.
- **Fast is priced as damage.** At HP 0.7, HP lost rises from 14 to 22 between offsets −2 and +2, about +2 points per speed step, at every level.

**Principle (E4 restated).** "Kill it before it acts" exists only when the fast foe is **fragile (HP ≤ 0.5–0.7) and no faster than the merc mean + 1**. Set the fast band at **the merc mean to mean + 1** (Lv 5: 6.1–7.1; as a Lv 1 role speed, 5.1–6.1 instead of the Skirmisher's 7), with **HP ≤ 0.5–0.7**:
- Mean + 0 / HP 0.5 gives 28–34% kills before acting (35–43% with intent).
- Mean + 1 / HP 0.5 gives 14–22% (17–27%).

Faster than mean + 1 removes the race: the foe becomes plain damage that intent can't answer. Keep the band tied to merc speed growth (`speedPerLv` = the measured DEX heads growth). The coin swing in merc speed (D-0041) is what keeps the race uncertain.

## (e) Size-2 pricing and the squad-size budget

**Concentration** (`raw/r4-size.txt`, n=2000 paired). The pack is X + a 1★ Striker + Caster, with monster kits and no resists.
- "Split" is the Brute as two size-1 halves with the same total HP and damage per round.
- "×m" scales the split pair's threat (√m HP, √m damage).

| | Lv 1 | Lv 5 | Lv 10 |
|---|---|---|---|
| Brute HP lost / win from 25% | 29.7 / 72 | 31.6 / 71 | 32.2 / 74 |
| split ×1 | −3.7±0.4 / 71 | −2.0±0.4 / 68 | −1.9±0.5 / 71 |
| 2 Bruisers (same t 2.2) | −2.3±0.5 / 66 | +0.5±0.5 / 59 | +0.5±0.5 / 62 |
| concentration premium (split ×m = Brute) | 1.19 | 1.13 | 1.14 |

- **Concentrated HP is worth about ×1.15 threat** (×1.13–1.19) over the same stats spread across two bodies, in HP lost. x67-verify's ~12% replicates on the new baseline. It is not x67's +30%.
- **The Brute's role price already includes it.** A Brute costs the same HP as 2 Bruisers of equal threat (+0.5±0.5 at Lv 5/10; at Lv 1 the Brute is 2.3 points harder).
- **It is less lethal at low HP than the same threat spread out** (win from 25%: 71–74% vs 59–66%). One body acts once a round.
- **Principle:** price size by measured threat, not by a premium on top. `t` 2.2 fits. Count a size-2 foe as one heavy hitter (its Slam is ≥ ⅓ merc HP) under rule (a).

**Squad-size budget** (`raw/r4-budget.txt`, Lv 5, n=600 quests). The squad is the designed squad's first k mercs (lab `mercs=k`). The boss is scaled by budgetFor(k)/4.

| k | budget (× budgetFor) | foes per pack | quest % | 3-pack run % | regular HP lost | boss win when reached |
|---|---|---|---|---|---|---|
| 4 | 4.0 (1.0) | 3.8 | **72±4** | 97 | 20.9 | 74 |
| 3 | 2.08 (0.8) | 2.2 | 76±3 | 100 | 13.4 | 76 |
| 3 | 2.60 (1.0) | 2.8 | 62±4 | 98 | 20.5 | 63 |
| 2 | 1.13 (0.8) | 1.0 | 72±4 | 100 | 14.3 | 72 |
| 2 | 1.41 (1.0) | 1.3 | 70±4 | 99 | 15.7 | 71 |
| 2 | half-weight, 1.41 | 3.1 | **44±4** | 85 | 31.4 | 52 |
| 2 | half-weight, 0.85 | 1.7 | 75±3 | 100 | 11.4 | 75 |
| 1 | any (the builder falls back to 1 foe) | 1.0 | 55±4 | 89 | 20.4 | 61 |
| 1 | half-weight, 0.3–0.4 (a Fodder at ½ HP) | 1.0 | 66±4 | 98 | 13–15 | 67 |
| 1 | half-weight, 0.5 (a standard foe at ½ HP) | 1.0 | 57±4 | 95 | 21.5 | 61 |

- **The (k/4)^1.5 curve is too generous at k = 3.** At 1.0 it gives 62 vs 72 for 4 mercs. **(k/4)^1.8 matches k = 2 and k = 3**: 4 × 0.5^1.8 = 1.15 → 72%; 4 × 0.75^1.8 = 2.37 → about 70% by interpolation.
- **Half-weight foes are not half the threat for small squads.** Buying twice as many bodies at half HP drops a duo from 70% to 44%. Bodies are actions, and a small squad can't spread its answers.
  - Principle: **a pack never has more foes than the squad has mercs + 1.** For 1–2 mercs, cheap foes cost by body, not by HP.
- **Solo is boss-limited.** The 3-pack run holds 89–98%, but the boss at reach wins 61–67%: 2 actions at full hit size against one merc. The boss frame needs actions or hit scaled to squad size. Budget alone can't fix it. The solo fight shape matches 4 mercs (20% HP per fight) with one standard foe, or a Fodder at half HP if the solo run should be easier.

## (f) Stars by level on the new math

The battery is lab quests (3 rule packs at budget 4, random boss), n=600 paired per level (`raw/r4-stars.txt`).
- **topK**: one random foe per regular pack rebuilt at K★ on top of the budget (mods dealt blind).
- **top3x2**: two foes at 3★.
- **mix**: the builder's stars, paid from the budget.

Base quest: 72 / 77 / 75 / 77 / 77% at Lv 1/3/5/8/10.

| arm (+threat per pack) | Lv 1 | Lv 3 | Lv 5 | Lv 8 | Lv 10 | reward × |
|---|---|---|---|---|---|---|
| top2 (+0.27) | −2 | −2 | −1 | −0 | −0 | 1.07 |
| top3 (+0.58, 1 mod) | −5 | −6 | −3 | −2 | −4 | 1.16 |
| top4 (+1.05, 2 mods) | −8 | −8 | −7 | −3 | −5 | 1.30 |
| top3x2 (+1.15, 2 mods) | −10 | −9 | −8 | −3 | −6 | 1.33 |
| top5 (+1.52, 3 mods) | −8 | −12 | −8 | −6 | −7 | 1.45 |
| **mix, budget-paid** (0.6 → 1.15 mods per pack) | −1 | −1 | −0 | −0 | +3 | 1.08–1.11 |

The ± on each Δ is ±2–4. Spikes stay at 1.5–3.3% and slogs at ≤ 1.9% in every cell.
- **Stars paid from the budget keep quest success flat at every level** (−1 to +3, ±4), while mods per pack rise from 0.6 at Lv 1 to 1.15 at Lv 10. The `mix` schedule is already "more stars and mods later, same difficulty". With the level slope in the math, stars no longer need to pay down merc drift.
- **Stars on top are a level tax.** x4's schedule (no mods early, one 3★ at Lv 4–6, a 5★ at Lv 9–10) would cost about 0 / −3 / −7 points: a hidden difficulty ramp on top of a math that is already flat.
- **Stars as optional danger:**
  - An elite pack with +1 threat on top costs **−5 to −8 quest points per +1 threat at Lv 1–5 and Lv 10** (Lv 8: −2 to −4, within noise of the others). That is roughly level-flat, so a star reads as the same danger at every level.
  - Two 3★ cost the same as one 4★ at equal added threat. Threat is additive over foes, so the price model holds.
  - 5★ is a little cheaper per threat than 4★ (−5 vs −7 per +1). The 5★ price (×2.34) may run slightly high in quests.
  - The reward follows threat: a 4★ per pack pays ×1.30 for about −6 points, a 5★ ×1.45 for about −8.

**Principle.** **Stars are danger you can read only when they are optional or budget-paid.**
- In regular content, the budget buys stars, and mods per pack rise with level at flat difficulty.
- On-top stars belong to **opt-in elite packs or quest modifiers** shown in the preview. Each pays reward in proportion to measured threat: about +30% reward per +1 threat per pack, for about 6 quest points.
- Never schedule on-top stars by level.

---

## Recommendations (pack and foe rules)
1. **Heavy-hitter count** (like stunners): ≤ 2 heavy hitters per pack (single hit ≥ ⅓ average merc HP after star and mod; a size-2 Brute counts), at most 1 of them narrow (≤ 2 ranks). A single heavy needs no rule.
2. **Pairs are readability:** the Mark rides a hit, the cap applies after Mark and `moreVs`, and a payoff aimed at a Marked merc shows its move. Restate T9 (above). Look for fight-deciding synergy in persistent foe state (auras, guards, healers, stunners), not two-step combos.
3. **Big bodies:**
   - Sustain in level units (H(L)).
   - On size-2 / HP-weight ≥ 2 roles, at most one sustain-or-defense mod, and no Vampiric or Riposting.
   - Screen mods on the slog and loss tail, not only on mean HP lost.
   - Bruisers need no rule.
4. **Fast band** = merc mean to mean + 1, HP ≤ 0.5–0.7, tied to merc speed growth. Never fast and tanky; nothing above mean + 1 outside bosses.
5. **Size-2 is priced by measured threat** (Brute 2.2 ≈ 2 Bruisers); no extra premium.
6. **Squad-size budget**: 4 × (k/4)^1.8; foes ≤ mercs + 1; small squads pay by body. The boss frame needs squad-scaled actions or hit for 1–2 mercs.
7. **Stars**: budget-paid in regular packs (`mix`); on-top stars only as opt-in, shown, threat-priced elites. No level-scheduled on-top stars.

## Limits
- The heuristic reads intents but not mods or Marks, except through the bias policies tested here. Rollout uses the heuristic for its playouts.
- The probe packs are a controlled bed, not real families.
- The squad-size rows use the designed squad's first k mercs (the lab convention), not a squad built for k.
- `mix` draws extra rng, so its pairing is looser.
