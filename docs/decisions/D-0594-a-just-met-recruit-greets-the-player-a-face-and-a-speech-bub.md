---
id: D-0594
title: A just-met recruit greets the player: a face and a speech bubble on its card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Stranger just met (a recruit or a captive from a ticket) waits on the Unknowns screen as a card: the splash art, name, star, icons, attributes, and Hire / Keep / Sell / Let go. It says nothing. The recruit AI call already writes the unit's name, persona, speech tone, two everyday remarks and bio (D-0339, D-0358, D-0361). The designer, 2026-11-14, playtest feedback, verbatim:

> the "just met" screen should have a [face] < dialogue greetings from the new recruits.

> the greetings can include things like, eg tsundere can say like "its' not like i want to join you or anything! but you saved me so..."

## Decision

(designer) **A just-met recruit greets the player on its card: its face with a speech bubble. The greeting shows its personality, as a tsundere's "it's not like I want to join you or anything! But you saved me, so..."**

The details are Claude's (build); the designer may overrule any of them, and the greeting's tone is the designer's to judge from samples:

- **The greeting is one more field of the recruit AI call** (`greeting`): the unit's first words to the player on meeting, in its speech tone, showing its personality traits, and it may nod to how it was met (the call's `found`). One or two short sentences. A captive's greeting is a captive's (defiant, pleading, sullen by its traits). No new call; the same reject-never-rewrite check as other spoken lines, with its own word cap.
- **With the AI off, or until the reply lands:** a stock greeting by hash from a small table, picked by the unit's most telling personality trait where the table has one, else a plain line; captives have their own lines.
- **On the card:** the face (not the splash, which stays) with the bubble beside it, its tail at the face, at the top of the card's body. The text UI prints the same line in quotes under the unit's name.
- Flavor only (D-0467): the greeting states no fact the card does not show as data.
- The greeting is kept on the unit, so the hired merc's card can show it later if wanted (not built).

## Consequences

- The recruit prompt changes by one line and one field; its rendered prompt is checked by a zero-context reader, and a round of sample greetings goes to the designer for tone before it is called done.
- No rule change and no random draw (the stock line is hashed): typecheck, the AI and prompt tests, one GUI look; no golden, no bench.
