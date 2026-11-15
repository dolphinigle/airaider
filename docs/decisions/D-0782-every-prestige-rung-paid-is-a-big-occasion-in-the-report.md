---
id: D-0782
title: Every Prestige rung paid is a big occasion in the report
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0629 made a NEW Prestige standing a big occasion (up to `P.ai.bigSpeakers`, 5, speak of it together) and left a rung inside the same standing as ordinary news (one speaker among the week's two or three). D-0663 let held mercs join. The standings change at rungs 1, 3, 6, 10 and on (`P.prestige.standings`), so the second rung is a step inside "A Name in the Village". The designer, 2026-11-16, playtesting, verbatim: "still sometimes not all comment when prestige tier unlcoks. for example the 2nd unlock i only have 3 commenters"

## Decision

Every Prestige rung paid is a big occasion: up to `P.ai.bigSpeakers` mercs speak of it, a step inside the same standing as much as a new standing. What each is told stays as D-0629 (a step: "climb a step, still <standing>"; a new one: "rise to a new standing"). The caps stay (`P.ai.bigSpeakers` 5, `P.ai.reportMax` 6 bubbles with the held merc's).

## Consequences

- `v5/src/engine/week/notes.ts`: the rung note is always `big`. No dice drawn, no balance number moved; the report's bubbles change, so a week already resolved keeps its old ones.
- A company larger than five still has five speak of it at most; a week with a held merc's bubble has five for the rung and that one.
- Late game a rung is paid less often than early, so the crowd of voices stays an occasion; if it wears thin in the first weeks (rungs come fast there), `P.ai.bigSpeakers` for a step is the number to split off.
