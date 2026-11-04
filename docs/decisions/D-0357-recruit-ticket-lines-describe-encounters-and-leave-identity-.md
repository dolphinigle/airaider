---
id: D-0357
title: Recruit ticket lines describe encounters and leave identity for the reveal
status: proposed
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Designer feedback, verbatim:

> the recruit texts shouldnt be too detailed in the tickets, e.g., tickets i see things like "a scarred miner from the tool shed" will force bg to be laborer isnt it? pls propose what do you think is a good text for it

The engine rolls background separately, so the ticket does not mechanically force Laborer; detailed ticket prose can still promise an identity the reveal contradicts. Current recruit prompt does not consume its request’s `found` field.

## Proposal — awaiting designer review

Describe the encounter briefly; leave identity for the reveal. Proposed samples:

- A stranger asks about joining your company.
- Someone follows you out, hoping for work.
- A traveler hails you as you leave.

No runtime prompt or ticket code changed. Agree on samples before any prompt tuning, per the writing principles in AGENTS.md.
