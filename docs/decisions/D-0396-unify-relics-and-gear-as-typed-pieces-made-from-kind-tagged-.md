---
id: D-0396
title: Unify relics and gear as typed Pieces made from Kind-tagged Materials
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0087, E-0088, E-0089]
sources: []
---

## Context

Designer, verbatim (2026-11-06): "ok i think you want to type both the materials and the result then -- what do you call the result? actually do we want to merge relics with this because they are eerily similar. so unify relics/gears etc? but before that, i keep asking u to find the games to reference. you havent give me the list. put there."

D-0395 proposed a **Kind** tag on materials. The designer asks to type the result too, to name it, and to merge relics with crafted gear. The games list is a separate deliverable: `docs/reference/crafting-and-economy-games.md`.

## Why relics and gear are already the same thing

Reading design/mercs.md and quests.md, the two systems already share most of their structure:

| | Relic (D-0299) | Gear (D-0304) |
|---|---|---|
| Star and level | yes; level caps quality stars | yes; **the same cap table is used for both** |
| Rolled qualities | Skill, Element, Style (1–3), plus Craftsmanship | skill mods (1–4), +0.6 skill levels per star |
| Roll method | the same picker as mercs (engine deals, AI picks, names) | the same picker and naming |
| Arrives as | Unidentified relic ticket, identified instantly | material ticket, identified instantly |
| Has a Type | yes: Furniture, Decor, Tool, Literature, Baubles, Restraint, **Equipment (Weapon, Armor, Clothes)** | no ("no subtype") |
| What it does | **only when placed in a slot**: Morale, Terror, a building trinket, Prestige | **only when worn by one merc**: mods raise skill levels |
| Can sell | yes (emergency gold) | no once forged (bound) |

A relic of Type Equipment is already a weapon, armor or clothes. The only real differences are **provenance** (found whole versus made from a material) and **where it is used**. So the designer is right: they are one thing in two stages.

## Proposal

### 1. Two stages, two words

- **Material** (raw): what quests drop and gatherers produce. It carries a **Kind** (blade, ore, plate, cloth, hide, wood, bone, herb, reagent, crystal, meat, grain; D-0395), a star, a level, and skill-mod potential. Kind decides which division works it and which skills it can carry.
- **Piece** (finished): the result, whether found whole or made. It carries a **Type** (the existing relic Types), an optional Subtype, a star, a level, Craftsmanship and rolled qualities (Skill, Element, Style). **"Piece" is the proposed name.** Alternatives considered: *Work* (a smith's work, but reads oddly for a found item), *Artifact* (implies ancient, wrong for made things), *Item* (too generic; goods and gear are items too), and keeping *Relic* (a relic is a Piece found whole; the old word stays for the ticket kind and for flavor). A found Piece has no maker; a made Piece records its maker and the AI writes its name and short tale.

### 2. Kind to Type to division

| Division | Works Kinds | Makes Pieces of Type |
|---|---|---|
| Smithing | ore, blade, plate, crystal | Equipment (Weapon, Armor); Restraint; Tool |
| Tailoring | cloth, hide | Equipment (Clothes); Decor (Tapestry); Baubles |
| Crafting (carpentry) | wood, hide, bone | Furniture; Tool; Decor; Baubles (Toy, Charm) |
| Alchemy | herb, reagent, crystal | **goods, not Pieces**: medicine and tonics (and reagents that feed other benches) |
| Cooking | meat, grain, herb | **goods, not Pieces**: dishes |

**Two output classes.** Smithing, Tailoring and Crafting make **Pieces** (unique, persistent, with star, level and qualities). Cooking and Alchemy make **goods** (stackable, tagged and quality-graded, consumed by needs, requests and the Infirmary). Goods are not typed as Pieces; they keep the tag-rule recipes of D-0393.

### 3. One item, used where it is placed

A Piece does different things by where it is, using the **same qualities**:

- **Worn by a merc** (Equipment Pieces, one kit per merc as now): Skill qualities act as decimal skill levels; Element qualities as the relic Element does. This is today's gear. First wearing **binds** it to that merc (D-0304 stays: bound pieces never sell).
- **Slotted** in a building, room or cell (any Piece, as relics now): the score of matching wanted qualities gives a building trinket, a merc's Morale, a captive's Terror and a little Prestige (D-0299/0300). Slotted Pieces are not bound and move freely.
- **Delivered or sold:** an unbound Piece can fill an order or sell (relics sell now).
- **Displayed:** the postponed Showcase (museum) would take any Piece; nothing here builds it.

Crafting furniture, tools and decor now feeds the existing relic slots and Prestige, so the **Crafting division makes things the base wants** (its earlier "fixtures" idea becomes "Pieces for slots"). Orders can ask for a Type and quality ("a Seat with Style Rustic and +Cooking, ★3+"), and slots become a demand side.

### 4. What changes in the tickets and the design pages

- **Tickets:** recruit, captive, **piece** (was relic), **material**. The Piece ticket reveals a found Piece (what relics are); the material ticket reveals a Material with a Kind.
- **Quest drops:** quest families drop Kinds (D-0395) and found Pieces by Type.
- design/mercs.md ("Relics" and the kit rules) and quests.md ("Gear", forging) are rewritten around Material and Piece. D-0299 and D-0304 are amended, not discarded: their roll methods, level cap table and slot scores stay.

## Risks

- **Prestige and Morale could become cheap.** If crafted furniture fills every slot, Prestige and Morale gain a new faucet. Slot count, Craftsmanship caps and the level cap bound this; the balancer prices it.
- **Refactor size.** Relic, material and kit are three data shapes in code today; this merges them. It is a large change, to be sliced after the designer decides.
- **One kit versus many Pieces.** A merc still wears one kit (D-0304). Whether a merc could wear several Equipment Pieces (weapon plus armor) is exactly the "weapon base versus armor base" question left open in D-0395; unification does not decide it.
- **Goods versus Pieces boundary.** A dish or potion that lasts (a trophy meal, a permanent tonic) must not become a Piece by accident.

## Questions for the designer

1. **Merge relics and gear into Pieces** (found whole or made; worn, slotted, delivered or sold)? Recommendation: yes.
2. **The name:** "Piece" for the result, with "relic" surviving as the ticket kind and as flavor for found Pieces? Recommendation: yes.
3. **Type both stages:** Kind on materials, Type on Pieces, Cooking and Alchemy making goods, not Pieces? Recommendation: yes.
4. **Worn versus slotted:** only Equipment Pieces are worn, any Piece may be slotted, and wearing binds? Recommendation: yes.

## Consequences

If accepted: D-0395's Kind tag and order board stand and gain Piece Types as order nouns; D-0299 and D-0304 are amended; mercs.md and quests.md are rewritten; the Showcase (postponed) displays Pieces; no code until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md); D-0419: "D-0396 Piece stats are not built".
