---
id: D-0862
title: Thrall table rows are new characters, never the merc in the same slot: thrall art widens the set of distinct people a player meets
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
related: [D-0861]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0861 set the thrall art concept; E-0358's samples drew each thrall as an image edit of the merc splash on the same table slot (same race, gender and top skill), so the thrall was the merc's own person in rags. Seeing that, the designer ruled on the thrall table (2026-11-16).

## Decision

The designer, verbatim: **"for later when we design the thrall character table, in the same table as the merc table, we DONT want the one occupying the same slot as the merc in the table to be the same character. we want them to be TWO different characters actually. the goal of this image generation for thrall is to WIDEN list of possible distinct images player can enocunter in a ga me"**

- The thrall rows sit in the same table as the merc rows (a thrall row per race, gender and top skill, D-0861), but each is **a new character**: a different person from the merc on that slot (face, hair, body, name, background), so a game shows 810 merc people and 378 more thrall people.
- So a thrall image is drawn from its own spec (a text generation like a merc splash, then its sheet), not as an edit of the merc splash. E-0358's edits stand as a test of the look only (rags, keepsake, restraints, temperament), not of the pipeline.
- The thrall row is read against the merc rows like any new row: it must not repeat the merc on its slot or another row's character (E-0354's variety rules apply).

## Consequences

- The thrall table needs every merc-table field of its own (look, body, heritage, archetype family, bulge quota, and so on), plus temperament, restraint weight, keepsake and job piece.
- A text generation costs less than an edit (no input image): about $0.017 a splash direct, half on the Batch API.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
