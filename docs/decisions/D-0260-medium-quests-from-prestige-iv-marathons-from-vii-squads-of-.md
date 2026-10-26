---
id: D-0260
title: "Medium quests from Prestige IV, Marathons from VII; squads of 4 stay at II"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0236, D-0249, D-0163]   # partial: D-0236's Medium and Long with squads of 4 at II; D-0249's board of three lengths for squads of 4; D-0163's Tier IV deed
superseded-by: D-0271          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Squads of 4 at Prestige II bring the Medium and Marathon quests with them (D-0236, D-0245 → D-0249), and the sim wins Medium from Lv 4 and the Marathon under 10% (E-0021). NOW item 17 asked: Short-only until II or III? The designer, 2026-10-26: "marathon and medium quests hould only begin appearing at higher prestiges." Asked which tiers, they first took Medium III and Marathon V, then: "meaybe medium at prestige 4, marathon at 7". Squads of 4 stay at II (designer).

## Decision

Everything in D-0236, D-0249 and D-0163 stands except:

- **Medium quests appear from Prestige IV; Marathons from Prestige VII.** Squads of 4 still come at II.
- Working (Claude): a squad-of-4 board still deals the three lengths of D-0249, and **a length not yet open is dealt as a Short**: II–III three Shorts, IV–VI Short, Short and Medium, VII on Short, Medium and Marathon.
- Working (Claude): **Tier IV's deed becomes "win a 3★ quest"** (3★ quests open at III), since a Medium can't be won before IV. The deed quests for V–X use the longest open length that ends in a boss (Medium from Lv 4 has one, D-0249), so V and VI are met on a Medium.

## Consequences

- Answers NOW item 17. II–III teach the bigger squad on Shorts; the hard lengths come once the company is stronger.
- design/base.md and design/quests.md follow; the board and the deed quests read the tier.
