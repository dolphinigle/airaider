---
id: D-0302
title: "Goods balance model: work points, split baskets, and rules for building tiers"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0032]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Before designing every building's tiers (D-0300), the designer asked for a goods-balance sketch (2026-11-01: "yes elling always work. save and record. then yes next lets design the tiers. but you should sketch the balancing first. in particular goods balancing so everything works out at the end. this was partially planend right? eg say at level 1 mercs, you might only have enough \"workforce\" for getting a vegetables. but once they are leveling their skills / merc up, the output increase and hence you can do more. we want to sketch it so that when we design tiers we roughly know how"). Already ruled: the surplus loop (level → work output → surplus refined into the next tier → Morale → level, as Song of Syx), weekly work points spent on the lowest-stock ticked good, the level anchors (every need through tier 1/2/3/4/5 is enough for Lv 9/14/18/20/unlimited), budget value over unit count, captive upkeep at 2/3 (all D-0300, D-0299), and budgets and tables over numbers set by feel. E-0032 sized it.

## Decision

Claude's draft, for the designer's ruling. All numbers are placeholders for the balance pass (NOW item 11); the shape is what's proposed.

**One unit: the work point (WP),** a week of work by a skill-1 worker.
- **Worker output** W = 1 + 0.35 × (skill level − 1): 1 WP at skill 1, about 7.7 at skill 20.
- **Building multiplier** on its workers' output, about ×1.0 / 1.25 / 1.5 / 1.75 at tiers 1–4, from upgrades, toggles and relics in slots.

**A good's value is the WP to make it, inputs included:** about 1 / 2 / 4 / 8 WP for tier 1 / 2 / 3 / 4 goods; each refine step roughly doubles the value. Prices, costs and Prestige read off this value.

**Split baskets (Song of Syx):** each need takes a fixed weekly quantity per merc (Q, about 0.5 units), split evenly across the goods that merc may have. More goods raise Morale (variety), not volume; higher-tier goods raise the basket's value. Captives' Terror baskets are 2/3 of a merc's. This is the model's key: one weekly unit per good per merc outgrows any smooth skill curve 4–6× (E-0032, model A).

**The reference path** (each tier maxed before the next):

| Need tier | Exit Lv | Week | Mercs | Captives | Squad away | Home workers | Demand | Supply | Ratio |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 9 | 30 | 6 | 2 | 1 | 7 | 22 | 27 | 1.21 |
| 2 | 14 | 90 | 9 | 6 | 2 | 13 | 70 | 90 | 1.28 |
| 3 | 18 | 170 | 12 | 10 | 3 | 19 | 147 | 198 | 1.35 |
| 4 | 20 | 240 | 15 | 14 | 3 | 26 | 299 | 348 | 1.17 |

**Target: supply about 1.2–1.35× demand.** The slack (20–25% of output) pays for building costs, Prestige toggles and Market buys. At the start only the needs that Prestige has unlocked count (one or two), so two workers at W = 1 feed three Lv 1 mercs.

**Rules for designing building tiers:**
1. **Worker slots:** across the base, slots exceed the reference home workers (7 / 13 / 19 / 26 by tier), so the player chooses where people go. About 30–35 worker slots by tier 4.
2. **Each tier adds about the same output share:** a worker slot (+1 worker) or a toggle (about +20–25% of the building's output), so the multiplier climbs to about ×1.75 by tier 4.
3. **A toggle pays about 2× its input's value,** so it only pays once there is surplus to feed it.
4. **An upgrade costs about 4–8 weeks of the base's slack at its phase** (goods by value, plus gold).
5. **A tier-N good is refined from tier N−1 goods** and costs about double their value.
6. **Thin skills get more slots** (Doctor, Lore, Roguery, Leadership; D-0300).

**The balancing plan is enough for now** (designer, 2026-11-01: "so for balancing work, we need to figure out what is the right amount \"value\" for each goods, and what is the amount of \"work\" required to produce each recipe. but yea as long as you have a PLAN for balancing thats good enough for me."). Claude's plan for the balance pass:
1. **Two free inputs per recipe:** work per unit for each raw good, and the refine work for each recipe. Value is computed, never set: a good's value is its inputs' value plus its own work.
2. **One data source:** the ledger's data (docs/production-chains.html) holds every recipe and building tier, so a script reads it directly.
3. **A weekly simulation over 240 weeks** of the reference path (roster growth, skill XP and star caps, the lowest-stock checklist, split baskets, Terror, Prestige toggles, upgrade costs) checks the ratio stays within 1.2–1.35 and flags the tier or good that breaks it.
4. **Skewed paths** (rush one building, spread wide, specialize one need) must land within a set band of the reference path.
5. Pacing and feel (does 240 weeks feel right) need playtests, not the sim.

**Output: additive within a category, multiplicative between them** (designer, 2026-11-01, asking "for most building with workers, u need to design if the output is ADDITIVE with worker or MULTIPLICATIVE. for example, say a building has 200% effectivenss staffed by 200% effective woekre. is that 300% or 400%?", then on Claude's Path of Exile-style split: "yup sounds good."):
- **Output = Σ over workers [W(skill) × (1 + the worker's % mods)] × (1 + the building's % mods).** The designer's example is 400%.
- **Worker mods add up:** gear work mods, traits (Diligent +10%).
- **Building mods add up:** tier upgrades, active toggles, the trinket.
- **The two categories multiply,** so an upgrade is worth the same share however many workers are stacked, and neither side goes dead.
- **Each category's sum stays moderate:** building mods up to about +75% at tier 4, worker mods up to about +30% (Balance).
- **A toggle's input scales with the building's output** (about one unit per so many work points), so "a toggle pays about 2× its input" holds in a crowded building.

## Consequences

- Each need's weekly quantity is a per-merc basket, not a per-good unit: the access tab (D-0300) chooses which goods share the basket.
- Building tiers are designed against these rules; the balance pass replaces the placeholders with tuned tables and checks skewed paths against the reference path.
- Open: Q and the value ladder per need; Prestige toggles' consumption at the same value scale; how the multiplier splits between upgrades, toggles and relics.
