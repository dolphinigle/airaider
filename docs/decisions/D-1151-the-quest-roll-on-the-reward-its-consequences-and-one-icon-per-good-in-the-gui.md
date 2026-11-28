---
id: D-1151
title: The quest's roll on its reward, its consequences; one icon per good in the GUI
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # engine and UI follow-up of the designer's points 628 and 632: no rule or number moves beyond point 628's roll
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 628 (the designer, playing: "dont we have quest reward variance like 10%? how come the rewards are exactly the same at 18 gold?"): R96 meant the quest's one ±5% roll (`P.foes.questRoll`, mean 1) to move its reward as well as its foes, but `quest/board.ts` `fillRewards` read the card's budget unrolled. The coordinator put the roll on the reward. With no other rule or number changed, the suite failed in four files, all on pinned numbers.

D-1103 point 632 (the designer: "you have two different icons for clay? whats going on here? the one of the goods list on the left and the one in research screen?"): the goods lists draw each good's PNG (`GoodIcon`), while the cost chips (`kit/chips.tsx` `Cost`, fed by `week/views.ts` `costView`) and several other places drew the good's emoji. The web also kept a second emoji table of its own (`look.ts` `GOOD_ICON`) that disagreed with the engine's registry (`goodGlyph`) on 25 of 111 goods.

## Decision

**The reward's budget is one helper.** `rewardBudget(q)` (quest/board.ts) = the card's budget × a danger's rewards +N% (D-1126) × the quest's roll. `fillRewards` pays from it, and the text UI's mods line shows it ("budget N" was the unrolled card budget). The board card's gold, the squad's gold line and the text UI's REWARD line already read the filled nodes (`questGold`, `rewardText`), so they show the rolled pay the quest pays.

**The tests read the roll; nothing else moved:**
- `balance-r8b` (R101's reward check): the prize cap and the gold prize (30% of the budget) read `rewardBudget(q)`. An easy card on 18 rolled to 19 (seed 1, roll 1.048) pays a 6-gold prize: 30% of 19, where 30% of the unrolled 18 is 5.
- `events-part2` (D-1127 raids): seed 3's raid card's budget is 18, its roll 0.958, so it pays 17. Its take is 2-3x that, 34-51 (was 36-54), and the rolled take is 40 (was 42). The poor company in the debt case now holds 30, because 40 would just cover the take.
- `relations` (seed 2's pinned ties): the auto-player's pay moves from its first reward, so the hires, squads and ties differ from week 15.
- `wp-golden`, regenerated. On each seed the first differing snapshot is a week's resolution (`done`) where only the quest's reward differs: gold 1 lower on seeds 2 and 6 (week 1) and 4 and 5 (week 3); on seeds 1 and 3 (week 1) the loot half's goods drop changed (coal to fertilizer; a fertilizer drop gone).

**One icon per good in the GUI.** Every web place that shows a good draws its one picture (`GoodIcon`, the good's `img/goods` PNG). The emoji appears only as the fallback when the file is missing, in the text UI, and in plain-text tooltips. The engine's views name the good next to its emoji so the GUI can draw it: `CostItem.goods`, `BuildingKey.good`, research's `KeyInfo.good` and its item nodes' `RNode.good`, `EventChip.good`. In the web, `LootPiece.good` does the same, and `GoodOr` draws the picture when a good is named and the glyph otherwise. The places fixed:
- the cost chips (research and build costs, the seed good);
- research's key label, preview key, preview goods chips, Ready-card line and item nodes;
- the Base tile's output chip;
- the Job board tile's unit and its no-art thumbnail;
- a tile's "Out of" inputs caption;
- the quest run's loot pieces, their pop-up and their flight to the bag;
- the Contracts drop chips;
- the week's event chips and the event's big icon.

The web's own emoji table is gone: `look.ts` `goodIcon` is the engine's `goodGlyph`, so a tooltip's emoji matches the text UI's. The GUI check `test/gui/research.mjs` now checks that a research cost shows a good's picture (an `<img>` with its `img/goods` file) and that no cost chip shows a good's emoji.
