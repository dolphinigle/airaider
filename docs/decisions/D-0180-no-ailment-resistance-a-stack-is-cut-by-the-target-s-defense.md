---
id: D-0180
title: "No Ailment resistance: a stack is cut by the target's Defense for its damage type"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0179]
superseded-by: D-0181            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0179 gave stacks their own Ailment resistance and kept Defense off them (Darkest Dungeon). The designer, 2026-10-24: "im leaning towards ailment NOT having resistance and just making the damage type % applies to those" · "go and do a little xperiment see which design ladns best". E-0017's sim (`results.md`): a 10% Ailment cut vanishes in rounding at potency 1–4, so it did nothing at base; Defense-by-type gave the widest squad-per-family spread, and no kit fell below 80 against one 25% step. Designer: "yes".

## Decision

Everything in D-0179 stands except:
- **There is no Ailment resistance.** A stack's potency is cut by the target's **Defense for the stack's damage type**, the same % as a direct hit of that type (Bleed and Shocked: Physical and Lightning; Burn: Fire; Poison: Chaos; Chilled: Frost). A weakness raises it; an immunity stops it. Cap 90%.
- So each unit shows Defense per damage type, Debuff resistance and Stun resistance.
- Working (Claude): family resists stay at one 25% step; a 50% resist or an immunity is rare and shown in the quest preview, since that is where a kit goes dead.

## Consequences

- Bleed is no longer the answer to armor; the answer is a different damage type or an armor-break token.
- A foe card shows one number fewer.
- design/mercs.md and design/enemies.md cite it.
