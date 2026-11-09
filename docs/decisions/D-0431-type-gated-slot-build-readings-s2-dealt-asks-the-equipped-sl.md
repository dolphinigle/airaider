---
id: D-0431
title: Type-gated slot build readings (S2): dealt asks, the equipped slot, relic effects, migration
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Building D-0427's slot rule (design/forge.md rule 10: slots are Type-gated again, a merc has a room slot and one equipped slot) and the leans in forge.md "Open" left implementation details the decision and the pages do not fix. These are Claude's readings for stage S2; every number is a placeholder in `v5/src/engine/params.ts` `P.slots` for the balancer. Nothing here is a design ruling: the open questions in forge.md stay open for the designer, and the build follows Claude's lean written there.

## Decision

- **Asks are dealt, stored, deterministic.** Each slot asks one Type, or two ("A or B") 35% of the time, dealt from `s.rng` when the slot's holder is made: a building when it is built (the three starting buildings at the end of `newGame`), a merc's room slot and equipped slot when the merc is made (`newMerc`, after every other draw), a thrall's cell slot likewise. The ask is state (`BuildingState.relicAsk`, `Merc.roomAsk`, `Merc.equipAsk`) and never changes by play. With the AI on, the AI does not pick the Type yet (the recruit and theme calls are unchanged); the engine's deal stands.
- **Type lists per slot kind** (Claude's reading): rooms Furniture, Decor, Literature, Baubles, Provision; cells Restraint, Furniture, Decor (D-0299: cell relics are Restraints); the equipped slot Equipment, Tool, Baubles, Literature (what a merc carries); buildings every Type but Restraint.
- **The equipped slot is always open** for a merc on the roster: it comes with the merc's Dormitory room (every hired merc has one), no upgrade, no Prestige entry, efficiency 1 (base.md checklist 15: "every merc has one equipped relic slot"; relics already wait on the Smithy). A thrall has none. It wants nothing; its effect is its qualities.
- **Equipped effects** (forge.md Open, Claude's lean): a Skill quality raises that skill's working level by 0.4 a star (cap +2), only for a skill the merc holds (a relic never grants a skill), after the Morale and level caps, as the removed Gear's decimals did (Gear was +0.6 a star); Combat raises every non-magic battle skill, Magic the five Magic skills. An Attribute quality raises that attribute by 1 a star (cap +3). Element and Style qualities do nothing there. One slot, so nothing stacks (BT-010). The effect is kept on the merc as a derived `worn` read, rewritten from `Relic.slot` after every step, so every reader of `skillLevel` and `attr` (work, checks, Power, HP) follows without new parameters.
- **Building slots score the Job's attribute:** a building's wants are its Job skill, that skill's attribute (an Attribute quality matching it counts its stars), one random quality want (replacing the old random Type want), and the theme's Style. A room's random want no longer deals a Type. Type is a gate, never a score term (`P.roster.relicMatch` is gone).
- **Rooms that change hands:** a relic left in an empty room stays; a newcomer whose ask does not take it sends it back to the stock (named in the hire/keep line). An empty room asks nothing. A dismissed or dead merc's equipped relic goes back to the stock.
- **Prestige readers:** the Armory reads the mercs' equipped relics' Craftsmanship (an empty slot 0, as the Colosseum reads cells); the Museum counts building, room and cell slots only (the equipped slots are the Armory's).
- **Old saves:** an old Type want becomes its slot's ask (it was that slot's random want); otherwise the ask is dealt from a local rng seeded by the seed and id (never `s.rng`). A placed relic the ask does not take widens it to "A or its Type": nothing placed is ever unplaced. The room's Type want is replaced by a random quality want (its three wants stay); a building gains its Job attribute want; every merc gets an empty equipped slot. `migrationNotes` says so; the loaders back up first.
- **Auto-player:** places loose relics only where they fit, highest star then score first, equipped slots scored by what the relic adds to that merc; it forges into a Type some empty slot asks (an affinity first, else the asked Type with the best roster skill), so forged relics have somewhere to go.
- **Warding** keeps counting as half a slot point: its "carrier hurt a little less" is a fight-side change left for later.

## Consequences

Slots are Type-gated in the engine, the CLI (building card, dorm and cells, the merc card's two slots with the asked Type, the relic and what does not fit) and the GUI's RelicSlot and merc card. Choice ids gain `rel<relic>e<merc id number>`. design/forge.md's status line follows. Still open for the designer (forge.md Open): the AI picking the asked Types, the equipped slot's Type list and how it opens, the numbers.
