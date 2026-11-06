---
id: D-0408
title: Crafting is one building, the Artisans' Hall, with Pieces at Build and the Goods and Inspirations wings as upgrade nodes
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0409            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, verbatim: "for crafting, youll have to decide/test whether you want this as separate buildings (nine? three? or just one?) -- btw when i say 'spec into' it means as usual buy upgrades / building upgrades. your job now is to decide this". The structure delegated to Claude; D-0407 sets that crafting is one spec avenue. D-0405 had said the group's existing workshops are the bench.

## Decision (accepted; decided by Claude on the designer's delegation)

**One building: the Artisans' Hall.** It hosts the Crafting desk (D-0403/D-0405).
1. **Build** gives the Pieces wing (Pieces tab) and the first Artisan slot. **Job: Artisan**, any craft skill, further slots bought as upgrades. An Artisan's week is one craft; the skill tested is the one the request needs. Labour a week is the Artisans' total work points, shared by all open wings.
2. **The Goods wing and the Inspirations wing are upgrade nodes** (cost Prestige and mostly gold, D-0407). Other nodes: more Artisan slots, shelf size, request board 3 to 4, reroll supply.
3. **The existing nine skill workshops stay home production** (Smithy, Tailor, Workshop, Alchemy Lab, Kitchen, Infirmary and the Prestige buildings). They do not host the bench. This replaces D-0405's "the group's workshops are the bench"; the tier gate by best BASE skill among the Artisans stays.
4. **Inspirations skills are Lore, Roguery and Performance.** "Artistry" is not one of the 14 specific skills (mercs.md) and no skill is added: the painting and statue types test Performance. This corrects D-0403's skill list.
5. **Data, not structure:** a wing is a tab with an unlock node and a card line, so moving to three buildings is a card edit, not an engine change.

## Why one

- **Spec fits the rule.** Builds cost no Prestige, upgrades cost Prestige plus goods and gold (D-0307). Wings as upgrade nodes make "speccing into craft" cost Prestige and gold, as D-0407 wants. Three or nine buildings would make breadth a Build (no Prestige).
- **Symmetry.** Quest = War Room, requests = Contracts Office, craft = one hall: three clear avenues. One purchase to dabble, tabs to go deep.
- **Nine fails the generalist.** Reusing the nine skill buildings makes craft depend on building expensive workshops (Smithy is tier 3), ties goods production and crafting upgrades together, and has no home for Inspirations.
- **Three adds buildings** (38 already) for a granularity wings give for free.

## Paper check (not a simulation)

Cost to open craft at all: one, 1 build (Hall) versus one build, 3 builds or 9 builds including the Tier 3 Smithy. Cost to dabble in all three groups: Hall plus 2 wing nodes versus 3 or 9 builds. A specialist in Pieces pays the Hall and its Pieces-side nodes only. Whether it plays well is untested; the balancer tests it, and the card edit above makes three buildings a cheap alternative.

## Consequences

design/crafting.md and base.md updated (Artisans' Hall and Contracts Office rows). Open for the balancer: wing and slot node costs, labour per slot. Revisit after the designer's playtest.
