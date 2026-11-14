---
id: D-0590
title: End-of-week screen: the new gold amount leads, one dialogue section with bigger faces and the reason beside each line
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The end-of-week screen (the Report) shows the gold tile as the week's change in large type with the new amount small under it. It has two dialogue places: a stock comment in a small bubble under 2-3 faces of "XP this week" (D-0540), and the AI's speech bubbles with small faces further down (D-0320). The designer, 2026-11-14, playtest feedback, verbatim:

> pls refine the end of week screen. In particular for gold, should indicate whats the New gold amount clearly. For the comments, should have bigger faces. remove the comment under XP, instead put it on the bigger faces, so we have only one section of dialogues. It should have a small text on the right indicating why they said that, if any.

## Decision

(designer) **The gold tile shows the new gold amount clearly. There is one dialogue section, with bigger faces; the comment under XP moves there; each line has a small text on the right saying why it was said, if any.**

The details are Claude's (UI build); the designer may overrule any of them:

- **Gold tile:** the new amount is the large number, the week's change a signed chip beside it (green up, red down), as the Prestige tile already reads; "was N" small under it. The parts stay in the tip.
- **One dialogue section** under the XP strip: a row per speaker with a large face (the mood by what the line is about), the name and the line in a bubble, and the reason small and muted at the bubble's right edge.
- **Which lines:** the AI's lines when they have arrived (2-3 speakers, D-0320), else the stock comments (2-3 units, D-0540). The two were picked for the same reason (the week's most notable units), so they are one section with the stock lines as the fallback; a unit never speaks twice.
- **The reason:** for an AI line, the event the engine dealt the speaker (now stored on the bubble: "worked at the Farm, making grain"); for a stock line, its `about` in words with the week's detail ("levelled up: Lv 4 to 5", "Mining 3 to 4", "won the quest", "idle this week").
- The XP strip keeps faces, XP, bars and level chips, with no speech.

**Also, the same playtest (designer, 2026-11-14, verbatim):**

> so for prestige we have at top bar a nice triangle for indicating up/down right? missing in morale? also best for morale is like x -> y

(designer) **Morale shows its change as "x → y".** Claude's build: the top bar's Morale reads "now → after this week" while the week is still ahead (the same projection its gauge's ghost already drew), the after value green when it rises and red when it falls, one number when the two match; the end-of-week Morale and Terror tiles read "last week → now". It is the form a unit's Morale already uses (D-0542).

## Consequences

- A stock line can be replaced by the AI's lines a moment after the screen opens, sometimes with other speakers (the Reward screen's comments behave the same way).
- UI-only apart from one stored field (`about` on a report bubble): typecheck and the affected tests, no golden, no bench.
