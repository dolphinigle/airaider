---
id: D-1135
title: The Buildings tab is the one source for the real game's buildings
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0303]                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Production Chains page's Buildings tab still showed v5's cards as built: two Entertainers at the Common Room, a Dormitory with no Job, the old goods and toggles. The rulings since (D-1103 points 526-596, D-1134) lived in the Key Design and Chains tabs, and the buildings' Jobs were also copied into `docs/design/base.md` and `prestige.md`, each stale in its own way (the Library's Scribe, the Market's Trader). The designer, verbatim: "first pls update the artifact https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq#buildings specifically the buildings page -- either remove it, or make it the only sourc eof truth for this. FOR EXAMPLE, we ruled some time ago that common room entertainer now is just max 1, and dormitory now has a worker, its not there etc."

## Decision

The Buildings tab is the only source for the real game's buildings in the default company (Claude chose "the only source" over removing it, since the build ports the game's buildings from this page):

- one new table, `BLD` (between `// BLD-START` and `// BLD-END`), holds each building's group, Jobs (name, skill, max slots), what Build gives, the tier it opens at and its special upgrades, the Prestige bonus and a note;
- its goods come from `PLAN`, its need goods and Quarters' pools from `DEFAULT.needs`, its toggles from `DEFAULT.toggles`, its building materials from `DEFAULT.materials`: nothing is typed twice, so the Buildings and Chains tabs cannot disagree;
- it carries every ruling: the Common Room's one Entertainer (point 532); the Dormitory's Maid on Athletics serving Quarters (points 531-542); the Brewery, Scriptorium and Atelier (points 553, 558-562); the Librarian; the Trafficker on Leadership (point 561); every production building open at T1 but the Laboratory at T3 (points 526, 547, 548); research opening with any Prestige building (point 557); the Colosseum's 1 Gladiator (D-1134); the Armory's bonus from the relics in the mercs' rooms (D-1022);
- a production building's Build gives one T1 good (v5's starting good where it is still T1; the Mine's is stone, the Smithy's iron, the new workshops' juice, parchment and games: Claude's picks); every other good is an upgrade at its tier;
- the tab checks itself against the goods, and lists what the build changes from v5: the new buildings and the Jobs that change.

v5's old cards (`BUILDINGS` and the arrays beside it) stay in the page, unshown, only as the data port's input until the goods rework's build; the port's output is unchanged. `base.md`'s buildings table and `prestige.md`'s Prestige table are replaced by a pointer to the tab.

## Consequences

- Any change to a building is made once, in `BLD`, `PLAN` or `DEFAULT`; the design pages point there.
- The build ports `BLD`, `PLAN` and `DEFAULT` into `ledger.json` and retires the v5 arrays.
- The page's stray closing tags, which had pushed the Buildings and Chains tabs outside the page's margin, are fixed.
