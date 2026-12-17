---
id: D-1250
title: Combat mercs share six looks per race gender and fighting style with older art kept for later redraw
date: 2026-12-10
status: accepted
decided-by: designer
supersedes: []
amends: [D-1235]
superseded-by:
evidence: [E-0473, E-0483, E-0484]
sources: []
---

## Context

The designer accepted E-0483's pilot and clarified the combat grouping. E-0450 originally provided seven looks per combat skill. E-0473 added three per fighting style, which is fewer than the five to six now requested.

## Decision

The designer, verbatim: "ok all looks good. next: can you suggest how to make token usage more efficient? previous attempt, we ran out of tokens from 100% to 0% after 1000 mercs. ALSO, i relaized you made a dumb mistake: we want combat mercs (eg spirit, etc) to be generated and assigned image per combination of (weapon style, gender, race) instead. Previously you just used general combat right? same like before we want 5-6 images each and the archetypes are mapped to those. pls correct then estimate how many new poses / concepts have to be created and how many images needs to be re-created. for all the preivous merc images that were drawn in the different style, just keep them for now but do remember / mark which ones, later when we have surpplus token we can regenerat ethem."

Combat art is keyed by the fighter's fighting style, race and gender. Archetypes share five to six looks in that group. The designer approved six after reviewing the proposal. Work uses Sol for implementation and Luna for vision. Work-skill grouping follows D-1235.

Preserve every existing source identity and installed image. Track older rendering provenance and later redraw work separately. Keep its useful art available while new concepts await drawing. Estimate missing and deferred draws before starting another production run.

The designer then clarified, verbatim: "pls report first your findings / proposal / etc before you start ofc". The draft implementation was parked for that review and resumed after the approval below.

The designer then approved, verbatim: "six looks is good. remember that not all have to group the same way, e.g., you can have a look that suits chuunibyou most in one etc. vary them. pls check the concept/poser tables for the variation checks etc. we are on Sol btw, astra isnt needed i think. nah just do luna checks one by one. what is reuse completed checks?"

The six looks are mapped by individual visual character and compatible archetype cues. Archetype partitions can vary between style/race/gender groups. Existing concept and pose variation rules apply.

The designer's later QA ruling, verbatim: "or just do the checks for sprite since sprites needs effects and height right" / "but splash/faces dont" / "so the effect / height prompt should, in the same prompt, also do the check, instead of two separate prompts". One Luna call per merc supplies sprite height, effect-placement metadata and sprite quality. Splash and face visual checks are deferred, with original uncut files and exact inputs retained. Deferred checks retain a pending status. Reusing a successful receipt requires the exact same inspected files, relevant metadata and policy.

## Consequences

The corrected table extends the existing three-look groups. Archetype assignments include every eligible archetype and every concept. Runtime selection uses the actual fighting class and tagged style, including Spirit styles and class-specific Unorthodox. Existing art supplies compatible fallbacks. E-0484 records exact counts and recommendations for subscription efficiency.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
