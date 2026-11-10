---
id: D-0503
title: Every Research effect line names the half it raises, Base or Effectiveness, made from raisesOf
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0163]
sources: []
---

## Context

D-0492 rule 5 (wp-model.md): "Effect lines on Research nodes are made from data: each node says whether it raises Base WP or Effectiveness, by how much, and of what." Before this, `nodeEffect` set each node's `lever` by hand per case and the line said "+15% Food" or "+2 Food a merc", with no word for the half.

## Decision

One function, `raisesOf(building, node)` in `engine/base/wp.ts`, maps a node kind to what it raises; `REffect.raises` carries it and `REffect.lever` is its first part. The line is `raisesText(raises)` plus the node's own tail:

- **Tier step** (not housing): Effectiveness by `tierStepMod`; on a Base-raising Prestige building (`PRESTIGE_RAISES`) also Base by the standing value it adds (`standingBase`), so "+15% Prestige effectiveness · +0.1 base work".
- **Output toggle** (consumes goods): Effectiveness by `toggleMod`. **Gold level and per-good boost:** Effectiveness of the building or the good.
- **Need or dread item** (the goods consumed): Base, by the item's points: "+2 base Food a merc while meat is in stock" (wp-model.md: goods feed a Morale building's Base).
- **Slot, room, relic, yield, special:** nothing raised (a place, an unlock); their lines stay.

Wording in game words, never "WP": "+N% <of> effectiveness" and "+N base <of>"; `<of>` is the building's need ("Food"), "Prestige", the good, or "output". "effectiveness" is lower case: D-0491 banned a capital "Effectiveness" node, and that test rule still holds. `figText` gives two decimals under 1 so a small standing value shows ("+0.1"). Both UIs print `n.line`, so the GUI Research screen and the text UI are the same text by construction.

## Consequences

research-screen.md rule 2 and its template table now read "+15% Food effectiveness", "+2 base Food a merc". The wording lint (BANNED) is unchanged. The lines are longer by one word; the tile shows them as before (one line, ellipsis not used). If the designer rules a Base-raising upgrade node on production buildings later, `raisesOf` is the one place to change.
