---
id: E-0026
title: v5 core loop paper mock 2
date: 2026-10-30
status: done
type: sim
question: With the rulings after E-0025 (Comfort from several sources, no hard "you need X", room tastes, gold only from quest goods, relics as decent emergency gold, reward ticking, tier buildings bootstrapped from quests), does the core loop hold?
verdict: It holds better than E-0025: Comfort's breakdown points the way without a "you need X", room tastes make relic hunting personal, and selling relics is a live early choice; but gold must buy buildings too or the quests-only rule never bites, the first stone is a luck gate until reward ticking exists, and late idle mercs are still open.
decisions: [D-0289, D-0291]
commit:
---

## Question

The designer (2026-10-30): "ok pls record and save. then do the paper-play-testing agn". Same test as E-0025 under the new rulings. A week with nothing to decide, a goal the player can't find without being told, a gold economy that never pinches, or a merc nobody would miss means it doesn't hold.

## Setup

Pen and paper, Claude playing, toy numbers (not balance).
- **Start:** Brann (2★ fighter, likes Trophies), Ilse (2★, Farming 3★, likes Plants), Corvin (2★ mage, likes Books). 40 gold, 12 food, 4 bedrolls. Squad of 1–3, one quest a week.
- **Upkeep:** 1 food a merc; wages 2 gold (Lv 1–5), 4 (Lv 6–10), 8 (Lv 11–15), 12 (Lv 16+). Captives eat but take no wage.
- **Comfort = the sum of its sources; level cap = 2 + Comfort.**
  - Food: raw 1, cooked meal 2 (Kitchen, a cook).
  - Shared, for everyone: Hearth +1 (burns 1 wood a week), Bunkhouse beds +1, later Tavern and Bathhouse.
  - Personal: own room +2, +1 a room level; a relic in the room +1 to +4 by rarity, +1 if it matches the merc's taste; a captive servant +2.
- **Gold** comes only from quests and selling quest goods: easy quest 25 + a drop, medium 50 + two drops; relics sell for 8 / 20 / 50 / 150 by rarity, captives 15–60.
- **Buildings cost gold and materials.** Farm 20g + 8 wood, Hearth 15g + 6 wood, Bunkhouse 40g + 16 wood, Kitchen 40g + 12 wood, Room 30g + 10 wood + 4 stone, Quarry 60g + 8 stone (a tier's building costs its own material, so the first stone comes from a quest).

## Result

**Early (weeks 1–13), the log:**

| Wk | Actions | What happens |
|---|---|---|
| 1 | All 3 quest (easy) | +25g; common relic Antler Charm (a Trophy: Brann's taste). Kept. Food 12 → 9. Comfort 1 (fed), cap Lv 3. |
| 2 | Ilse forages; Brann, Corvin cut wood | Wood 8 → **Farm**. Gold 47. A week without a quest costs 6g of wages. |
| 3 | Brann + Corvin quest (2-man easy, Brann lightly hurt); Ilse farms | +25g, a 1★ ticket. |
| 4 | Pull: Dagny (1.5★, Cooking 2.5★, likes Music). Kept; a 1★ with no talent would be dismissed. All work | Everyone Lv 3, at cap. **The Comfort panel shows "Food 1 · Shared 0 · Room 0"**: the zeros point the way without naming a fix. |
| 5 | **Hearth** (cheap, burns wood); quest Brann, Corvin, Dagny | Comfort 2. Drop: Lute String (Music: Dagny's taste). Gold 58. |
| 6 | All work | Wood 12. Gold 50. |
| 7 | Quest; Ilse cuts wood | Captive Old Pell (1★). Kept as a farmhand: eats, no wage. |
| 8 | Pell farms; quest | Uncommon relic Pressed Fern Album (Plants: Ilse's taste). **Bunkhouse**. Comfort 3, cap Lv 5. Gold 29. |
| 9–11 | **Kitchen** (Dagny cooks); quests | Comfort 4, cap Lv 6. Gold dips to −12 at wk 10: **sold the Antler Charm** (8g) to stay level. |
| 12 | Board: "Collapsed Watchtower" pays 12 stone | Taken. Stone 12. |
| 13 | **Quarry** (8 stone), then the first **Room** | Who gets it? Dagny (Lute String: +2 room, +2 relic → cap 10) or Brann, the best fighter? **A choice about a person.** Dagny got it. |

- **Comfort's breakdown points the way without a "you need X".** Seeing "Room 0" next to "Food 1" made rooms the obvious goal, and three shared options (Hearth, Bunkhouse, Kitchen) were a real pick. No hint text needed.
- **Room tastes make relic hunting personal.** Every drop was read as "whose taste is this?", and the first room went to the merc whose relic matched: attachment through care.
- **Selling a relic was a live choice by week 10**: the Antler Charm (Brann's taste) against wages. The Path of Exile loop shows up early.
- **Gold pinched only because buildings cost gold.** In a first pass where buildings cost only materials, gold reached 170 by week 13 with nothing to buy: quest-only gold did not bite.
- **The first stone was luck.** Stone came when the random board happened to offer it (wk 12). Before reward ticking exists, a needed material can be missing for weeks.
- **Squads of 1–3 soften the early bind.** Sending two leaves one worker; the alternation of resource and quest weeks still appears (E-0025) but less sharply.

**Mid (weeks 14–80), summarized:**
- Rooms for each merc (wood, stone, gold), then room levels (iron from level 3). A new recruit needs a room and eats every week, so **every hire is a real cost**, and dismissing a 1.5★ frees a room for a better pull.
- **The Scout's Table** (reward ticking) around wk 25: Relics ticked most weeks, the low ones sold for wages, the matching ones kept. It paid its way.
- **Iron bootstrap:** ticking Iron got the Mine's first iron in 2 weeks. Without ticking it would have been luck again.
- **Comfort paths split the game.** Shared sources eat bulk (food, wood: a Tavern, fine meals) and lift everyone; personal sources eat quest goods (relics, captive servants) and lift one merc. A food-rich base leans shared, a relic-rich one personal. Captives pull two ways: labor or room servant.
- **Wages scale with level**, so each level costs more each week, and harder quests pay for it: the spine holds.
- **Risk: a shared upkeep failure cascades.** Firewood running out turns the Hearth off, and everyone's Comfort drops at once.

**Late (weeks 80–400+):**
- 12 mercs in rooms with relics, 12 captives split between labor and service. **Still 9 idle mercs a week** with one squad (same as E-0025).
- **Taste matching needs a small vocabulary.** If AI tastes are too specific ("candy relics"), matching becomes a luck gate; a shared set of 10–15 relic traits keeps matches common while the AI varies the wording.

## Verdict

The loop holds better than in E-0025. Comfort's per-merc breakdown replaces "you need X", room tastes give attachment a mechanic, and relic selling is a live choice. Three conditions: buildings must cost gold, or quest-only gold never bites; reward ticking must come before the first material it gates (or each board offers one material quest); and late idle mercs are still open.

## Next

For the designer:
1. Buildings cost gold as well as materials.
2. The Scout's Table (reward ticking) comes early, or the board always offers one material quest until it does.
3. A shared upkeep failure warns ahead and drops Comfort slowly, so it doesn't cascade at once.
4. Room tastes draw from a small engine vocabulary of relic traits; the AI writes the flavor.
5. Late idle mercs: a second quest slot later, or skilled work for mercs while captives do labor (E-0025).
