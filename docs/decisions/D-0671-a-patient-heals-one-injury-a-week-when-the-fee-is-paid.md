---
id: D-0671
title: A Patient heals one injury a week when the fee is paid
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Until now a Patient in the Infirmary healed 40% of an injury a week with no Doctor (about three weeks an injury), and a Doctor's work was added on top; since D-0662 / D-0670 the finished injury also costs a treatment fee (15 + 8 x level gold). The designer asked how healing works ("how does healing work? just put with doctor in infirmary ? it should work without doctor maybe or no?"), was told the above, and ruled, 2026-11-15, verbatim: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon"

## Decision

A merc in a Patient bed heals ONE injury a week, as long as its treatment fee is paid. No Doctor is needed and no work is counted toward an injury: the bed and the gold are the whole price, as in Darkest Dungeon's Sanitarium. Short of the gold, the injury stays and heals the first week the fee can be paid (as D-0670).

What the Doctor does now is Claude's call until the designer says otherwise (asked, recommended): a Doctor's work in the Infirmary lowers the treatment fee, up to a cap; the numbers are the balancer's (D-0645).

## Consequences

- The injury work numbers go (`P.roster.healWpBase`, `healWpPerLevel`, `healPatientShare`, `healPerDoctorWp`, an injury's `wp`).
- Fighters are benched for fewer weeks, so quest lines will move: one quick bench, the fee re-read by the balance pass.
- Both UIs say it in the open on the Infirmary: "a bed heals one injury a week for its fee".
- New game (no save compatibility, D-0498).
