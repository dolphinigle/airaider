---
id: D-0783
title: The report's Worker of the week row becomes an animated week-at-the-base strip
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The web Base report has a 🏅 "Worker of the week" row (`Spotlight`, `v5/src/web/screens/Report.tsx`): the three top producers in their work pose with what they made. The designer, 2026-11-16, playtesting, verbatim: "replace the "mvp" in end screen with a cute section where you put animations in, e.g., someone working and how much its producing, someone resting, someone leisuring, etc." and "nobody reads the mvp part".

## Decision

The Worker of the week row is removed. In its place the report shows a strip of small animated scenes of the week at the base: a merc at work with what it made, one resting, one at leisure, and so on, each playing its sprite's frames with a written caption.

The fitting (Claude's, the builder's to adjust by looking at it):
- One scene per kind of week, only the kinds that truly happened: at work (what it made), serving a need, healing as a Patient, training or in a lesson, with no Job (at leisure), back from the quest (cheering on a win, hurt when injured).
- Who is shown in a scene is dealt by the seed and the week, not the top producer, so the faces change from week to week and every unit gets seen.
- Each scene states a true fact of the week read from the report and the state, written on the scene (no hover-only fact). No engine change, no new rule; web UI only. The text report already prints these facts line by line.
- Units without frames for an act keep their one picture or the silhouette, as elsewhere.

## Consequences

- `Spotlight` and its `spotlight` test id go; GUI tests that read them are changed.
- Web UI only: FAST checks (typecheck, the touched GUI tests, a look in a scratch browser).
