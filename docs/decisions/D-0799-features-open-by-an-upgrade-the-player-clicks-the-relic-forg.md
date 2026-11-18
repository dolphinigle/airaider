---
id: D-0799
title: Features open by an upgrade the player clicks: the relic forge, the Infirmary's beds, the equipped relic slot
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0797, D-0798]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Told how the relic slots open today (every merc's equipped slot from the start; the forge the moment the Smithy is built, D-0427, D-0431) and that the forge would get a notice (D-0798), the designer ruled, 2026-11-16, verbatim:

> merc relic slot should not open from start since its unlikely theyll get any relics at start. instaed, it should open with the prestige one that gives free relic. the game should explicitly have an upgrade for smithy that llows it to forge relics then. similiary infirmary should not heal by default, it should be a tier 1 upgrade (cheap). this is a gudiing pricinple of this game: clicking stuff to unlock features is fun

## Decision

**Guiding principle (designer): clicking stuff to unlock features is fun.** A feature arrives as an upgrade the player buys and sees named, not silently with a build or from the first week. New features are designed this way from now on; the three below are the ones named.

1. **The mercs' equipped relic slot opens with the Prestige rung that pays the free relic** (designer): the first prize rung of the ladder (`P.prestige` prizes, the relic first). Before it the slot is not shown as usable; the rung's line says it opens the slot. Claude's fitting: that prize relic is dealt a Type some merc's equipped slot asks for, so the first relic has a place to go.
2. **The relic forge is an upgrade of the Smithy** (designer), named for what it does ("Relic forge"). Claude's fitting: a tier-1 upgrade, on offer as soon as the Smithy stands, at the tier-1 upgrade price. The forge is open when it is bought (`forgeOpen`), so Materials drop only from then (D-0426's unlock gate, unchanged in kind). **This amends D-0797 and D-0798:** the guaranteed first Material arrives, and the forge's notice shows, when this upgrade is bought, not when the Smithy is built; the Smithy's node and card say the forge is an upgrade it offers.
3. **The Infirmary does not heal by default: its Patient beds are a tier-1 upgrade, cheap** (designer). Built, the Infirmary has its Doctor serving Medicine; the upgrade (Claude's name: "Patient beds") opens the beds. Its price is the tier-1 upgrade price or less; the balancer may cheapen it.

Both UIs show each upgrade and what it opens. The auto-player buys the forge upgrade as it used to want the Smithy for the forge, and the beds upgrade early (it uses the beds).

## Consequences

- D-0431's "every merc's equipped slot is open" is replaced by point 1; D-0427's "the forge stands once the Smithy is built" by point 2; D-0671's beds-with-the-build by point 3.
- The dice order may move (the ladder's prize deal, the Material's arrival): the reference run is re-based; a new game is needed.
- Built by the builder of D-0795, D-0797 and D-0798; the one bench after it covers injuries and deaths (beds later) and relics forged.
- Not swept: other features that arrive silently with a build. They are moved to upgrades when the designer names them or a new feature is designed.
