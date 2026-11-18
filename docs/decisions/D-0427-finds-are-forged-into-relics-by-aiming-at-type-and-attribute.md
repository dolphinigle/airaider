---
id: D-0427
title: Finds are forged into relics by aiming at a Type and one forged quality; slots are type-gated again; Gear is removed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance: D-0300's 2026-11-01 "any relic fits any slot", D-0299's "relics have no effects" and subtypes, D-0304's Gear/kit parts; amends D-0425 and D-0426 item 4
amends: [D-0425, D-0426]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0426 made relics, Materials and captive tickets rare, but a rare drop is not exciting by itself. The designer's answer (brainstorm, 2026-11-07, after D-0425 dropped crafting): excitement comes from a gamble the player aims, as in Path of Exile. Rare finds (a Material, a captive) are shaped by a worker into something useful, and the player hopes for a "hit". The key constraint: it must NOT be a chore, so finds stay rare and rewarding. This is not the dropped crafting economy (D-0403: element sums, shelves, request benches); it is one short act per find. Cross-checked with E-0087/E-0090 (bounded gamble, odds shown, nothing destroyed, a floor for bad luck, currency doubles as the sink), E-0098 (mass pick tables are a chore) and D-0389 section 4 (training never changes a captive's rolled skills or stars).

## Decision

Status: PROPOSED. The designer's rulings are quoted verbatim; Claude's readings are marked.

### Designer rulings, verbatim

> ok let's focus on a core game concept first: captives, thralls, relics, materials. So the concept is GAMBLING on this. like in path of exile chaos orb gambling hoping for a "hit". Lets start with this game concept: ill explain in MATERIAL terms, but it should be applicable to captives too, we want them to share the core system. So you have a Material. it has STARs, and random qualtieis like doctoring etc (same as captives). You then FORGE it into a relic, which can be anything (furniture, weapon, etc -- mercs "equip" them). When you FORGE it, you assign the forger and the target shape (eg weapon) -- in particular we follow the ditched smithing design where you can choose between skills like cooking, smithing, etc, which yeilds different results. Some materials have affinity towards being used for certain shape. Then you should have some cotrol over the PROBABILITY to skew its stats, which increases the merc stats or is required for relic. RAW RELICS NO LONGER DROPS i think, relics are crafted via this way instead. The dopamine is from hitting a correct one. So the analogue for this in rimworld is prisoners -- you usually look at the prisoners, see if there are anything to improve for selling them / harvest them etc. The key thing is this must NOT be a chore, and hence, MATERIALS SHOULD BE RARE AND REWARDING and something player chase after. After forged, you can sell the relic, use it to fulfill request, or put it to use in your base/merc. Same with captive core it hink, when you get a captive, you "train" it. Depending on the captive data and the trainer data, the captive gets a "shape", e.g. "docile", or "defiant (lowers price)", etc. you can set a target shape too. what do you think?

> for (session) you can even add catalysts i think. lets do relics first. we also want relic TRAITS i think, that affects attributes (eg +1 STR) that can get forged into as well or requested by client. in general, you can AIM for traits too, e.g., "i want the +1 STR trait", but like in PoE recombinator, the more you aim for, the lower the chance itll all hit it (if it misses, it just picks some other trait or something). Since we tilt shapes, we can later revert the earlier "relic requirement undo" and reinstall it (so each relic slot, including merc room, will ask for a specific type. ditch subtype, just make the type wider if needed). is this system robust enough for relics? we reuse the previous relic designs of bonuses it grants

> so materials have the stars (eg 4* wolfkin, 2* doctoring) -- forging adds shape and extra trait, but should not change the qualities. aiming qualities at forge is unclear if we want that, what do you think? Forge and Relic should be the same, forge always forge a relic yea?

> we are removing Gear.

> (for balancer: there must be a mechanic to prevent player hoarding, e.g., say if quality increase proportionally to smithing smith skill, then the optimal play is to hoard until smith is leveld 20 right? need to prevent thsi)

> mercs can have a relic in their room (increase morale), and one equipped relic. both are type-gated and ai picks the type. i think you can do flexible on skill: so worker skill only gain bonus up until the threshold, so you can still attempt high level relic with low lwevel worker but risky. overleveling does NOT grant bonus.

> pls note that relic doesnt always use smtihgn, for example, you can make a Meal relic that uses cooking. Odds does nto work like a binary. Odds should be for each of the thing you picked. E.g., say you only pick Type, then maybe its 80%. say you pick TWO. then each is 40%. etc. balancer work. doesnt have to be equal, say after balancing you figure type is guaranteed (probably actually, type is probably guaranteed), then its just trait gambling. Alternatively, material can only have 1-2 qualities, and forging adds one extra quality? pls propose/design.  you can also just sell relic at base. the "reroll" thing is by using the catalyst currencies. eg a currency that allows you to guarantee a trait, etc. currencies should be very rare. forge place is whatever. forge cost should be balancer but should just be gold i think. (5) thats fine, quest main reward is gold, goods, and later currencies after we settle ont he core design. Trait pool: after thinking more, i think this should be qualities not traits, so that it has STARs. so a quality for each attribute. i think this ties to the earlier where i feel material can have 1-2 quality then you can add more maybe?

> instead of chancing the traits etc, just make the craftsmanship suffers in quality ... if you pick too much etc

> the craftsmanship thing should not be guaranteed ofc. FORGING is the last step, the gambling itself is on the material.

> so its possible for craftasmasnhip to not drop (even increase) even when selecitng many

> also yes i think crafting should add a qualityt oo

> rather, i think the material should NOT HAVE ANY OF THE SKILL qualities (like doctoring etc) -- forging adds ONE of them

> one or two

> several type affinities, can be more than one. (also we didnt have an attribute quality before, add it). the craftsmasnhip land is the usual distribution where you can get lucky / unlucky, standard.

> change so you pick TYPE first. lets remove the "crafter" requirement for now, so crafting now doesnt require a merc. rather, just say who is the merc in your roster with the highest relevant skill and use that number and say it there, since thats the way you do it anyways. when forging doo you sometimes get 2 qualities too? i think random traits sitll good though for relics to add more excitement, traits like sturdy etc.

> materials should also have skill leaning (eg leans towards doctoring). the traits are good.

**Acceptance (2026-11-07), verbatim, after playing the mock (E-0103):** "ok looks good. i think this is workable. save and record. next is thrall/captive"

### The design as proposed (Claude's reading; numbers are placeholders for the balancer)

1. **Find.** A Material is an unfinished relic: a base star (becomes Craftsmanship), **1 to 2 found qualities** with stars, from Element, Style and Attribute (e.g. 4 star Wolfkin Style, 3 star Fire Element, 2 star STR) and **never a Skill quality** (latest ruling), and **several Type affinities** (one Material can lean toward more than one Type; designer) and **Skill leanings** (e.g. leans toward Doctoring; designer, latest). Claude's reading, tested in mock v3: a leaning Skill is cheaper to pick, and an unaimed forge usually follows the leaning, so a Material also tells the player what slot it is good for (the hunt hint). The found qualities never change. **Attribute is a new quality group** (STR, DEX, INT, CHA, CON, with stars; designer: "we didnt have an attribute quality before, add it"). Raw relics no longer drop; Materials are rare and unlock-gated (D-0426).
2. **The forge makes a relic, always, and adds a quality (designer-confirmed: "crafting should add a quality too").** It sets the **Type** and adds **one or two forged qualities: Skill qualities** (Doctoring, Cooking, Mining and so on, with stars; latest rulings: "forging adds ONE of them", then "one or two"; then the question "when forging do you sometimes get 2 qualities too?"; Claude's reading, tested in the mock v2: the forge always adds one Skill quality, aimed or random, and sometimes a bonus second one, random, at 1 star). A finished relic has 2 to 4 qualities (the found 1 to 2 plus the forged one or two). This stretches D-0299's 1 to 3 and its "at most one per group" (two Skill qualities on one relic), to be confirmed. Adding a further quality later is a rare catalyst's job ("then you can add more maybe").
3. **Skills are many, not just Smithing.** **Pick the Type first. Forging needs no merc** (designer, latest): the engine reads the highest relevant skill among the roster's mercs and names who it is. Claude's lean for the skills each Type reads: Smithing: Equipment, Tool, Restraint; Tailoring: Equipment, Decor; Crafting: Furniture, Baubles; Artistry: Decor, Baubles; Lore: Literature; **Cooking, Alchemy, Medicine: a new wider Type, Provision** (a Meal, a brew, a remedy, kept as a showpiece in a slot such as a Mess Hall or Infirmary). Type is widened rather than subtyped.
4. **Picks always hit; aiming costs Craftsmanship (latest ruling, replaces per-pick odds).** What you pick: the Type; optionally which Skill the forged quality is and a target star. Whatever you pick you get, and **the more you pick, the lower the relic's Craftsmanship**. The screen shows the expected result before you commit, but **Craftsmanship is not guaranteed: it is drawn from the usual (bell) distribution around the shown value, so the player can get lucky or unlucky, and is revealed on commit** (designer: "the usual distribution ... standard"; the spread is the balancer's; the tails make a separate masterwork rule unnecessary) (latest ruling). Forging is the last step; the gambling itself is on the Material (item 7). A second Skill quality is not a paid pick in mock v2: it comes sometimes, at random (placeholder 25%). Claude's placeholder rate: the Type is free when it is one of the Material's affinities and costs half a star otherwise; an unaimed forge gives a random Skill quality at 1 star for free; naming the Skill costs half a star of Craftsmanship, and each target star above 1 another half star. Example: a 4 star Material forged to a Tool aimed at Doctoring 3 star ends at about 2.5 star Craftsmanship, typically 2 to 3 star, with lucky and unlucky tails.
5. **Worker skill is a threshold, not a slope.** The roster's best relevant skill lowers the Craftsmanship cost of picks up to the Material's threshold and no further; a lower-skilled worker may still attempt it but pays more (risky); over-leveling grants nothing (BT-010).
6. **Cost is gold** (the number is the balancer's: it grows with the Material's stars and the picks). A relic can be sold at base price at any time, so a poor result is never a loss of the whole find.
7. **Catalysts are very rare currencies that act on the Material, before the forge** (Claude's reading of "the gambling itself is on the material"; PoE-style, where the hoping for a hit happens). Each has one verb; Claude's lean: **Reforge** (redraw the Material's found qualities, no keep-old), **Lift** (a chance to raise its base star), **Add** (a chance to add a second found quality, up to 2). Quests pay mainly gold and goods; currencies are added later, after the core design settles (designer).
8. **Slots are Type-gated again, no subtypes.** The engine/AI picks each slot's Type (a slot may ask "Type A OR Type B"). A merc has a **room slot** (raises Morale) and **one equipped relic**, both gated. A found Attribute quality on a relic applies to that merc. In a building, a Skill quality that matches the Job's skill counts toward the slot score, as in D-0299, so the forge is how the player aims at a slot's wanted Skill. What a Skill quality does for an equipped merc is open (Claude's lean: a small raise to that skill's working level per star, taking over the removed Gear's skill mods). Gear and the kit are removed.
9. **Use of a relic:** sell, fill a client request (Type, an attribute quality, a star), or place in a slot. Without the AI the engine deals each slot's Type.
10. **Captives share the core:** the captive is the find (its stars, skills and traits stay), training adds a temperament shape picked from the trainer and the captive's data. To be designed after relics.

11. **Random relic traits (designer, confirmed "the traits are good"; first said: "random traits sitll good though for relics to add more excitement, traits like sturdy etc."):** the forge also rolls 0 to 2 traits the player cannot aim. Traits are binary, show no star and carry a mild effect (Sturdy, Gleaming, Blessed, Heirloom, Warding, Storied; Claude's examples), like a merc's traits (D-0298). They are the forge's small surprise; the qualities and Craftsmanship stay the deliberate part.

## Consequences

- Accepted 2026-11-07 as workable; the numbers are the balancer's. It replaces, in D-0300, the 2026-11-01 ruling "Relic slots take any relic"; in D-0299, subtypes and "relics have no effects" (the rest of D-0299 stands: Styles, the quality groups, the level cap table, the slot score); and in D-0304, the Gear/kit and Smithy-forging parts. It amends D-0425 (a rare-find forge is not the dropped crafting economy) and D-0426 item 4 (raw relic drops become Material drops). The living spec is [design/forge.md](../design/forge.md); mercs.md, base.md, quests.md, requests.md, combat.md and prestige.md follow it. Not built: the kit code, kit quest drops and the Smithy forge go when this is built.
- Adds BT-010 (no hoarding) to the balancer's list.

## Options considered

- **Per-pick odds** (PoE recombinator: a shared budget split over the picks, a miss fills in something else): retired by the designer's last ruling in favour of paying in Craftsmanship. It is kept here because it is the version with real luck; it would need an odds screen and re-roll currencies.

## Not decided (open holes)

Where the Attribute quality (+STR and the like) lives now that the forge adds a Skill quality (Claude's reading: it is a found quality on the Material, next to Element and Style; the alternative is that the forge's one quality may be a Skill or an Attribute, and the designer picks); what a Skill quality does on an equipped relic; The size of the Craftsmanship spread and whether more picks widen it; which Material currencies exist and their odds (the gamble lives there); the exchange rate between Craftsmanship lost and quality gained (it must favour a match without making piling up free); how the player hunts a specific found quality (Claude's lean: quest tickets hint a Style or Element, a few Materials in the Market); the Type pick being guaranteed or not; the budget formula and weights; how many stars an attribute quality gives per star and the cap on stacking; the equipped relic's Type list; the Provision Type's name and whether it is permanent in a slot (lean: permanent showpiece); the catalyst count and rarity; client request shape and keeping them fillable; the captive shape list and training session; what happens to existing relics, kit saves and kit code; the replacement for the kit as quest drop.
