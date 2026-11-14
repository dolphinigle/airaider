---
id: D-0612
title: "Quest dialogue reacts: the build (foreseen facts, two run calls, who speaks after a node, stock lines by fact)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: [E-0216]
sources: []
---

## Context

D-0599 (the designer: quest dialogue reacts to what happened, the end-of-quest lines too) set the shape: the engine foresees the run at departure, a second call writes the lines after each node from the facts, the before lines stay the plan-time call, a retreat line a merc, stock lines by fact. This records the details the build chose.

## Decision

- **Foreseeing** (`engine/quest/foresee.ts`): at departure (`startRun`) the whole quest plays on a deep copy of the game (`clone`, phase 'run', `advanceRun` until it ends, no retreat). The facts are recorded by the run itself as each node plays (`Run.facts`: `playFight` from the fight's result, HP shares at the fight's end before the patch-up; `playCheck`), so the foreseen facts (`Run.foreseen.nodes`) and the real ones are the same records and are compared whole. A test proves the real state is byte-identical after foreseeing and the real run matches node by node; the golden is unchanged.
- **Thresholds (sketches):** a close call is a survivor under `P.ai.closeCall` 0.3 of max HP; a flawless fight is a won fight with nobody down or under `P.ai.flawless` 0.7. The top dealer reads "most of the damage" at a 0.6 share. A survivor under 0.12 "was left barely standing", else "badly hurt". The purse is "full" only when every fight's gold was banked.
- **Who speaks after a node:** a speaking node (D-0358's hashed half), a node where a merc went down, a failed check. The departure call is asked only for those nodes the foreseen run reaches with a merc standing.
- **Two requests:** the before call keeps the id `run:<quest>` (the plan-time precompute still hands over when the prompts match) and asks one bubble before each speaking node; the departure call is `runAfter:<quest>` with `after: { facts, end, alive }`. A merc's speech quirk shows on the departure call only, so it stays once a quest.
- **Showing:** a node's after-lines are the departure call's when the node played as foreseen, else the stock lines for the facts as they played. The Reward comment is the end line when the run ended as foreseen (same result, same node count, the last node as foreseen), the retreat line when the squad pulled out early, else the stock line. A run request is dropped once the run has ended.
- **Stock lines** (`quest/dialogue.ts`): five lines a fact, hashed, said by the merc the fact names or to them by a squadmate; one or two bubbles a node (a downed merc's squadmate speaks to them, then they answer); end lines keyed win, costly win, fail, retreat. A merc is called by the first name, the full name when a squadmate shares it.
- **Deleted:** the old narrative run call (start, node lines, win, retreat, wipe lines; `RunText`, `aiLine`), unused since D-0358, and the branch lines (`win`, `pass`, `fail`) of `EncounterDialogue`.

## Consequences

- Two AI calls a quest: E-0216 measured the pair at about the old call's cost (more input, less output).
- docs/design/ui-ai.md "Quest run" and "Reacting to what happened" describe it; the tone is the designer's read of E-0216's sheet.
