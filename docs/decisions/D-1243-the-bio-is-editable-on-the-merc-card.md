---
id: D-1243
title: The bio is editable on the merc card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-05
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1216]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1216 made the player's edits on a unit stored as typed with no AI call, and kept the bio (the recruit call's "A stone hauler who learned the wild, ...") as written, never rewritten. The designer asked for it to be editable too (D-1103 point 1047).

## Decision

The designer, verbatim: "allow players to change the background too", then, asked which: "the thing thats like 'a stone hauler who learned the wild, ...'". The bio takes a pencil on the merc card (both UIs: `edit <unit> bio <text>`): stored as typed, no AI call, 1 to 300 letters. The next redraw's look writer reads it as the lore. The persona shown after it stays the recruit call's.

## Consequences

- D-1216's "the bio is never rewritten" no longer holds; everything else in it stands.
- Page: [unit-redraw.md](../design/unit-redraw.md).
