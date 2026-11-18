---
id: D-1044
title: "Balance pass 1 step 1 playable check: the key row buys goods at the Market markup, the Lv 1 row has its Scribe, a level asks 80% of the row's Morale, the squad step follows the company, the opening carries a winter Food bundle"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

Step 1 of balance pass 1 (E-0376) wrote the derived numbers into the game. In the text UI the auto-player stalled from week 5-6 on seeds 3 and 7 (a sensible human is the auto-player's model: fix its habits, never bend numbers around them; derive, never hand-patch). Sorting each cause:

- **Math (the key row did not sum in play).** The row counted the squad's quest WP as Morale goods one for one, and the purchases' goods part as bought with gold one for one. Gold becomes goods only at the Market, at 2 / 3 / 4 / 5× by tier (D-1025), and a new game has no Market. The Lv 1 row also had a third producer where the game has the Library's Scribe from week 1. And a level asked exactly the row's whole Morale make, so one imperfect week (a recruit at Lv 1, a −5 trait, the squad taking a maker) froze every bar.
- **Bug.** The old Morale points (traits, a Blessed relic) were rescaled from the values already in params, so they stayed at ×5 when the scale moved: a Depressive merc lost −10 against Lv 2's need.
- **Habits.** The auto-player pulled its only Scribe to the Farm (held fell to 0, every need building's research dimmed), sent squads that left the Scribe alone at home, sent the Scribe himself once held was already low, never researched the Market with gold piling and the linen out, and spent its gold on water while the Food streak ran into the winter.
- **The first winter (weeks 9-11).** The Farm stops; the Mess Hall serves the whole stock every week (its tier-1 item draws more than a T1 company makes), so a T1 company cannot bank food, and a merc leaves after 3 weeks short of Food. The Scribe left in week 10 on seeds 3 and 7.

## Decision

Claude's, as the balancer (numbers through the tunables and the derivation only; the rules unchanged):

1. **The key row's Morale goods** = the producers' goods − the Prestige toggles' goods − the purchases' goods part (GOODS_SHARE of the progress) + the gold left past the purchases' gold part (the squad's WP back and the goods part's gold) ÷ the tier's Market markup. The markup is its own column: Morale + Prestige + markup = the company's WP, so every row still sums. At markup 1 it is the old row.
2. **`PRESTIGE_STAFF` at Lv 1: 0 → 1** (the Library's Scribe).
3. **`MORALE_EFFICIENCY` 0.8:** the Morale to reach a level = 10 × 80% × a merc's Morale WP on the row below. The item sizes stay pinned at the tier peaks.
4. **`OLD_MORALE_POINTS`** in the tunables (D-0298's ±1 / ±2, Blessed 1), written × the old point's size today on every run (×3 now).
5. **`SQUAD_FIGHTER_LEVEL` { 2: 3 }** (written to `P.quest.squadSize`): squad 2 once a second fighter reaches Lv 3 (was Lv 2). The row's squad of 2 comes with Lv 2's manpower of 5; a fighter reaches Lv 2 on quest XP with 3 or 4 mercs.
6. **The opening gold carries one Food bundle at the winter stall** (the T1 bundle × vegetables' stall price × the winter price: 200 gold), for one fed week in the first halt. Starting gold 245 → 445.
7. **The auto-player** (section 2's sensible human): a Prestige building whose loss would leave held under half of in use ranks above the short ration makers (103), and its worker never goes on a quest; a squad must leave home the Prestige holds plus a maker of each Food or Drink good already out; two short rations rank by cover; the Market's research ranks 92 while a basic good is out and gold idles; from the winter forecast to the halt's end it keeps one winter Food bundle's gold and buys the halted food first in the halt.

## Consequences

- Morale to reach Lv 2 / 3 / 4 / 6 / 11 / 21: 3 / 8 / 15 / 30 / 72 / 226 (was 10 / 16 / 25 / 44 / 105 / 360). Item draws: T1 1.02 WP a merc-week (was 1.2), T2-T4 0.15 / 0.13 / 0.16 (were 0.19 / 0.21 / 0.24). Unmet penalties 10 / 10 / 5 / 5.
- balance-numbers.md "Tunables moved in pass 1" and "Methods" carry the moves; balance.md section 0 step 5 the habits and the winter.
- The winter rule, the un-switchable tier-1 need item and the star cap are the designer's questions (E-0376).
