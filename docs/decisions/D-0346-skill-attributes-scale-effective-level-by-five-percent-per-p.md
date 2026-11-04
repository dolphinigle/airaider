---
id: D-0346
title: Skill attributes scale effective level by five percent per point
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0061]
sources: []
---

## Context

Designer: "fix change the 10% bonus from attributes to skill (eg str bonus for athletics) to 5%".

## Decision

Amend D-0325 and D-0332's universal skill-attribute factor from 10% to **5% per point from 10**: effective skill level × (1 + 0.05 × (attribute − 10)). Points below 10 reduce it symmetrically. Apply everywhere the shared factor is used: home output, checks, battle and weak abilities, Power and board fighting-level calculations, and both UIs.

Skill-to-attribute mappings stay as accepted (Athletics uses CON). The separate small attribute effects, including INT's 1% non-battle multiplier, stay as accepted.

## Consequences

Athletics 5 with CON 12 works at 5.5; with CON 8, at 4.5. A 15 gives +25%. Adjust shared params, current spec/examples and existing tests. No save migration, AI prompt change or seeded merc-roll change. Current starter seeds remain valid.
