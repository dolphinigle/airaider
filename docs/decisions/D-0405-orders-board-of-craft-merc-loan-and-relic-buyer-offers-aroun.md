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

## Designer answers to the first proposal (2026-11-06), verbatim

> (1) why do you recommend that? (2) the aim training skill should be fixed, see the thrall training rework. (3) yes order and loans ask for base skill level. (4) lesson trainer trains skills up to the trainer's level. (5) balancing part later, first lets get the concepts up first

Claude's answer to (1): the recommendation to keep needs goods off the board was wrong, because D-0389 section 6 and D-0391 rule 4 already say home production earns through finite goods orders. Reversed below. Reading of (2), not confirmed: a program fixes one skill and a target BASE level until finished (the D-0389/D-0386 course shape), no free-drifting drill.

## Decision (proposed; the designer has not formally accepted)

1. **Board:** Contracts Office, four offers a week, random from four kinds. **Craft** (bench; Materials supplied, 1 labour, pay rises with Craftsmanship, +25% bonus). **Supply** (deliver named stock made at home; quoted gold above the good's value, below the Market's buy price; finite demand; D-0389/D-0391). **Merc loan** (a merc with the named BASE skill, whole week, fixed fee plus skill XP). **Relic buyer** (permanent transfer, fixed price above floor). Mostly unfillable is fine if one is fillable (D-0403). Cut for now: thrall loans, prisoner orders, competitions, variable relic prices. Needs goods still never sell on the Market (D-0301).
2. **Crafters and labour:** the group's workshops are the bench; the Job's skill is the skill tested. Labour a week = total work points of that group's workers (one craft each); a craft uses the worker's week instead of the Job's usual good. **Orders and loans ask for BASE skill level (designer).** Sketch thresholds: Tier I from skill 1, Tier II (2 elements or a bonus quality) from 4, Tier III (trait ask) from 7, by the best BASE skill among the workers. Picks stay 3 (D-0403).
3. **Supply of Materials:** Market stock and quest drops; buying is the gold sink. Home gatherer yields are a later option.
4. **Training program (Training Ground, no thralls):** the student gets a fixed program: one skill and a target BASE level, until done or cancelled; goal, progress, weeks left and blockers shown. **A trainer teaches a skill only up to the trainer's own BASE level in it (designer).** Pace from trainer output (Leadership as shipped), placeholder 30 XP x output a week (balance later). Seats 1, upgrade 2 (D-0389). Soft star caps, D-0390 one-level overflow, skill never past Morale support, pause with reason, no charge for a zero-work week.
5. **Consequence to confirm:** training spreads skills but cannot raise the top of a skill; the top rises by working (10 XP a week) or hiring. Example: Hob (Doctor 2) learns from Mira (Doctor 4): 80 XP, about 2 weeks at output 2 against about 8 working.
6. **Loans:** fixed fee only; competitions later. **Balance later**; no numbers are set.

Page and calculator: https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS

## Consequences

If accepted: design/requests.md becomes the Contracts Office board (Craft, Supply, Merc loan, Relic buyer), design/training.md becomes the fixed-program spec with the trainer-level cap, base.md gains the Contracts Office and a Broker (Negotiation 1) job. Build slices: A Craft orders on the Pieces bench; B Supply, loans, relic buyers and the Week Plan view; C programs and the XP overflow rule; then Goods and Inspirations as data, balance and your playtest.

## Open

Confirm the reading of "fixed"; the Broker job; Materials beyond Market and drops.
