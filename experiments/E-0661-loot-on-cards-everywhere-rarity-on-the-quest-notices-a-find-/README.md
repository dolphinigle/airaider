---
id: E-0661
title: "Loot on cards everywhere: rarity on the quest notices, a find on a quest, the quest's end, any prize"
date: 2026-12-25
status: running
type: lab
question: How is loot shown everywhere in v6 with the lootbox's cards, and how do the quest board and the assignment screen show a reward's rarity?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 points 2383, 2384): the lootbox's cards for all loot, quest rewards too; and the accepted quest selection and assignment pictures get the rarity of rewards by colour.

## Setup

- From v5: a quest pays gold and at most two other things, all known on the board (`Board.tsx` Reward, `loot/index.ts`); the reward check's prize is won or lost on the way; the Reward screen shows the homecoming, the loot, the checks and the recap; Prestige rungs, requests and events also give loot.
- Rewards on the notices are now things v5 can deal: goods, a covered captive, recruit or relic, a book, a lootbox (gems, crystals and a crown are gone); at most two a quest.
- `mock/sheet.py` builds the small cards in three styles from the game's own art (`raw/refs/sheet-a|b|c.png`): **a** small upright cards, **b** square tiles, **c** no frame, a coloured glow and a ribbon.
- `compose.py` writes `prompts/n1-*.txt` and `jobs.txt`; `api.py` draws them (GPT Image 2.6 Sunburst High).

## Result

Round 1: `n1-board-a|b|c` (edits of `screens/quest-1-selection.jpg`), `n1-assign` (of `quest-2-assignment.jpg`, style a), `n1-find` (the prize of a check in the crypt), `n1-end-a` (cards over the squad at the Gate), `n1-end-b` (cards and how each merc did on one screen), `n1-prize` (a Prestige prize over the fort).

The page: https://claude.ai/artifact/4S1mCUvFRCeP1CSZGH8xLW (slug `1bc97ad7-71a2-493c-9d9f-5e56bbef8d1f`, version `1798187869-27d2`; `page.py`). Drawn first try, $0.61. Haiku: every item, colour and number right, nothing else on the board moved; style b's colours and counts read best at full size, a's amber is weak on the Ember Lair's paper, c's glow is busy; the captive's cage on Robbers' Woods reads as a cloth bundle at that size in all three. Waiting for the designer's picks.
