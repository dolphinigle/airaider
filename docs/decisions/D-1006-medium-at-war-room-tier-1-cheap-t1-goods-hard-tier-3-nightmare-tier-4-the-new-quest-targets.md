---
id: D-1006
title: Medium quests at War Room tier 1, Hard at tier 3, Nightmare at tier 4; the T1 items on herbs, hides and stone; the new quest odds targets; build then rebalance
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-1004]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

> **Superseded in part by D-1185 (2026-11-30):** "medium mods at about 1 to 1.5 stars" (the Resist's star by difficulty, `P.quest.modStar`): no card deals a star now; Resist is a flat x0.5 (D-1103 point 746).

## Context

After D-1005 (medium doable without items but injuring; counters for hard quests) Claude proposed: Medium quests back at War Room tier 1; the T1 items on cheap goods (Bandages herbs, Padded jack leather, Whetstone stone); the War Room ladder tier 1 Medium (2 easy, 1 medium), tier 2 (1 easy, 2 medium), tier 3 Hard (easy, medium, hard), tier 4 Nightmare (plus the standing nightmare); medium mods at about 1 to 1.5 stars. Then the targets (won: empty / T1-T2 basics / wrong counters / right counters / right counters with a matched squad): easy ~95 / 97; medium ~80 / 90 / 90 / 92 / 95; hard ~10 / 20 / 30 / 70 / 85; nightmare ~0 / 5 / 15 / 45 / 75 (right counters without the softener ~20); medium injuries about 1 merc in 2 empty, 1 in 5 with basics, deaths rare. The designer, 2026-11-18, verbatim:

> padded jack should use Hide instead. ok show me the target odds for the quests without item / with suboptimal items / with optimal items etc

> yup good. you can make medium a bit harsher on injuries / success without items.

> id do medium like 50% instead without items

## Decision

1. **War Room ladder:** tier 1 **Medium quests** (2 easy, 1 medium); tier 2 (1 easy, 2 medium); tier 3 **Hard quests** (easy, medium, hard); tier 4 **Nightmare quests** (plus the standing nightmare).
2. **The T1 items' goods:** Bandages **herbs**, Padded jack **hides**, Whetstone **stone** (D-0983's "every item uses a T3 good" gives way for T1).
3. **The targets, as shown, with medium harsher: about 50% won sent without items.** Claude's numbers for the rest of the medium row: basics ~80%, wrong counters ~80%, right counters ~85%, matched ~92%; injuries about 2 mercs in 3 empty, about 1 in 4 with basics; deaths rare.
4. **Build it with D-1000 to D-1003 and D-1002, then rebalance.**

## Consequences

- Supersedes D-1004 (Medium quests at tier 2).
- The Quest Rework artifact's board and balance-targets sections carry the new ladder and table (v18).
