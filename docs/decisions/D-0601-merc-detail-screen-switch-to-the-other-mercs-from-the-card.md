---
id: D-0601
title: Merc detail screen: switch to the other mercs from the card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A merc's detail screen (its card) opens from the roster, the board or a face; to look at another merc the player goes back and opens the next. The designer, 2026-11-14, playtest feedback, verbatim:

> need to be able to view / quickly swap seeing other mercs from the merc detail screen

## Decision

(designer) **From a merc's detail screen the player can view and quickly switch to the other mercs.**

Claude's build, the designer may overrule:

- The card's head gets a strip of the roster's faces (the one shown is lit) and a previous and a next arrow; the left and right arrow keys do the same. Thralls and penned captives are in the strip after the mercs when the card shown is one of them or when any are held.
- They are listed open choices on the merc screen, so the text UI has them too ("next", "prev" and each name).
- Back still returns to where the card was opened from.

## Consequences

- UI and navigation only: typecheck and the affected tests, no golden, no bench.
