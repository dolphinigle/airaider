---
id: D-0347
title: The first Recruiter slot requires Inn tier two
status: superseded
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by: D-0349
evidence: [E-0062]
sources: []
---

## Context

Designer first: "inn definitely shouldnt build though", then corrected: "or rather the RECRUITER SLOT shouldnt be unlockable from T1". The correction governs: keep the existing starting Inn and delay its Recruiter slot.

## Decision

The Inn remains built at T1. Its Recruiter starts with zero slots. Buy the first (and only) Recruiter slot as a normal paid upgrade at T2 (the simplest later tier, Codex detail). T1 cannot buy or staff it. Disabling the slot or its T2 parent closes it and halts recruitment, following existing upgrade rules.

Other Jobs keep their first slot with Build. Ledger notes describe the first-slot tier using the existing slot-tier notation. Both UIs show the closed slot and T2 upgrade. Auto-player staffing uses the same active-slot count and values unlocking its first recruiter.

## Consequences

Amend the Inn exception to D-0303/D-0307 and current specs, without changing starting buildings or research. Existing saves lose the old free Recruiter slot on load; staff beyond owned slots are unassigned. Bought slots remain owned. No grandfathered T1 recruiting. Current founder seed requirements remain valid.
