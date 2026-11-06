---
id: D-0405
title: Contracts Office board (Supply, Merc loan, Relic buyer), a separate Crafting desk, and teacher/student training slots
status: accepted          # proposed | accepted | rejected | superseded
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

## Designer answers (2026-11-06), verbatim

First round:

> (1) why do you recommend that? (2) the aim training skill should be fixed, see the thrall training rework. (3) yes order and loans ask for base skill level. (4) lesson trainer trains skills up to the trainer's level. (5) balancing part later, first lets get the concepts up first

Second round:

> just note that craft is kidna "separate", it should be in its own ui and everything. not part of requests board i think. (2) no thats wrong. what i meant is the thrall design wanted to rework how trainig pit/training gournds work so that we have a teacher and student slot. pls find. related to (4).

Claude: the needs-goods-off-the-board recommendation was wrong (D-0389 section 6 and D-0391 rule 4 keep goods orders), so Supply stays. The "fixed program" reading of (2) was wrong. The teacher and student slot design is in D-0385 (designer quote: "the amount traind should depend on the trainer. New trainer slot unlocks new 'student' slot that gets trained. Each trainer trains 1-2 captives (dependng on upgrades)") and D-0386 "Trainer/student workpoints".

## Decision (accepted 2026-11-06)

1. **Contracts Office board:** three offers a week, random from three kinds. **Supply** (deliver named home stock; quoted gold above value, below the Market's buy price; finite demand). **Merc loan** (a merc with the named BASE skill, whole week, fixed fee plus skill XP). **Relic buyer** (permanent transfer, fixed price above floor). Mostly unfillable is fine if one is fillable. Cut for now: thrall loans, prisoner orders, competitions, variable relic prices. Needs goods never sell on the Market (D-0301).
2. **Crafting desk (designer: craft is separate, its own UI):** a separate screen with tabs for Pieces, Goods and Inspirations (a tab appears when its first workshop is built). It holds D-0403 whole: the week's 3 to 4 client requests, the Materials shelf grouped by element, the bench with Suggest a set, and reroll. The Contracts Office never lists crafts. Crafters are the group's workshop workers; the Job's skill is the skill tested; labour a week = their total work points, one craft each, in place of the Job's usual good. Hardest request by the best BASE skill among them (sketch: Tier I from 1, II from 4, III from 7). Materials from Market and quest drops; buying is the gold sink.
3. **Orders and loans ask for BASE skill level (designer).**
4. **Training Ground rework (designer: teacher and student slots; D-0385/D-0386):** trainer slots with attached student places; a staffed trainer opens one student place, an upgrade makes it two; no student place without a staffed trainer; each student explicitly assigned to one trainer. The student picks a skill they already hold and a target BASE level; progress builds over weeks. **A trainer teaches a skill only up to the trainer's own BASE level in it (designer, replaces D-0386's "no requirement that the teacher holds the skill").** Pace and amount from the trainer's work points (coaching skill as shipped; placeholder 30 XP per WP a week, balance later). The trainer's week is teaching (no quest, loan or other job); the student's home job is saved but idle; no self or cyclic teaching; paused or blocked programs charge nothing. D-0390 one-level overflow, soft star caps and Morale support apply; merc students also earn permitted character XP (D-0389).
5. **Consequence to confirm:** training spreads skills but cannot raise the top of a skill; the top rises by working (10 XP a week) or hiring.
6. **Balance later**; no numbers are set.

Page and calculator: https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS

## Consequences

If accepted: design/requests.md becomes the Contracts Office board (Supply, Merc loan, Relic buyer); design/crafting.md gains the Crafting desk, labour and tier gate; design/training.md becomes the trainer-row spec with the trainer-level cap; base.md gains the Contracts Office and Training Ground trainer slots. Build slices: A Crafting desk (Pieces tab); B Contracts Office and the Week Plan view; C Training Ground rework; then Goods and Inspirations as data, balance and your playtest.

## Open

Resolved by the designer ("for the 'i assumed' its up to u"): the student picks the skill, from skills both hold, up to the trainer's level. The Broker job at the Contracts Office. Materials beyond Market and drops.

## Acceptance (2026-11-06), verbatim

> yes that consequence is correct. for the "i assumed" its up to u. ok next

The consequence (training spreads a skill but cannot raise the top of it) is confirmed. The skill-pick question is left to Claude: the student picks. Read as acceptance of D-0405 as drawn; the Broker job and Materials beyond Market and drops stay open details for Claude.
