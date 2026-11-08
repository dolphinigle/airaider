---
id: D-0466
title: Tickets are one system for units and Materials: a ticket is its leans, a starred lean is a floor, the ticket star is computed from the leans
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:               # on acceptance: with D-0464, the star-as-floor and pull ladder for Strangers of D-0304 (the Material ladder stays); the Material star tilt of D-0299
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0103, E-0030]  # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0464 (proposed) reads a unit's star from its skill stars and makes a ticket's star a guarantee. The designer then reworked what a higher ticket is. Material tickets already carry leanings (Type affinities, Skill leanings, found qualities with stars; forge.md, D-0427), so the two should be one system.

## Decision

Designer, verbatim (2026-11-08, in order):

> ok lets rework the tickets a bit. I think higher star tickets instead have LEANINGS that match the text. FOr example, a ticket can say leans towards 4* doctoring and 3* two handed OR just 4* doctoring. can be 1-2 skills, traits, gender, etc. it then rolls the star so that that lean becomes the center of the distribution (or minimum? which one better?). the STAR of the ticket is like computed from it. propose?

> so kinda similar with material tickets

> in fact the system should be unified.

> yea dont have to read facts out of prose is very good. the leans should have a "strength" too eg "guarnteed" "probably" etc. the text becomes flavor text. as a principle (write it down), players dislike having to INFER from ai text, its verya nnoying. AI text should be the FLAVOR that accompanies it. (2) not just one trait i think, e.g., sometiems it can be solid like male wolfkin. (3) material "type affinity" should be reworked to type leans, with similar weightings. type is a TRAIT. material and unit tickets should have the same principles, so we dont have to think twice about them.

> the main diff between material ticket and unit ticket is material ticket has INHERENT star on it

> so likely pull ladder keep for materials but not for units?

> both are up to u and balancer.

The designer left the two open questions (a second starred lean as a full floor; whether the Material ladder climbs only the inherent star) to Claude and the balancer. Claude's decision: a second starred lean is a full floor, and the Material ladder climbs only the inherent star (the leans stay).

Claude's reading (PROPOSED; numbers are placeholders for the balancer, D-0321):

1. **A ticket is its leans, shown as data** (D-0467: the AI text is flavor, never the source of a fact). One generator rolls a ticket's leans first; each shows as a chip beside the text with its group, name, star if it has one, and a **strength**. The AI is given the leans as facts and writes flavor around them. A lean is (group, name, optional star, strength). The groups are the same for both kinds, with the same principles: **Skill** (with a star), **Trait** (any non-skill: a trait, gender, race and, for a Material, a Type; Type is a trait), and for a Material also the **found qualities** (Element, Style, Attribute, with stars).
2. **Strength** is how sure the lean is (designer: "guaranteed", "probably", etc.): placeholder **Guaranteed 100%, Probably 75%, Maybe 40%**, shown by word on the chip. A ticket carries any number of leans of any group within its budget (not just one trait): "male wolfkin" is two solid trait leans (gender and race), "4★ Doctoring, probably 3★ Two-handed" is two skill leans of different strength.
3. **A starred lean is a floor, not a center.** If the lean applies (its strength roll), the named thing is on the unit and its star rolls from the one fixed curve (D-0464 item 1) with every star below the lean removed and the rest renormalized (designer's truncation, D-0464 item 3). At q = 0.4 a Guaranteed "4★ Doctoring" rolls 4★ 64%, 4½★ 26%, 5★ 10% (Claude's calculation). A centered spread would put about a third of results under the ticket's own words; a floor makes the lean both the promise and the most likely result, and surprises only upward. An unstarred lean (a trait, gender, race, a Material's Type or Skill lean) simply applies at its strength.
4. **The one difference between the two kinds is where the star comes from** (designer: "material ticket has INHERENT star on it"). A **Material ticket has an inherent base star** (it becomes the Craftsmanship, forge.md): rolled with the ticket, shown on it, and it sets the lean budget (how many leans and how strong, with the found qualities capped by the ticket's level as today). A **unit ticket's star is computed from its leans**: the highest starred lean's star weighted by its strength, plus ½★ for each further strong lean (capped at 5★), which is a display label only (the designer: a unit's star has no in-game effect, D-0464 item 2); the ticket's price is built from its leans directly (each lean's value by star and strength, the balancer's formula), and the board's richness is the number and strength of leans it deals; after the reveal a unit's star is its best skill star (D-0464 item 2). Same leans, same strengths, same chips, same reveal; only this direction differs.
5. **A Material's Type affinities become Type leans** (designer): trait leans with strengths on the Type, replacing the several Type affinities; its Skill leanings become Skill leans (strength, no star, since the forge adds the Skill quality and its star). The forge's rule that a Type outside the affinities costs half a star becomes a cost by strength (Guaranteed Type free, Probably cheap, none dear): the balancer's numbers (forge.md rule 4).
6. **The rest rolls normally:** all other slots (a unit's other skill slots, a Material's other found qualities) roll from the fixed curve and are filled by the existing deal and AI picks, so the reveal still has surprises; the Material's level cap on quality stars clamps a lean that would exceed it.
7. **Progression:** the board, Inn and Market give more leans and stronger leans over the game (D-0464 item 1). A plain 1★ unit ticket has no leans and rolls fully free.
8. **The pull ladder stays for Materials, not for units** (Claude's reading of the designer's question, "so likely pull ladder keep for materials but not for units?"): a Material has an inherent star, so the reveal can still climb it by v4's stop chances (D-0304) and surprise upward, never downward; its leans do not change. A unit's star is computed from its leans and then read from its skills (item 4), so Strangers and captives have no ladder; their upside is the tail above each floor.
9. **Captives** use the same Stranger ticket (D-0428).
10. Forge.md, mercs.md, quests.md, combat.md follow on acceptance.

**Acceptance (2026-11-08), verbatim, after playing the ticket puller mock (E-0127) built on this record:** "ok its good. go and implement"

## Consequences

- Build after the tenths stage and before the balance pass: one `ticket` shape and generator (leans, star, text), chips in GUI and CLI (text-UI parity), AI prompts take the leans as given facts, params for the floor, the "likely" chance and the star formula, tests, bench columns (leans per ticket, hit rates).
- The hunt for a skill becomes visible on the board; this replaces the earlier "trust the RNG" wording for rare skills (quests.md).
- Ignore old saves (D-0449).

## Options considered

- The lean as the center of a spread: a third of results fall under the ticket's words; rejected in favour of the floor (Claude's lean, the designer asked which is better).
- Two ticket systems (units, Materials): rejected by the designer.

## Not decided (open holes)

- The strength percentages, the star formula's extras, the lean budget by tier and a Material's budget from its star (the balancer).
