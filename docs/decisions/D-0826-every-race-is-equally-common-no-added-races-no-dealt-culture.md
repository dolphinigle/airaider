---
id: D-0826
title: Every race is equally common (humans 4 in 9); no Demonkin or Celestial; no dealt culture; attribute shifts are Claude's call
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The human races page (D-0818 to D-0825) left four questions open with the designer: attribute shifts for the four, how common they are, added races (Demonkin for the Gothic Style, Celestial for Classical), and dealing each character one culture in place of the umbrella mask. The designer, 2026-11-16, verbatim:

> (1) no dont add demonkin/celestial. (2) how common: they should make humans more common in general, i think all of them are equally common. (3) attribute shifts should be up to u. (4) dealt culture doesnt matter, the culture thing is for lore reason / concept reason for images etc. in game its dealt as western human anyways (and others).

## Decision

1. **No added races.** Demonkin and Celestial are not added; the nine races stand (four human races, wolfkin, catfolk, elf, dragonkin, orc). The Gothic and Classical Styles stay linked to no race.
2. **Every race is equally common.** Each of the nine is dealt as often as any other (`P.roster.raceWeight` 1 each), so humans are 4 in 9 recruits (they were 1 in 6). The weight table stays so the balancer can move it.
3. **Attribute shifts for the four are Claude's call** (D-0827).
4. **No dealt culture.** The game deals a race ("Western human"); the cultures inside a race's look are lore and a concept for the art, not something the engine deals per character. The umbrella mask of D-0824 and D-0825 stays as the one word the AI is given.

## Consequences

- The same weights drive a ticket's race lean and a Captive buyer's race ask: a Northern human is asked as often as an orc.
- More recruits show the human art sheets until the art session makes a set per human race (`docs/design/human-races.md`).
- More recruits fall in the Beast form group of fight styles (the humans, elf, orc: 6 in 9, was 3 in 6) and fewer in Natural weapons (3 in 9).
- The nine linked Styles are each wanted alike by rooms; Gothic and Classical only through the random half of a room's Style want.
- The dice order changes: a new game is needed.
