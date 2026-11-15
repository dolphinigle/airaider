---
id: D-0662
title: Healing an injury costs gold
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

An injury heals in the Infirmary for time only: a Patient heals a share of it a week, a Doctor's work adds to it (D-0305). Gold piles up late (E-0241: 2,641 at week 120 against E-0220's 1,501) and deaths sit near zero. The designer, 2026-11-15 playtest, verbatim: "healing injury should cost gold like in darkest dungeon, yea?"

## Decision

**Healing an injury costs gold, as in Darkest Dungeon: the time in the bed AND a fee.** The shape is Claude's, the numbers the balancer's (D-0645):

- The Infirmary heals as today (the Patient's share, the Doctor's work). When an injury would be healed, the company pays a treatment fee: a base plus a part a merc level (two numbers). The fee is shown on the Infirmary, the merc's card and the End week popup before the week ends, in the open.
- Without the gold the injury stays one step from healed and the merc keeps the bed; it heals the first week the fee can be paid.
- The fee is a gold sink that grows with the company's level: the balancer sets it so late gold comes back toward the no-pile target without breaking the early game (a starter's first injury must be affordable).

## Consequences

- An economy change: a bench before and after, the golden re-based; a running game keeps its injuries and pays from the next heal.
- The auto-player keeps gold for the fee before it spends on upgrades.
- It bears on the open deaths question (the third injury killing): with a fee, an injury is a gold cost as well as a clock; the deaths number is reported after the change.
- `docs/design/quests.md` / `base.md` (injuries, the Infirmary) and both UIs follow.
