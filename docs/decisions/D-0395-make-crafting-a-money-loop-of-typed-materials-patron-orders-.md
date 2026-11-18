---
id: D-0395
title: Make crafting a money loop of typed materials, patron orders and a ladder, with the craft act as one part
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0087, E-0088, E-0089]
sources: []
---

## Context

Designer, verbatim (2026-11-06): "still not great. pls look around for more. is crafting really this shallow? what is a good core gameplay loop for this money making mech? eg do we want materials we found to have "type tag"? eg "type: weapon base" etc?"

E-0089 studied three things in three notes (`experiments/E-0089-*/notes/`): **K** item and material structure and tags, **L** core loops of crafting-as-business games, **M** orders and demand. Together with E-0087 (what crafting feeds, divisions, gold) and E-0088 (the craft act), this proposal replaces the piecemeal D-0393/D-0394 framing with one loop. Nothing is built or balanced.

## The honest answer: is crafting really this shallow?

**As a button, yes, in most games** (E-0088: 60–75% are recipe plus a button). **As a loop, no.** In games where people craft for hundreds of hours the depth sits in five places, and the craft act is rarely one of them (L, K):

1. **Typed, sourced inputs.** Path of Exile's act is "right-click an orb"; its depth is that a base item is not interchangeable with another, and Monster Hunter's parts name the monster they come from (K, L).
2. **Processing multipliers** (Stardew's wine is 3× the fruit).
3. **Item structure** (base type, tags, tiers, mods).
4. **Demand that pushes back:** named orders, finite requests, prices that fall when you sell the same thing, deadlines. The deepest money games (Patrician, Anno, Songs of Syx) are almost entirely this (L, M).
5. **A ladder** with rungs every few weeks, a big rung every season and a far goal (Shop Titans' per-item chain, Melvor mastery, guild rank).

airaider has so far designed the act and part of the inputs. It has **no kind of material, no demand side and no ladder**, which is why it feels thin. Today every material can stand in for every other: with 1–4 mods drawn from about 26 skills, a given skill shows up about 10% of the time and nothing the player does changes that (K).

## Proposal

### 1. Materials get a Kind tag (answers the "type tag" question: yes)

Every deep crafting game gives items at least one category tag besides tier and rarity (K). One tag does four jobs: it **limits the mod pool** (a kind can carry only 6–8 skills, raising a wanted skill from about 10% to about 30–40% and telling you where to look), **routes the material to a division**, **gives orders a noun to ask for**, and **lets quests and regions drop specific kinds**.

About 12 kinds, each with a home division and a printed skill gate (K, Scheme 1; skill names are placeholders to be mapped to the real skill list):

| Kind | Home division | Kind | Home division |
|---|---|---|---|
| ore | Smithing | meat | Cooking |
| blade | Smithing | grain/root | Cooking |
| plate | Smithing | herb | Alchemy, Cooking |
| cloth | Tailoring | reagent | Alchemy |
| hide | Tailoring, Crafting | crystal | Alchemy, Smithing |
| wood | Crafting | bone/horn | Crafting, Alchemy |

- **Quest family sets the drops.** The quest card already shows a family and each drop's node (D-0305). Each quest family drops 2–3 kinds, so a quest can be chosen partly for the materials an order needs. This also makes the crafting branch use quests instead of replacing them.
- **The kit stays one per merc (D-0304).** A kit's main material sets its style and which skills it can carry, so "weapon base versus armor base" becomes "a blade-, plate-, cloth- or hide-made kit". The literal two-piece "base plus trim" (K, Scheme 3) breaks the one-kit ruling and is **a question for the designer**.
- **Per-act properties come later and per division** (food flavours for the pot, reagent directions for the map, wood grain for the rotation), not as global tags (K, Scheme 2 held in reserve). This supplies what D-0394's acts need, which contradicted D-0304's "no subtype".
- **Not:** per-monster materials, a second quality ladder, or hidden tags. Every gate is printed as the skills the kind can carry; players can hold about 3–4 fields per item and 10–15 concrete nouns (K).

### 2. The core weekly loop (L: Loop A as the spine, B as sourcing, C kept small)

1. **Read the board.** A finite order board per division (3 orders each, see section 3). Which can I fill from stock, which need a quest drop, which do I skip. Skipping is free; only a bonus is lost.
2. **Pick the week's quest partly for its materials.** The card shows likely kinds.
3. **Assign.** Crafters to benches, gatherers to common kinds, the rest to the quest. One activity per merc.
4. **Resolve.** Played acts or Repeat best (D-0394); the quest returns loot; orders are delivered; gold comes in.
5. **Spend gold on the squad:** recruits and wages, bench slots and recipe tiers, Refinement, trader stock (D-0393). The squad's own forged gear comes first and never sells.

**Worked week 33.** Board: Mother Ilse (rank 2) wants a field coat ★2+ with +1 Scout, 220g, due week 35; Captain Varro wants 3 stews, 90g; the Saltreeve guild's season commission wants a ★4 blade on a drake-bone base, 900g and a rank, due week 44. Hedda (Tailoring 3, a talent ★★) turns a hide with +1 Scout into the coat (fee 50g); Bram cooks the stews from Mara's herbs (fee 15g); Oswin (Smithing 4) has no drake bone, so he forges a stock spear for the new recruit (bound gear). Dagny's team takes *The Drowned Kiln* (a ★3 quest, 380g) because its card lists bone and ember kinds. End of week: coat 220g and stews 90g, quest 380g, total 690g in; wages 160g and fees 65g out, net +425g. Next wants: drake bone for the commission (a harder quest, so better quest mercs), a second tailor (Ilse's rank-3 orders come two at a time), a ★3 recruit with Smithing talent, the Tailoring bench's second slot. The money loop points back at squad building.

### 3. Orders and demand (M)

- **Three orders per division, in three bands:** about 50–60% fillable from current stock, 30–40% reachable with one planned step (a quest or an Alchemy intermediate), up to 15% long shots, and at least one fillable order per division every week. No published source gives a target; this is a judgment to test (M).
- **Every order keeps one concrete way to fill it.** The engine checks it against what the player owns, could make or could source from a visible quest; an order with no path is not dealt. This is the fix for WoW's crafting orders, which were generated from the whole recipe list and so were often unfillable (M).
- **The stretch lives in the deadline.** Short orders ask for what you have now; long ones (7–28 days in Stardew's board) ask for things gathered after accepting (M). Terms never reroll on reload or reassignment.
- **An order names a kind and attributes, not a fixed item,** plus a minimum quality, a deadline and a client with a flavor line: "a blade piece, ★2 or better, bonus +40g if it carries +Spear; pays 150g (market 95g)". The engine owns every number; the AI writes the client, motivation and result flavor in the existing batches.
- **Pick-one rewards.** Each order offers a choice of 2–3 rewards (gold, an item or material, a recipe, standing); late boards pay things gold cannot buy.
- **Saturation.** Direct sale goes at about 50–60% of value into a weekly buyer purse per division, with falling prices for repeats of the same good; one starred ×1.5 order a week. The weekly purse and the falling price stop one best product from winning.
- **The request board is split by division** (designer, D-0393): Smithing, Cooking, Alchemy, Tailoring, Crafting, plus Contracts and Captive orders.

### 4. The ladder (L)

- **Per-recipe mastery.** Crafting a recipe N times (for example 7/18/32/50) unlocks a better recipe and a small sell bonus, so Repeat best is progress, not a dead end.
- **Patron standing per division, four tiers,** gained by delivering orders that meet the minimum quality. A tier gates which orders appear (harder and richer), and may bring a recipe or bench upgrade. Worth building only because it changes the board (M).
- **A season commission about every 12 weeks per division:** one demanding piece naming a rare kind ("a blade on a drake-bone base, ★4"), a large payout and a standing step. That is about 20 big rungs over 240 weeks.
- **Bench upgrades and Refinement** (D-0393) are the repeatable gold sink; the far goal is a top-ranked patron per division and a collection book of mastered recipes.

### 5. Effects on D-0393 and D-0394

- **D-0393's divisions, tag-rule recipes with AI names, direct sale at a spread, trader calendar and Refinement stand.** Its "request board split by division" is made concrete above.
- **D-0394's acts stand** as the act in step 4 of the loop (fusion bench, pot, map, rotation, Repeat best), now fed by Kinds and driven by orders.
- The crafting-time decision stays postponed.

### 6. Risks (L, M, K)

- **Orders from too few templates go stale** (Kingdom Come 2's forge DLC: "half a dozen mission types"): variety must come from the kinds, skills and qualities an order can ask for, and from patron personalities.
- **Loop C (a house workshop of chains) can replace squad building with spreadsheet farming:** keep it small (saturation and one or two multipliers only).
- **A player who stays home has nothing to craft in Loop B:** mitigate with Market-bought rare kinds at a markup and home gatherers for common kinds.
- **Tag soup:** keep to one printed Kind and a printed skill gate.
- **Text UI:** order cards and the board must stay readable in about 3 orders per division.

## Questions for the designer

1. **Kind tag:** adopt about 12 kinds now (home division, printed skill gate, dropped by quest family)? Recommendation: yes.
2. **"Weapon base" versus "armor base":** keep one kit per merc made from one main material (the kind sets its style), or move to two pieces (base plus trim)? Recommendation: keep one kit for now.
3. **Loop shape:** the order book as the spine with quest-sourced materials, small saturation, and a season commission each 12 weeks? Recommendation: yes.
4. **Ladder:** per-recipe mastery plus patron standing per division? Recommendation: yes.

## Consequences

If accepted: design/quests.md (material tickets gain a Kind, quest families get drop kinds) and base.md (divisions own kinds) change; design/requests.md gains the division-split order board and generation rules; D-0304's "no subtype" is amended for materials only; the three-band orders and standing need a balance pass. No code until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md, D-0419).
