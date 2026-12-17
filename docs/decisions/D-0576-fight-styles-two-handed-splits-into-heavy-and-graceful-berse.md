---
id: D-0576
title: Fight styles: Two-handed splits into heavy and graceful; Berserk, Sling and Ancient blood go; Spirit gains Draconic
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0556]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The unit art set is redone for the new combat skills: one image per race, gender and top skill, where a combat skill counts by its style (D-0561 item 13, D-0565). Claude listed the styles for the count (29 styles plus 17 work skills, 46 per race and gender, 552 in all, against 384 before). The designer trimmed the lists before the specs are written.

## Decision

The designer, verbatim: "remove the berserk style from melee. for two handed should have two versions, two handed heavy and two handed graceful. is unarmed = natural weapons or no? remove sling. remove ancient blood. add draconic to spirit."

This amends D-0556's style lists (item 13c, version 4) and D-0562's other Magic styles:
- **Melee:** Two-handed heavy, Two-handed graceful, Polearm, Weapon and shield, Dual wield, Single weapon, Unarmed, Natural weapons, Unorthodox (9).
- **Ranged:** Bow, Crossbow, Throwing, Firearm, Unorthodox (5).
- **Magic:** Fire, Frost, Lightning, Dark, Elemental, Blood, Unorthodox (7). A Magic merc's deal is its two elements' styles plus one of Elemental, Blood, Unorthodox.
- **Spirit:** Fae, Holy, Nature, Faith, Draconic, Animal companion, Unorthodox (7).

28 styles, so 45 art keys per race and gender (28 styles + 17 work skills), 540 in all. Unarmed and Natural weapons stay two styles until the designer answers the question.

## Consequences

- **Engine:** `FIGHT_STYLES`, `MAGIC_OTHER_STYLES` and `BACKGROUND_STYLES` in `content.ts`: a Laborer and a Smith get Two-handed heavy, a Mercenary Two-handed graceful. Until the new set lands, both Two-handed styles show the old Two-handed art, and Berserk's 12 old sheets are no longer shown (`STYLE_ART`).
- **Design pages:** combat.md (Styles), mercs.md (Images).
- **Unit art set:** the spec rewrite covers these 45 keys per race and gender.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
