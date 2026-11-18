---
id: D-1010
title: Charms build readings: the Shrine stays under the Kitchen in research, charms take no tile skill gate, the Arsenal's upgrade lines are read off the battle items
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: [E-0373]
sources: []
---

## Context

Building charms (D-1009) on `code/charms` left three choices the ruling does not name.

## Decision

1. **The Shrine keeps its research parent, the Kitchen** (`docs/research-mock.html`), and only its subtitle and tier move ("Charms,
   spirit essence (Spirit) · T3"; `P.base.buildTier.Shrine` 4 -> 3). The Laboratory kept the Smithy when it moved to tier 3 (D-0992);
   charms' inputs (woodenware, herbs) come from buildings opened before the Kitchen anyway.
2. **Charms take no tile skill gate** (`P.base.tile.minSkill`), as magic scrolls and the other tier-3 battle goods of the Laboratory;
   the balancer may add one.
3. **The Arsenal's upgrade lines are made from `data/battleItems.ts`** (`names.ts` `arsenalLines`): each unlock names its items, their
   goods and who carries them, plus the item's text for a one-item unlock. The hand-written lines had drifted (honey, sand and wool
   bandages, "Coatings", "Charms (belts and clasps)" after D-1003 and D-1006); read off the items, the Blessings line says charms and
   no later goods change can leave it stale.

## Consequences

- The Research screen's Arsenal card shows the current goods for every item. No number moves.
- Charms' gate and the Shrine's place in the tree are the balancer's to revisit (D-1007).
