---
id: D-0491
title: Each building has its own upgrade tree with roleplaying names; the Effectiveness node is gone and effectiveness is a gold-only repeatable branch
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0453 and D-0462 built the Research screen as one outline with per-good endless gold-only output boosts (the gold sink) beside tier steps and a separate Prestige-costing "Effectiveness" node per building. In the playtest (2026-11-09) the designer found it confusing and badly worded.

## Decision

Status: ACCEPTED 2026-11-09 (the designer's own rulings, verbatim below). Claude's readings are marked.

### Designer rulings, verbatim (in order)

> Upgrades: effectiveness should be gone. Each building should have its own UPGRADE TREE ala rimworld / loop hero upgrade tree. For example, mess hall has several branches, e.g., one branch is for upgrading its effectivenss (which only costs gold and is repeatable), one branch is for upgrading into Tier 2 (but dont name it as TIERS, tahts a "behidn the scene". give roleplaying names, for example, in bathouse the ugprde can be a Sauna or something). The work yard is good. there ware many weird wordings like "seed 3 water" wtf is that? pls revamp the upgrade menu its pretty bad? make it gamey.

> also i still see effectiveness upgrades? isnt that the GOLD SINK?

### The design (Claude's reading of the rulings)

1. **The standalone "Effectiveness" node and the tier-1 effectiveness upgrade are gone** (D-0300 "Tiers 1-4 are effectiveness steps", D-0302's +5% node).
2. **Each building has its own upgrade tree** (RimWorld / Loop Hero style), with branches. The Mess Hall's example: one branch raises effectiveness, costs gold only and is repeatable (this takes over D-0453's endless per-good boosts as the gold sink); one branch is the step up to the next tier.
3. **A tier is a "behind the scenes" number:** the player never sees "Tier 2/3/4". Each step has a roleplaying name that says what it is in the fiction (the Bathhouse's step is a Sauna). Claude writes a name and a one-line effect for every building's steps, as fixed data.
4. **The Work Yard's current layout is the model** ("The work yard is good").
5. **Plain, gamey wording everywhere on the screen:** no engine jargon ("seed 3 water" and the like); every node says what it does as data (D-0467), in game terms, with icons.
6. The screen is rebuilt on this (it replaces D-0462's outline where they differ). A Prestige-limited step stays Prestige-limited as D-0453 ruled; only effectiveness is gold-only and repeatable.

## Consequences

- Pages touched when built: base.md (tiers, effectiveness, upgrades), prestige.md (research costs), the Research screen in both UIs, the ledger's building data (step names and effects), the auto-player's buy habits, the bench's research columns.
- Balance: the +5% node and the tier-step effectiveness fold into the gold branch and the steps; a balance pass follows.
- Open holes (Claude's leans): a step's roleplaying names for all 39 buildings (Claude writes them, the designer reviews in play); how many branches a building has (lean: two to three, the gold effectiveness branch, the step-up chain, and the building's special upgrades).

## Options considered

- Keep Effectiveness beside the boosts: rejected by the designer.

### Later the same day (designer, verbatim)

> many places are not gamified but most crucially the research screen. pls check civilization research screen, rimworld, etc. the one you have right now is not readable at all and confuses the heck out of me

Claude's reading: the Research screen is rebuilt as a game screen modelled on real references (Civilization's tech tree, RimWorld's research tab and the like), not a table of costs. Other screens follow the gamified principle after it; Research goes first. A games survey with screenshots-in-words comes before the design (Research depth rule).
