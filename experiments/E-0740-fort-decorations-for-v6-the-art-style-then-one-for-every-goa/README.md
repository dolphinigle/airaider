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
3. `python3 scene.py raw/page/img`: five finished rooms with three of their workers, in two layers, the decoration's slot between them (assets `rooms.json`: as tall as a person of 190 cm). `python3 page.py`: the page (round 1's: `page1.py`).

## Result

**Round 1:** https://claude.ai/artifact/WeaVgrgmcYryWr7Vz4wqBi. One drawing a style; "Like the rooms" drawn twice, the first had a painted backdrop.

- Haiku, one look a room: 1 (like the people) reads as the same hand in all five rooms; 2 (like the rooms) in most, sometimes paler; 3 (big and simple) is the easiest to see but looked pasted on in the Great Hall; 4 (painted) looks foreign in all; 5 (figurine) is mixed.
- Things nearly as wide as tall (skull, plant, clam) take up to 29% of the room's width; the slot was planned for 20%. The list should have mostly tall, narrow things.

The designer: "like the people is best. but thats an idiotic looking decoration" (points 3771, 3772).

**Round 2, the same page:** `round2.py`, two sheets of five in the accepted style. For their own rooms: a suit of armor (Smithing, Smithy), a spice cabinet (Cooking, Cookhouse), a great globe (Lore, Reading Room), a rose trellis (Nature, Farm), a marble lion (Leadership, Guild Hall). For any room: lemon tree, golden harp, stained-glass lantern, parrot cage, silk screen. Haiku: all whole, on the floor, fitting their rooms; the silk screen is the least at home in the cave kitchen.

**Round 3, the same page: nine a sheet, 3 x 3** (point 3774: "theyre actually too sharp i think"; "try 3x3?"). `nine.py`, `SIZE="Square 1:1, 1024x1024" ./draw.sh nine` (comes back 1254 x 1254), `cut9.py nine`. The silk screen is left out. The hardest edges as shown in a room 505 px high (99th percentile of the steps between pixels): people 86 to 114, five a sheet 114 to 155, nine a sheet 89 to 121. Two rows of five (`ten.py`) came back with a backdrop and was not used.

**Round 4, the same page: every decoration with an effect** (point 3775: "looks good. but i think for decorations you want all of them to have particle effects so they satand out more. think of lamps, etc"). `glow.py`: a flame knight (Smithing), a copper tea urn (Cooking), a star globe (Lore), a rose arch with lanterns (Nature), a lion candle tree (Leadership); a stained-glass lantern, a cherry tree, a marble fountain, a crystal cluster. `points.py`: Haiku reads each place on a grid (`points.json`), all right at the first look; `effects.py`: the sources for v5's particle system, played live by `page.py`. Those effects are v5's stand-ins, the real ones come with Godot. Light adds to the picture on its own canvas; petals, water and steam lie on another, or they come out grey.

**Round 5: the 21 legendary skill rewards, each in its own room** (points 3777, 3778, 3780): `skills.txt` the concepts, `epic.py` the painter's words, three sheets of nine (the third with second tries of seven), all clean at the first go. `points5.py`: files by key, Haiku reads the places (`points5.json`) and marks each drawing (`raw/look5.txt`: 5 to 9 for true to the words, 7 to 9 for beautiful). `scene.py`: 21 rooms; `effects5.py`, `page5.py`: the page, on the same address. Where the drawing left the words: the flying ship sits on its stand, the titan holds the sun overhead, the axe stands head up, the staff touches its foot. After the first look the effects of the ship, crown, scales and bow were made stronger, the sword's weaker; all five read right after it.

**Round 6: the outlines** (point 3784). Three sheets of the same nine: `ink1` (drawn fresh, with the sprites' line "Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes."), `inkm1` (redrawn from the finished sheet with the same line), `inkr1` (the same and a sentence more on heavy lines). `linecheck.py` measures (`outline.py` the outer line, `inner.py` the lines inside), px at the size seen:

| | outer | inside | % of the picture that is line |
|---|---|---|---|
| people | 5 | 2.2 | 17 |
| rooms | | 2.0 | 14 |
| before | 2 | 1.0 | 10 |
| `ink1` | 3 | 2.0 | 19 |
| `inkm1` | 5.5 | 3.0 | 26 |
| `inkr1` | 6 | 3.0 | 28 |

`lines6.py`, `page6.py`: the page. Haiku can't judge line weight: it called most of them thinner than the workers' lines, the heaviest too.

**Round 7: the list, the wall, the 21 in the chosen line** (point 3786). The line: `ink1`'s words (outline 3 to 3.5 px, inside 2.0). `ink2`, `ink3`: the other 12 of the 21 (the star globe is still in the first, thin line: redraw it). `list.txt` the 136 concepts, `list_check.py` checks every name against goals.md and epithets.md. `day1`: nine everyday things, lamps mostly. `wall7.py` the wall demo's pictures at the fort's own sizes (E-0674 page4.html); `page7.py read`, `page7.py` the page with three tabs. Order from back to front: rooms, wall, walkway, decoration, its effect, people walking, rail.

**Learned:** Codex now and then paints a faint backdrop on a transparent sheet (3 of 12): `cut.py` shows it as "see-through" under 0.4; draw again.

## Verdict

The style: like the people. The kind of things: waits for the designer.

## Next

**Now:** `list.txt`, the 136 concepts, and the wall demo (point 3786) wait for the designer. After the yes: 15 sheets with the star globe, then the effects' places, then the export.

The list of 157, one plain sentence each: the 21 skill rewards first, each for its skill's room; nothing drawn before the list is read. Each row names its effect.
