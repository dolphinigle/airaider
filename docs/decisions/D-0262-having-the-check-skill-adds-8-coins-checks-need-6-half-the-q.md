---
id: D-0262
title: "Having the check skill adds 8 coins; checks need 6 + half the quest level"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0163]      # partial: the check target T = ceil((9 + L) / 2) + (★ − 1)
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A check flips the attribute (about 10–12 at Lv 1) + the skill level (D-0069, D-0163; skills follow the merc's level, D-0244). At Lv 1 the skill adds 1 coin to about 11, so having it barely matters (81% with, 73% without); by Lv 10 the stat still swings it (untrained 50% on a talent stat, 15% off). The designer, 2026-10-26: "since skills start at lv 1 while stats at level 10, the skill checks skew very heavily towards stats instead of towards having or not having the skill". Claude proposed +4 coins for having the skill and a new target; the designer: "yes i like your proposal having it should increase it. +4 is too low, maybe +8?"

## Decision

Everything in D-0163's checks stands except:

- **Having the check's skill adds +8 coins** on top of its level (the coin breakdown shows "trained 8").
- **The target is T = 6 + ceil(quest level ÷ 2) + (★ − 1)** heads (Claude's working number).

Pass chance at the quest's level, 1★, heads 50%:

| Lv | trained, talent stat | trained, other stat | untrained, talent stat | untrained, other stat |
|---|---|---|---|---|
| 1 | 94% | 94% | 27% | 27% |
| 5 | 98% | 96% | 30% | 13% |
| 10 | 100% | 98% | 32% | 6% |

## Consequences

- Having the right merc decides a check at every level; the stat still matters to someone without the skill. Each star above 1 adds a head (about −5 to −10 points with the skill).
- If checks with the skill feel too safe, T can climb faster (Claude's alternative: 7 + ceil(0.6 L), trained 87–98%, untrained 11–15% on a talent stat).
