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

## Consequences

D-0402 is superseded. D-0398's Edits move from the Piece to the material; Fold and the ratio bench need an explicit ruling (kept for own gear, or folded in). D-0399's third-family acts are deferred. The element list is open: D-0299 has six relic elements without Water, and the designer's example uses Water with a later element-to-type compatibility table. Materials need amounts, not one point each, or three picks cannot reach 5 and 3.

## Options considered

The three bespoke acts of D-0402 (Frieze, Concordance, Copy Run and Cover), rejected by the designer as not strong.
