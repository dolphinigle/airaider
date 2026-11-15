---
id: D-0636
title: Forge and material flavor lines are plain, no wry
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0221, E-0218]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0624 (claude) kept "a little wry" on the forge and material flavor lines as item flavor. E-0218's sample round then gave "it makes the mountain apologize" and "smells like a campfire that lost an argument". The designer, 2026-11-15, verbatim: "forge material flavor do fix. wtf if that", then "compacted. realign yourself. then yes fix material flvaor being cheesy". D-0620 and D-0621 (plain, no clever lines) already cover every dialogue; this extends them to item flavor.

## Decision

The shared flavor-line instruction (`LINE` in `v5/src/ai/prompts/common.ts`, used by the forge and material calls) reads: "line: one plain sentence, under twelve words, on how it looks or feels." No tone word. This replaces point 1 of D-0624 where it says the two flavor lines keep "a little wry"; the rest of D-0624 stands.

## Consequences

- Prompt text only; no save shape, no golden change. Word counts unchanged: forge 78, material 95 (the line is 13 words before and after).
- Snapshots `v5/test/prompts/forge.txt` and `material.txt` follow; `docs/design/ui-ai.md` (the Forge row) follows.
- E-0221: 16 stand-in calls, no joke or comparison to a person in any line.
