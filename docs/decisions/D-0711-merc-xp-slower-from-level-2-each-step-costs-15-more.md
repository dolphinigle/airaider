---
id: D-0711
title: Merc XP slower from level 2: each step costs 15% more
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0290]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0290 (the one bench on the merged tree, 2026-11-15) read the three paces: a merc level every 3 / 5 / 8 / 12.5 weeks by band, the level Morale supports one every 48 / 22 / 21 weeks after week 20, so XP is ahead of Morale from week 21 and 15 to 18% of fighters sit with a full bar. The designer, told this, verbatim: "XP gets ahead pls just lower XP numbers across board after level 2 a bit. the wanted is ifne."

## Decision

Merc XP is slower from level 2: every step of `P.roster.xpToNext` from Lv 2 up costs 15% more than the formula (Lv 1 to 2 stays 20), which is the same as every source of merc XP (work, quest, Trainee) giving 13% less after level 2, in one number. "A bit" = 15% is Claude's size; the balancer may move it (D-0645). Skill XP is a separate bar and is not touched.

## Consequences

- 7,251 XP from Lv 1 to 20 (was 6,308). A running game picks the new steps up (a merc's bar simply needs more).
- Unbenched; read by the next bench. Golden re-based.
