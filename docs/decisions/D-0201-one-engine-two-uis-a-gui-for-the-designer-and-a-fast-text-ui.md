---
id: D-0201
title: "One engine, two UIs: a GUI for the designer and a fast text UI for Claude's playtests"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

Claude can't drive a browser, so it playtests by playing text (CLAUDE.md). The designer, 2026-10-24: "rmb for impl we want u to be able to playtest it yourself, so you write ONE engine system, but for ui write TWO uis: one is the GUI that i read, then another is anything that makes u able to playtest it fast, e.g., text gui or something. it HAS TO BE USING THE SAME ENGINE, only the ui diff, otherwise whats thepoint?"

## Decision

- **v4 has one engine and two UIs over it:** a **GUI** the designer plays and reads, and a **fast text UI** Claude playtests with.
- **Both run the same engine; only the presentation differs.** No game rule, number or AI call lives in a UI.
- Working (Claude): the engine takes commands and returns state and events; both UIs only render state and send commands, so a text playtest proves the GUI's game too.

## Consequences

- Every feature lands in the engine first, then in both UIs; a text-only or GUI-only rule is a bug.
