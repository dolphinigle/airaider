---
id: D-1268
title: v6 has no perceptible lag: a responsiveness budget and the engine rules that keep it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1230]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-12-15, verbatim: "theres general lag in the game. its fine for v5, but make sure v6 doesnt have it (design phase)". v5's lags, each measured or reported this month, share a few causes:

- **Previews by full-state copies.** Dragging a unit on the Jobs layer froze the page 860-1,143 ms: every drop target was planned with two to four engine `step` calls, each a copy of the whole state (850 KB on a long game; relations alone 528 KB), and the drop planned every target again (D-1103 point 1565).
- **Monte Carlo odds in the render.** Every quest card and the squad panel ran `estimateQuest` (64 test fights) during the render after any change, so packing a battle item lagged (point 1570).
- **Building the whole choice list to take one step.** `step` listed every legal choice to find the one sent: about 1 s in the drag profile (point 1565).
- **Broad re-renders.** One shared context made every board element re-render on each pointer move (point 1526); hover tooltips forced a layout per element crossed.
- **Reported, not yet traced:** the Training pit ("lags even", 2026-12-13) and the general feel the designer names here.

## Decision

v6 has no lag the player can feel, on the largest late-game company the rules allow. This is a design requirement of the shipped game (the designer's ruling), and it binds the v6 engine design (D-1230) from the first milestone:

1. **Budgets, on the minimum-spec machine with a late-game benchmark save** (the most buildings, units, relations and weeks a campaign reaches): a click, drag or hover shows its result within one frame (16 ms) or shows that it heard the input within 50 ms; dragging, panning and animation never drop a frame; End week shows progress at once and finishes the resolve in under a second before its animation.
2. **The simulation never runs on the interface thread for anything slower than a frame.** Previews, odds and the week's resolve run on a worker thread (Godot's WorkerThreadPool or a background thread over the session); the interface shows the last answer, marked as updating, until the new one lands.
3. **Previews are pure reads, never copies of the campaign.** `view` and `choices(state, context)` answer from the state as it is (deltas: "this unit at that place adds N work"); no preview clones the campaign. A command is applied only when the player commits.
4. **Choices are asked in context.** The interface asks for the choices of one subject (this unit, this building, this quest), never the whole list; applying a command never rebuilds the full list.
5. **Derived numbers are cached per system and invalidated by version.** Each system (roster, buildings, relations, quests) carries a version; a view or estimate is keyed by the versions it reads, so a change to one merc's item recomputes that quest's odds, not the base.
6. **Odds are progressive.** Monte Carlo estimates return a first answer from a few runs at once and refine in the background (v5 already had `oddsFirstRuns`), cancelled when the input changes.
7. **State grows within bounds.** Relations, logs and histories are sparse or pruned to what a rule reads; the save of the benchmark campaign has a size budget.
8. **The interface updates what changed.** Nodes subscribe to the entities they show (signals per entity), never to the whole state; hover help never forces layout of other elements.
9. **A performance gate in CI.** The benchmark save runs scripted interactions (drag a unit across the Jobs layer, pack an item, open the Training pit, end a week) and fails the build past the budgets in 1.

## Consequences

- D-1230's surface (`view`, `choices(state, context)`, `apply`) stands; this adds the threading, caching and context rules to it. The first milestone (the mid-game vertical slice) carries the benchmark save and the CI gate from its start.
- Engine features are designed with their preview cost in mind: a rule whose preview needs a full simulation must say how it is estimated cheaply or progressively.
- v5 stays as it is apart from fixes the designer asks for ("its fine for v5").
