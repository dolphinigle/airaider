# E-0012 X67 adversarial verify (2026-10-23)

Target: `x67-kits-packs.md` / `.mjs` (X6 kits, X7 packs). The goal was to refute it. Everything I ran is in `exp/x67-verify.mjs` (with `x67-verify-agg.mjs` and `x67-verify-stun.mjs`). It imports the sim and x67's `packOf`, and owns no rules: each variant is a local copy of a foe def. Raw output is in `raw/x67v-*.txt|json`. Settings match X67: Lv 5, foe HP on M′ (`hpM`), designed squads, the heuristic player and seeded fights. Samples are stated per row, with ± as the 95% interval.

**Checked and sound:** `packOf` matches `buildPack` exactly, 600/600 packs for both the rules and the random arms. The abil and kits screens run the conversion they describe. The raw files match the tables in the .md.

**Reporting artifacts in X67 (they do not change the verdicts):**
- In the `abil` and `kits` screens, spike rates are divided by 2m (full-HP plus 25%-HP fights). A 25% start can never spike, because the spike detector needs a merc at 70% HP or more, so these rates are **half the real full-HP rate**. Reckless Strike is ~8-10% of fights, not 5%.
- Several of X67's "spike" contrasts rest on 1-6 events. The Lv 3 "2+ stunners spike 1.5%" is 1 event in 65 packs.

## Claims

| # | X67 claim | verdict | evidence |
|---|---|---|---|
| 1 | Dealt kits are as safe as fixed kits: the frame sets the threat (±15%), and quests can't tell them apart | **CONFIRMED** | New seeds, n=600 quests: dealt − rules = −2.5±3.2 quest points and +0.1±0.4 pack HP points. The mechanism is real: `foeAbility` re-bases every power on the foe's hit unit and clamp. |
| 1b | Normalizing per-kit damage changes nothing; the residual spread is utility | CONFIRMED (not rerun) | The X67 raw output agrees: the dealtN spread is 0-2, the same as dealt. |
| 2a | **Area + DoT is "the one unfair class"; keep area DoT merc-side** | **WEAKENED: the cause is misread** | See §A. The cause is a **conversion rule plus unpriced area totals, not DoT itself**. With DoT turned into the same expected upfront damage, Fireball is *worse* in HP (+21 vs +13) and in spikes (4.7% vs 1.0%). DoT is extra-lethal only from very low HP (Death's Door ticks), which is DD-faithful. |
| 2b | Price area by total damage | **CONFIRMED in direction; the number is untested** | Damage per cast tracks ΔHP across the variants. "About 1 standard hit in total" was never tested, and it would make every area attack weaker than a single hit (Fireball as a single 9-damage hit: −1±1 HP vs baseline). |
| 2c | **Big single hits spike because the clamp uses the AVERAGE merc HP; clamp by the target's max HP** | **REFUTED** | See §B. The clamp never binds: Reckless Strike 11.9 and Back-Rank Shot 10.3 are both under the 14.4 cap. Reckless Strike reaches **rank 1 only**, not the back line. **0 of 75 spikes came from one foe**: 41/46 involved 3+ sources. A target-relative 40% clamp changes nothing (7.7% → 7.5%, n=600). Widening the reach to any rank halves spikes (7.7 → 3.7%). |
| 2d | Utility rides on a hit | PLAUSIBLE, but it does not deliver T9 | See §E: a Mark on a hit leaves "kill the Marker first" just as bad (+1 to +2 HP) and raises spikes (monster 0.7 → 5.0%). |
| 3 | AI skins, never composes mechanics | CONFIRMED (principle) | This matches docs/findings.md (E-0003: AI-made battle-skill mechanics failed; engine-dealt candidates work) and D-0023. |
| 4 | **≤ 1 stunner per pack is the fairness rule that matters (6× lost turns, spikes ×4)** | **WEAKENED** | See §C. The 6× compares packs with 2+ stunners against packs that mostly have *none*. Against exactly 1 stunner, 2 live stunners give ~2× (0.67-0.69 vs 0.32-0.41 turns lost per fight), i.e. linear in stunner count. The spike ×4 is 1 event. The `-stun1` ablation (+0±0) is **null by construction**: with fixed kits, the second stunner is always a Guard standing in rank 2 whose Bash works from rank 1 only (600 seeds: 79 had different packs, 0 quest flips, identical HP). The rule only bites with dealt kits. |
| 4b | The healer, Horror, Fodder and ≥ 2-role caps "change nothing" | WEAKENED (underpowered + stress-blind) | They bind in ~4% of packs, so the ablation can't show more than ~1 point. Stress, the Horror's whole job, is outside the quest metric. Keep them as readability rules, as X67 says, but don't cite "0 points" as evidence. |
| 5 | **Random packs are 5-10 points easier *because* a quarter strand a backliner in front** | **REFUTED (the cause)** | See §D. X67's own `-place` arm already showed this: misplaced packs went to 34% while quests moved only +1±4. My n=600 arms: random roles **with** placement = still +5.0±3.4 easier; family roles **without** placement = +0.8±3.0. The driver is the **role mix**: random packs are 35% support roles (Healer, Horror, Summoner, Fodder) vs 25% in rule packs. The headline "random packs are easier, not spikier" holds (+6.7±3.4). |
| 6 | Budget ≈ 4 × (mercs/4)^1.5; a solo merc needs ≈ 0.5, "which no current foe costs" | **CONFIRMED (curve) / REFUTED (the aside)** | Solo, n=300: one Fodder (threat 0.5) costs 14% HP per fight, 99.3% of 3-fight runs; a standard foe at half HP costs 22%, 95.7%. A standard foe costs 43%, 78%. Four mercs: 20%, 99%. The aside is wrong: **Fodder costs 0.5**. The pack rule "Fodder never alone", and the **first pick ignoring the budget** (`packOf`/`buildPack`: the budget is checked only when `chosen.length`), block it. That is also why X67's k1 b0.75 / b1 / b1.25 rows are identical: the solo budget was never varied. "Max foes ≤ mercs + 1" has no supporting row. |
| 7 | Concentrated HP is harder (26 vs 17); price size-2 foes ~+30% or cap them at 1 | **WEAKENED (the magnitude is a confound)** | See §F. At equal threat, a Brute pack costs 26 vs **25±1 for 2 Bruisers**, so the Brute is priced about right. The same Brute split in two (same total HP and damage per round) costs 23: the true concentration effect is **~3 points (~12%)**, not +30%. The pooled 26 vs 17 mostly reflects 4-foe packs carrying cheap support and Fodder. |
| 8a | E4: fast-fragile ≈ slow-tanky ≈ mid; never fast and tanky | CONFIRMED (X67 data, n=300 paired, ±1) | No reason found to doubt it. |
| 8b | **Put the fast band at the merc mean + 1 so "kill it before it acts" happens** | **REFUTED as a fix** | See §G. At 7.2 (the merc mean + 1), only 7% of fast foes die before acting (12% with a player who focuses them). Even at the merc mean it is 14% / 23%. The race needs **HP ≤ 0.5 or speed below the merc mean, and a player who targets the fast foe**: player intent nearly doubles every rate, and the heuristic is blind to turn order. |
| 9 | T9 fails: killing the setup first is not good play; kill the payoff; pairs make spikes, not attrition | **CONFIRMED, with a caveat** | See §E. Kill-Marker-first costs +2 to +3 HP in all 8 cells (human and monster × 4 variants, n=300). Kill-Payoff-first cuts spikes, but within the interval in most cells. **Caveat:** the strong pair's spikes are built in. The payoff hit on a Marked merc is 7.1 × 2.5 × 1.3 = **23.1**, and even the default pair's is **16.6**, both above the 14.4 cap, because `moreVs` and Mark apply after the clamp. The pair as built breaks C4, which is why it spikes. |

## A. Area + DoT decomposition (`dot`, m=300, 3 probe foes, paired)

| case | exp. damage / cast | ΔHP | win from 50% | win from 25% | spikes (full) |
|---|---|---|---|---|---|
| baseline Probe Strike | 7.9 | – (22) | 100 | 99 | 1.0 |
| Fireball as converted | 27.0 | +13±1 | 93 | 55 | 1.0 |
| Fireball, no DoT | 12.0 | +5 | 100 | 95 | 0 |
| Fireball, DoT × ability power (0.5) | 19.5 | +7±1 | 98 | 67 | 0 |
| Fireball, DoT → upfront damage | 27.0 | **+21±1** | 94 | 69 | **4.7** |
| Close Fire Sweep / no DoT / ×power / upfront | 18.8 / 8.8 / – / 18.8 | +7 / +0 / – / +14 | 97 / 100 / – / 93 | 66 / 96 / – / 74 | 0 / 0 / – / 4.0 |
| Fire Bomb / no DoT / ×power / upfront | 24.6 / 9.6 / 15.6 / 24.6 | +10 / +1 / +5 / +17 | 97 / 100 / 100 / 96 | 70 / 97 / 80 / 76 | 0.3 / 0.3 / 0.3 / 2.0 |
| Three-Foe Cleave / + full Burn | 16.5 / 31.5 | +9 / +17 | 100 / 89 | 92 / 49 | 0 / 0.7 |

- **Root cause:** `foeAbility` sets every foe DoT to `K.dot × the foe's hit unit`, independent of the ability's power and area. A 0.5-power area spell gets a per-target DoT (0.35 F × 3 ticks × 60% ≈ 0.63 F expected) **larger than its own hit**, on every target. Merc DoT, by contrast, scales with the applying ability (`P.dotShare` × its expected hit). Fireball totals 3.4 standard hits per cast.
- **Principle (replaces X67's 2a):** a foe status's value is priced from the ability that carries it (power × area), like the merc rule. Area is priced by total. DoT itself stays legal for foes; it is DD's Bleed and Blight, and it ticking at Death's Door is DD-faithful. Being extra-lethal from 25% HP is the cost of a carried wound: that belongs to C3 attrition and needs a counter (cleanse, heal), not a ban.
- The 25% start is X67's own stress test. From 50%, the worst case is still 93%.

## B. Spikes (`spike`, m=600 full-HP fights)

| case | dmg | spikes | from 1 foe / 2 / 3+ |
|---|---|---|---|
| baseline | 7.9 | 0.5% | 0/2/1 |
| Reckless Strike (rank 1 only) | 11.9 | 7.7±2.1% | 0/5/41 |
| … clamp at 40% of the target's max HP | 11.9 | 7.5% | 0/5/40 |
| … reach any rank | 11.9 | 3.7% | 0/9/13 |
| Back-Rank Shot (ranks 3-4) | 10.3 | 4.8% | 0/11/18 |
| … clamp at 40% of the target's max HP | 10.3 | 4.7% | 0/9/19 |

**Principle X67 missed:** spikes come from **narrow reach × several foes** (random targets in a 1-rank window become focus fire), not from hit size. E6's "mostly random targets" only stays soft when the reach is wide. Count narrow-reach heavy hitters per pack the way stunners are counted, or soften them; the C4 clamp alone doesn't cover it.

## C. Stunners (`x67-verify-stun.mjs`, 400 seeds × 3 packs per arm)

Merc turns lost per fight:

| arm | 0 stunners | 1 stunner | 2 stunners (both can stun from their start rank) |
|---|---|---|---|
| random | 0.00 | 0.33 | 0.54 (only 1 live) |
| random + dealt kits | 0.00 | 0.32 | 0.67 (2 live, n=15) |
| rules without the stun cap, dealt kits | 0.00 | 0.32 | 0.69 (2 live, n=26) |

The stun abilities in use, and the ranks they work from: Stunning Shield Bash and Bone Bash from 1; Stomp and Stunning Blow from 1-2; Freezing Blast from 2-4; Stunning Flash from 1-3. Keep the cap, and frame it as "control is linear in stunners; budget it" rather than as a cliff.

## D. Pack-rule attribution (`packs`, n=600 seeds, Lv 5, paired vs rules)

| arm | quest | Δ | pack HP | support share |
|---|---|---|---|---|
| rules | 75 | – | 20.5 | 25% |
| random | 82 | +6.7±3.4 | 16.1 | 35% |
| random roles + placement | 80 | +5.0±3.4 | 16.5 | 36% |
| family roles, no placement | 76 | +0.8±3.0 | 18.7 | 26% |
| family roles + placement | 74 | −0.8±2.6 | 19.5 | 29% |
| dealt kits | 73 | −2.5±3.2 | 20.5 | 25% |

Restated principle 5: **a family's role list is a difficulty dial.** Support roles deal little HP damage, so a pack's danger tracks its damage-role share. This fits findings.md ("foes that punish default rules"): role lists should be chosen for the answers they ask for. Placement is a readability rule worth ~1 point.

## E. T9 with the Mark on a hit (`syn`, m=300 per cell)

| pack | human: HP · kill-Marker ΔHP · kill-Payoff ΔHP · spikes h / M / P | monster |
|---|---|---|
| pair | 22 · +3±1 · +1±1 · 1.7 / 2.0 / 0.7 | 24 · +3 · +0 · 0.7 / 1.3 / 1.0 |
| Mark on a hit | 22 · +2 · +1 · 2.7 / 1.3 / 1.0 | 28 · +1 · +0 · 5.0 / 2.7 / 2.3 |
| strong | 23 · +2 · −0 · 4.7 / 5.7 / 2.3 | 25 · +3 · −1 · 8.0 / 7.3 / 4.3 |
| strong, Mark on a hit | 23 · +2 · +0 · 7.0 / 7.0 / 4.7 | 28 · +2 · −1 · 12.0 / 10.7 / 8.0 |

The Marker is 0.8 HP weight and sits in ranks 2-3: chasing it costs actions and buys nothing in a 3-round fight. **The pair also needs the C4 clamp applied after conditional multipliers** (or the payoff's base cut so that payoff × Mark ≤ cap). Otherwise the pair is a spike machine regardless of who dies first.

## Missed by X67 (important)

1. **The foe DoT conversion bug** (§A). This is the actual X8 fix: price status value from the carrying ability's power and area.
2. **Spikes are reach-concentration** (§B). The proposed target-relative clamp would ship and fix nothing.
3. **The clamp is applied before conditional multipliers** (`moreVs`, Mark, Exposed, crit), so every setup + payoff pair breaks C4 by design (16.6 and 23.1 vs 14.4).
4. **Pack builder quirks** that bias several X7 rows:
   - the first pick ignores the budget, so solo budgets were never varied;
   - 21% of rule packs have a lone Payoff, because the pair rule only forces Marker → Payoff;
   - with fixed kits, a second Guard is a dead stunner, so `-stun1` tested nothing.
5. **"Kill it before it acts" is a player-intent question** as much as a speed band (§G). The heuristic ignores turn order, so any E4 race measured with it understates the race.

## G. Speed (`speed`, m=300; 2 Skirmishers + Striker; heuristic / focus-the-unacted-fast-foe player)

| Lv 5 speed, HP weight | killed before acting | HP lost |
|---|---|---|
| 8.2, 0.7 (X67 fast) | 3% / 5% | 18 / 16 |
| 7.2 (merc mean + 1), 0.7 | 7% / 12% | 17 / 15 |
| 6.2 (merc mean), 0.7 | 14% / 23% | 15 / 13 |
| 4.2, 0.7 | 33% / 53% | 11 / 10 |
| 7.2, 0.5 | 19% / 22% | 13 / 12 |
| 8.2, 0.5 | 9% / 11% | 14 / 13 |

## F. Concentration (`brute`, m=600, paired)

| pack (equal threat) | HP lost | win from 25% |
|---|---|---|
| Brute + Striker + Caster | 26 | 96 |
| the Brute split into 2 bodies (same total HP and damage per round) + Striker + Caster | 23 (−3±1) | 96 |
| 2 Bruisers + Striker + Caster | 25 (−1±1) | 90 |
