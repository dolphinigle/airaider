---
id: D-0910
title: Defiant thrall splashes stay as first written
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0909]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0359]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Two attempts to make the Defiant thralls read as captives failed by the designer's eye. D-0908 had them straining at an anchored chain (run s2). D-0909 had them angry and still, chained to a wall (run s3).

## Decision

The designer (2026-11-17, verbatim): "ok doesnt work. just go back to the original then."

- The 31 Defiant thrall splashes go back to the pose writers' originals: angry, furious action with the job piece and the restraints they wear.
- D-0861 stands again for props: a chain to a wall, floor or post appears only in sheet poses, never in the splash.

## Consequences

The specs are restored from commit 06608a895, and `spec-check.py` drops the Defiant anchor allowance. The s1 sample images of the rebel and the wolf are back on the sample page.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
