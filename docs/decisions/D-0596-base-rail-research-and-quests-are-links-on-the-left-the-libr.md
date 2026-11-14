---
id: D-0596
title: Base rail: Research and Quests are links on the left; the Library's cell opens its own card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

On the base, clicking the Library's cell opens the Research screen, so the Library is the one Prestige building whose own card (its Prestige figure and what makes it) takes an extra step to reach. The quest board is reached from the squad button in the bottom dock. The left rail holds the doors with no cell of their own (Week plan, Jobs, Roster, Unknowns, Needs, Stock, Prestige). The designer, 2026-11-14, playtest feedback, verbatim:

> pls change so theres a resarch screen link on the left instead when clicking library. when clicking library should instead tell the library prestige details.

> same add a link on left for quests

## Decision

(designer) **Research is a link on the left rail. Clicking the Library tells the Library's Prestige details. Quests is a link on the left rail too.**

Claude's build, the designer may overrule:

- The rail gains **Quests** (first, the quest board) and **Research**. Both are the base screen's listed open choices, so nothing changes in the engine or the text UI.
- The Library's cell opens its building card like any Prestige building (its Prestige figure, the work line and its parts, Prestige in use); the card's own Upgrades button still leads to Research.
- The dock's squad button to the quest board stays.

## Consequences

- UI-only: typecheck and one GUI look, no golden, no bench.
