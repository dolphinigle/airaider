---
id: D-0784
title: A merc put in a Patient bed says its thanks line, not its job line
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A merc says one of its two "given a job" lines whenever it is put in a Job slot (D-0625). A Patient bed in the Infirmary is a Job slot in the engine, so an injured merc sent to heal answered as if handed work. The designer, 2026-11-16, playtesting, verbatim: "when assigned to infirmary they should use the "thanks" line not the "assigned to job" line"

## Decision

A merc put in a Patient place (`JobDef.kind === 'patient'`) says its given-an-item line (`BarkOn` `gift`, the thanks) and not its job line. The Doctor's place, like every other worker place, keeps the job line.

## Consequences

- `v5/src/engine/base/actions.ts` (`assign`): the `bark` event carries `on: 'gift'` for a Patient place, so the GUI's bubble, the voice set's "thanks" clip and the text UI's `💬` line all follow. No dice drawn, no number moved.
