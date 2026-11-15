---
id: D-0721
title: Preload in v5: the next week is prepared on the foresee copy at End week; facts freeze when shown
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0720 (designer) sets the preload rule and asks for it in v5: "us hould implement the preload thing in v5." A trace of the code (2026-11-15) found: next week's events, board, Inn ticket, Market and contracts are made when the player leaves the report; each quest's AI call fires then and picks game facts (twists, check skills, the Unknown family's weak / resist pair) that the win ring is simulated from, so the shown odds move when it lands, up to the End week click; the quest run is already played in full on a hidden copy at departure (`foresee`); a recruit is created, and its AI calls asked, at the reveal click.

The designer's premise ("the thing yo watch at end of week are all predetermined") holds except for a Retreat and the Reward screen's choices.

## Decision

How v5 fits it, in [docs/design/preload.md](../design/preload.md):

1. **The next week is prepared at the End week click.** The copy that already plays the quest is carried on through the week's resolution and the next week's start; what it made (events, board, Inn ticket, Market, contracts) is kept hidden in the real state as the prepared week, its AI calls are asked at once, and leaving the report adopts it. A Retreat throws it away (the next week is then made at the report, as before). Reward-screen hires do not (a one-week lag in how the board is scaled).
2. **Facts freeze when a thing is shown.** An AI answer sets game facts only on content not yet shown; after that it writes names and text only. Leaving the report waits a few seconds for the prepared quests' answers.
3. **A ticket's recruit is rolled when the ticket comes into being,** hidden, its AI calls asked then; the click reveals.

Alternatives not taken: making the AI's picks flavor-only (it would end the odds moving with one line, but takes away the AI's choice of twist, which the designer asked for in D-0310); giving every system its own random stream so the next week could be rebuilt identically (more machinery than adopting the copy's result); preparing only at the run's end (simpler, but wastes the watch, which the designer named as the time to use).

## Consequences

- The dice order changes: golden re-based, new game.
- No balance number moves; no bench (one bench at the end, the designer's word).
- For the real game this is redone from scratch (D-0720); the copy-and-adopt fitting is the prototype's.
