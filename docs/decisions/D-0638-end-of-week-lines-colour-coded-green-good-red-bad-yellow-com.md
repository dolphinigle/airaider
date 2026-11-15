---
id: D-0638
title: End-of-week lines colour coded: green good, red bad, yellow commentary
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The end-of-week report's dialogue section (D-0590) drew one bubble red: a level-up held by Morale (D-0607). The designer, 2026-11-15, verbatim: "color coding end of week dialogue is great, the red one is great. should color code the good ones too with green i think." then "neutral or just commentary ones with yellow is fine".

## Decision

Every end-of-week bubble is colour coded by what the line is about (the note's kind, an engine fact; never the AI's text):

- **green, good news:** leveled, skill, win, rung, rich, ticket, newcomer, built, cheered, forged, rare, loan.
- **red, bad news:** held (the loudest, as before: thick border and glow), death, left, hurt, loss, hungry, sank, shortage, runout.
- **yellow, commentary:** everything else (work, idle, patient, lesson, request, event, season).

The sorting of kinds is Claude's reading; the three colours are the designer's.

## Consequences

- UI only (`v5/src/web/screens/Report.tsx`, `results.css`): no rule, no save shape, no golden.
- The colour repeats what the small reason beside the name already says in words, so nothing depends on colour alone.
