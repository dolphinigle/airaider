---
id: D-0454
title: The designer delegates approval of the Research layout mock to Claude
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0453]      # only who approves the layout mock; the rest of D-0453 stands
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0122]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0453 asks for the Research layout to be mocked before it is built ("the alyout should mock first before u implement"). Claude's reading in D-0453 added that the designer approves the mock before the GUI is built (its item 1 note and its open hole on the layout). The same day, after the mock (E-0122) was started, the designer handed that approval to Claude. The ruling was quoted at the time only in the docs/NOW.md compaction checkpoint (commit 967f0c2a); this record puts it on file so the layout step does not act against D-0453's text.

## Decision

Status: ACCEPTED 2026-11-08 (designer ruling stated directly, relayed by the coordinating session in the NOW checkpoint).

> i dont need to approve ht emock, u approve it.

Claude approves the Research layout mock: Claude picks the layout (one of the mock's variants or a named hybrid) by D-0453's rules (one screen, fewest tabs, a wide tree that clearly reads as a tree, the Prestige-free boosts easy to find) and records the choice as a claude implementation decision with the mock's experiment (E-0122) as evidence. The mock still comes first, before the GUI is built. Everything else in D-0453 stands unchanged.

## Consequences

- D-0453 gets `superseded-by: D-0454` for the mock's approver only (as D-0438 / D-0448, item-level).
- The research-gui step (judge the mock, Claude approves, write the layout decision, build U2) acts on this record.
- The designer still sees the layout when playtesting the night branch and can change it then.
