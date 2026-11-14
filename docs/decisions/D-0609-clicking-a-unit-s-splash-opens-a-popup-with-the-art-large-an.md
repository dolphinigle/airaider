---
id: D-0609
title: Clicking a unit's splash opens a popup with the art large and the unit card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A unit's splash art shows small on its cards (the merc card, a just-met card, the reward and report spots). The art is full-body and drawn large (the game ships on Steam at full resolution); nothing shows it large. The designer, 2026-11-14, playtest feedback, verbatim:

> clicking a unit image splash should open a popup that zooms there / the unit card

## Decision

(designer) **Clicking a unit's splash image opens a popup that zooms on the art, with the unit card.**

Claude's build, the designer may overrule:

- Wherever a unit's splash is drawn (the merc card, a just-met card, the roster's and the reward's splashes), a click opens one popup: the art large at the left (as tall as the screen allows, the full body), the unit's card at the right (the same card the game shows for that unit: its level, star, class, skills, traits, Morale). On a phone the art is on top and the card under it.
- It closes on a click outside, its close button or Escape. It is display only; the card's own buttons (hire, level up) stay on the screens that own them.
- Faces (the small square portraits) keep what they do now.

## Consequences

- UI-only: typecheck and one GUI look, no golden, no bench.
