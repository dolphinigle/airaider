---
id: D-0977
title: Battle items take one slot per merc and work for the carrier; how many right items each difficulty needs sets the reward budgets; how often an item fires depends on the item
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The quest rework (FT-009 with FT-015) is being designed in the artifact "Quest Rework", https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB (source `docs/design/quest-rework.artifact.html`). The designer's starting idea is quoted in FT-015: from the medium quest up, the squad brings battle items ("when x, do y"), paid in goods scaled to the quest's reward. The designer, 2026-11-18, on the artifact's v1, verbatim:

> ok i think there should be an item slot per merc going to quest. the item they carry apply to them. for example, fire bomb can be adding a new [cooldown] attack based on their ranged skills, on ranged units only, dealing fire damage. healing draught is when they < 50% use  it, etc. what do you think?

Asked on v2 whether "medium 1, hard 2, nightmare 3" should mean how many of the squad must carry the right item to pass, and told that attack items break the one-attack, one-timer rule (D-0556 item 2), verbatim:

> yes that keeps my intent. those are the numbers balancer should use for budgeting its rewards. the one time rule is idiotic anyways, it should depend on the items.

## Decision

1. **One battle item slot per merc on the quest.** The item works for the merc who carries it.
2. **Some items are an attack with its own cooldown,** from the carrier's own skill, for one class only. The Fire Bomb: Ranged mercs only, a Fire attack from the carrier's Ranged skill. The healing draught: the carrier uses it when it drops below 50% HP.
3. **Medium 1, hard 2, nightmare 3 is how many of the squad must carry the right item to pass** (the nightmare also asks for a good merc combination). The balancer budgets each difficulty's rewards on those numbers.
4. **How often an item fires, and whether it adds a timer, depends on the item.** The one-attack, one-timer rule (D-0556 item 2) gives way where an item says so. Claude's reading of "the one time rule": the one-timer rule just named; it also covers the once-a-fight default proposed for triggered items, which is now set per item.

## Consequences

- The item list, the item families and their goods are still being designed in the artifact.
- Still open in the artifact: whether easy quests carry nothing, the cost share (about 12% of the quest's pay an item, in its own good), the death spiral (FT-009), threat quests and event rewards (FT-013).
