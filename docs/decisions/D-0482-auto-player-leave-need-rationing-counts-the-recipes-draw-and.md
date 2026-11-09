---
id: D-0482
title: "Auto-player: leave-need rationing counts the recipes' draw and reads the Week plan's fed shares before End week"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0147, E-0149]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Single weeks with the whole roster short of Food or Drink came after week 50 on 7 of 8 tuning seeds (25 weeks with 8+ mercs short over seeds 1-8 x 120, E-0144's run) and on held-out seeds, where runs of them made mercs leave late (E-0147: seed 106 around week 112, seed 102 weeks 230-240). `P.food.fedShare` is 1, so a good the stock covers for 90% of the mercs leaves all of them short. Two causes in the auto-player's rationing (`wantedAccess`, D-0446, D-0475): (1) it counted the stock as the baskets' supply while recipes draw first (seed 1 week 92: the Tavern's juice ate the fruit, all 20 short); (2) it estimated a good's share per merc from all served items, not the items each merc's basket holds (seed 5 week 58: 0.9 bread for 20 mercs). The Week plan's preview shows both before End week; a reading player unticks the short good for a few mercs.

## Decision

policy.ts: (1) `wantedAccess` counts a leave good's supply as the stock less last week's recipe draw (`flows[g].drawn`, as `needsShort` reads it); (2) `shareGuardAct`, the last act before End week: while the preview (`previewWeek`) shows a merc short of Food or Drink and a good of that need runs dry this week, that good comes off the least-short merc who keeps another good of the need in stock, one merc at a time, kept for the week.

## Consequences

E-0149 stage 1 (recipes only, seeds 1-8 x 120): weeks with 8+ short after week 50 25 to 16 (still on 7 of 8 seeds), no Food/Drink leave either way, rungs 347 to 346. Stage 2 (the guard) is measured in the B5 confirm (E-0152).
