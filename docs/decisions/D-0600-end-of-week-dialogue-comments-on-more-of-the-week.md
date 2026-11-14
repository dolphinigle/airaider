---
id: D-0600
title: End-of-week dialogue comments on more of the week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The end-of-week dialogue (one section since D-0590) picks 2-3 speakers. The stock comments key on a unit's week (levelled, a skill up, hurt, held, hungry, quest won or lost, lesson, loan, patient, idle, work); the AI's speakers are picked by a second, separate list (an injury, the quest, a level-up ready, a need gone short, the best output, a quiet week). Neither knows the company's week: the gold, a ticket found, a rung reached. The designer, 2026-11-14, playtest feedback, verbatim:

> the end of week dialgoue should include also: "leveled up", "tried to level up but no morale", "got a lot of gold", "got a recurit ticket", etc (it should comment on more)

## Decision

(designer) **The end-of-week dialogue comments on more: levelled up, tried to level up but had no Morale for it, got a lot of gold, got a recruit ticket, and the like.**

Claude's build, the designer may overrule:

- **One list of the week's notable things** (replacing the two pickers), each with who can speak of it, a rank and its words: a level-up; a level-up held by Morale; a skill up; an injury; a death or a merc leaving; the quest won or lost; a rich quest (gold well over a usual week's); a ticket found (a recruit, a captive, a Material, a relic: named by its kind and star); a Prestige rung reached; a new recruit's first week; a building built or raised; a need gone short; Morale up or down a lot; then the plain weeks (lesson, loan, sickbed, idle, work).
- The speakers are the top of that list, two or three, never two on the same thing. A company-wide thing (gold, a ticket, a rung, a building) is spoken by someone who was there (a squad member for the quest's gold and finds), else a hashed merc.
- The AI's speakers and the stock lines read the same list, so the reason shown beside the bubble (D-0590) is the same words either way. Each new kind gets its five stock lines.

## Consequences

- Dialogue only, no rule and no random draw (hashed): typecheck, the report and AI tests, the golden unchanged.
