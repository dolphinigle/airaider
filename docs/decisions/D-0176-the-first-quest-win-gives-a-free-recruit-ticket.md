---
id: D-0176
title: "The first quest win gives a free recruit ticket"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0270          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

E-0016 starts with exactly 3 mercs and every quest needs 3 (D-0163), so after the first quest an injured merc can't go to the Infirmary without the company skipping a week. The designer, 2026-10-24: "after first quest you should get a (part of tutorial?) recruit ticket."

## Decision

- **After the first quest, the company gets a free recruit ticket**, outside the quest's value budget. Working (Claude): a 1★ ticket, pulled like any other; hiring the recruit still costs the usual hire price (D-0133).

## Consequences

- The 4th merc arrives in week 1 or 2, so a roster of 3 can rotate one merc out from week 2.
- Whether it belongs to a later tutorial is open (D-0161 left the tutorial out of the prototype).
- design/base.md says it.
