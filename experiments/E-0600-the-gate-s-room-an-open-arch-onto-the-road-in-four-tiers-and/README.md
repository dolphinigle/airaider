---
id: E-0600
title: The Gate's room: an open arch onto the road in four tiers, and its icons, on the Codex subscription
date: 2026-12-20
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does E-0428's room template draw a room you can see out of, with a road mercs can walk in by, the same in four tiers?
verdict: Yes, first draw. One picture a tier (1672 x 941) keeps the arch, horizon and road within 0.05 of each other, so one walk-in fits all four.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The Gate (D-1103 point 1826) is a room mercs walk into from far away. The walk is drawn by the game over the picture, so the arch, the road and the horizon must sit in the same place in every tier, with nothing standing in the way.

## Setup

`gen.mjs` writes four prompts from E-0428's tier ladder (tiers 1 to 4) and style line, the arch's place given in thirds and quarters of the picture. `draw.sh room-t<n> ref/style-t<n>.png`: one `codex exec` image call each, the War Room of the same tier attached for style. `cut.py rooms`, then `cut.py icons`: each room's middle square (a drawn 2x2 icon sheet was tried first, `prompts/icons.txt`, and dropped). A picture a tier, not E-0430's six-panel sheet: the subscription's sheets are too small to cut six rooms at 1520 x 855.

## Result

5 of 5 calls fine, no re-rolls, no cost. Haiku on the rooms: 4 of 4 pass, nobody and nothing in the arch, floors to the bottom edge, one gate getting richer. Arch 0.31-0.33 to 0.67-0.69 wide, top 0.02-0.09, horizon 0.50-0.55 (the game uses 0.54), road meets the floor at 0.74-0.76. The icons are cut from the rooms so the two always match. Haiku read "blue and gold doors" on tiers 2 and 4, first on the drawn icon sheet and again on the icons cut from the rooms; measured on the rooms, the blue is the banners beside the doors (and a trim on tier 2's arch), and the doors are brown, brown, grey-brown and dark (median RGB 102/78/59, 120/84/55, 108/96/73, 61/61/70).

## Verdict

Give a picture's geometry as fractions and separate draws agree closely enough for one animation over all of them. The road's land is painted in, so it does not follow the base's biome or season; v6 wants the arch cut out over the panorama.
