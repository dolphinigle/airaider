---
id: D-0263
title: "Recruit tickets have a level; the recruit joins at Lv 1 with the XP to reach it"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0133]      # partial: a recruit ticket's value gains a level factor
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Recruits join at Lv 1 (D-0163); only material tickets have a level. D-0252 already ruled that a recruit at a higher level starts at Lv 1 with banked XP. The designer, 2026-10-26: "recruit tickets should have levels too same as materials, give merc of 'enough xp to reach that level' so you still have to training hall them." · "for the reward value calc, tickets with higher level is ofc more valuable but star is till the main value dirver."

## Decision

Everything in D-0133 and D-0163 stands except:

- **A recruit ticket has a level, set like a material ticket's:** a quest's ticket at the quest's level; the Merchant's at the roster's median level, capped by the tier (D-0242); the free first ticket at Lv 1.
- **The recruit joins at Lv 1 with the XP to reach that level**; each level up is bought and picked at the Training Hall (D-0252, D-0253).
- **Value: the star stays the main driver.** Working (Claude): R(s, L) = 20 × 1.3^(2(s−1)) × (1 + 0.1 (L − 1)), so a Lv 10 ticket is worth about one star more; material values keep their steeper level factor (0.25 a level).
- Working (Claude): the hire price is unchanged (0.25 P(median roster level) on the star curve); the Training Hall's fees pay for the levels.

## Consequences

- Higher-level quests drop recruits who can catch up, at the Training Hall's price; the player still makes every level's stat pick.
- Ticket labels and the pull line show the level ("with the XP for Lv 4").
