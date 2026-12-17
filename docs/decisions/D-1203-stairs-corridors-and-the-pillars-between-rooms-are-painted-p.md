---
id: D-1203
title: Stairs, corridors and the pillars between rooms are painted per tier; image calls at medium only
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-01
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1195, D-1201]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0428]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After the art slice (E-0428), the designer asked for stairs per tier, a separator between rooms, and the corridors painted per tier, with the walls between rooms generated too. The designer also ruled that image calls run at medium only (D-1103 points 835-836, verbatim there).

## Decision

- **Medium only** (the designer's ruling): every gpt-image 2.5 call runs at quality medium. High needs the designer's explicit permission each time. This replaces D-1201's costs at high.
- **The hold's structure is painted per tier and place**, with one call per set per place, a room attached as the style reference, and transparency:
  - **Stairs** (the designer's): six flights. A stair takes the tier of the room it stands in front of.
  - **Corridors** (the designer's): six walkway strips, each a thin walking surface over the floor's thick front edge. The game draws one segment per room, cut from the start of its tier's strip. The strips don't repeat cleanly (Haiku 3-5/10 on the seam), and they don't need to.
  - **Pillars, the walls between rooms** (Claude's form for the designer's separator): six uprights. A pillar stands over every seam between two rooms and at each row's ends, and covers the corridor joins. It takes the higher tier of its two rooms; an empty slot counts as tier 1.
- **The code-drawn roof strip is dropped** from the slice. It read as broken, and the roof is not designed yet.

## Consequences

Per scenario and place, the hold's art adds three calls (stairs, corridor, pillars) at about $0.02 each at medium. E-0428 page version 3 shows them in the playable hold. Haiku read the hold at 7-8/10 as one game. The pillars read more as posts than walls (5-7). The stairs above ground step up the least by tier (6). Those are the next prompt levers if the designer wants them.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
