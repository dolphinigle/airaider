---
id: D-0168
title: "Body traits are rare: most mercs have none, two is very rare"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

The body odds were Claude's working numbers (D-0146: each of the four axes 20% / 60% / 20%, so most mercs had one or two body traits). Rolling starters in E-0016, the designer, 2026-10-24: "i think body traits should be rarer, so most dont have, sometimes you have 1, having 2 is very rare".

## Decision

- **Most mercs have no body trait, some have one, two is very rare.** Working odds (Claude): none 70%, one 27%, two 3%, never three or more.
- The rest stands (D-0145, D-0148): four axes, at most one end each; the end's odds follow trait stars, the merc's star and the top-stat lean.
- Marks are not body traits; they keep their 40%, one at most.

## Consequences

- design/mercs.md §Traits says it. E-0016 `dice.mjs` rolls it.
