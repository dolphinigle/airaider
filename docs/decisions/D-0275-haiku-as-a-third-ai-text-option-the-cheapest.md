---
id: D-0275
title: "Haiku as a third AI text option, the cheapest"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

AI text runs on `gpt-6-luna` (D-0124), with Sonnet as a second, switchable provider through the local `claude` CLI (D-0211). The designer, 2026-10-26: "add haiku as a ai option for even cheaper ai model".

## Decision

**Add Haiku as a third AI text provider**, beside Luna and Sonnet, switchable the same way (the GUI's ✍ choice, the CLI's `--provider`). Luna stays the default (D-0124).

## Consequences

- Claude's working plan: the same `claude -p` transport as Sonnet with `--model haiku` (the newest Haiku), its own parallel limit and call-log label; the read of its text goes through the playtest skill like any provider.
