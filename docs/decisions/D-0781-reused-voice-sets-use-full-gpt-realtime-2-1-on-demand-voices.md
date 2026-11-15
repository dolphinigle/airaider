---
id: D-0781
title: Reused voice sets use full gpt-realtime-2.1; on-demand voices use gpt-realtime-2.1-mini
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0291, E-0293]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0761 has two voice options: A, pre-made sets per archetype and gender (251 sets, recorded once and reused by every merc of that archetype), and B, a voice generated for each hired merc in the online AI version. E-0291 measured the two realtime models: full gpt-realtime-2.1 performs with more range (ash's men 98 to 218 Hz against mini's 95 to 185; coral's women 166 to 358 Hz against 190 to 324) at about 3.5 times the price (about $0.035 a set against $0.014). The plan page for option A (https://claude.ai/artifact/NHFEaZt8hZ1rMs4Bmv5uL7) priced both.

## Decision

The designer (verbatim): "just note: we want to use the cheaper one (mini) for on-demand generation later. were using the full for the ones we REUSE."

- Sets that are recorded once and reused (option A's 251 sets, used by the prototype and the offline version): full `gpt-realtime-2.1`.
- Voices generated on demand in the game (option B, later, the online AI version): `gpt-realtime-2.1-mini`.

## Consequences

E-0293's run uses the full model (`RT_MODEL=gpt-realtime-2.1`, about $11 with second takes). When on-demand voices are built, they call mini with the same set format, direction and cues; the mini price (about $0.014 a set) is the one to budget per hire.
