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

## Consequences

- Built in the engine and the paper (`tools/balance/`); the paper redo of the key rows is E-0383.
