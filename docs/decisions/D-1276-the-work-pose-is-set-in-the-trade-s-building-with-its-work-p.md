---
id: D-1276
title: The work pose is set in the trade's building, with its work props at full size
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-20
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0565]              # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The work cells were held to "the tool and at most one small object" (E-0206 pose-writer rules, D-0565, D-0568): the game's building tile was to bring the furniture, so the sheet prompt banned furniture and the ideas shrank their props ("one small anvil", "one small bucket of water"). The sprites mimed the job with no workplace.

## Decision

The designer (2026-12-20, a hotfix): "pls hotfix the in-game sprite poses generator so that the work pose is like he is working in the corresponding in-game building, with props. For example, for smithing, he is in the middle of striking an anvil or putting a finished weapon inside a water through. for athletics, middle of shoveling sand, woodcutting, or hauling a large crate. etc"

- The writer's Work trade line names the trade's buildings (`workPlaces`, from ledger.json's jobs on that skill, the production building first: "He works at the Smithy or the Armory"); a combat thrall keeps its gladiator arena (D-1103 point 1518).
- The writer's work rule: mid-job in one of those buildings, the tool and the building's work props at full size, each named in the line, A and B, on the ground in front of or beside the body or held, inside the narrow cell.
- The sheet prompt (the live E-0586 one and the bulk one) lets Work A and B draw those props; no furniture anywhere else; leisure and rest keep at most one small object.
- The work pose ideas (poses.json) lose their "small" station props (an anvil, a water trough for quenching and washing ore, a knee-high ore rock, a big cooking pot), Athletics digs with a shovel and gains "hauling a large crate".

## Consequences

Only new pose writes and sheet draws show it: a unit's saved poses keep their lines until its poses are redrawn (Pose only, or Redraw poses and sprites). Pose rules updated: E-0206 pose-writer-rules.md and unit-art.md section 8. Not image-tested yet: the first redraws are the check (a prop crossing the cell line or a second prop are the risks the old rule guarded).
