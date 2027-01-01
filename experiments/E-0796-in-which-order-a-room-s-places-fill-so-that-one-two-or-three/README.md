---
id: E-0796
title: In which order a room's places fill, so that one, two or three people look right: Haiku looks at all 420 rooms
date: 2027-01-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: In which order do the five places of a room fill, and which way does each face, so that one, two or three people look right?
verdict: 419 of 420 rooms have an order made for two people (24 rooms for many) and a facing for every place; in the game since 2 January 2027; the designer accepted twenty by chance.
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer saw rooms with one or two people where somebody stood badly (D-1103 point 4368, 4372 on facing). Each room has five places in a fixed order, the same in most rooms. Which should fill first, and which way should each face?

## Setup

`order.py`, Haiku over the game's own pictures of the 420 rooms with people put in. First **facing** (`faces`): each place alone, turned both ways, "which faces the thing they would work with"; at an edge always into the room. Then **order**: the numbers pick the four best pairs (balanced, apart), Haiku the best picture of them, then the third place of the three left ("optimize for 2, should look ok with 3 is the goal", 4395). Torture Chamber, Watchtower and Pillory Hall, 24 rooms, usually full: the best picture with four, which says who comes last. `orders.json`: `order`, `mirrored`, Haiku's reasons. An earlier run made for three people stopped at 182 rooms; its facing was kept. `page.py`: the page of twenty by chance. `put.py`: writes it into the assets' `v6/fort/rooms/rooms.json`.

## Result

- 419 rooms done, 43% of the places face left. `pasture-t1` has no answer (Haiku won't call a pasture a fort room) and stays as it was; the Pasture is drawn anew as a barn anyway (4414).
- Twenty by chance: https://claude.ai/artifact/9VrWwNdaE7ZY5hPmseTnTc. The designer: "i think the slot thing is fine ill leave to you". They saw the order made for three; the one for two was not shown again.
- With two people nobody stands closer than 12% of the room's width to another; with three it happens in 112 rooms, where Haiku still found it the best of the three.

## Verdict

Haiku settles facing and order well when it compares pictures; the numbers alone only sort out the worst.
