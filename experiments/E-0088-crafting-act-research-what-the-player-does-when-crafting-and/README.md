---
id: E-0088
title: Crafting act research: what the player does when crafting, and which interactions are fun
date: 2026-11-06
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What does the player actually do in the act of crafting across games, what is widely used and loved (including minigames and puzzles), and which versions can be played turn-based and as text?
verdict: Most games craft by recipe plus a button; the loved exceptions are short decision puzzles with visible state and a skip after mastery; proposed acts per division in D-0394
decisions: [D-0393, D-0394]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (2026-11-06, verbatim): "now the weakest part your research didnt even touch (wtf) is the crafting itself -- do it just "put random materials and go boom"? is that really what most games do? is there a fun minigame or something that widely used or soemthign? or fun? pls research properly wtf are you doing". E-0087 studied what crafting feeds, how divisions differ and what gold does, and it dismissed execution minigames by constraint without surveying what players love. This asks: what is the act of crafting in games, how common is each kind, which ones do players love after the hundredth craft, and what could be a satisfying decision-per-craft in a weekly turn-based game that must also be playable as text. If most games really are "pick recipe, press craft", that answer ends the search and we choose a depth deliberately.

## Setup

Three research agents (Opus), notes in `notes/`: **H** taxonomy and prevalence (including the academic survey "Crafting in Games", DHQ 2017, and designer writing), **I** well-loved crafting minigames and interaction models, **J** turn-based, puzzle, deduction, card and tabletop crafting. Claude synthesizes candidate craft acts with sample text-UI flows for the designer to pick from. No game code.

## Result

Notes H, I, J in `notes/`; synthesis and playable mocks (https://claude.ai/artifact/UqZCf14Kz34nDQQbeN762g) in [D-0394](../../docs/decisions/D-0394-craft-each-division-by-a-short-decision-act-with-a-one-click.md).

- **H (prevalence):** in the DHQ 2017 survey data 41 of 64 systems have no outcome variation; 19 of 28 item-making systems (68%) are a fixed recipe with a menu act. Estimate for commercial games: 60–75% menu and press, 10–15% real input choice, under 10% puzzle or minigame.
- **I (minigames):** loved acts are short puzzles with visible state (FFXIV rotation, Potion Craft map, Atelier loops, Potionomics ratio); timing minigames wear out; every lasting act has a skip (KCD autobrew, Potion Craft book, FFXIV macros).
- **J (turn-based):** well-loved exceptions turn each craft into a decision (Persona fusion inheritance, Qud mod slots, Potionomics, DQXI focus budget, Alchemists deduction); candidate acts: inheritance under a cap, ratio pot, order sheet, technique draft, temper push, reagent deduction.

## Verdict

Yes, most games are recipe plus a button. Proposed in D-0394: one short decision act per division (fusion bench, ratio pot, map, forge rotation), the first solve played and Repeat best afterwards. Untested; needs hand-play of the mocks and then a build.
