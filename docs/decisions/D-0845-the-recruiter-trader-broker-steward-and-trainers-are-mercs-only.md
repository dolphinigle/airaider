---
id: D-0845
title: The Recruiter, the Trader, the Broker, the Steward and the Trainers are mercs only
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0842 put a question to the designer. Claude's words: "a thrall can be the Inn's Recruiter, the Market's Trader, the Contracts Office's Broker, the Guild Hall's Steward or a Trainer. Tell me if any of those should be mercs only." The designer, 2026-11-16, verbatim:

> all those 4 you mention should be merc only

## Decision

These Jobs take mercs only: the Inn's Recruiter, the Market's Trader, the Contracts Office's Broker, the Guild Hall's Steward, and the Trainer of the Training Ground and of the Training Pit.

Claude's reading: five Jobs were named and the designer wrote "4"; all the named ones are taken as meant, the Trainers included (both buildings' Trainer). A Trainer open to thralls again is one entry.

Every other worker Job stays open to mercs and thralls; the Thrall master and the Patient stay mercs only, the Gladiator and the Training Pit's Trainee thralls only.

## Consequences

- One list in the engine (`MERC_ONLY_JOBS`); the labels of D-0842 and D-0844 follow from the data.
- The auto-player may have staffed these with thralls: the golden moves. Built with the soft cap (branch `code/manpower-soft-cap`), which re-bases the golden anyway.
