# E-0012 Q4 skin lab v2: check, price, blind (2026-10-23)

Part of E-0012, round 3. Follows `prep.md`. The writers (Sonnet as proxy) produced `out-N.json` and `out-C.json`; `out-F.json` is Claude-authored. Nothing in them was fixed. No judge has run yet. Nothing committed.

```
node exp/q4-skin.mjs check
node exp/q4-skin.mjs price m=400 force=1 tag=main      # F, N, C + forced arms X1/X2
node exp/q4-skin.mjs price m=400 flavors=only tag=flav # N + one arm per flavor, Y0-Y6
node exp/q4-skin.mjs names                             # names next to effects, for the manual read
node exp/q4-skin.mjs blind
```
Raw: `raw/q4-check.txt`, `raw/q4-price-main.*`, `raw/q4-price-flav.*`, `raw/q4-names.txt`.

## Script repairs and additions (exp/q4-skin.mjs only)
- `price force=1` adds **X1 / X2**: every slot takes option 1 / option 2. The writer kept option 0 in most damage slots, so arm C alone barely tests the price model.
- `price flavors=1|only` adds **Y0-Y6**: every damage slot gets one flavor (plain Physical, +Bleed, Fire+Burn, Frost+Chilled, Lightning+Shocked, Chaos+Poison, Chaos+Weakened) at its slot price. This prices each rider on its own.
- `price` now also reports the paired win-from-25% delta, and a **clustered** 95% ± over the 12 context means (t(11)). The old pooled ± treats squad-fights as independent and is optimistic.
- `names` dumps every arm's names next to their effects. `blind` now normalises look casing (lower-case start, no closing period). Writer C capitalised its looks; F and N did not. That casing would have told C apart in the blind.

## Validity (check)
- **Invalid entries: F 0 · N 0 · C 0.** Every context, foe and ability id appears exactly once. No blank fields, no look over 15 words, no extra fields. Neither writer tried to set a number.
- **Menu compliance (C): 80/80 picks valid**, 0 violations. Every slot offers 3 options, and the worst price spread inside a slot is 0.09%. Arm C's repriced kit is 1.000 × N's kit in every foe.
- **No sim drift**: the packs match the `packs.json` fingerprint from prep.
- **C mostly kept the default.**
  - Damage slots: option 0 kept in 49/59. The 10 changes all follow a strong premise cue:
    - Fire+Burn: burned mill, candle cult;
    - Chaos+Poison or Weakened: plague pit, bog wasp;
    - Frost+Chilled: drowned crew;
    - Bleed: hooks, a lash.
  - Debuff slots: 3/3 kept. Function tags: spread out (8/5/5).
  - Flavors in play across 59 damage slots: Physical 43, +Bleed 6, Fire+Burn 2, Chaos+Poison 2, the rest 1-2 each.
- **The menu sometimes lacks the premise's element.** C12, the frozen keep, offered no Frost in any slot: the 2 alternative options are dealt at random. So C12's frost-themed looks stand on Physical attacks.

## Threat parity (price)
Frame threat (role × star × mods) is identical across all arms in all 12 packs, by construction (101-118% of budget; C04's 118% is the builder's Volatile overshoot noted in prep).

Sim results: m=400 designed squads per context, heuristic, the same seeds for every arm. Seeds 1-400 include prep's 1-40. HP lost is measured from full, and win from a 25% HP start. Pooled N: HP lost 18%, win25 95%.

| arm vs N | HP lost, pts (clustered 95%) | win25, pts (clustered 95%) | reading |
|---|---|---|---|
| **C (the writer's picks)** | **−0.3 ±0.3** | **−0.8 ±1.1** | parity holds to within ~1 pt; no context beyond −1 ±1 |
| X1 (every slot option 1) | −1.6 ±0.7 | −2.0 ±1.9 | flavored options do less damage but kill low mercs more |
| X2 (every slot option 2) | −1.7 ±1.0 | −2.1 ±2.2 | same |
| F (fixed design kits) | −0.9 ±2.2 | +0.2 ±4.4 | pooled ≈ 0, but per pack: C01 −7 ±1, C03 +7 ±1, C05 −5 ±1, C09 −3 ±1 |

Per flavor (every damage slot re-flavored, n=400 × 12):

| flavor | HP lost vs N | win25 vs N | verdict on its price |
|---|---|---|---|
| Physical (Y0, sanity) | −0.2 ±0.8 | +0.7 ±1.4 | at par |
| +Bleed / Fire+Burn / Chaos+Poison | −1.4 to −1.6 ±0.8 | **−4.7 ±4.3** | lower HP lost, much more lethal at low HP (C01 57→38, C05 95→79) |
| Frost+Chilled | −1.2 ±0.9 | +0.5 ±0.7 | overpriced |
| Lightning+Shocked | −1.6 ±1.0 | +1.6 ±2.6 | overpriced |
| Chaos+Weakened | **−2.4 ±1.1** | +1.1 ±1.5 | most overpriced (≈ −13% relative HP lost) |

- **The engine-numbers model works.**
  - With real writer picks, the threat C puts on the table equals N's to within the noise: −0.3 pts of 18%.
  - The worst case, every slot forced off option 0, drifts about 1.7 pts (≈ 9% relative). That is a sixth or less of the per-pack error a fixed bestiary carries when the engine prices by role (up to ±7 pts, ≈ 30-40% relative).
- **The price model's rider values are off in a known direction.**
  - The three DoTs behave identically. In these short fights (2.2-3.9 rounds) their 3 ticks rarely all land, so they do less total damage than priced. But a tick ignores defense and finishes low mercs.
  - The debuff riders (Chilled, Shocked, Weakened) are worth less than priced.
  - A re-price would lower the debuff values (Weakened most) and value DoTs by lethality, not only by HP. These are calibration numbers, not a design change.
  - It is a skin.mjs estimate, and nothing in this lab was re-tuned to pass.
- **F's error is the role-priced design kit** (prep found it at the kit level: p10 0.52, p90 1.51). A fixed bestiary needs the engine to price each design's actual kit.

## Rename fidelity (names that imply effects they lack)
- **Regex lint** (a type/status/area word on an ability lacking it): F 0/88 · N 1/80 · C 1/80.
  - Both hits are false positives: N's "Rot Bolt" is Chaos, which the prompt itself defines as rot; C's "Wax Mark" is a Mark, where wax is the material.
  - Net: 0 real ability-name misses in any arm.
- **Manual read of foe names and looks.** The regex skips these, and they are where the misses are.
  - **N: 4 clear misses, all of one class.** The premise's element leaks into a foe whose kit can't carry it:
    - "Cinder Wolf" and the "Ashen Dire Wolf" (burned mill, all Physical);
    - the Taper-Bearer's "burning taper" (a Bleed cut);
    - the Mire Hornet's "dripping stinger" (no Poison);
    - "Rimed Shieldbearer" and the "rimed plate" look (frozen keep, all Physical).
  - **C: 1 clear miss**: the Keep Captain is "frost-rimed" with Physical attacks, because its menu offered no Frost.
    - C fixed N's burned-mill case by picking Fire+Burn for the Dire Wolf ("Smouldering Crush").
    - It fixed the venom case by picking Chaos+Poison for the Bog Wasp ("Venom Dive").
  - **F: 0 effect misses, but 3/12 premise misses.**
    - A wolf-pack quest fields a boar and a bear.
    - A marsh-insect quest fields a boar and wolves.
    - Stone guardians are iron and brass.
    - A fixed bestiary needs quests drawn to fit the family. r5's contexts were written for per-quest generation, so this partly reflects the lab setup.
  - **Odd names from dealer oddities**: N's "Fork Throw and Shift" (a choir conductor). F's authored names paper over theirs.

## Repetition across contexts
| arm | distinct foe names / foes | ability names in >1 context | distinct name words / words |
|---|---|---|---|
| F | 21/34 (8 foe names recur across contexts) | 20 | 93/179 |
| N | 34/34 | 2 ("Blinding Stare", "Strike the Marked") | 121/166 |
| C | 34/34 | 0 | 130/165 |

- F recurs by design (DD's model), and its recurring names are plain role names.
- N and C never repeat a foe. Their stock words recur ("Marked" 6, "Cover" 5, "Throw" 6), so a player can still read the job, but no foe is met twice.

## Blind
`blind.md` (36 packs P01-P36, seed 7) and `blind-families.md` (15 family campaigns G01-G15, seed 8), with keys `key.json` and `key-families.json`.
- No arm word leaks into either blind file. Looks are casing-normalised.
- Known tells remain: F's recurring role names, and C's non-Physical damage types (that is the treatment itself).
- The judge must see only `blind*.md`.

## Limits
- One writer run per arm (Sonnet proxy); n=1 writer sample.
- The packs are easy (HP lost 5-43%, most 11-25%), so threat errors show mostly in C01, C03 and C05.
- The rider findings come from skin.mjs prices in a heuristic sim.
- The manual fidelity read is Claude's, and Claude built the lab and authored F. The blind judge is the independent check.
