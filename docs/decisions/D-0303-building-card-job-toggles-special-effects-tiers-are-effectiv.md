---
id: D-0303
title: "Building card: Job, toggles, special effects; tiers are effectiveness steps"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0032]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The building pass of 2026-11-01 (D-0300) simplified relics, workers and theming one ruling at a time: exactly one relic slot per building, Jobs in place of per-slot design, an uncapped worker branch for production, custom slot counts for capped buildings, a theme that shapes the Job, and unique Prestige bonuses. D-0302 set the output formula. The designer then saw the whole as one template (2026-11-01: "ok now i think with this system the design for tiers becomes very clean. all buildings have exactly one relic slot (exception is dormitory and merc room, each merc room / cell has one relic slot). so each building, you only need to decide (1) job and how many slots, (2) toggleable resource(s) consuemd, if any, (3) any special effects, if any. balancer can adjust the \"give effectiveness only\" price(s), and how many eff it gives, if any. what do you think? give example"), and after Claude's examples: "pls record the system". This record gathers the system in one place; D-0300 holds each ruling's quote.

## Decision

**Every building is designed as a card with three fields** (designer):
1. **Job:** one Job with one skill, and its slots: a set number (capped buildings) or unlimited unlockable (production).
2. **Toggles:** the resources it can consume for more output, if any.
3. **Special effects:** what it does beyond output, if any: yields, recipes, rooms and services, Prestige unlocks, unique bonuses.

**Each item on the card has a tier** (Claude, as the one field the card still needs): toggles follow the tier rule (none at tier 1; a tier N toggle consumes goods of tier N or lower), and yields or recipes arrive by the need tier that first uses them.

**Tiers are effectiveness steps.** Every tier (1–4, plus 5 for the postgame) is an upgrade that raises effectiveness; the **balancer** sets each one's price and how much effectiveness it gives (designer). Card items unlock on the tier they name. Tier names are flavor (the theme or the AI can name them).

**The rest of the system** (each ruled in D-0300 or D-0302):
- **Relics:** exactly one relic slot (a trinket) per building, opened for every building by one upgrade bought at tier 2; one per merc room (a Dormitory upgrade) and one per captive cell (a Captive Quarters upgrade). Any relic fits; Type, subtype and qualities are wants that raise its bonus. Relics are an extra oomph; goods are the main Morale lever. Placed by hand (auto-placement later if needed).
- **Workers:** a building's output is capped or not. Production buildings (gatherers, workshops) are uncapped: the first Job slot comes with the building and a worker branch adds slots without limit, each costlier. Capped buildings (Prestige, Morale, captive, quest) have a set slot count. A building with a Job opens its first slot at tier 1 and does nothing unstaffed; the War Room, Dormitory, Captive Quarters and the Library's Prestige unlock run with no worker.
- **Output** = Σ over workers [W(skill) × (1 + worker mods)] × (1 + building mods): additive within each category, multiplicative between them (D-0302). Tiers, active toggles and the trinket are building mods.
- **Theme:** the AI reads the player's theme once per building and sets the Job's title and flavor, 0–2 wanted traits, and the Style its relic slot wants; skill, slot count and output stay fixed.
- **Prestige buildings** each add a unique, soft-capped bonus (about 20% of the building's Prestige) from one company stat.

**Example cards** (Claude's drafts):

| Building | Job | Toggles | Special effects |
|---|---|---|---|
| Farm | Farmer (Nature), unlimited | Watering (water) T2 · Fertilizing (fertilizer) T3 · Rich Soil (strong fertilizer) T4 | yields vegetables, grain, flax (T1); fruit, flowers (T2) |
| Library | Scribe (Lore), 2 (T1, T3) | Lamplight (oil) T2 · Copying (parchment) T3 · Annals (ink) T4 | unlocks Prestige once built; the research tree; bonus from Prestige spent |
| Bathhouse | Attendant (Doctor), 2 (T1, T3) | none (its goods are in the Hygiene basket) | Hygiene services: hot bath (T1), very hot bath (T2), Barber and herbal bath (T3), Steam room and Spa (T4) |
| Inn | Recruiter (Leadership), 2 (T1, T3) | Guest Ale (beer) T3: more recruit tickets | recruit tickets each week |

**The card lists every unlockable by tier** (designer, 2026-11-01, on the Farm: "so i think u have to indicate in the design at special or what unlockables exists too. do farm again and show me"). Each card has a tier table: what each tier unlocks (Job slots, yields or recipes, toggles, special effects), beside its effectiveness step.

**Tier 5 is after v5** (designer, 2026-11-01: "tier 5 is after v5, just put all tier 5 work for after v5"). v5 builds tiers 1–4 for every building and need; all tier-5 (postgame) design, for buildings and needs alike, waits until after v5.

**The card format: one upgrade per unlock** (designer, 2026-11-01: "nah i think i want something like this. Farm. Unlocks farm job (unlimited). yields vegetable. Locked behind upgrade: grain, flax, ... (each one is separate upgrade. more upgrades = more fun). toggle: ... (each toggle also locked behind upgrade). the effectivness only upgrade(s) no need to list, by default all have one effectivness only upgrade per tier. the amount of effectivness it adds / how much it cost to build is balancer job."). This replaces the tier table above:
- **Building it** unlocks its Job (with its slot count) and its base output (the Farm: vegetables).
- **Every other unlock is its own upgrade:** each yield, recipe, toggle and special effect. More upgrades are more fun.
- **Each building has one effectiveness-only upgrade per tier by default,** not listed on the card; the balancer sets its amount and cost.
- Claude's note: each unlock upgrade carries the tier it opens at (the tier rule for toggles; a yield arrives by the need tier that first uses it).

**Job slots are always bought; the card shows the maximum** (designer, 2026-11-01, on Claude's Prestige cards and whether to give them more upgrades: "eh thats fine. can do that after v5 or during later. instead of upgrades: scribe slot 2(), should say scribe job (lore) (max 2) -- unlocking a worker slot requires upgrades for ALL buildings, as a rule. for these where you want it to upgrade at tier 3 for example, just indicate the upgrade is at T3. for the unlimited one no need, its unlockable from start"):
- **The card's Job line shows the maximum:** "Scribe job (Lore) (max 2)".
- **Every further worker slot is bought as an upgrade, in every building.** Where a slot upgrade opens late, the card notes its tier ("slot 2 at T3"); unlimited Jobs can buy slots from the start. Claude's reading: the first slot comes with the building (the worker rule).
- **More Prestige upgrades** (beyond the toggles) wait for later, possibly after v5.

**The first Job slot comes with the building** (designer, 2026-11-01: "looks good. yes first one comes with building."), confirming Claude's reading; the Prestige cards in this format stand.

## Consequences

- Designing a building is filling in its card; prices and effectiveness amounts are the balance pass's (D-0302).
- The ledger page's Buildings tab moves to cards: Job, toggles, special effects, each with its tier.
- Open: every remaining building's card (Morale, captive, quest). Tier 5 is after v5.
