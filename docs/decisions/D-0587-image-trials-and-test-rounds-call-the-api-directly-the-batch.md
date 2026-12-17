---
id: D-0587
title: Image trials and test rounds call the API directly; the Batch API is for full set runs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0581]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206, E-0211]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0581 put all image work on the OpenAI Batch API (half price), with direct calls only for in-game generation and one-image checks the designer waits on. E-0206's batch test took 22 minutes for a splash and 60 for a sheet. For the E-0211 pose trial (8 mercs, two dependent steps) that meant about 1.5 hours before the designer sees anything, for a saving of about $0.17.

## Decision

The designer, verbatim: "cancel it. dont use batch for this testing phase."

1. **Trials, test rounds and sample checks call the image API directly**, in parallel, so the designer sees results in minutes. The few cents saved are not worth the wait.
2. **Full set runs go through the Batch API** (the 540-image unit art set and its bulk re-rolls), at half price, as D-0581 said.
3. **In-game on-demand generation calls the API directly**, as D-0581 said.

This replaces D-0581's rule 3 (direct only for a one-image check) with rule 1 here; the rest of D-0581 stands as restated.

## Consequences

- E-0211 `batch-run.mjs` has a `direct` mode (each merc's splash then sheet, all mercs at once) beside the batch modes.
- AGENTS.md's image rule and the batch memory say: trials direct, set runs batched.
- The 8-merc batch submitted for E-0211 was cancelled before any line ran.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
