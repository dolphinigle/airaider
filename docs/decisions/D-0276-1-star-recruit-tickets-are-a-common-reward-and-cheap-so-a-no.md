---
id: D-0276
title: "1★ recruit tickets are a common reward and cheap, so a normal week pulls 1–2 recruits"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-26: "in darkest dungeon you get offered like 4-5 recruits per week. Here should be 'analogous', i.e, one star recruit ticket should be common reward ish -- for example by adding it as reward for some skill checks etc. but yea definitely lower its gold value so that you can pull 1-2 times per week on a normal play."

Measured before this ruling (auto-player, 6 seeds × 30 weeks): income 33–68 gold a week, a 1★ recruit ticket 64 gold at the Merchant, 0.1–0.6 recruit pulls a week.

## Decision

**A normal week pulls 1–2 recruits.** The 1★ recruit ticket is a common reward and cheap to buy:
- **A check can pay a 1★ recruit ticket** (a new pass outcome beside gold, a buff, a debuff and a reveal).
- **Its gold value drops** so that buying one or two a week is a small part of a week's income.

Everything in D-0133 stands except the recruit ticket value R(s) (below).

## Consequences

Claude's working numbers (tune in the balance pass):
- The check outcome `ticket`: a 1★ recruit ticket at the quest's level, with its facts rolled now (D-0160). Pass weight 2 against 1 for each other outcome.
- **One recruit value curve, steeper:** R(s) = 4 × 1.59^(2(s−1)) × the level factor (D-0263), so 1★ is 4 (was 20) and 5★ stays about 163. At Lv 1 the Merchant asks (×2, ×1.6 sink scale) 13 for 1★, 32 for 2★, 82 for 3★, 206 for 4★ (were 64 / 108 / 183 / 309). Material values keep their curve.
- Cheaper tickets leave more of a quest's value as gold (tickets are capped at 75% of V, the rest is gold).
- Check: on the auto sim, free plus bought recruit pulls reach 1–2 a week from week 1, and a 1★ ticket costs at most about a fifth of a week's income.
