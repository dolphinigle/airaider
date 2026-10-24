---
id: D-0159
title: "The first quest is a very easy Level 0 tutorial; tickets may feel like bills"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

D-0157 made the first quest the only 2-merc one. Claude flagged a risk in the ticket system: a ticket asks for gold too (hire, buy), so a weak pull can feel like a bill. The designer, 2026-10-24: "the first quest is a 'tutorial' so just make it special. easier. maybe a LEVEL 0 quest or something. very easy. -- its fine for ticket to feel like bills."

## Decision

- **The first quest is a tutorial:** special and very easy, a **Level 0** quest. It is the only quest on the week-1 board.
- **Tickets may feel like bills.** Earning a ticket and then paying gold to hire or buy is fine.

**Claude's working shape for the tutorial** (adjust by playtest): Short line `FIGHT – CHECK – FIGHT`, 2 mercs, 1★; foes at Level 0 (Lv 1 numbers × 0.75, the P(0) ratio), small bodies only (Fodder and Skirmishers), about 0.6 of a normal pack's budget; the check uses the normal threshold at L 0 (about 70% for an untrained merc); it pays a 1★ recruit ticket on the last fight plus the rest of V as gold, so the first shop phase teaches hiring and the Training Hall (both goers reach Lv 2).

## Consequences

- design/quests.md carries it; D-0157's melee starters still matter for this one 2-merc quest.
