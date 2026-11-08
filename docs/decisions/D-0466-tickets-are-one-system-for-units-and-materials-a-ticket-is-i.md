---
id: D-0466
title: Tickets are one system for units and Materials: a ticket is its leans, a starred lean is a floor, the ticket star is computed from the leans
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:               # on acceptance: with D-0464, the star-as-floor and pull ladder for Strangers of D-0304; the Material star tilt of D-0299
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

Claude's reading (PROPOSED; numbers are placeholders for the balancer, D-0321):

1. **A ticket is its leans.** One generator rolls a ticket's leans first; the AI writes the ticket text to them and each lean also shows as a chip beside the text. A lean is (group, name, optional star). Groups by kind: a unit or captive (Stranger): Skill with a star (0 to 2), plus at most one Trait, Gender or Race; a Material: found qualities with stars (Element, Style, Attribute), Type affinities and Skill leanings (no star). One lean component, one chip UI, one reveal for both.
2. **A starred lean is a floor, not a center.** The named thing is guaranteed, and its star rolls from the one fixed curve (D-0464 item 1) with every star below the lean removed and the rest renormalized (designer's truncation, D-0464 item 3). At q = 0.4 a "4★ Doctoring" lean rolls 4★ 64%, 4½★ 26%, 5★ 10% (Claude's calculation). A centered spread would put about a third of results under the ticket's own words; a floor makes the lean both the promise and the most likely result, and surprises only upward.
3. **An unstarred lean is "likely"** (a trait, gender, race, a Material's Type affinity or Skill leaning): placeholder 75%, shown as "likely" on its chip.
4. **The ticket star is computed from the leans:** the highest starred lean's star, plus ½★ for each further strong lean (a second starred lean at 3★ or more, or a rare trait), capped at 5★. Price, the board's richness and a Material's base star (its Craftsmanship) read it. After the reveal, a unit's star is its best skill star (D-0464 item 2).
5. **The rest rolls normally:** all other slots (a unit's other skill slots, a Material's other found qualities) roll from the fixed curve and are filled by the existing deal and AI picks, so the reveal still has surprises; a Material keeps its level cap on quality stars (mercs.md Materials), clamping a lean that would exceed it.
6. **Progression:** the board, Inn and Market give more leans and stronger leans over the game (D-0464 item 1). A plain 1★ ticket has no leans and rolls fully free.
7. **The Strangers' pull ladder** (D-0304) is dropped (Claude's lean, open below): the upside comes from the tail above each floor. Materials lose the ladder the same way.
8. **Captives** use the same Stranger ticket (D-0428).
9. Forge.md, mercs.md, quests.md, combat.md follow on acceptance.

## Consequences

- Build after the tenths stage and before the balance pass: one `ticket` shape and generator (leans, star, text), chips in GUI and CLI (text-UI parity), AI prompts take the leans as given facts, params for the floor, the "likely" chance and the star formula, tests, bench columns (leans per ticket, hit rates).
- The hunt for a skill becomes visible on the board; this replaces the earlier "trust the RNG" wording for rare skills (quests.md).
- Ignore old saves (D-0449).

## Options considered

- The lean as the center of a spread: a third of results fall under the ticket's words; rejected in favour of the floor (Claude's lean, the designer asked which is better).
- Two ticket systems (units, Materials): rejected by the designer.

## Not decided (open holes)

- Whether the Strangers' pull ladder is dropped (Claude's lean: yes).
- Whether a second starred lean is a full floor (Claude's lean: yes) or softer.
- The "likely" chance, the star formula's extras and how many leans a ticket carries by tier (the balancer).
