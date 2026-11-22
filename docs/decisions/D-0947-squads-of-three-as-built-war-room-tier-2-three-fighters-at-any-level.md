---
id: D-0947
title: Squads of three as built - War Room tier 2, three fighters at any level, the auto-player buys it at 84
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-1105    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0367]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0940: squad 3 opens by a War Room upgrade the player clicks, not by the third fighter reaching Lv 6. The engine needs the node, the rule and the auto-player's habit.

## Decision

1. **The node:** the War Room special `Squads of three` (shown as "Squads of Three") at tier 2, beside Reward targeting, at the usual tier-2 upgrade price. Its effect line: "opens quests for a squad of three, once you have three fighters".
2. **The rule** (`squadSize`):
   - Size 2 stays the `P.quest.squadSize` row (the 2nd fighter at Lv 2). The `[6, 3]` row is gone.
   - Size 3 = `squad3Open(s)` (the upgrade bought and running, as `hardOpen`) and at least three mercs with a battle skill, at any level.
   - The size is never above the roster.
3. **`nextSquadStep`** returns `{ size, line, short }` in words for both UIs. Before the upgrade, `line` names it ("with the War Room's Squads of Three upgrade (War Room tier 2)") and adds a missing third fighter. Once bought, it says a 3rd fighter is wanted.
4. **Auto-player:** `HABITS.squad3Want` 84 (between Nightmare 80 and Hard 88) once three fighters are fit to go (at most `maxInjuriesToGo` injuries), else 0. The War Room's tier-2 step scores the same while the upgrade is not bought. In E-0367's first run the step sat at the way-to-Nightmare rule's 70, and seed 3 waited until week 85 with 8-9 fighters and gold piling.

## Consequences

- Quest pay, the world level (`worldLevel` reads `squadSize`) and the shown odds move with the week squad 3 opens. The balancer re-reads them (E-0367 has the first bench).
- With the upgrade and three Lv 1 fighters, the size can go from 1 straight to 3. In practice the upgrade comes after squad 2.
