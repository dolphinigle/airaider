---
id: E-0406
title: Prestige ladder rewards table
date: 2026-11-25
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What should each Prestige ladder consumable rung pay, sized by the company's WP at the level the paper reaches it, with two raise sets at the star-cap cusps?
verdict: Built (D-1103 point 333). The consumable rungs are a fixed table (P.prestige.ladder.rewards). It has 13 raises at the cusps (best skill first), 12 rare copies, 18 potions (two of each star), 110 Skill XP and 55 gold. Each XP or gold rung is sized at 0.876% of the company's week, at least 20 gold. The ladder pays 38,148 gold over the game, against 24,349 for the drawn one.
decisions: [D-1103]
commit: c83e0cbc2
---

## Question

D-1103 point 326: the ladder's consumable rungs are "mostly healing potions". The designer asked for a table first (expected merc level, the company's WP a week at that level, the reward value), then varied filler (potions, Skill XP, gold), a limited number of rare items, and two raise sets (Raise any skill, Raise best skill) with the 2½★ to 4★ raises at the "cusp" of the star cap. This is math only (point 324): no bench and no auto-player.

## Setup

All of it on paper, read from the engine and the balance paper at fix/inline c83e0cbc2 (D-1120's best-skill raise already in the loot table):

- **Rungs**: the engine's 278 rungs (`P.prestige.ladder.rungs`, the cycle item ×3 then a prize) and its 5 box rungs.
- **Week and level**: the week a rung pays is the first week the paper's Prestige held (derive.mjs section 8, `heldAt`: linear in weeks between `D.reach`) reaches the rung's Prestige. The level is the one reached that week (`D.reach`).
- **Company WP a week**: the key table's Company WP row (`node tools/balance-table.mjs key-table`).
- **Today's value**: exact, through the engine's own functions (`drawItem`'s distribution: tiers to `rungCap(k)` weighted by `P.loot.base`, the cell's entries at even odds, Skill XP at its lowest star; `itemValue`), plus the 7 fixed generic raises (`ladder.raises`).
- **Rule (Claude's)**: rung value = share × company WP × 10 gold (`WP_TO_GOLD`), at least 20 gold (a 1★ potion). The share is fitted so that filler at that value plus the fixed items' values equals today's total.
- **Filler**: rotates potion, Skill XP, gold. A potion or XP item is the one of its family nearest the value (by ratio); gold is the value itself.
- **Raises**: an X★ raise lifts (X−½)★ to X★. It lands on the first consumable rung at or after the level where the (X−½)★ cap is reached (`starCap`, D-0298: 7, 9, 11, 13, 15, 17, 19). Claude's reading puts the best-skill raise at the cusp and Raise any skill one level later; the other reading swaps each pair (same rungs). The 2★ exists only as Raise any skill (point 325), so it lands at Lv 7.
- **Rares**: 3 Attribute trades, 3 Reroll an attack, 2 Annul a skill, 2 Add a craft skill (1★, 3★), 2 Add a martial skill (1★, 3★). Each lands at or after its own `P.loot.itemLevel`.

The scripts were scratch work (not kept). Every number comes back from the sources above.

## Result

- **Today** (expected over the 201 drawn rungs): 118.4 healing potions (59%; 80% on the first rungs), 58.1 Skill XP, 11.5 Add a skill, 11.0 drawn raises, 0.65 each of attribute trade, reroll and annul. The total is 24,349 gold: draws 19,258 (potions and XP only 7,655) plus the fixed raises 5,091.
- **Share**: 0.876% of the company's week. Filler is worth 20 gold (the floor) up to rung 59 (Lv 12), 42 gold at Lv 16 and 89 gold at Lv 20.
- **Proposed**: 61 potions, 61 Skill XP, 61 gold, 12 rare, 13 raises. The total is 25,284 gold (filler 10,797, raises 8,991, rares 5,496). That is 3.8% over today because a 1★ Skill XP item (38 to 45 gold) is the nearest item on the 20-gold rungs.
- **Raise rungs** (Claude's reading; best / any):
  - 2★: none / 7 (Lv 7)
  - 2½★: 23 (Lv 9) / 31 (Lv 10)
  - 3★: 39 / 47
  - 3½★: 61 / 77
  - 4★: 90 / 105
  - 4½★: 119 / 150
  - 5★: 182 (Lv 19) / 213 (Lv 20)

  Today the generic raises are on rungs 39, 61, 90, 119, 182, 274, 275 (each raise's own level, 4 levels after its cusp).
- **Paper drift**: the paper now derives 353 rungs to week 1,057, but params hold 278. The paper's prize-box worths are lower (rung 12: 171 gold on paper, 193 in params). The proposal places everything by level, so the same rules re-place it on a re-applied ladder.

## Verdict

The ladder's consumables can be sized from the key table with one number, the share. Kept at today's total, the filler stays small change: 20 to 90 gold, with only 1★ to 2★ potions and 1★ Skill XP. The raises and rares carry the ladder's value. Next is the designer's call on the cusp reading and on whether the share should be larger. Then build it: `ladder.raises` gains a form, item rungs get fixed rewards, and gold rungs come back.

## Next

Once the designer rules: a ladder reward table in params (`[rung, item]` for every consumable rung, written by the paper from these rules), `rung()` reading it in place of `rungItem`, and the paper's R87 rule replaced by the cusp rule.

## Build (D-1103 point 333)

The designer, on the proposal: "too many healing potions: instead just give more skill XP of various kinds. id suggest ditribution is like 18 healing potions (2 copies of each star), 50 gold, 100 skill XP or something like that." / "then just impl". The raise order was not answered, so Claude's reading stands: best skill at the cusp, Raise any skill a level later.

- **Inputs:** `rungs.json` holds every rung's paper level and value, read back from the proposal page. `rewards.mts` writes the table (run from v5: `npx tsx ../experiments/E-0406-prestige-ladder-rewards-table/rewards.mts`). It prints the table and the totals.
- **Potions:** a star's two copies start at the level where the weekly quest first deals that star or more. That level comes from the paper's `quest(weeklyDiff(L), L)` budget × the injury cap (D-1112): 1★ Lv 1, 1½★ 6, 2★ 7, 2½★ 8, 3★ 12, 3½★ 13, 4★ and 4½★ 17, 5★ Lv 20. 5★ would come at Lv 21, but that level holds one rung, so it is capped to Lv 20. The second copy sits midway to the next star's first.
- **The rest:** Skill XP, Skill XP, gold in turn. The XP forms go specific, random, generic in turn; each is its form's star nearest the rung's value.
- **Totals:** potions 18 (11,452 g), Skill XP 110 (9,083 g), gold 55 (3,126 g), raises 13 (8,991 g), rares 12 (5,496 g). All: 38,148 g on 208 consumable rungs. The total is 57% over the drawn ladder, mostly from the 4★ to 5★ potions at their injury fee.
- **Engine:** `rung()` reads the table: a gold rung (`kind: 'gold'`) adds its gold, and an item rung gives its item. A specific Skill XP item's skill is drawn from the rung's own stream. `rungItem` and `rungCap` are gone (capBase/capPerRung too). The paper's R87 now checks the table, and the paper writes no `ladder.raises`.
- **Golden:** only seed 4 moves. Its first difference is week 45 done, when rung 11 pays the first gold rung (20 gold). The item rungs before it are kept, since there is no Warehouse yet.

**2026-12-07 (D-1103 point 1149):** the 131 Skill XP rungs became lootboxes (`xpboxes.mts`, run from v5): `'box:<star>:<worth>'`, worth the item replaced, star by the paper's landing level (`derive.mjs lo.rungStar`). rewards.mts still prints the table it wrote in November; the live table is params.ts.

## 2026-12-09 (D-1103 point 1278): re-placed on the 155-rung ladder

The designer: "the reward table should just be re-scaled. the goal is there is it? for example, the "raise skill star" should coincide with tier changes". The paper's ladder is 155 rungs (116 consumable) since D-1169's shorter game, so 123 of the table's 239 rows sat past its end (every 5★ raise, the 4½★ and 5★ potions, several rares) and R87 failed.

- **Script:** `rescale.mts` (run from v5; `--write` puts the array in params.ts). One run builds `rungs-155.json` from today's paper (each rung's landing level from `D.prestige.rungPay` and `D.reach`, its value 0.876% of that level's Company WP x `WP_TO_GOLD`, at least 20; rung 154, which the paper never reaches, at Lv 21), places the raises (cusps from `P.roster.levelStarCap`), the 12 rares (the proposal's levels), the potions and the filler as `rewards.mts` did, then D-1237's orbs and points 1149 / 1152's boxes as `xpboxes.mts` did. `rungs.json`, `rewards.mts` and `xpboxes.mts` are kept as they were.
- **Check:** `rescale.mts --rungs rungs.json` gives back the live 239-row table row for row, once the potions take November's levels (the paper's quest rewards moved them since) and box stars aside (they came from the December paper's levels).
- **Raises** (best / any): 2★ none / rung 17 (Lv 7); 2½★ 26 (Lv 9) / 31 (Lv 10); 3★ 37 (Lv 11) / 41 (Lv 12); 3½★ 50 (Lv 13) / 59 (Lv 14); 4★ 69 (Lv 15) / 77 (Lv 16); 4½★ 85 (Lv 17) / 99 (Lv 18); 5★ 113 (Lv 19) / 126 (Lv 20). The tiers' first rungs (Lv 7: rung 16, Lv 12: 41, Lv 17: 85, also the Entrance's art steps) pay a relic Unknown prize then Raise any skill 2★ (rung 17), Raise any skill 3★, and Raise best skill 4½★.
- **Rares:** Attribute trade 38 (Lv 11), 61 (Lv 14), 101 (Lv 18); Reroll an attack 42 (Lv 12), 70 (Lv 15), 114 (Lv 19); Annul 78 (Lv 16), 129 (Lv 20); Add a craft skill 1★ 79 (Lv 16), 3★ 115 (Lv 19); Add a martial skill 1★ 86 (Lv 17), 3★ 127 (Lv 20). Each sits on the first free consumable rung of its level, after the raise there.
- **Potions** (from the level today's weekly quest first deals the star): 1★ Lv 1 (rungs 1, 2), 1½★ Lv 4 (3, 10), 2★ Lv 7 (18, 19), 2½★ Lv 7 (21, 25: Lv 7's rungs taken, so Lv 8), 3★ Lv 10 (33, 35), 3½★ Lv 12 (43, 62), 4★ Lv 17 (87, 89), 4½★ Lv 17 (90, 107), 5★ dealt from Lv 21, capped to Lv 20 (130, 142). In November they started at Lv 1 / 6 / 7 / 8 / 12 / 13 / 17 / 17 / 20.
- **Totals** (`itemValue` today; a box its worth): potions 18 (16,250 g), any-skill Skill XP 16 (3,456 g), boxes 33 (1,413 g), reroll orbs 20 (20,066 g), exalt orbs 4 (4,127 g), raises 13 (12,695 g), rares 12 (7,760 g). All 116 rows 65,767 g. Before: 239 rows, 124,586 g, of which the 116 on the ladder paid 41,237 g (15 potions, 18 Skill XP, 38 boxes, 23 rerolls, 5 exalts, 10 raises, 7 rares).
- **Moved:** one thing left its level. Lv 7 has three consumable rungs (17 to 19), held by the 2★ raise and the two 2★ potions, so the 2½★ potions (dealt from Lv 7 too) start on rung 21 (Lv 8). Within their levels: the 1½★ potion's first copy took rung 3 (rung 2 holds the second 1★), the 4½★'s rung 90 (after the two 4★), and each rare the next free rung after its level's raise.
