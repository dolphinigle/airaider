---
id: D-0429
title: Forge build readings (S1): Smithy gate, base-level forger, balance.md gold, draft screen, migration
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Building D-0427 (the relic forge, design/forge.md) in the engine and text UI left details the decision and the page do not fix. These are implementation readings for the build, all numbers placeholders in `v5/src/engine/params.ts` `P.forge` for the balancer (the E-0103 mock's values where it had one).

## Decision

- **Unlock:** the forge stands once the Smithy is built (no worker). Material Unknowns are dealt (quest drops, the Market, a free Unknown, the War Room target) only then; the D-0426 rarity schedule is a later stage. The relic Unknown kind is gone; the other kinds keep their weights.
- **Forger:** the forge reads the highest BASE trained level among the mercs in the Type's skills (forge.md rule 2's table; Doctoring is the ledger's Doctor), as requirements do (mercs.md).
- **Numbers:** cost and spread as in the mock (½★ an off-affinity Type, ½★ a named Skill less ½★ for a leaning, ½★ a star above 1; threshold min(9, round(2 × star − 1)); × (1 + 0.1 a level short); sd 0.35 + 0.1 aimed + 0.04 a level short; floor ½★, cap 5★; Box-Muller from s.rng, half stars). A named Skill's stars cap at the Material's whole star and its level's quality-star cap (D-0299). Gold keeps balance.md's forge cost (30 × (1 + 0.15(L − 1)) × 1.3^(★ − 1)), × 1.5 when the Skill is named (the mock's toy 10 × star does not fit the game's gold).
- **Relic:** star and level are the Material's (its floor price and placed Prestige); Craftsmanship is the draw. Unaimed Skill: a leaning 70%, else any; bonus second Skill 25% at 1★ (a leaning other than the first 60%). Traits 0/1/2 at 40/45/15 by the mock's weights; effects: Sturdy +0.5 and Storied +1 slot score, Gleaming +1 Prestige placed, Blessed +1 Morale in a room, Heirloom × 1.5 sale price, Warding +0.5 slot score until the equipped slot exists.
- **Screen:** a `forge` screen (base and the Smithy card open it) with the picks held in `roster.draft`; one choice per pick (Material, Type, Skill, stars) and `fgo`, each with the preview (expected, spread, gold), so the choice list stays short.
- **Prestige readers:** the Colosseum reads the Craftsmanship of the relics in the thralls' cells; the Armory reads 0 until the equipped slot is built.
- **AI:** the `relic` call is retired; `material` words a Material from its qualities, Types and leanings; `forge` names a forged relic and writes its line (no picks).
- **Old saves:** kits are discarded (named in the migration note), an old unforged material becomes a Material (its mods' Skill-quality skills kept as leanings, the rest rolled from a seed-and-id rng), relics lose subtype and deal and get no traits, relic Unknowns and a relic War Room target become material ones, Subtype wants become Type wants, old relic, kit and material AI requests are dropped.
- **Auto-player:** wants the Smithy (+30 on its research and build) since it is the forge, and forges its best Material unaimed into the affinity Type with the best roster skill when gold past twice its reserve covers it.

## Consequences

The forge is playable in the CLI; the GUI shows it through the generic Stub until stage S3. Slot Type-gating (forge.md rule 10), the equipped slot, Material currencies and the D-0426 schedule are not built. design/forge.md's status line says what is built.
