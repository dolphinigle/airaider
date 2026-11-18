---
id: D-0828
title: The nightmare quest is replaced after any attempt, won or lost
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0804]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0804 gave the War Room a standing nightmare quest: "doesnt expire per week and only gets rerolled once you do it or after 4 weeks (so you can semi plan for it)". Claude built "once you do it" as "once it is won": a failed try left the same quest standing, less what the squad brought home. Asked which was meant, the designer, 2026-11-16, verbatim:

> nightmare quest replaced on attempt/win/loss.

## Decision

A nightmare quest is replaced by a new one the week after a squad is sent on it, whether the run is won or lost, or after `P.quest.nightmareWeeks` (4) weeks unsent. This amends D-0804's standing rule; the rest of D-0804 stands (dealt once with its facts fixed and shown, its numbers, the upgrade that opens it).

## Consequences

- The rule that a failed try leaves the quest standing with its reached rewards removed goes away, with its code and its paragraph in `docs/design/quests.md` and `docs/design/preload.md`.
- A nightmare is one try: the player plans for it over up to four weeks and sends once.
- The auto-player's habit of when to send on a nightmare is checked at the next bench (E-0354).
