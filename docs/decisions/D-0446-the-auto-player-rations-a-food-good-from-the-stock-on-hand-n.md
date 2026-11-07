---
id: D-0446
title: The auto-player rations a Food good from the stock on hand, not last week's making
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0112]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0112's control lost 7 mercs over Food on seed 3 in weeks 64-70 with 46 vegetables in stock. The Needs-access habit (`wantedAccess`, D-0426's "short Food to the hungriest first") counts a good's supply as its stock plus last week's making; for a Food good the Farm or Kitchen then made something else, every keeper got 97% of its fruit share and 0% of gruel, and a merc short of any part of its Food basket (`P.food.fedShare` 1) has a short week. A player habit (policy.ts).

## Decision

For a Food need's food good, the Needs-access habit counts only the stock on hand as the week's supply (other needs keep stock plus last week's making). The mercs it cannot cover lose that good from their basket and eat the other stocked Food goods in full.

## Consequences

Seed 3 to week 75 loses nobody; single short weeks remain (a streak of 1, which `P.food.leaveAt` 3 forgives). A good made fresh each week is served to fewer mercs than it could feed (Morale a little lower on those items), which is safer than a leave. ARCHITECTURE.md's Winter line ("short Food is shared to the hungriest first") is unchanged in substance.
