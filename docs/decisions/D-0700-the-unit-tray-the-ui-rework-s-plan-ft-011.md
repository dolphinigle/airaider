---
id: D-0700
title: The unit tray: the UI rework's plan (FT-011)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-15, verbatim (FT-011): "pls add major UI rework to todolist tonight: things like rimworld, sultan game, keeps the mercs list as a "always there" (either top or bottom). i think we want similar to sultan game where we keep all mercs/thralls as cards at the bottom of the screen, filterable by idle etc. Assignments can just drag the cards to the slots eg for quests and job assignment"

The WHAT is the designer's (a tray of every merc and thrall as cards at the bottom, filters, assigning by dragging). The HOW below is Claude's: a Fable brief read the real screens and wrote the plan; the coordinator amended one point.

## Decision

The plan is [docs/design/ui-tray.md](../design/ui-tray.md). In short:

- One bottom bar on every planning screen: a head (filters with counts, sort, the week's warning chips, End week) over one row of cards with sideways scroll. Faces 64 px on a 768-tall screen, 112 px from 1080 tall.
- A card shows the face, level, HP, the first name and one fact line (where the unit works, or an amber "Idle"), with one mark for the most urgent thing (will leave, hurt). Thralls share the row with a purple frame.
- A click picks a card up and a click on a place drops it; a drag does both; a right-click opens the unit card. Refusals are written (the head note, a red toast), never hover-only (D-0637).
- **The coordinator's amendment:** on the quest board a click on a card adds the merc to the next free squad slot, and a click on a squad member's card takes it out, so the old picker's one click stays one click.
- The tray replaces the base's bench and bottom bar, the board's picker grid and squad dock, the Job board's idle dock, the `Inspector` stub; in phase 3 the Roster screen, the Week plan's lanes and the merc card's face strip.
- Web only. No engine rule, command or CLI change: the tray sends the commands the engine already lists.
- Three phases, each mergeable and playable: (1) the tray, drag to Job on the base and the Job board, the squad; (2) every Job slot from any screen, level-up from anywhere, fold; (3) the deletions.

## Consequences

- UI-only: FAST checks (typecheck, touched tests, a scratch browser at 1366x768 and 1920x1080), no golden, no bench.
- The every-screen GUI scripts lose ids (`bench`, `merc-tile`, `roster-card`); each phase fixes the scripts it breaks.
- Three questions are open for the designer and built on the recommended answer meanwhile: one row or two; deleting the Roster screen; the board's one-click add.
