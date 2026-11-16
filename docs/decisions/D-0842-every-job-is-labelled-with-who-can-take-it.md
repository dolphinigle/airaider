---
id: D-0842
title: Every Job is labelled with who can take it: mercs or thralls, mercs only, thralls only
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Job is open to mercs and thralls, to mercs only or to thralls only (D-0299; `JobDef.who`). The screens said so in one place only: the Research tree's "(thralls only)". The designer, 2026-11-16, verbatim:

> ensure the jobs are properly labeled which ones can be done by captives and which ones are not

"Captives" here are the thralls: a captive in the pens holds no Job (D-0428).

## Decision

Wherever a Job is shown, in both UIs, it carries a label for who can take it, read from the Job's data (never a list kept by hand):

- **mercs or thralls** (31 Jobs today: every production, Morale and Prestige worker Job, the Trainers, the Recruiter, the Trader, the Broker, the Forger);
- **mercs only** (the Torture Chamber's Thrall master; the Infirmary's Patient);
- **thralls only** (the Colosseum's Gladiator; the Training Pit's Trainee).

Where a unit is picked for a Job, a unit that cannot take it is shown with the reason ("mercs only").

## Consequences

- UI and text only; no rule changes.
- Put to the designer: thralls can today be the Inn's Recruiter, the Market's Trader, the Contracts Office's Broker, the Guild Hall's Steward and a Trainer. If any of those should be mercs only, it is one entry per Job and the label follows.
