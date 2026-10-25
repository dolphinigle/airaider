---
id: D-0219
title: Ability mods are shown with what they do, wherever the ability shows
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Abilities carry engine-rolled mods (D-0025, D-0069, mercs.md Abilities; E-0017 "## Mods"). The designer, playing v4 (2026-10-25): "need to be able to see ability mods".

## Decision

- **Every ability's mods are visible wherever the ability is**: a mod badge (count or names) on battle buttons and sheet entries, each mod by name with its effect in words in tooltips and the details panel (D-0212 → D-0214), in both UIs.
- Hidden abilities (not yet revealed, D-0104) keep their mods hidden too.

## Consequences

- Display only; mod rules unchanged.
