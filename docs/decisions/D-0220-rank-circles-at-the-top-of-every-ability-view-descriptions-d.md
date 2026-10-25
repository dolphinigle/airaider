---
id: D-0220
title: Rank circles at the top of every ability view; descriptions drop the ranks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0018]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing v4 (2026-10-25): "pls look at darkest dungeon ui for mercs -- the abilities in particular. the rank circles should be at top i think and in the ui. ALSO, no need to repeat the ranks etc in the desc, the ui circles should be enougb".

## Decision

Everything in D-0212 → D-0214 stands, plus:
- **Every ability view shows its ranks as circles, Darkest Dungeon style, at the top** (under the name): the fight tooltip, the details panel, the merc sheet, recruit sheets, skill-pick cards and level-up reveals. Four circles for the user's line (gold where it works from), four for the targets (red foe ranks, green ally ranks), joined by a line when the card hits them all. A support card shows two rows: its support and the attack it brings.
- **Descriptions in the GUI leave the ranks out**; they keep only what the circles can't show (two neighbours, splash, the weakest foe, next to you).
- The fight buttons' small rank circles move to the top of the button.

Working (Claude): the text UI has no circles, so the CLI keeps the ranks in words (text-UI parity).

## Consequences

- The details panel drops its Ranks row; its summary is the rank-free version.
