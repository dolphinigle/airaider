---
id: D-0644
title: Contracts Office grows with its upgrades; the first water needs no water; a medium quest has two fights
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer's playtest notes, 2026-11-15, verbatim, in order:

- "contract office is probably too expensive. move the cost to its upgrades or something" (also in D-0643 item 3; this record takes it over)
- "contract office should initially offer requests for basic things only cheaply, like wood etc, and onlhy offer 1 contract per week. as u upgrade the office it can offer more quests per week and offer more valuable requests."
- "water building should not require water to build i think. its a weird starting game wall"
- "quests are still too long. make the medium ones two fights instead of three. reserve three for long / hard quest"

## Decision

1. **The Contracts Office starts small and cheap and grows with its upgrades.** As built: one request a week, for basic goods only (wood and the like), small in value; cheap to get. Each upgrade of the office raises how many requests it offers a week and how valuable they may be (higher-tier goods, the loan, relic and captive kinds). The cost sits on the upgrades.
2. **Whatever first gives the base water must not cost water.** No start-of-game wall: a player with no water can always get the first water source.
3. **A medium quest has two fights, not three; three fights are for hard (long) quests.** Easy stays as short as it is or shorter.

How (which numbers, which tier opens which request kind, what replaces the water cost) is the builder's, bench-checked.

## Consequences

- Rule and economy changes: a bench before and after, the golden re-based, a new game needed.
- Quest pay, XP and drops per quest are re-checked for the shorter medium quest (the balance lines of E-0220 hold or are re-tuned).
- `docs/design/quests.md`, `contracts` and `base` pages and both UIs' texts follow.
