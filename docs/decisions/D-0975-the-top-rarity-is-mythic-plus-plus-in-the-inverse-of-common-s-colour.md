---
id: D-0975
title: The top rarity is Mythic++ (was X-Mythic), in the inverse of Common's colour
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0974 named the in-between tiers Common+ to Mythic+. Claude asked whether the top tier stays X-Mythic (D-0973) or becomes Mythic++. The designer's messages, 2026-11-18, verbatim:

> so you can reword the name.

> therefore i dont think you can rename Xmythic to Mythic++

> Mythic++ should be the inverse color of Common

## Decision

1. **The top rarity is Mythic++.** It replaces the name X-Mythic from D-0973. The last message settles it.
2. **Its colour is the inverse of Common's.**

## Consequences

- **Claude's reading of "inverse":**
  - Common is a grey outline chip.
  - Mythic++ is a solid chip in the page's ink colour with light text. In dark mode that is a solid light chip.
  - It is set apart from every coloured tier, the rarest looking like Common turned inside out.
- The Inventory System artifact (v8) uses the name and the colour.
- D-0972 and D-0973 keep their text, which says X-Mythic.
