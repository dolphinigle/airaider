---
id: D-1148
title: A drop reads every layer under the pointer; a tile's badges let a held face through
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # a UI bug fix: no rule or number moves
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 621, the designer, playing, verbatim: "the drag-and-drop for merc to slots in base is broken?" and then "the ui broken thing is really bad, assigning doesnt even work in quest. so do fix."

The unit tray's drag (D-0700, `v5/src/web/tray/drag.tsx`) finds the drop target with `document.elementFromPoint` and the nearest `[data-drop]` above it. On a Base tile the slots sit along the bottom edge and the badges at the top left: the ▲N research button (`.bc-up`), the idle, low-Efficiency and relic badges (`.bc-badges`, `z-index: 1`, `pointer-events: auto` so ▲N stays pressable), and the output chip at the top right. Early in a game nearly every tile has a ▲N. When the cell shrinks (a window 1100 px wide or less, or browser zoom; and a phone, where the badges stack down the left edge), the badges come down over the slots. A release there hit the badge, found no `[data-drop]`, and the face snapped back with no word. A tap on that part of a slot, with a face held, pressed the badge (▲N opens Research). Browser checks on a week-6 base (seed 9) found slots covered at 1100, 1024 and 900 px, and the touch drop at 420 px failed the same way. At 1280 px and wider no slot was covered.

Not reproduced: with a fresh game on this code, in headless Chromium and in headed Google Chrome (1366 and 1024 px, mouse and touch), a tray face dragged or clicked into a quest's squad slot joined the squad every time. A squad slot has no badge over it. So this record fixes the shared layer the quest board's drops also go through (the target lookup). If the designer still sees the quest-board fault, the next step is their browser, window width and what happens on screen.

## Decision

- **A drop reads the whole stack under the pointer** (`document.elementsFromPoint`) and takes the first `[data-drop]` in it. Anything drawn over a slot (a tile badge, a toast) no longer swallows the drop, on the Base, the Job board and the quest board alike. The search stops at an overlay layer (`.k-layer`: a modal or drawer), so nothing under a popup takes a drop.
- **While a face is held, a Base tile's badges and output chip let the pointer through** (`.bmap:has(.k-slot.lit, .k-slot.dim) :is(.bc-badges, .bc-out) { pointer-events: none }`), so a tap on a slot under them is the drop. Once the face is put down, ▲N is pressable again.

The GUI check `v5/test/gui/drag.mjs` (saves from `drag-save.ts`) gains: (9) a 900 px window where a tile badge covers part of a lit slot, with a drop on that covered point landing; (10) the quest board at 1366 and 1024 px, where a face dragged onto a squad slot joins the squad and a click adds the next. The test also puts the week's paper away (it opens by itself, D-1126) and drops checks the auto-player's base has outgrown (five filled slots). Without the fix, the covered drop and the phone touch drop both fail. With it, the whole check passes.
