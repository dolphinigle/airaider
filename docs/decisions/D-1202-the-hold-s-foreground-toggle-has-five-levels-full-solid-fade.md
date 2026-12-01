---
id: D-1202
title: The hold's foreground levels - Full, Faded stairs only, Faded, Hidden ("Solid" renamed)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-01
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1199, D-1200]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0428]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1200 set four foreground levels: Full, Solid, Faded and Hidden. The designer asked for "faded stairs only" (D-1103 point 834), then said it "should SHOW decorations" (point 835). That is exactly the old Solid level: decorations solid, stairs faded.

## Decision

The hold's foreground (stairs and decorations) keeps four levels, with Solid renamed:
- **Full:** stairs and decorations solid.
- **Faded stairs only:** decorations solid, stairs faded (about 20%).
- **Faded:** both faded (about 30%).
- **Hidden:** neither shown.

A stair in use always shows, and Build mode shows everything solid (D-1195). Chibi mode drops both (D-1199). The opacities are Claude's.

## Consequences

The Hold Art Slice page (E-0428) uses the four levels from version 3. Version 2 briefly had a fifth level that hid the decorations; it is gone. Point 834 also left D-1201 as written: cut-outs keep real transparency, and rooms keep opaque windows.
