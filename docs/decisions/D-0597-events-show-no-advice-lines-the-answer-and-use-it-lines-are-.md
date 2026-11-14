---
id: D-0597
title: Events show no advice lines (the Answer and Use it lines are removed)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The start-of-week event banner (D-0406) shows each event's title, flavour, effect lines and an advice line: "Answer: ..." on a bad event (what to do about it, naming the player's stock and people) and "Use it: ..." on a good one. The designer, 2026-11-14, playtest feedback, verbatim:

> remove the "answer: ..." on the events

## Decision

(designer) **Events show no "Answer: ..." line.**

Claude's reading: the advice line goes as a whole, the good events' "Use it: ..." with it (it is the same line under another label). The banner keeps the title, the flavour, the effect lines and chips, and the highlight of where the event bites. Removed from the engine's banner view, so both UIs lose it.

## Consequences

- UI text only: typecheck and the event tests, no golden, no bench.
