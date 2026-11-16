---
id: D-0798
title: The game says the Smithy is the relic forge, and guides the player when it opens
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The relic forge (D-0427) opens when the Smithy is built. The Smithy's research node reads "Forging · metal at T3" and nothing else tells the player that relics are made there, or that relic slots exist and how they open. The designer played to the late game without knowing it and took the forge for dropped. 2026-11-16, verbatim:

> ok so the issue is i had no idea smithy even forges relic. ALSO, relic slots are unlocked starting from what tier?

> it should guide when the relic crafting unlocks

How the slots open today (answered in chat): every merc's equipped slot is open from the start; the room slots open with the Dormitory's tier-2 upgrade "Room relics", the cell slots with the Captive Quarters' tier-2 "Cell relics"; the building slots open together with the one "Relic slots" research (Production tab, offered once any building reaches tier 2).

## Decision

The game guides the player when relic forging unlocks (designer). The fitting is Claude's, UI and wording only, no rule or number:

1. **The Smithy says what it is, before it is built.** Its research node and building card name the relic forge in plain words (for example "Relic forge: Materials become relics · metal at T3"), in both UIs.
2. **A notice when the Smithy is built**, using the notice the game already has for a first-time unlock (a popup in the web UI, a block in the text UI): the relic forge is open; a Material has arrived with it (D-0797); forge it at the Smithy by picking a Type; a button or command goes to the forge.
3. **The notice and the forge's reveal say where a relic goes**: the slots open now (every merc's equipped slot) and what opens the others, each named with its place (Dormitory tier 2 "Room relics", the "Relic slots" research, Captive Quarters tier 2 "Cell relics"). A fact the player needs is written on the screen, not in a hover (D-0637).
4. **A held Material points at the forge** wherever it is listed (the text UI does; the web UI's Stock and Unknowns lists do the same).

## Consequences

- Built with D-0795 and D-0797 by one builder. No engine rule moves; the wording lives where both UIs read it.
- Not decided: whether relic slots should open earlier or be signposted on the merc card when empty; raised only if the designer asks after playing.
