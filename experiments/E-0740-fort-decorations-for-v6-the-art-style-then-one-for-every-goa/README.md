---
id: E-0740
title: "Fort decorations for v6: the art style, then one for every goal and achievement"
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which art style do the fort's decorations get, and what are the 157 of them?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 points 3769, 3770: decorations are made again for v6, one for each of the 51 goals and 106 achievements, standing in the rooms' slots. The art style is settled first.

## Setup

1. `styles.py`: four decorations taken from real goals and achievements (Frying Pan, The nightmare, Weeding Day, Sea Legs), the same words in five styles. Like the people: the sprites' own line (points 233, 2833). Like the rooms: the same with "Richly detailed" (point 2890). Big and simple. Painted, no outlines. Figurine, glazed porcelain with gold.
2. `./draw.sh style-a`: Codex, no money, transparent, about a minute a sheet. `python3 cut.py a`: the four cut apart.
3. `python3 scene.py raw/page/img`: five finished rooms with three of their workers, in two layers, the decoration's slot between them (assets `rooms.json`: as tall as a person of 190 cm). `python3 page.py`: the page.

## Result

**Round 1:** https://claude.ai/artifact/WeaVgrgmcYryWr7Vz4wqBi. One drawing a style; "Like the rooms" drawn twice, the first had a painted backdrop.

- Haiku, one look a room: 1 (like the people) reads as the same hand in all five rooms; 2 (like the rooms) in most, sometimes paler; 3 (big and simple) is the easiest to see but looked pasted on in the Great Hall; 4 (painted) looks foreign in all; 5 (figurine) is mixed.
- Things nearly as wide as tall (skull, plant, clam) take up to 29% of the room's width; the slot was planned for 20%. The list should have mostly tall, narrow things.

## Verdict

Waits for the designer.

## Next

The style, then the list of 157: one plain sentence each, a dozen shown first; nothing drawn before the list is read.
