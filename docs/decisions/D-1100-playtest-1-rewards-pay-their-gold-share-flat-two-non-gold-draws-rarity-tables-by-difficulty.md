---
id: D-1100
title: "Playtest of the loot rework: a reward pays its gold share flat (70 / 60 / 50 / 40%) and gives the rest to the loot engine; at most two non-gold draws; rarity odds a table by difficulty; base Rare 10%, Epic 2%; starting wood about 10; Skip shows the AI's prefill"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: []
amends: [D-1098, D-1099]
superseded-by:
evidence: []
sources: []
---

## Context

The designer's first NEW GAME playtest of the loot and values rework (E-0382). The lootbox reveal ruling is D-1099 point 28. The paper's fault found on the way (the key rows leave the squad's WP out of consumption since E-0380, so the T1 item draw read at the Lv 3 row fell from 0.45 to 0.2) is redone in E-0383.

## Decision

The designer, verbatim (2026-11-22), in order:

- "starting wood a little too low i think." / "adding 2 or 3 extra should do it. the rest are ok" / "paper one is fine. the starting goods is just adjusted with play, so its fine to increase it a bit. wood is particularly important because it gates buildings, so you have to have a decent supply at first. i suggest starting with 10 wood as starting point."
- "make quest [skip >>] button indicate whether the ai has finished "prefilling" the next week or no there, so that player know if its still prefilling it can might as well enjoy the show"
- "i keep getting RARE lootboxes from easy. change easy so it can no longer drop rate, and just max at uncommon"
- "normal gave too much non gold reward. what is the current probability and why and tell me what you propose to fix it" / "easy*" / "easy quests etc should mostly give eneric rewards, i.e., mostly just gold and goods." / "yeah quest reward logic balance is very wonk. too many lootboxes and random rewards, too few GOLD rewards." / "actually yes, isnt that a bug???" / "i thought we settled somewhere that easy is 70% gold???"
- "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30% is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties" / "loot engine is correct that it should put ALL of its budget to use. the FAULT is in the quest" / "also i think loot engine right now can roll up to 3 non gold reward. make it two at most instead of three."
- "ok fix this. easy: 90% common 10% uncommon. medium: rare should be around 10%. epic around 1%. hhard epic is around 5%. nightmare epic is around 10%. legendary rate iis good."
- "lower the base odds a bit so that E and E+ are 2%." / "and R and R+ are 10% (both combined btw)"

1. **A reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the rest is given to the loot engine**, which spends all of it; the pull's own gold comes on top (`P.loot.questGold`, the designer's numbers). Every reward the same: a quest card, a Supply (easy's), a Broker's Hall request (its difficulty's). Replaces D-1099 point 16's fitted split, which read "70%" as the coin share of the whole reward and fitted the card's gold to it: a small pull pays mostly gold, so the card paid only 12% gold at Lv 1-7 and 88% went to loot (the bug the designer found).
2. **At most two non-gold draws a pull** (`P.loot.draws` 2, was 3; D-1098 point 30).
3. **Each difficulty's rarity odds are a table by word** (`P.loot.odds`), replacing the cap and increased rarity for the difficulties (D-1098 points 3, 13): easy 90 / 10 (no Rare); medium Rare 10%, Epic 1%; hard Epic 5%, Legendary 1% (kept); nightmare Epic 10%, Legendary 3% (kept), Mythic 0.1% (kept). Claude's: a word the designer did not name keeps its old ratio to the other unnamed words and they share the rest (medium Common = Uncommon 44.5; hard Common = Uncommon = Rare 31.3; nightmare 29); a word's "+" tiers split it as the base odds do. The one-multiplier rule could not reach these (it holds Rare : Epic : Legendary in one ratio at every difficulty).
4. **The base odds: Rare + Rare+ 10%, Epic + Epic+ 2%** (by word; each word's tier split kept; Legendary and Mythic unchanged; Common takes the rest, Claude's). The base odds still serve the lootboxes (by star) and the Inn and Captive Market (Effectiveness as increased rarity).
5. **Starting wood about 10** (the designer's starting point; the paper's opening counts only the wood a pull deals as wood, "paper one is fine"); the other starting goods as derived.
6. **The run's Skip button shows whether next week's AI writing is done** (✍… while writing, ✓ when ready; nothing with the AI off).
7. **The worker star goal is 4★; the key table stays as it is** (Job skill = the merc's level). The designer, verbatim (2026-11-22, on the 11-17 lesson "the goal is 3-3.5 stars"): "the key table is fine. the goal is 4* worker, pls update. so that reaching level 16-17, then trying to get to 21 is part of the "endgame"." A 4★ skill caps at Lv 17 (D-0298: 4 levels a star + 1), so a base of 4★ workers holds skill = level to Lv 16-17; going on to Lv 21 needs 5★ workers, and finding them is the endgame. Amends D-0951's "3-3.5 stars".
8. **Lv 1 and Lv 2 may run a negative surplus; the derived starting stock and gold pay it.** The designer, verbatim (2026-11-22): "didnt we had a long discussion before where we are OK with early games (level 1-2) being "negative", i.e., the suprlus is negative, since its covered by starting goods?" and, asked about 11-19's "oversterch only on lv 1 is fine": "yes take today." Widens D-1045 / D-1046 from Lv 1 to Lv 1-2; from Lv 3 on a row's surplus is not negative.
9. **One balance document, and the table's name.** The designer, verbatim (2026-11-22): "have one key balance document that includes the balancing table, and ALL the latest updates / rules on it. whenever we make new one, put it there, and remoe obsolete ones as you do." / "give the key balancing table a name. propse" / "also is the core principles there? eg the derive etc" / "ok name it Core Balancing Table." docs/design/balance.md becomes that document: the core principles, every current rule (the designer's words, the row it reads, its check), the **Core Balancing Table** (Lv 1-21, the name everywhere; "key table" retires), the derived blocks, and the open questions. balance-numbers.md merges into it; history goes to docs/archive/balance-history.md.

On the audits' open questions (E-0383), the designer, verbatim (2026-11-22): "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold. its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS. (2) ??? why is this question even here? isnt goods value derived from WP???? (3) fix it. (4) it comes from both? 1% from morale 1% frmo prestige??? (5) yes thats too much boxes??? boxs should appear as reward like 10% of the time or less."

10. **Gold and quests are for progress; Morale comes from production.** On the Core Balancing Table every merc's WP is production, the squad's included (a week it does not quest, it works the production buildings); consumption = production, so the squad's WP is in the Morale budget; progress = the quest's surplus over its 1x part (the squad's WP) + side incomes. No gold-to-Morale conversion in the table; the Market at its markup is a gap filler. This restores D-1053's X1 (the Lv 3 row with the squad in, about 0.40) and fixes the surplus to "over its 1x part" (D-1058), both broken since E-0380.
11. **A good's value is its WP, whatever good it is**: a good from loot is worth its WP (it frees that much producer work); the opening's weekly ledger credits each looted good as itself and the producers shift.
12. **The Inn's and the Captive Market's increased rarity factor is derived from their full Effectiveness (toggles included)**, so they give +300% at Lv 21 (D-1099 point 15; 0.26 assumed no toggles and gave +686%).
13. **Decay is 1% from Morale and 1% from Prestige** (the designer's "49% morale 49% prestige 2% decay").
14. **A lootbox is at most about 10% of rewards**: the box row's weight is fitted on paper so no difficulty deals a box in more than 10% of its quests at any level; a box's contents draw at the source's difficulty odds (an easy box stays Common or Uncommon).
15. **No benching until the designer plays.** The designer, verbatim (2026-11-22): "rmb no benching, all pen and paper, then once done u let me know to play and then you can bench a bit while i play". A pass is pen and paper only; once it is done the designer is told to play; a little benching only while they play.

On the document's open questions, the designer, verbatim (2026-11-22): "(2) huh what do esit mean? i dont undersatnd. but the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels, i.e., 1-6 is T1, 6-11 is T2, etc. (4): fix it."

16. **The jump levels guide, then smooth.** A level-by-level number is set at Lv 1 / 6 / 11 / 16 / 21 first (the jump levels: T1 is 1-6, T2 6-11, …) and then smoothed over the levels between. So the Prestige a purchase holds reads the tier peaks' Prestige (the designer's "use the level 6, 11, 16, and 21 prestiges"), not pass 1's "tightest level" (Claude's, never ruled). (A per-tier single number read at the tier's middle row, Lv 3 / 9 / 14 / 19, D-1052 / D-1053, stays as written.)
17. **Lv 21's target Effectiveness is 250%** (the designer's, D-1031; D-1079's 240% retires). Claude's: the 10 points the tier steps no longer give (they stop at T4's 30%) come from a fourth gold level by Lv 21 (gold levels 40%; gold levels are T4's endless sink, +10% each, each next ×1.5).
18. **The 11-17 lessons the designer called "meh" are notes, not checked rules** (the consumable counts a game, the raise-to-4★ supply, home goods as the norm, the soft push). The designer, verbatim (2026-11-22, on the 11-17 lessons report): "the rest are kinda meh you can just clean them up etc".
19. **Claude's (derivations, not the designer's):** the company's production counts the Morale staff at the Effectiveness they work at (the row's less the toggles', R12), so a row's sum check counts them there; a Material Unknown made outside loot is worth the easy quest's loot part, 1 − 70% of its reward (the same formula as before, under point 1's flat split).

On the last two open questions, the designer, verbatim (2026-11-22): "(2) no should wait. -- target completeness: i mean its should e the same right? there is a % on each levela s a ROUGH GUIDELINE? any others i need to answer"

20. **Target completeness is a rough guideline, not an input**: the walkthrough sets each level's Morale (what a merc has turned on), and the share of a tier's Morale things that implies is shown by tier as a guideline; it should come out about the same as the designer's %.
21. **Tier-3 goods wait for T2**: a pull deals goods of tier T once the company is in tier T − 1 (T2 goods from Lv 1, T3 from Lv 7, T4 from Lv 12), by the source's level; replaces D-1099 point 7's "once the base's top building tier is T − 1" for goods.

On the fix pass's open questions (E-0383), the designer, verbatim (2026-11-22): "(1) its fine. in practice you get more "slots", since contract office, relic forging, and captive selling is progress too. do write there. (2) wait, isnt that incorrect? i thought how loot system is that it picks a reward then if it has LEFTOVERS it just dump to gold? are u saying no other reward fits? if thats the case talk to me. (3) i have told you multiple times already, DO NOT FACTOR THIS IN??? because player has agency so if theyre short on goods theyll just not go on quests?????"

22. **The progress share may dip inside a tier.** The quest and side-income progress grows in WP but its share of the company's week falls inside a tier (one quest a week by a squad of 2-3 against a growing company); that is fine: in practice the Contracts Office, relic forging and captive selling are progress too, so the company has more progress "slots" than the table's one quest.
23. **The table never factors in buying goods with the squad's gold.** The squad's week counts as Morale (production) one for one; a player short on goods does not go on a quest that week and works at home instead (player agency). No Market stall purchase and no markup cost in the table or the walkthrough for this.
24. **Gold is an option at Rare too.** Asked about the forced lootbox (at Rare nothing but a box fit a small early loot part: the cheapest Skill XP item is 90 gold, a 2.5★ recruit 44, a heal 113, against a medium quest's 28-60 gold at Lv 2-5), the designer, verbatim (2026-11-22): "isnt skill XP system is like, it has a budget then just spend on the most expensive skill XP that fits the budget???? is this not IMPL??????" and then "in that case i think you want to add gold to rare too." The loot table's gold row gains the Rare tiers (Rare, Rare+), so a Rare roll that fits nothing but a box picks gold or the box by weight, and the box weight fit holds lootboxes to about 10% (R61). (The Skill XP budget-star rule is built: its smallest step, 1★, costs 5× the Lv 1 easy reward, 90 gold.)
25. **The 1★ Random and Specific Skill XP items cost half: 45 gold** (was 90, 5× the Lv 1 easy reward). The designer, verbatim (2026-11-22): "i suggest lowering the 1* random/specific skill xp item to be half that." Their XP given halves with the value (Claude's: an item gives XP by its value).

## Consequences

- Built in the engine and the paper (`tools/balance/`); the paper redo of the key rows is E-0383.
