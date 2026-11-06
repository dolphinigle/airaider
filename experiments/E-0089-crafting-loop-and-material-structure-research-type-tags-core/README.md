---
id: E-0089
title: Crafting loop and material structure research: type tags, core loop, orders and demand
date: 2026-11-06
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What is a good core gameplay loop for a crafting-based money maker in a weekly turn-based squad game, should loot materials carry type tags, and how should orders and demand work?
verdict: Crafting is shallow as a button but deep as a loop; our missing parts are typed inputs, a demand side and a ladder; proposed in D-0395 (Kind tag, order book spine, per-recipe mastery and patron standing)
decisions: [D-0394, D-0395]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (2026-11-06, verbatim): "still not great. pls look around for more. is crafting really this shallow? what is a good core gameplay loop for this money making mech? eg do we want materials we found to have "type tag"? eg "type: weapon base" etc?". E-0087 and E-0088 studied what crafting feeds and the craft act. They did not study the loop around the act (where inputs come from, what the player decides each cycle, what makes the next cycle wanted, how output becomes money and growth) or the structure of the items themselves. Today airaider's materials have a star, a level and skill mods and no type or subtype (D-0304). We ask: where does depth live in games with deep crafting; should materials carry type tags (base type, material family) and what do tags enable; what core loop makes crafting the money maker; how do orders and demand keep it interesting. A finding that depth lives in item structure and the economy loop, not the act, would reshape D-0393 and D-0394.

## Setup

Three research agents (Opus), notes in `notes/`: **K** item and material structure (base types, tags, tag-gated mod pools: Path of Exile, Last Epoch, Diablo, Grim Dawn, Warframe, Monster Hunter, Bannerlord and others), **L** core loops of crafting-as-business games (Shop Titans, Recettear, Moonlighter, Potionomics, Monster Hunter, Warframe, Wartales and others), **M** orders and demand mechanics (commission boards, customer wants, trends, reputation). Claude synthesizes candidate loops and a tag scheme for the designer. No game code.

## Result

Notes K, L, M in `notes/`; synthesis in [D-0395](../../docs/decisions/D-0395-make-crafting-a-money-loop-of-typed-materials-patron-orders-.md).

- **K (item structure):** every deep crafting game gives items at least one category tag; in 8 of 10 deep games the act is close to a button and the depth is non-fungible, sourced inputs. airaider's materials are fungible (star, level, mods, no kind), so a given skill shows up about 10% of the time; a Kind tag limiting the mod pool to 6 to 8 skills raises it to about 30 to 40% and does four jobs (gates mods, routes to a division, gives orders a noun, makes quests sources).
- **L (loops):** depth lives in five beats: typed sourcing, processing multipliers, item structure, demand that pushes back, a ladder. Candidate loops: the order book (spine), hunt to forge (sourcing), house workshop (kept small).
- **M (orders):** WoW's crafting orders failed by being generated from the whole recipe list; fix is one concrete fill path per order; three orders per division in fill-rate bands; saturation and a weekly purse for direct sale; per-division standing worth building only if it changes the board.

## Verdict

Crafting was shallow as designed because we had the act and some inputs but no kind of material, no demand side and no ladder. D-0395 proposes all three. Untested.
