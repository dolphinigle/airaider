---
id: D-0599
title: Quest dialogue reacts to what just happened, the end-of-quest lines included
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The quest's speech bubbles come from one AI call made before the run plays (D-0309, D-0358; precomputed when the squad is assigned, designer 2026-11-09). It writes a "before" line and branch lines ("win", or "pass" and "fail") for a few nodes, and a win and a loss line a merc for the way home. The lines know which branch happened and nothing else: who went down, who was hurt, who carried the fight. The designer, 2026-11-14, playtest feedback, verbatim:

> quest dialogues: it should react to things. i think order is like engine rolls quest outcome etc first? then the dialogue can eg if soeone is down, someone is injured, someone dealt a lot of damage, etc, comment on the fight just now.

> including the end of quest dialogue

## Decision

(designer) **Quest dialogue reacts to what happened. The engine rolls the quest's outcome first; then the dialogue comments on the fight just now (someone down, someone injured, someone dealt a lot of damage, and so on). The end-of-quest dialogue too.**

Claude's build, the designer may overrule; the tone is the designer's to judge from samples:

- **The engine foresees the run at departure:** it plays the whole quest on a copy of the game (no retreat), which is exact because the run draws no input but Retreat, and reads each node's facts: for a fight, who went down, who was injured and how, who dealt the most damage and who took the most, how close it was (the lowest HP left), a flawless fight, a fight that ran to the clock, who landed the last blow on the boss; for a check, who tried and whether it passed; for the end, the result, the dead, the injured, the gold and the finds.
- **The lines after a node are written from those facts.** Since the outcome is known, only the branch that happens is written.
- **"Before" lines know nothing of the outcome** (a merc cannot foresee the fight): they stay the call made when the squad is assigned. The lines after each node and the end-of-quest lines are a second call at departure, with the facts; it has the whole first fight's length to answer.
- **A retreat** cannot be foreseen: each merc also gets one line for pulling out early.
- **With the AI off, or a late reply:** stock lines keyed by the fact (down, hurt, top damage, close call, flawless), hashed, as the report's comments are.
- Facts are given to the AI as data in words, and a line may name them; the screen still shows every fact as data (D-0467).

## Consequences

- Two AI calls a quest instead of one (the second is small). The foreseeing copy must leave the real game untouched: the golden proves it.
- The rendered prompt gets a zero-context read and a sample round goes to the designer before it is called done.
