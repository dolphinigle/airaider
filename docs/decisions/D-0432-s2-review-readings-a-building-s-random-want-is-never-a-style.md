---
id: D-0432
title: S2 review readings: a building's random want is never a Style; migrated buildings keep a random want; HP follows an equipped CON change
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A review of stage S2 (D-0431) found three gaps against design/mercs.md ("A building's slot: its Job's skill, the Style its theme sets, and one random want from the engine") and D-0305 (HP is max between quests). D-0431's random building want could be a Style, and a theme (its command and its AI reply) drops every Style want before adding its own, so a themed building could lose its random want. D-0431's old-save migration dropped a building's old random Type want without dealing a quality want in its place, so migrated buildings had no random want. And an equipped relic's CON quality changed max HP without moving `Merc.hp`, so a merc started a quest below its new max, or kept HP above a lowered max.

## Decision

These add to D-0431 (Claude's readings, implementation; numbers stay in `P.slots`):

- **A building's random want is never a Style.** It is dealt from `P.slots.buildingWantGroups` (Element, Skill, Attribute); the slot's Style is the theme's, which a new theme or the theme reply replaces.
- **Old saves: a building keeps a random want.** Where its old random Type want stood, the migration deals a random quality want from those groups (no repeat of a want it has), from a local rng seeded by the seed and the building's name (never `s.rng`), before the theme's Style. `migrationNotes` says so.
- **HP follows an equipped relic's CON.** When `syncWorn` changes a merc's equipped effect, its HP moves by the change in max HP, kept between 1 and the new max: a merc at max (every merc between quests, D-0305) stays at max, a hurt one keeps its loss, and none is left above its max.

## Consequences

New and migrated buildings score the same wants (Job skill, its attribute, one random quality, the theme's Style). `startHp` reads the right HP after a CON relic is equipped or taken out. Tests in `v5/test/slots.test.ts`.
