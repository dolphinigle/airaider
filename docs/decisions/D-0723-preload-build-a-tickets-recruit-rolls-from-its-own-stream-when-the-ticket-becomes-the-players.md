---
id: D-0723
title: Preload build: a ticket's recruit rolls from the ticket's own stream, when the ticket becomes the player's
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0721 part 3 (designer's D-0720: "including rolling the tickets, it should be done behind the scenes too", "not when the player lcicks rolls") rolls a ticket's recruit when the ticket comes into being and carries the prepared week's recruits "by the ticket's identity". Tickets come into being in many places (a quest's drops when its board is made, the Market's wares, the Inn, events, Prestige prizes), most of which the player never opens: rolling and asking the AI for every one would ask two calls for every unbought ware and every drop of a quest not sent, and would carry a full unit inside every ticket in a state step() clones on every command.

## Decision

1. **The recruit's dice are the ticket's own:** a stream seeded by the game's seed and the ticket's id, and the unit's id is the ticket's number (`m<n>`, a captive `c<n>`). So the recruit is fixed the moment the ticket exists, and is the same whenever it is rolled; s.rng never draws for a recruit (reveal order no longer matters).
2. **It is rolled, kept hidden and its calls asked when the ticket becomes the player's:** when it joins the Unknowns (the Inn, an event, a Prestige prize, a Market buy) or when the squad departs carrying it as a quest drop. The hidden recruit sits in `roster.hidden` by ticket id (the prepared week's in `s.prep.hidden`, merged on adopting); the reveal moves it to the met Strangers. A ticket with no hidden recruit (an old save) is rolled at the reveal from the same stream.
3. **Facts land while hidden:** the recruit and abilities calls set skills, the room's Style, the move, mods and element only while the recruit is hidden; once revealed, names and text only.

## Consequences

- No AI calls for tickets the player never holds; about the same calls a week as before, asked earlier.
- A namesake hired between the roll and the reveal: the revealed recruit takes a fresh stock name.
- A quest drop's call asked at departure expires with that week like every request: it has the run, the Reward and the report to land.
