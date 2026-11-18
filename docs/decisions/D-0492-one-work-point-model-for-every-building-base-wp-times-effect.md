---
id: D-0492
title: One work-point model for every building (base WP times effectiveness); production raises effectiveness, Prestige varies by building, Morale is consumption into base WP
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # D-0490 item 3 is refined below (workers add base WP on a Morale building, not effectiveness); D-0490 otherwise stands
amends: [D-0490]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

After the D-0490 and D-0491 rulings the designer proposed the shape under both: every building has one key number, the work points (WP) it produces, and the UI should show it as a game, not a spreadsheet. Claude asked for a go and diagnosed that the engine has only pieces of this (Prestige buildings are zero unstaffed, effectiveness is one flat multiplier, Morale item points are the only base source). The designer then gave the go.

## Decision

Status: ACCEPTED 2026-11-09 (designer, verbatim).

### Designer rulings, verbatim

> (1) game ui should be gamified, not a spreadsheet simulator like it is now. (2) each building essentially has one key number; the WP it produces. ... WP = Effectivness times Base WP. some effectivenss are specific ... for most production buildings, the base WP is ZERO without workesr. but for morale/prestige, some gives BASE WP instead of EFFECTIVENESS. For example, supplying FOOD with MESS HALL gies base WP not effectivenss. what do you think

> pls work on the work-point model. In particular, for production buildings, most of the time you are just raising effectiveness. for prestige building, it depends on the building. some raiuses base WP, some raises effectivness. Morale building is different: the GOODS consumption MOSTLY directly add to base WP. adding a worker adds more base WP. upgrades can increase effectiveness, but rarely and difficult -- morale is raised mainly via CONSUMPTION as designed. this is what we designed right? the principle?

### The rule (Claude's reading)

1. **A building's output is `WP = Base WP x Effectiveness`.** One number per building, shown first on its card and tile as a gauge.
2. **Production buildings:** base WP is zero without workers; each worker adds their work (W). Upgrades and mods mostly raise effectiveness. (Today's rule, kept.)
3. **Prestige buildings:** per building. Some raise base WP (a worker, a node, a thing held adds to it), some raise effectiveness. Each building's card says which. A built Prestige building keeps a base value unstaffed (D-0490's later ruling).
4. **Morale buildings:** goods consumption mostly feeds base WP directly (what the mercs eat or drink that week, by tier, variety and quantity). Adding a worker adds more base WP. Upgrades can raise effectiveness, but rarely and at high cost: Morale is raised mainly through consumption. This refines D-0490 item 3 ("workers on that building only raise its effectiveness"): on a Morale building a worker adds base WP.
5. **Same numbers first:** the refactor reproduces today's numbers at the default settings (a golden check); the balancer then re-benches and tunes. Behaviour changes after that are the balancer's, recorded as experiments.
6. **UI:** per D-0491, upgrade trees and gamey names; per the gamified principle, each building shows its WP gauge and, on hover, what feeds base WP and what feeds effectiveness.

### Open, narrowed

- Which Prestige buildings raise base WP and which effectiveness: Claude drafts per building in `docs/design/wp-model.md`, the designer reviews in play.
- A Morale worker's base WP size and how rare an effectiveness upgrade is: the balancer's (BT-014).

## Consequences

- `docs/design/wp-model.md` is the spec; base.md and prestige.md link to it.
- Engine: one `buildingWp(s, b)` returning `{ base, eff, wp, parts }` used by output, Prestige, Morale and every UI; Research data tags each node as raising base or effectiveness.
- A balance pass follows (BT-014).

## Options considered

- Keep effectiveness as one flat multiplier everywhere: rejected by the designer.

### Later the same day (designer, verbatim)

> i was incorec,t worker on morale adds base WP not effectivenss. btw pls ensure you record these concepts.

Claude's reading: this confirms rule 4 above (a worker on a Morale building adds Base WP) and that D-0490 item 3 was the incorrect statement. The concepts are recorded in [design/wp-model.md](../design/wp-model.md), with base.md pointing to it.
