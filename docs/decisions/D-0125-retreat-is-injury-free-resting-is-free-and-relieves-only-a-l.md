---
id: D-0125
title: "Retreat is injury-free; resting is free and relieves only a little stress"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0122 made losing a quest injure the goers, and gave each merc a week of questing, resting or healing. Claude's E-0013 draft:
- retreat is open between nodes; it keeps the gold found so far, costs the completion bonus and adds stress, and injures nobody;
- resting is free with a small stress drop; the infirmary costs gold.

Findings: "retreat always open, always priced, tiered".

## Decision

The designer, 2026-10-24: "retreat be injury free like in darkest dungeon yea. resting is free but doesnt reduce stress much, only a little (like in darkest dungeon)".

- **Retreat injures nobody,** as in Darkest Dungeon. Its price is the lost quest.
- **Resting is free but relieves only a little stress.** Real stress relief costs gold.

## Consequences

- Working (Claude, numbers in the E-0013 economy sim): retreat is open between nodes and keeps the gold found so far, but loses the completion bonus, and every goer gains stress. The rest drop is small next to a paid treatment.
- design/base.md gets the week actions.
