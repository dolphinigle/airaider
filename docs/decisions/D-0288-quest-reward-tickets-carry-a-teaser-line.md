---
id: D-0288
title: Quest reward tickets carry a teaser line
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-28), an idea only, not built: "tickets / quest rewards should have the ticket text written on it so players can get a preview of it even before they go. for example \"a doctor captured by cultists\" etc". Today a quest shows its tickets only by kind and star (quests.md), so the reward does not pull the player toward one quest over another.

## Decision

Idea, not ruled for building:
- A ticket offered as a quest reward carries a short line of text, written when the quest is made and shown on the board before the player takes the quest: "a doctor captured by cultists".
- The line is a promise: the recruit (or material) the ticket gives matches it, so whatever it names (the skill, the race, the class) is fixed when the quest is made.
- The line can tie into the quest's story: the doctor is freed at the node that holds the ticket.

## Consequences

- The board gains a reason to pick a quest: the merc the squad needs.
- The pull keeps its star roll and ladder (D-0274), but what the line names stops being random.
- One more short AI text on quest creation (D-0278: short and simple), or an engine template from the recruit's skills.
- Open: whether material tickets get lines too ("a dwarven anvil"); how much the line reveals (a skill, or only a hint).

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): closed with v4 by D-0290; no v5 decision brought it back.
