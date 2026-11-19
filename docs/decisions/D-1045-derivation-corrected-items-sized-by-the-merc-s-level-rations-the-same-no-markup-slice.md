---
id: D-1045
title: "Derivation corrected: pass 1 sized tier-1 items at the tier peak with rations on top, a markup slice and the Lv 1 Scribe squeezed Lv 1's Morale, MORALE_EFFICIENCY patched it; the table gives one T1 item at the T1 middle row's Morale, T1 rows over 100% at Lv 1-2, and the walkthrough's thresholds"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1044]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

Pass 1 (E-0376, D-1044) wrote numbers that did not follow from the key table, and patched each failure of the first text-UI games with another number outside it:
- every tier-1 item drew the T1 peak's 1.2 WP from Lv 1, with a 0.025-WP "token" ration on top, so one item ate a Lv 1 merc's whole week;
- a 15-vegetable "bridge" in the opening stock and a 200-gold winter top-up;
- a markup slice in the key row and the Scribe counted in the Lv 1 row (Lv 1's Morale share 43%; no Prestige share column);
- `MORALE_EFFICIENCY` 0.8 against the frozen bars.

How the designer caught it, verbatim: "ration use is incredibly low? i thought the balancer says we do soemthing like: 1.0 WP spent on consumption for merc, dividied by T1 needs shouldnt it be 0.2 per goods?"; "the fuck is that 43% morale share at level 1?"; "also why is prestige % is missing???"; "remove \"lost to markup\"???"; "\"morale needed was 100% of everything made\" is because they never left level 1."; "WHY IS BALANCER NOT DERIVING???? isnt that the CORE TENET Of balancing???"; "starting gold is too high?"; and the method, "if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process" (balance.md section 0).

## Decision

What the table gives, every number tracing to a row (`node tools/balance-table.mjs --trace`). The designer's checks on it, verbatim: "the morale share at level 1 and 2 should be more than 100% then. it is compensated by starting goods."; "(1) correct for morale goods. (2) correct, small addition is eventually youll have to start making Linen, while initially you can get away with no Linen. (3) correct these are TABLE changes, exactly what balancing should do"; "a company can FORGO linen if they instead tunnel focus to, say, mess hall upgrade and providing T2 goods early. but yea for balancing do the above instead."

1. **One fixed tier-1 item size** (`morale.levelWp[0]`): a merc with every T1 option on consumes the T1 middle row's (Lv 3) Morale goods: 2.53 WP / 5 basic needs = 0.505 WP a merc-week (was 1.2, sized at the T1 peak). A ration draws the same as the item it stands in for (no Morale, D-0451). Consumption rises only with what the player turns on (need items, from T2 the [+] spending level), never with the merc's level.
2. **The T1 key rows' Morale is the walkthrough's draw** (every merc draws its basic needs from week 1, linen excepted while it is out): 2.02 WP a merc at Lv 1-4, 2.53 from Lv 5. The Morale share is over 100% at Lv 1-2 (202%, 101%; the opening stock covers it) and under it from Lv 3; a Surplus column (to progress) makes each row sum; T2-T4 rows as before (Morale + Prestige = 100%). No markup slice; `PRESTIGE_STAFF` Lv 1 back to 0 (the opening pays its Scribe). D-1044 points 1 and 2 are undone.
3. **The paper walkthrough** (`balance-table.mjs opening`) sets the Morale thresholds: `WALK_ORDER` buys a need building a level (Food with the Library at Lv 1, then Drink, Medicine, Hygiene, Clothing at Lv 5, the Common Room at Lv 6); the home cover = the producers' goods less the Prestige toggles' and the purchases' goods part over the draw (1 at Lv 1-2, the opening); Morale to reach L + 1 = 10 × (staff service + the served items × cover − the unmet Clothing) at row L, floored: 2 / 7 / 7 / 17 / 25 / 30 at Lv 2-7. A company that makes no linen is short at Lv 5 → 6 unless it makes the Morale another way (no rule forces Clothing). `MORALE_EFFICIENCY` is deleted (D-1044 point 3).
4. **An unmet need** costs `UNMET_ITEMS` of a tier-1 item (Food 5.1, Clothing 2.5). **An old Morale point** (traits, a Blessed relic) = half a tier-1 item's Morale (D-0546's unmet Food, two old points, was one item): Diligent -2.5, Depressive -5.
5. **Fed** = a fifth of the Food (Drink) item.
6. **The opening** = the Lv 1-2 shortfall: gold = two T1 purchases a week's gold part less the progress (65 gold, two purchases); wood = their goods part; each drawn ration good = the company's draw less its producers' goods, the opening Scribe off Lv 1's producers (11 vegetables, 11 water, 11 herbs, 27 wood, no linen). The bridge and the winter bundle (D-1044 point 6) are deleted.
7. **Lv 1 lasts two weeks** for the whole company (D-1046): XP to Lv 2 = 2 weeks of a home worker's XP (30); T1's other levels share the rest of its weeks (5.5 each).
8. **Tooling:** `balance-table.mjs --trace` lists every key written with its value and source; `--check` flags a written key with no source, a tunable missing from balance-numbers.md "Which numbers are tunable", and a row whose shares do not sum to 100%.

## Consequences

The old numbers' stall is reproduced on paper in the opening block. Open: the T2-T4 slices (0.43 / 0.16 / 0.25 WP against T1's 0.505) are still sized by options per tier, so a T3 item draws less than a T1 one; the T1 dread size (0.23) follows the flat T1 row; a room relic's effect falls as a share at Lv 21 (E-0376).
