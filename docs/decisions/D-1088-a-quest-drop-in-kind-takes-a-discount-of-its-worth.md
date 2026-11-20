---
id: D-1088
title: "A quest drop in kind takes a discount of its worth from the card's value: goods, Materials and consumables 2/3, recruits and captives 1/2"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1087]
superseded-by:
evidence: [E-0380]
sources: []
---

## Context

D-1087 paid a card's drop half at full worth: a slot worth 30 gold gave 30 gold of wood, so a drop in kind was no better than its gold.

## Decision

The designer, verbatim (2026-11-20): "when quest reward gives non gold, it should give it a "discount". for example, say it gives 3 wood. ordinarily it would cost 30 wood. should be discounted, the discount multiplier lets use 2/3 for now, we can tune it later when during my playtest i feel off. for recruits and captives, it should be 1/2. for everything else (including items, etc) use 2/3."

1. A drop in kind takes `P.quest.discount` x its worth from the card's value: goods 2/3, a Material Unknown 2/3, a hard or nightmare win's consumable 2/3, a recruit or captive Unknown 1/2. The player gets the whole worth (3 wood worth 30 gold for 20 of the card).
2. The numbers are the designer's targets (`QUEST_DISCOUNT` in tools/balance/tunables.mjs), to be tuned in play.

## Consequences

- Engine: `inKind`, `unitCost`, `ticketCost` (quest/board.ts): the material slots, the Unknown slots, the War Room's wanted slot and the consumable (`itemIn`) all count at the discount; `Drop.value` is what the drop takes from the card.
- Paper (derive.mjs): a ticket displaces its discounted worth (the rest is excess in kind); the material slots bring qMat / 2/3 in materials, so the gold balance is progress x (1 + GOODS_SHARE x (markup - 1)) = surplus + side + qMat x (markup / discount - 1); the material share derives as discount x the purchases' goods part / the drop half (still at the 40% cap every tier). Re-derived and applied: the progress, and with it the one price a tier, rises 12 / 14 / 21 / 25% (T1 51 -> 57 gold, T2 230 -> 262, T3 1287 -> 1552, T4 6865 -> 8598); starting gold 125 -> 140; `--check` clean.
- Not on the paper: the consumable's discount (the table never modelled the consumable, its value was inside the budget). Its size on paper: a drop's mean worth is 289 gold (the drop distribution), so the extra is about 96 gold x 25% x 70% a hard week, 1% of T3's progress, under 1% of T4's.
- The drop table (D-1089) replaces the slots; the discount carries over to its rows.
