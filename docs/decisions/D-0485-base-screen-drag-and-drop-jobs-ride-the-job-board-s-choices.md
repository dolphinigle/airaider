---
id: D-0485
title: "Base screen drag-and-drop Jobs ride the Job board's choices: a drop is the board's own listed unassign and assign choices, a refused one shows the engine's refusal"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, on the Base screen: "for the "base" menu need to be able to drag workers in/around the fort". ui-ai.md's Base grid row calls dragging a face optional (D-0317, D-0320) and the GUI had left it out: Jobs were set on the Job board only. The Base screen's own choices list no `assign` or `unassign` (`baseChoices` case `base`: the builds), and `step` refuses any command `choices()` does not list, so the GUI cannot send a Job move from the Base screen as it stands. The Job board lists `assign` for the units with no Job only (each free slot, best in the Job's skill first) and `unassign` for every worker; a refused move is never listed, so the board's choices carry no reason.

## Decision

GUI-only; no engine rule, param, choice or the auto-player changes.

1. **The Base screen's tiles show their Job slots** (each Job's slots with the worker's face, or an empty slot; a building with more than one Job names each group), and a **bench** above the grid holds every merc and thrall with no Job (the quest's squad dimmed).
2. **A drop is the Job board's own choices** (`web/screens/jobdrag.ts` `planDrop`): to the bench, the unit's `unassign`; to a free slot, its `unassign` (when it works) then its `assign`; onto a worker, a swap: both `unassign`s, the unit's `assign` there, then the worker's `assign` into the unit's old Job (from the bench, the worker goes to the bench). A drop onto the unit's own Job changes nothing. Each command must be listed in turn on a copy of the state with the board open (`step` is pure); the GUI then sends the `jobs` door, the planned choices and `back` through `act`, in one render, so the Base screen stays.
3. **Legal slots light while a face is held** (`legalDrops`: each target's plan passes on the board's listed choices); the rest dim; a no-op target stays plain.
4. **A refused drop shows the engine's own refusal** as an error toast and changes nothing: the first unlisted command is applied to a thrown-away copy with `applyBaseCommand`, and its error text is shown ("X can't work as Y.", a student, no free slot). A swap names whichever unit is refused.
5. **Input:** pointer events on the window (mouse and touch, a 6 px threshold, a ghost face, the target under it marked), so a re-render mid-drag never loses the drop; a tap picks a face up and a tap on a slot or the bench drops it (keyboard too), Esc or a tap on the same face puts it down; the tile's picture still opens the building, as does a tap on an empty slot with nothing held.

## Consequences

- Text-UI parity is the Job board itself: the CLI's `jobs` screen lists the same `assign`/`unassign` choices a drop sends; the drag adds no action of its own.
- `ScreenProps` gains `toast` (a chain of `act`s shows its events once). `test/jobdrag.test.ts` checks the plans (the bench, a no-op, swaps and refusals, the lit targets each a run of listed choices); `test/gui/drag.mjs` (save from `test/gui/drag-save.ts`) checks the lit slots, an assign, a refusal with its reason, a swap, the bench, tap-tap, Esc, a snap-back, the building door, the Job board and Week plan, and a touch drag at phone width.
- A move the Job board lists only as two steps (a worker into another Job) now takes one drop; the Job board's menus are unchanged.

## Options considered

- Listing `assign`/`unassign` on the Base screen's own choices: an engine change (the CLI's base screen and the auto-player's peeks would see them), out of this GUI-only stage.
- Writing the refusal reasons in the GUI (skill, thrall-only, student): UI-side rules that could drift from `canWork`; the engine's own error text is used instead.
