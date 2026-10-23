# E-0012 Q4 skin lab v2: prep (2026-10-23)

Part of E-0012, round 3. This is the prep step only: the packs, the writer prompts, arm F, and the scripts. No writer or judge has run yet, and nothing is committed.

The question comes from the designer: "the engine picks the threat budget, the ai just picks the flavors (eg fire xxx), the numbers are not left to the ai". It also tests the designer's encounter question, "do we want a fixed set of monsters?", against per-quest generation.

## Setup
- **12 contexts** come from r5 (`exp/r5-skin/contexts.json`), one **regular** pack each. Bosses are left out because r5 showed they don't separate the arms.
- **Every arm gets the same pack per context**: the same roles, stars, mods, slots and budget. The packs come from the round-3 builder (`roster: 'bestiary'`, `stars: 'mix'`, dealer `r3`).
  - Six contexts are **hallway** fights: 3 bodies at 0.75 × budget (C02, C04, C06, C08, C10, C11).
  - Six are **room** fights: free fill at 1.0 × budget.
  - Each family gets both kinds, so the packs hold 2-4 bodies.
- **The three arms:**

| arm | kit | names | file |
|---|---|---|---|
| F, fixed bestiary (DD's model) | the family's fixed design, its kit dealt once per family | authored once per design by Claude, plain (`bestiary-F.json`, 29 designs) | `out-F.json` (written by prep) |
| N, engine kit + AI names | a fresh r3-dealer kit per foe, for its role, star and slot | the writer, to the premise | `prompt-N.md` → `out-N.json` |
| C, engine numbers + AI flavors | the same kit as N; each slot is a menu of 3 equal-price options | the writer picks 1 option per slot, then names | `prompt-C.md` → `out-C.json` |

- **The prompts are self-contained.** Each explains every field and what the game does with it. prompt-N is 3,565 words; prompt-C is 5,528. **Option 0 in C is N's card exactly**, so C with all picks at 0 is N.

```
node exp/q4-skin.mjs roster | prep | check | price [m=40] | blind [seed=7]
```

## Lab-side menu rules (Claude's; skin.mjs untouched)
1. **A debuff slot that carries a Mark becomes a function slot** (tags only). Its Exposed is what the Mark means, so swapping Exposed would change the setup itself, not just its flavor. skin.mjs offered Mark+Weakened and Mark+Chilled.
2. **Any option the price model can't make equal is replaced by a plain damage-type change at the same power.** This happens when a rider is worth more than the slot's whole damage: skin.mjs floors power at 0.15, so such an option comes out overpriced. It hit 1 slot: Dread Whisper at 0.2 power, whose Chilled option was +35%.

## Prep results
- **Menus:** 80 slots, made up of 59 damage, 3 debuff (status swap) and 18 function (tags only).
  - Every slot has 3 options.
  - The worst price spread inside a damage or debuff slot is 0.09% (rounding).
- **Arm F:** `check` finds 0 invalid entries and 0/88 name-lint hits (a type, status or area word on an ability that lacks that effect).
- **Frame threat** (role × star × mods) is identical across the arms by construction. Pack fill was 97-118% of budget.
  - C04 is at 118%: a dealt Volatile prices at 1.40, against the 1.18 the builder budgets per mod.
  - So the builder overshoots whenever a dealt mod costs more than K.modPrice. That is a builder finding, not a skin one.
- **F vs N kit price is not equal.**
  - Per-foe flavor price of F's design kit ÷ N's dealt kit: p10 0.52, median 1.00, p90 1.51.
  - The engine prices a design by its role and ignores its kit.
- **Sim**, F vs N, paired:
  - Setup: m=40 designed squads per context, heuristic, the same seeds for each arm. HP is measured from full; win from a 25% start. Raw: `raw/q4-price.txt`.
  - Pooled, F loses −0.8 ± 0.7 points of squad HP vs N. The ± treats the squad-fights as independent, so it is optimistic.
  - Per context, three sit beyond their interval: C01 −8 ±4, C03 +7 ±3, C05 −5 ±3.
  - The packs are on the easy side: 5-43% HP lost, most of them 11-27%.
- Arm C's price drift can only be measured once `out-C.json` exists. `reprice` re-sizes any damaging pick to its slot price, so the drift is ≈ 0 by construction (a fake-pick test gave a max drift of 0.14%).

## Limits (known before any run)
- **F is recognizable in the blind.** The same names recur across a family's packs, and they are plain role names. That recurrence is the thing being tested, but it is also a tell. `blind-families.md` sets the three campaigns of each family side by side on purpose.
- **Dealer oddities appear in every arm.** The r3 dealer is shared, so F's designs and N/C's kits both carry them: a Beasts Bruiser with Guard the Fallen and Grave Slash, an Iron Brawler whose main attack is Nibble. In F, the authored names paper over these.
- **Claude authored F and also built the lab.** The judge must see only `blind*.md`.
- **Function slots offer flavor tags only** (grim, iron, storm …), dealt at random, so some tags fit a family badly (holy on a beast). The writer may pick the least-bad tag.
- **Still to run:** one writer run per arm (Sonnet as proxy), then `check`, `price`, `blind`, and the judge(s).
