---
id: D-0403
title: Unify request crafting as one materials bench: element sums plus star bonus
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0402]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0096, E-0088]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Round 2 (D-0402) proposed three bespoke acts for the third crafting family and the designer found them weak. The designer then simplified: do not build a third system; unify all request crafting with the Alchemy/Smithing hybrid.

## Decision

Designer's proposal (verbatim, 2026-11-06), awaiting confirmation of the details below:

> ok after thinking, i think we overhtinked it. lets just unify these all systems as one for now. so unify this "request crafting" system to the alchemy/smithing hybrid system. Client request is asking for eg "weapon with 5 FIRE and 3 WATER" for example. you look through your material list and picks (up to three?) so that the elements sum exactly the request. the request can have additional such as "bonus for wolfkin style stars", which are averaged from the materials. you can use currencies to reroll material qualities but not the elements. Initially the materials came simple, usually just one element each, but as you level up the materiasl become more complex maybe. the type of the request (eg weapon, book) simply determines what skill is tested on the crafter.

**Working shape (Claude's reading, proposed):** one bench for every request. A request names element amounts and an optional bonus star property. The player picks up to N materials (N set by the crafter's skill, 3 at first); each material has element amounts and star qualities. Element sums are hit exactly for the top band; being off by one or two lowers the band cap so every request stays fillable. Averaged stars set the quality. Currencies reroll a material's star qualities, never its elements. Higher-level materials carry several elements. The request type (weapon, book, painting, counterfeit) picks which skill is tested. Artistry, Lore and Roguery become request types; the Chronicle, Motif hand, Heat and the examiner check are deferred.

### Designer's addition (verbatim, 2026-11-06)

> we can make a element -> compability table later. for example, say we have the WATER element. it is not applicable to weapons for example

**Recorded:** an element-to-type compatibility table is a later piece. Some elements do not apply to some request types (Water on a weapon). Water may therefore be a real element; the list in D-0299 (Fire, Ice, Thunder, Holy, Dark, Physical) is not final for materials. The compatibility table also keeps requests legal, since a request never asks for an element its type cannot take.

### Proposed build (Claude, 2026-11-06; artifact https://claude.ai/artifact/SGC5oHurJ2kd2ZifrYxFGE)

A **recipe** is a saved target; a **request** is a client's target. Both use one bench.

- **Material:** Kind (D-0395), element amounts, star qualities (Style, Skill), a tier; stacks by identical profile.
- **Match:** error = total difference of sums from target. 0 is a full match; 1 caps the band at Good; 2 caps at Fair; more is not deliverable.
- **Quality:** average star on the asked quality, capped by the crafter's skill. Bands Miss, Fair, Good, Superb.
- **Skill:** the request type picks the skill. Skill sets picks (2, 3, 4), the highest Material tier, the star cap and reroll labour.
- **Currencies:** Reforge, Recast, Hone on a Material's star qualities, kept on the unit until it is used; elements never rerolled; minted by Alchemy on the same bench.
- **Ladder:** tier I one element, tier II two, tier III three or large amounts; Alchemy Combine merges two tier I into a tier II.
- **Orders:** built from the player's stock (D-0395 fill-path): about 60% fillable from stock, 30% one planned step, 10% long shots (E-0097).
- **Type to skill:** Weapon/Armor Smithing; Clothes/Tapestry Tailoring; Furniture/Tool Crafting; Oil/Potion/Reagent Alchemy; Medicine/Bandage Doctor; Dish Cooking; Painting/Statue/Song Artistry; Book/Map Lore; Counterfeit/False papers Roguery.
- **Alternatives considered** (per dial, in the artifact): match as cover-within-a-vessel or ratio-at-any-scale; rerolls per craft only or on the finished Piece; element sums as an affinity profile or potency; skill as tolerance or visibility.
- **Shelved:** humour ratio bench, Fold and Edits on a Piece (D-0398); Chronicle, Motif hand, Heat, examiner looks (D-0399); D-0402 acts.

Open for the designer: exact top band with near caps; rerolls kept on a unit; stock-built orders; Alchemy Combine; what an element sum does on worn gear; the element list and the type compatibility table; paper test first.

### Designer's simplification (verbatim, 2026-11-06)

> im overwhelmed. lets KISS for now: each material has only one element and can range from 1-3. the materials have star (which will go to craftsmanship), and 0-3 qualities with stars. That way you can make the material list sorted / grouped by their element. dont have three element requests, lets say this is beginning-to-middle game where the requests and materials are still simple-ish.

> order board dealt is mostly unfillable is fine. you get like 3-4 orders per week so as long as one is there its fine.

**Recorded as the current build (supersedes the multi-element, near-band parts of the proposed build above):**
- **Material:** one Element, amount 1 to 3, a star (becomes the result's Craftsmanship), 0 to 3 qualities each with stars. The stock is grouped by element.
- **Request:** 1 or 2 elements (no three-element requests), exact amounts, optionally a bonus on a quality's average star.
- **Match:** exact sums only; no near bands needed (E-0098 addendum: with single-element Materials a week of 4 orders has a fillable one 97-99% of the time at stock 12-16).
- **Result:** Craftsmanship = average star of the picked Materials; pay rises with it; the bonus adds 25%.
- **Reroll:** one verb, re-draws a Material's star and qualities (never element or amount), the player sees both and keeps old or takes new.
- **Orders:** 3 to 4 a week, mostly dealt at random; being unfillable is fine as long as one is not.
- Tier II and III Materials, Combine, three-element requests and near caps return in later game stages.

### Designer's three material groups (verbatim, 2026-11-06)

> ok thats good. the reroll thing still neesd to be thought about, but the concept is good. i like this. so i think you still want to divide into three groups, by the material. Smithing/Tailoring/Craft, Alchemy/Medicine/Cooking, and Lore/Roguery/Artistry. The "elements" should be different for each. For example, Alchemy/Cooking element can be Fire/Water/etc. The smithing/tailoring is like Metal/etc. Lore/Artistry materials are inspirations. Materials can have traits too, eg Toxic for the alchemy/cooking (which gives -80% multiplier when used in cooking), etc. what do you think of this system?

**Recorded:** three material groups, each with its own element set and its own materials: Pieces (Smithing, Tailoring, Crafting; elements like Metal), Goods (Alchemy, Medicine, Cooking; Fire, Water and so on), Inspirations (Lore, Roguery, Artistry). Materials may carry traits that change their value by use (Toxic: x0.2 in Cooking). The reroll design is still open (designer). Claude's reading and questions are in the reply of the same date.

### Designer's confirmations (verbatim, 2026-11-06)

> traits: sounds good. also sometimes harder request can ask for these traits / want the traits. yes metal 4 sword can still carry fire quality -- quality are SEPARATE from these elements. 4-5 elements per group is right. later when we identify a material, player should be given a choice between two options for each i think.

**Recorded:** traits accepted, and a harder request can **ask for** a trait (a Toxic herb is a penalty in Cooking and a requirement in a poison request). Qualities (Skill, Element, Style) are separate from the group elements, which are only the matching vocabulary. 4 to 5 elements per group. **Later:** identifying a material gives the player a choice between two options for each (reading: each hidden quality slot offers two dealt options; the trait question is open).

### Designer's reroll ruling (verbatim, 2026-11-06)

> reroll should use a currency to reroll material qualities but not the type/base star. thats it.

**Settled:** a reroll costs a **currency** and redraws a Material's **qualities** only. The element, amount ("type") and base star never change. The currency is minted by Alchemy (D-0398). Claude's reading, for the mock: one reroll orb and one bench action per reroll, and the player sees the old and new qualities and keeps old or takes new ("never worse", E-0014). That keep-or-take step was Claude's addition and is removed by the correction below.

### Designer's correction on the reroll (verbatim, 2026-11-06)

> no, no "keep either". it should follow path of exile where reroll is a risk

**Settled:** the reroll is a **risk**. The new qualities replace the old ones with no keep-old step, as Path of Exile's Chaos orb does; a reroll can come out worse. This overrides Claude's keep-or-take addition above (and the "never worse" rule of D-0398 for this reroll). Protection such as D-0398's Lock (seal one quality) is available later if wanted; not proposed now.

## Consequences

D-0402 is superseded. D-0398's Edits move from the Piece to the material; Fold and the ratio bench need an explicit ruling (kept for own gear, or folded in). D-0399's third-family acts are deferred. The element list is open: D-0299 has six relic elements without Water, and the designer's example uses Water with a later element-to-type compatibility table. Materials need amounts, not one point each, or three picks cannot reach 5 and 3.

## Options considered

The three bespoke acts of D-0402 (Frieze, Concordance, Copy Run and Cover), rejected by the designer as not strong.
