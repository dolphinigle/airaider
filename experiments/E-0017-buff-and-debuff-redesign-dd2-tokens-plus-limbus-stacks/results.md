# E-0017 resistance sim: what cuts a stack's potency? (Claude, 2026-10-24)

**Question.** Which resistance for damage-over-time stacks plays best?
- **A** (D-0179 as recorded): stacks skip Defense; one Ailment % (base 10%) cuts every stack's potency.
- **B** (designer's lean): the target's Defense % for the stack's damage type cuts its potency, like a direct hit.
- **C** (control): nothing cuts stacks.

## Setup

`node sim.mjs` (about 40 s). Seed 17017 (`seed=` to change). The duel uses 10 000 reps per cell; full fights use N=2000 per cell (`n=` to change). The tables below are copied from that run. Design C and the Lv 5 duel are in the full output and summarized here.

**Shared rules** (D-0177, D-0178, proposal.md):
- A merc hit is heads × 1.0 at power 1.0 and STR 10. That means 12 coins at 50% for Lv 1 and 18 coins for Lv 5. A crit (5%) turns every coin heads.
- Direct damage = ceil(raw × (1 − Defense)). Defense is capped at 90%, and a weakness is a negative Defense.
- A stack always lands on 1+ heads. Potency = ceil(25% × raw hit × cut), rounded once. The count is fixed at 3.
- A new application adds its potency and raises the count to 3 (proposal §1 rule, not yet ruled).
- Bleed, Burn and Poison tick at the start of the target's turn.
- Shocked adds +potency to every hit taken, and each hit uses 1 count.
- Chilled removes potency speed coins, and each turn uses 1 count.
- Burn jumps to the unit behind when its holder dies.

**Families** (proposal §6 draft):
| Family | Weak (−25% Defense) | Resist |
|---|---|---|
| Undead | Fire | Physical 25%, **immune to Chaos** (the proposal's "rare immunity") |
| Beasts | Fire | Frost 25% |
| Bandits | Lightning | none |
| Cultists | Physical | Chaos 25% |
| Constructs | Lightning | Physical 25% |
| Spirits | Lightning | Physical 50% |

**Variants:**
- *Armored*: +50% Physical (a Guard/Armored mod), capped at 90%.
- *Boss*: +25% Defense on every type, and Ailment 25% under A.

**Kits:**
- Phys: a plain Physical hit.
- Bleed: Physical + Bleed.
- Burn: Fire + Burn.
- Poison: Chaos + Poison.
- Shock: Lightning + Shocked.
- Chill: Frost + Chilled.

Every kit is a power-1.0 hit of its type plus its stack.

**Measures:**
1. **Duel matchup index (measures 1 and 2).** One merc uses its kit every round for 4 rounds against an endless dummy. It counts direct damage, the Shocked bonus, and ticks inside the 4 rounds. The index is the kit's damage per action against the family ÷ the same kit against a Neutral foe under the same design. 100 means the family doesn't matter for that kit. **Dead = below 70.** For Chill the index counts direct damage only; *ChillSpd* is its speed cut as an index.
2. **Full fights (measure 3).** Four mercs of ONE kit fight a pack of Guard 25, Bruiser 22, Striker 9 and Skirmisher 8 HP (H(1) = 12.9 × size; role speeds 3/4/4/6). The boss variant is 77 HP (1.5 packs) with 2 actions at 0.8 × hit, plus an 8 HP escort. Under Armored, only the front two foes carry the mod. Each cell shows squad HP left % (losses count 0) / mean rounds, with win % when it is below 100.

**Why the sim is not the E-0012 sim.** A faithful toggle was not cheap. E-0012's status layer is the old one:
- statuses land on a skill flip;
- potency is the *expected* hit, not the rolled one;
- DoTs stack as separate instances;
- Shocked is "next hit +30%", and Chilled is "−2 speed and 10% less damage";
- Chaos maps to Weakened;
- its families differ from the §6 draft (for example, Undead resist 75% Bleed and Poison);
- squads are random mercs, not kits.

Patching all of that would mean rewriting the layer under test. So `sim.mjs` is a small standalone sim built on the new rules. E-0012 was not touched.

## Read

**1. A is the same as C at base.**
- At Lv 1–5, potency is 1–4. With rounding up, ceil(0.225 × hit) almost always equals ceil(0.25 × hit).
- The A and C tables match within 1 point everywhere (base and armored, duel and fights).
- Ailment only starts cutting once it is raised: the boss at 25% gives Bleed and Burn 83–84 under A against 89 under C.
- So **A as recorded is "stacks ignore resistances" plus a number on the card that does nothing.**

**2. Squad choice per family: B has wider spreads, and every best/worst pick is the same as under A.**
- Base duel spread (best − worst index), leaving out the Undead immunity: A 0.21–0.68, B 0.30–0.75.
- Under B a weakness also boosts the stack: Burn on Undead and Beasts goes 117 → 128, Shock on weak families 121 → 129, Bleed on Cultists 117 → 129. The family table pays twice, which reads as one fact.

**3. Dead kits at base (below 70):**
- **A:** Poison against Undead (44: the direct hit is immune, the poison still lands) and Phys against Spirits (54).
- **B:** Poison against Undead (0), Phys against Spirits (54) and **Bleed against Spirits (56; 73 under A)**.
- B adds exactly one dead kit, and only on the 50% Physical resist.
  - Against the 25% resists (Undead and Constructs on Physical, Beasts on Frost, Cultists on Chaos), every B kit stays at 80 or above.
  - **B kills kits only at 50% Defense or immunity**, so the lever is the table: keep family resists at one 25% step.
- Under B the immunity is a real immunity. Under A, "Undead ignore Chaos" is half true: a Poison squad still wins every fight with 33% HP left. Under B it loses every fight.

**4. Full fights barely move between designs, except at immunities.**
- A against B is within 1 HP point in most cells.
- Bleed loses 4–6 points against armor and Physical resists, and gains 2 against Cultists.
- The largest non-immunity gap is Spirits Bleed: same HP, 3.3 → 4.0 rounds.
- The kit-against-family spread in fights is 6–20 HP points against the same family; Spirits reach 35 and Undead 49–83.
- The fights confirm the duel: the family decides the squad, and the resistance design moves only the edges.

**5. The answer to armor (+50% Physical).**

| | Phys | Bleed | Burn, Poison, Shock |
|---|---|---|---|
| Duel index, A | 54 | 74 | 100+ |
| Duel index, B | 54 | 56 | 100+ |
| Fight HP left, A | 55 | 68 | 74–83 |
| Fight HP left, B | 55 | 64 | 74–83 |

- **Under A, Bleed is half an answer.** It loses 26 index points to the armor where a plain hit loses 46, but it never beats simply changing damage type.
- **Under both designs, the real answer is "bring another damage type"**: any elemental kit ignores the armor completely.
- Under B the answers are changing type, or a Vulnerable / armor-break token (Two-handed's armor break, D-0090). DD's "bleed beats armor" goes away.
- A Physical-only squad against an Armored Spirit (90% Physical) loses under every design, and Bleed doesn't save it under A either: Bleed 48 HP left under A, 42 under B.

**6. Readability: numbers on a foe card.**
- **A: 5 numbers.** Two Defense types, plus Ailment, Debuff and Stun. The player also has to know that Defense doesn't touch stacks.
  `💀 Skeleton ❤ 9/9 · 🛡 Phys 25% · Fire −25% · Chaos immune · 🩸 Ailment 10% · ⬇ 10% · 💫 10%`
- **B: 4 numbers**, and each type entry covers the hit and its stack.
  `💀 Skeleton ❤ 9/9 · 🛡 Phys 25% · Fire −25% · Chaos immune · ⬇ 10% · 💫 10%`
- **C: 4 numbers**, but the type line describes only half of what a Burn kit does.
  `💀 Skeleton ❤ 9/9 · 🛡 Phys 25% · Fire −25% · Chaos immune · ⬇ 10% · 💫 10%`
- Under any design, hiding resistances that sit at the 10% default would shrink the card to 2–3 entries.

## Recommendation (Claude, for the designer)

**B.** It gives the widest squad-per-family choice. It makes the family line one fact ("Fire −25%" means more Fire hits *and* more Burn), which is the proposal §6 intent ("a family that resists a damage type also resists that type's stack"). It removes a stat that does nothing at the base 10%, and it makes the rare immunity a real one.

Its cost: Bleed is no longer the answer to armor. The answer becomes changing damage type or an armor-break token.

The guard that keeps B free of dead kits is a table rule: **family resists stay at 25%.** A 50% resist (the draft's Spirits) or an immunity makes that type's kit dead on purpose.

If the designer wants DD's "bleed beats armor", A only delivers it when Ailment is moved per foe away from 10%; at a flat 10% it is C.

Adopting B would supersede D-0179's Ailment line (and its Consequences line about Undead bleeding fully).

## Assumptions to flag

- **Every kit is a full power-1.0 hit plus its stack, with no price trade.**
  - With additive stacking over 4 rounds, a stack kit deals about 1.75× a plain hit (duel), or 5–6 HP points better in fights.
  - The index normalizes this away. It is a pricing issue for the balance pass, not a resistance issue.
- **Potency is taken from the hit before Defense, then cut once.** Under B, potency from the post-Defense hit would double-cut.
- **The Shocked bonus is not cut again** when it pays out.
- **The stacking rule** (add potency, raise count) is proposal §1 and still unruled.
- **The Boss variant is my invention:** +25% Defense on all types, Ailment 25% under A, 77 HP, 2 actions. So is Armored on only the front two foes of a pack.
- **The Undead Chaos immunity and the 50% Spirits resist** are from the proposal draft, and the family names are placeholders.
- **The fight sim is simplified:**
  - no ranks or reach (every merc hits any foe);
  - no Death's Door (0 HP means down);
  - foes deal 7 (0.22 × 30) to a random merc, with a 5% crit at ×1.5, capped at 40% of max HP, and use no statuses;
  - there is no healing, so Poison's half-healing is not modeled;
  - merc speed is 10 coins and foe speed is its role value;
  - mercs use DoT-aware focus fire;
  - squads are a single kit, which exaggerates matchups compared with mixed squads.
- **Chilled's value shows up only as tempo.** With these speeds, a Chill squad plays like a Phys squad, and B's Frost resist on Beasts changes nothing in fights.
- **Lv 5 is assumed to be 18 coins.** The Lv 5 indexes match Lv 1 within 2–3 points, so round-up doesn't distort the 25% steps. The exception is the 90% cap, where rounding props up Lv 1: B Bleed on an Armored Spirit is 32 at Lv 1 and 23 at Lv 5. It is only the 10% Ailment that rounding erases.

## Tables (A and B; C = A within 1 point except boss, see full output)

```

DUEL INDEX, Lv 1 (index 100 = same as vs a Neutral foe; dead < 70)

### base · design A   (neutral dmg/action: Phys 6.30, Bleed 11.17, Burn 11.14, Poison 11.10, Shock 9.19, Chill 6.29; neutral Chill −4.83 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Undead       81     89    117     44    100    100    100     Burn/Poison 0.74    Poison
Beasts      100    100    117    100    100     81    100     Burn/Chill  0.37    -
Bandits     100    100    100    100    121    100    100     Shock/Phys  0.21    -
Cultists    131    117    100     90    100    100    100     Phys/Poison 0.41    -
Constructs   81     89    100    100    122    100    100     Shock/Phys  0.41    -
Spirits      54     73    100    100    121    100    100     Shock/Phys  0.68    Phys

### base · design B   (neutral dmg/action: Phys 6.30, Bleed 11.11, Burn 11.16, Poison 11.16, Shock 9.18, Chill 6.31; neutral Chill −4.84 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Undead       81     84    128      0    100    100    100     Burn/Poison 1.28    Poison
Beasts      100    100    128    100    100     80     87     Burn/Chill  0.47    -
Bandits     100    100    100    100    129    100    100     Shock/Chill 0.30    -
Cultists    131    129    100     83    100    100    100     Phys/Poison 0.48    -
Constructs   81     84    100    100    129    100    100     Shock/Phys  0.49    -
Spirits      54     56    100    100    129    100    100     Shock/Phys  0.75    Phys,Bleed

### armored · design A   (neutral dmg/action: Phys 6.30, Bleed 11.17, Burn 11.14, Poison 11.10, Shock 9.19, Chill 6.29; neutral Chill −4.83 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Neutral      54     74    100    100    100    100    100     Chill/Phys  0.47    Phys
Undead       31     61    117     43    100    100    100     Burn/Phys   0.87    Phys,Bleed,Poison
Beasts       54     74    117    100    100     81    100     Burn/Phys   0.64    Phys
Bandits      54     74    100    101    121    100    100     Shock/Phys  0.67    Phys
Cultists     81     89    100     89    100    100    100     Shock/Phys  0.20    -
Constructs   31     61    100    100    121    100    100     Shock/Phys  0.91    Phys,Bleed
Spirits      17     53    100    101    121    100    100     Shock/Phys  1.05    Phys,Bleed

### armored · design B   (neutral dmg/action: Phys 6.30, Bleed 11.11, Burn 11.16, Poison 11.16, Shock 9.18, Chill 6.31; neutral Chill −4.84 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Neutral      54     56    100    100    100    100    100     Shock/Phys  0.46    Phys,Bleed
Undead       31     40    128      0    100    100    100     Burn/Poison 1.28    Phys,Bleed,Poison
Beasts       54     56    128    100    100     81     87     Burn/Phys   0.74    Phys,Bleed
Bandits      54     56    100    100    129    100    100     Shock/Phys  0.75    Phys,Bleed
Cultists     81     84    100     84    100    100    100     Shock/Phys  0.20    -
Constructs   31     40    100    100    129    100    100     Shock/Phys  0.98    Phys,Bleed
Spirits      17     32    100    100    129    100    100     Shock/Phys  1.12    Phys,Bleed

### boss · design A   (neutral dmg/action: Phys 6.30, Bleed 11.17, Burn 11.14, Poison 11.10, Shock 9.19, Chill 6.29; neutral Chill −4.83 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Neutral      81     83     84     84     83     81     87     Poison/Phys 0.03    -
Undead       54     68     94     38     83     81     87     Burn/Poison 0.57    Phys,Bleed,Poison
Beasts       81     83     94     84     83     54     87     Burn/Chill  0.41    Chill
Bandits      81     83     83     84     96     81     87     Shock/Chill 0.16    -
Cultists    100     94     84     68     83     81     87     Phys/Poison 0.32    Poison
Constructs   54     68     83     84     96     81     87     Shock/Phys  0.43    Phys,Bleed
Spirits      31     55     83     84     96     81     87     Shock/Phys  0.65    Phys,Bleed

### boss · design B   (neutral dmg/action: Phys 6.30, Bleed 11.11, Burn 11.16, Poison 11.16, Shock 9.18, Chill 6.31; neutral Chill −4.84 speed)
family     Phys   Bleed  Burn   Poison Shock  Chill  ChillSpd  best/worst  spread  dead(<70%)
Neutral      81     84     83     83     83     81     87     Bleed/Chill 0.03    -
Undead       54     56    100      0     83     80     87     Burn/Poison 1.00    Phys,Bleed,Poison
Beasts       81     84    100     83     83     54     58     Burn/Chill  0.46    Chill
Bandits      81     84     84     83    100     80     87     Shock/Chill 0.20    -
Cultists    100    100     83     55     83     81     87     Bleed/Poison0.45    Poison
Constructs   54     56     83     83    100     81     87     Shock/Phys  0.46    Phys,Bleed
Spirits      31     40     83     83    100     81     87     Shock/Phys  0.69    Phys,Bleed

FULL FIGHTS, Lv 1 (squad HP left % / rounds, w = win % when < 100)

### base · design A
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    69/3.4         74/2.8         75/2.7         74/2.8         73/3.0         70/3.4             6
Undead     62/4.0         68/3.0         82/2.3         33/5.0         73/3.0         70/3.4            49
Beasts     69/3.4         74/2.8         82/2.3         74/2.8         73/3.0         63/4.0            19
Bandits    69/3.4         74/2.8         75/2.7         74/2.8         79/2.7         70/3.4            10
Cultists   78/2.9         81/2.4         75/2.8         68/3.0         73/3.0         70/3.4            13
Constructs 62/4.0         68/3.0         75/2.7         75/2.8         79/2.6         70/3.4            17
Spirits    44/5.7         56/3.3         75/2.7         74/2.8         79/2.7         70/3.4            35

### base · design B
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    69/3.4         74/2.8         75/2.8         74/2.8         74/3.0         70/3.4             6
Undead     62/4.0         68/3.0         83/2.2         0/5.0 w0       74/3.0         70/3.4            83
Beasts     69/3.4         74/2.8         83/2.2         74/2.8         74/3.0         63/4.0            20
Bandits    69/3.4         74/2.8         75/2.8         74/2.8         79/2.6         70/3.4            10
Cultists   77/2.9         83/2.2         75/2.7         68/3.0         74/3.0         70/3.4            14
Constructs 62/4.0         68/3.0         75/2.8         74/2.8         79/2.6         70/3.4            17
Spirits    44/5.7         55/4.0         75/2.8         74/2.8         79/2.6         70/3.4            35

### armored · design A
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    55/5.1         68/3.3         75/2.7         75/2.8         74/3.0         70/3.4            20
Undead     28/8.4 w97     59/3.9         83/2.2         33/5.0         73/3.0         70/3.4            55
Beasts     55/5.0         68/3.2         83/2.2         74/2.8         73/3.0         63/4.0            27
Bandits    55/5.1         68/3.3         75/2.7         75/2.8         79/2.6         70/3.4            24
Cultists   70/3.7         75/3.0         75/2.8         68/3.0         73/3.0         70/3.4             7
Constructs 28/8.4 w98     59/3.9         75/2.7         75/2.8         79/2.6         70/3.4            51
Spirits    0/10.1 w0      48/4.1         75/2.7         75/2.8         79/2.6         70/3.4            79

### armored · design B
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    55/5.0         64/3.7         75/2.7         74/2.8         73/3.0         70/3.4            20
Undead     28/8.4 w98     53/4.5         83/2.2         0/5.0 w0       73/3.0         70/3.4            83
Beasts     55/5.1         64/3.7         83/2.2         74/2.8         73/3.0         63/4.0            28
Bandits    55/5.0         64/3.7         75/2.7         74/2.8         79/2.6         70/3.4            24
Cultists   70/3.7         75/3.0         75/2.8         68/3.0         73/3.0         70/3.4             7
Constructs 29/8.3 w98     53/4.5         75/2.7         75/2.8         79/2.6         70/3.4            50
Spirits    0/10.1 w0      42/5.2         75/2.7         74/2.8         79/2.6         70/3.4            79

### boss · design A
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    57/4.8         74/3.2         74/3.2         74/3.2         77/3.0         59/4.8            20
Undead     34/7.0 w99     66/3.9         76/3.0         43/5.6         77/2.9         58/4.8            42
Beasts     57/4.8         74/3.2         76/3.0         74/3.2         77/2.9         36/7.0            41
Bandits    57/4.8         74/3.2         74/3.2         74/3.2         80/2.6         59/4.8            23
Cultists   67/3.9         76/3.0         74/3.2         66/3.9         76/2.9         58/4.8            18
Constructs 34/7.0 w99     66/3.9         74/3.2         74/3.2         80/2.6         58/4.8            46
Spirits    0/10.0 w0      57/4.3         74/3.2         74/3.2         80/2.6         59/4.8            80

### boss · design B
family     Phys           Bleed          Burn           Poison         Shock          Chill           best-worst HP
Neutral    57/4.8         74/3.2         73/3.2         74/3.2         76/2.9         58/4.8            19
Undead     34/7.0 w99     63/4.2         77/3.0         0/7.0 w0       76/2.9         58/4.8            77
Beasts     57/4.8         74/3.2         77/3.0         73/3.2         76/2.9         36/7.0            41
Bandits    57/4.8         74/3.2         73/3.2         74/3.2         81/2.5         58/4.8            24
Cultists   67/3.9         77/3.0         73/3.2         63/4.2         77/2.9         59/4.8            19
Constructs 34/7.0         63/4.2         73/3.2         74/3.2         81/2.5         58/4.8            47
Spirits    0/10.0 w0      52/5.2         73/3.2         74/3.2         81/2.5         58/4.8            81
```
