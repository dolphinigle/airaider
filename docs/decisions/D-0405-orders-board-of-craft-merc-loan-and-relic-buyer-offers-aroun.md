---
id: D-0405
title: Orders board of Craft, Merc loan and Relic buyer offers around the materials bench, with a one-skill Lesson at the Training Ground
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0097, E-0098]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Designer, verbatim: "(2) yup we should do it minus the thrall part, since we dont have it. BTW we shelved thralls but i think we still want to do the training rework from there, schedule the planning for that. i think we should do that together with (2) since its relevant."

D-0403 (accepted) made every request one materials bench. D-0404 shelved the Prisoner/Thrall split, so thrall loans and Prisoner Orders are out. D-0389 section 5 and D-0390 (accepted) still govern training. Core issues: B1 orders compete with people-weeks; B2 the bench has no crafter, labour or skill gate; B3 goods orders no longer exist as a type; B4 Materials need a supply and a price; T1 the shipped Training Ground cannot aim at a skill (it gives character XP and drills battle skills only); T2 nothing yet asks for a skill level.

## Decision (proposed; the designer has not ruled)

1. **Board:** Contracts Office, four offers a week, random from three kinds. **Craft** (bench; Materials supplied, 1 labour, pay rises with Craftsmanship, +25% bonus), **Merc loan** (a merc with the named BASE skill, whole week, fixed fee plus skill XP), **Relic buyer** (permanent transfer, fixed price above floor). Mostly unfillable is fine if one offer is fillable (D-0403). Cut for now: thrall loans, prisoner orders, competitions, variable relic prices. Needs goods (wood, linen, gruel) stay off the board; goods you sell come from the Goods bench (D-0301 unchanged).
2. **Crafters and labour:** the group's workshops are the bench; the Job's skill is the skill tested. Labour a week = total work points of that group's workers (one craft each). A craft uses the worker's week instead of the Job's usual good. **Hardest order = best BASE skill present:** Tier I from 1, Tier II (2 elements or a bonus quality) from 4, Tier III (trait ask) from 7. Picks stay 3 (D-0403).
3. **Supply:** Market stock and quest drops stay the source of Materials; buying them is the gold sink. Home gatherer yields are a later option.
4. **Lesson (Training Ground, no thralls):** a student in a seat picks one known skill; each week trainer output becomes XP in it at a starting 30 x output (working the skill gives 10 a week; shipped trainee rate is 20 x output). Default with no lesson stays today's drill. Seats 1, upgrade 2 (D-0389; shipped is 2). BASE skill is what orders read; soft star caps and D-0390's one-level overflow apply; skill never levels past Morale support; lessons stop and show why; no charge for a zero-work week. Trainer output uses Leadership as shipped; no requirement that the trainer holds the skill in slice 1.
5. **Loans:** fixed fee only; competitions later (D-0390 point 5).

Worked numbers (shipped XP curve, real star caps): skill 1 to 5 is 168 XP = 3 Lesson weeks at output 2 against 17 weeks of working; Alchemy 5 to 7 is 212 XP = about 4 weeks against 22.

Mock and live calculator: https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS

## Consequences

If accepted: design/requests.md becomes the Contracts Office board (Craft, Merc loan, Relic buyer), design/training.md becomes the Lesson spec, base.md gains the Contracts Office and Broker (Negotiation 1) job, and BT-006/BT-008 plus a bench item cover pay and labour. Build slices: A Craft orders on the Pieces bench; B loans, relic buyers and the Week Plan view; C Lessons and the XP overflow rule; then Goods and Inspirations as data, balance, playtest.

## Open questions for the designer

1. Do needs goods stay off the board (recommended yes)? 2. Is the best-skill gate at skill 1/4/7 right (recommended yes; alternative talent stars)? 3. Must a Lesson's trainer hold the skill (recommended no in slice 1)? 4. Fixed-fee loans only for now (recommended yes)?
