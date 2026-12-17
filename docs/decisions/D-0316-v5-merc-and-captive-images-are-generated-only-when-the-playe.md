---
id: D-0316
title: v5 merc and captive images are generated only when the player hires or keeps them
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0327    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0314 draws each character's art in one gpt-image-2 low call (about $0.004). Recruits and captives arrive as tickets and are revealed before the player chooses (D-0304), so many revealed characters are never kept. The designer, 2026-11-01: "btw for merc image generation, pls only generate those once player decides to hire. same for captives. this is to save $$$"

## Decision

- **A merc's image is generated when the player hires it,** and a captive's when the player keeps it (designer). A revealed recruit or captive that is not taken never gets an image.
- **Before that, the reveal shows the text card only** (name, traits, skills, the AI's short backstory). Working (Claude): the card shows a placeholder silhouette until the image arrives.
- Foe family sheets (D-0310) are made once and reused, so this rule doesn't apply to them.

## Consequences

- Image spend scales with the roster, not with the number of reveals.
- The hire and keep actions start the image call; the game must handle the few seconds before it lands (placeholder, then swap).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
