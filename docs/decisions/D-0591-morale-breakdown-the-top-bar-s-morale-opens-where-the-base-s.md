---
id: D-0591
title: Morale breakdown: the top bar's Morale opens where the base's Morale comes from
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The top bar's Prestige is a button: it opens the Prestige screen, a tile per source that adds up to the Prestige held. The top bar's Morale (the mercs' mean) is not a button. Where one merc's Morale comes from is on its card (D-0541), and the Needs screen shows each need's mean score and each merc's Morale against its next level, but nothing shows what the base's mean Morale is made of, and nothing leads there from the top bar. The designer, 2026-11-14, playtest feedback, verbatim:

> i still cant see morale breakdown like how i can see prestige brakdown

## Decision

(designer) **Morale has a breakdown the way Prestige has one.**

The details are Claude's (UI build); the designer may overrule any of them:

- **The top bar's Morale is a button**, as Prestige's is: it opens the Needs screen (the listed choice), which is already the Morale page (the need dials and each merc's Morale against its next level). No new screen.
- **The Needs screen leads with the breakdown:** the mercs' mean Morale "now → after this week" as the key number, then one tile a source that adds up to the after value: each need (its mean score), Traits, Room relics, and each unmet-need penalty (D-0546). Highest first, what takes last in red. A tile's tip names the mercs who get least from it. The need dials below stay as they are (they open the access drawers).
- **One engine view** (`moraleBreakdown`: the mean of every merc's `moraleParts`) feeds the GUI and the text UI's Needs screen, so both show the same rows.
- Thralls: the same list for Terror when thralls are held, under it.

## Consequences

- A fall in the top bar's Morale can be traced in one click: which source fell, then which mercs.
- UI-only apart from the display view: typecheck and the affected tests, no golden, no bench.
