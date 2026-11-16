---
id: D-0802
title: The Forge is its own building: one worker, one Material, a relic at the week's end; its output against the Material's need
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The relic forge (D-0427) was an instant act with no worker, opened first by the Smithy's build and, since this morning, by a Smithy upgrade (D-0799 point 2). The designer had played to the late game without finding it, was told how it stood, and ruled, 2026-11-16, verbatim:

> ok im convinced. you should SPIN OFF the forge building into its own thing. it should only have one worker slot and one material slot. You can put a worker and a material on it to forge a relic at the end of the week. ideally should have upgrades too. Keep the earlier design where materials are like "minimum required effectiveness" are required for each -- you can forge with less but it lowers the probability it becomes a good item, and exceeding it doesnt give extra benefits. the upgrades should make it easier to reach this threshold. balancer should make it so all upgrades are required for the rarest materials or something.

## Decision

The designer's: the Forge is its own building, with one worker place and one Material place; a worker and a Material on it make a relic at the end of the week; it has upgrades; each Material has a minimum required effectiveness, below which a good result is less likely and above which nothing more is gained; upgrades make that minimum easier to reach; the rarest Materials need every upgrade (the balancer's to set).

The fitting is Claude's (it reuses what exists; every number is the balancer's):

1. **The Forge is a building** with its own research node (under the Smithy) and build. Building it opens relic forging: `forgeOpen` is "the Forge stands". The Smithy's "Relic forge" upgrade is removed and the Smithy is a plain metal workshop again. **This replaces D-0799 point 2 and the "where" of D-0797 and D-0798:** the guaranteed first Material arrives, and the guide notice shows, when the Forge is built. Building it is the click that unlocks the feature (D-0799's principle).
2. **One Job, the Forger, one place, never more. One Material place.** The player puts a held Material on it and sets its order: the Type first, then optionally a named Skill quality and its stars, exactly today's picks with today's Craftsmanship costs (forge.md rules 2 to 4, 6). The order can be changed until End week.
3. **The relic is made as the week resolves**, when a Forger worked the Forge that week (home, not on a quest) and a Material with an order is on it. The Material is used up; the relic lands loose in the stock; the report reveals it (the reward popup and a week strip card) and the reveal says where it can go. One relic a week at most. With a Material and no Forger, or a Forger and no Material, nothing is made and End week warns. The forge no longer happens at a click.
4. **Effectiveness is the Forge's work that week**, as any building's: the Forger's work at the skill the order's Type reads (forge.md rule 2's table, the best of that Type's skills the Forger holds) times the building's mods. **The Material's need** is a number in the same unit by its star (`P.forge.need`, replacing the skill threshold `P.forge.threshold`). At or over the need: the full result. Under it: today's penalty, fed by how far short the Forge is (each cost dearer, the spread wider: a good relic less likely, still allowed). Over it: nothing more. Both are shown before End week: what the Forge will put out, what the Material needs, and what that does to the expected Craftsmanship.
5. **Upgrades are the building's own, as every building has them**: tier steps (+5% each), goods-drawing toggles (+25% each while running), gold levels, its relic slot. The Forge gets a named toggle or two a tier from goods that fit a forge (the builder picks from the ledger; `docs/production-chains.html`). No new kind of upgrade.
6. **The forge's gold cost stays** (D-0427: "forge cost ... should just be gold"), paid when the relic is made; the balancer may lower or drop it now that a worker's week is also paid.
7. **The AI's name and line for the relic** are asked at the End week click (the preload, D-0720): the forge runs on the foresee copy, so the relic is written by the time the report shows it.
8. **The auto-player** researches and builds the Forge as it wanted the forge before, puts a held Material on it with the order it used to pick, staffs it that week with the merc who gives the most effectiveness for the order's Type, and buys the Forge's upgrades when a held Material's need is above what it can put out.

## Consequences

- For the balancer: `P.forge.need` by star so that a plain 1★ Material is met by an ordinary skilled worker in a bare Forge and the rarest Material only by a top worker with every upgrade bought and running; the Forge's research and build price; the gold cost; whether a week of a skilled worker is worth a relic.
- The forge screen becomes the Forge building's screen in both UIs. A forge is no longer instant: a relic takes a week and a worker.
- The dice order changes (the forge rolls inside the week's resolution): the reference run is re-based; a new game is needed.
- Touches `v5/src/engine/roster/forge.ts`, `engine/base` (the building, its Job, its nodes), `engine/week` (the resolution, the report), `params.ts`, the ledger source, both UIs' forge and building screens, `v5/src/cli/policy.ts`, `docs/design/forge.md` (rewritten to this), `base.md`, `loop.md`, `preload.md`.

## Options considered

- Keep the instant forge inside the new building: the designer's words are "forge a relic at the end of the week".
- A new kind of forge-only upgrade: tier steps and toggles already raise a building's work, so they are the upgrades.
- Read the roster's best skill as before: the designer asks for a worker on the building.
