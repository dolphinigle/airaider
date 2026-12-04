---
id: E-0449
title: relic rework: audit, games survey and a proposal
date: 2026-12-04
status: running
type: research
question: How should relics work so a player knows what a relic does on the merc it goes to, with less RNG, and what should a relic be for?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, after the rebalance (D-1103 point 984): "ok i think relic needs to be reworked, right now its very annoying. too much rng, not enough information shown. like i assign relic A to merc B and i have no idea what it does." Then: "pls figure out, resarch others, then propose".

Today a relic stacks many random layers (Type and subtype, 1-2 found qualities with stars, a Skill quality with stars, its star, its Value stars, the unit's wanted Type at half effect) and its effects scatter over a skill's working level, fight damage, an Attribute, Morale and Prestige, summed in the Relic menu as an abstract power number. On paper it carries 5 / 20 / 45% of the Effectiveness at Lv 11 / 16 / 21 (R17, R72).

What would change our minds: if the games survey shows that players like layered random item stats when the screen previews them well, the fix is the screen, not the rules. If it shows clear one-effect items with choice beat random stats in games like ours, the rules change too.

## Setup

Three Opus agents (2026-12-04), commit ebd92164c: an audit of today's relic rules and Relic menu (code and screenshots; the screenshots read by Haiku only), and two games surveys (roguelike and tactics item systems; management and squad games). Notes in `notes/`; the games list in `docs/reference/relic-and-trinket-games.md`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
