---
id: D-0477
title: "A War Room star is the richer quest: budget +40% a star, foes x1.05 a star, drop half-stars +30% / +15% a star, star odds 20% a tier step"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0136, E-0138, E-0139]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

BT-009 (designer: "both speccing to one and ignoring the rest and speccing a little into evertyhing should work ... we want to make gold feels valuable by having clear sinks") and D-0426 item 6 (quest rewards exciting). E-0134/E-0136: the all-in quest player earned 683 quest gold a week against spread's 728, because each War Room star hardened every card's foes x1.1 on HP and damage (about half a quest level) for +15% budget, so its hard cards fell under its 60% take line and it took easy cards 41-52% of the time late. E-0132: quest tickets were 94-98% plain 1★ in every band; the drop roll's only rise over the game is the quest star (`P.quest.dropHalfStar`), which added +10% half-star odds a star. quests.md: "Board quality means a richer board: higher level, star and budgets". Balancer numbers, not a rule.

## Decision

In `P.quest`: `budgetPerStar` 0.15 to 0.4 (a 2★ quest pays 1.4x, a 3★ 1.8x), `starFoeFactor` 1.1 to 1.05 (a star is about a quarter level of risk), `dropHalfStar` { base 0.25, perStar 0.1 to 0.3, second 0.05 to 0.15 }, `warRoomStarPerTier` 0.15 to 0.2. design/balance.md and design/quests.md carry the numbers.

## Consequences

E-0139 (seeds 1-8 x 120 against E-0135; profiles seeds 1-4): the normal player keeps its rungs (sum 328 against 329, median 40 against 41; seed 1 40 to 35, seed 3 41 to 46), quest gold 751 to 799 a week, idle gold 2%, deaths 18 to 16, starting roster alive 13 to 15 of 24, dismissals 12.4 to 9 a run, Skill Star-ups 179 to 239; a 2★ quest pays 1,338 against a 1★'s 684 on the mean; tickets 1.5★+ late 3% to 14%, 2★+ 0% to 4%. Speccing into quests now out-earns spreading (938 against 837 quest gold a week on seeds 1-4) for level rungs (163 against 167), and its currency line passes on 4 of 4; the requests player (no War Room stars) reaches 167 rungs on 773 quest gold and 48 office gold a week. The War Room's tier steps become a gold sink with a visible payoff (richer cards). Costs: the quest profile's deaths 3.1 per 100 weeks (spread 1.7) and idle gold 4% (spread 2%). The currency line still fails on seed 1 (gold 69% normal, 61% requests); that stays the designer's open question on the 60% line. The rise of ticket stars stays small (4-7% 2★+ late): the drop roll has no game-stage term, so a bigger rise is a designer question (NOW.md).
