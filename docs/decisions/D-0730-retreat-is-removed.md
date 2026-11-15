---
id: D-0730
title: Retreat is removed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

During a quest run the player could Retreat. With the preload (D-0720, D-0721) a Retreat is the one thing that makes the watched week differ from the week played ahead on the copy, so it throws the prepared week away. Asked whether the next board should then be prepared at the Retreat, and whether week 1's board should wait for its AI cards, the designer, 2026-11-15, verbatim: "remove retreat. its not working anyways. (2) no problem with week 1 from start"

## Decision

Retreat is removed from the game: the command, its button in both UIs, the auto-player's use of it, and every rule that only it fed. A quest that is sent is played to its end.

Week 1's board stays as it is: on screen from the start, the engine's own twists and checks, the AI's answer writing names and text only.

## Consequences

- Once the week is ended, everything the player watches is fixed; the prepared week is thrown away only if its check key fails (which should now not happen in play).
- Anything that existed to soften a Retreat (a partial reward, a morale or injury rule on retreating) goes with it; the builder lists what it deleted.
