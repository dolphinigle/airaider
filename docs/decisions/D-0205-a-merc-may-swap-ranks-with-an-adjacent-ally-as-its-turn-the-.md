---
id: D-0205
title: "A merc may swap ranks with an adjacent ally as its turn; the 3-injury death is confirmed"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0203]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0203 left two of Claude's engine defaults for the designer to look at: whether a merc may swap ranks as its turn (Darkest Dungeon's move), and that reaching 0 HP while holding 3 injuries kills. The designer, 2026-10-24, answering both: "(1) yes. (2) yes." First ruling of the v4 build phase (D-0202).

## Decision

Everything in D-0203 stands except:
- **A merc's turn:** use an equipped ability that can be used from its rank and reaches a target, **swap ranks with an adjacent ally**, or pass. Retreat at the start of any merc's turn stays.
- Working (Claude): a swap is willing, so Move resistance (D-0207) and Grappled don't stop it on the merc who swaps; the ally being swapped must be able to move (a Grappled ally can't be swapped).

**Death's Door with 3 injuries** (reaching 0 HP while already holding 3 injuries kills; a Deathward prevents it) is now designer-ruled.

## Consequences

- A merc with nothing that reaches can now swap its way into reach, so "nothing to do" is rarer (D-0165 → D-0173 keeps no fallback attack).
- design/quests.md (Fights) cites D-0203 → D-0205.
