---
id: D-0415
title: Training Ground: student places enforced at run time by list order; picker lists every target
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0405 gives one student place per trainer slot, two with the upgrade. The first build only checked places when a program was set, so an over-capacity program (the upgrade going dark, an old save) kept teaching. The picker also offered only the trainer's level as the target.

## Decision

`lessonStatus` pauses a trainer's programs past `placesPerTrainer` (list order; the earlier ones keep the places) with "no free student place". The program picker lists one option per target from the student's next level up to the trainer's level (the trainer's level first). The auto-player stops programs paused for lack of a place.

## Consequences

Choice ids `tp<student>t<trainer>k<skill>l<target>`. Tests in test/training.test.ts; design/training.md and ARCHITECTURE.md updated.
