---
id: E-0740
title: "Fort decorations for v6: the art style, then one for every goal and achievement"
date: 2026-12-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which art style do the fort's decorations get, and what are the 157 of them?
verdict: "Like the people, with a slimmer outline, nine a sheet, each with an effect; 157 drawn, assets v6/decorations"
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

**Round 8: all of them** (point 3790). `table.py sheets` from `list.txt` and `game.txt` (names, effects, motion): 15 sheets, seven of the pictures twice. `linecheck.py` on all: eleven sheets were 4.5 to 6 px outside, thicker than the chosen 3 to 3.5. The words changed to "solid near-black outlines, slim and even, only a little thicker around the outer silhouette" and those sheets were drawn again (3 to 4 px; sheet 12 came out at 2 and was drawn a third time with "thickest around the outer silhouette": 4). `finish.py look`: Haiku compares each picture with its words. Left as they are: the campfire's pot hangs from two poles that show, the juggler has four balls, the balloon stands on a pedestal; their texts were made to fit. `pick2.py`: the second try only for the water wheel. `finish.py points`, `fx.py`, `tabs.py`, `export.py`: the game's files (assets `v6/decorations`). `page8.py`: the page, all 157 moving, from those files. `marks.py`: Haiku's marks, not used to choose (it saw the grey ground as a fault). Checked in the browser: all pictures load, no errors, no sideways scroll at 390 px; stills read by Haiku, the movement itself seen by nobody yet.

**Round 9: accepted, with changes** (point 3794). The page had turned a circle cut out of the finished picture; the water wheel's circle also held falling water, a post and a second rim. Now drawn in parts, nine a sheet: `wheel1`, `wheel2` (wheels, suns' rays), `stand1` (stands with room for a wheel), `sun1` (stem too short), `sun2`, `clock1`, `spot1` (nine spotlights; number 9). `layers.py` puts them together at measured middles. The Wheel of Fortune's true circle, by its edges: middle (183, 193.3), 3.5 px off what Haiku had read; `fortune()` takes its painted face and its pointer out of the accepted drawing. The other 19: a soft bend in a shader in place of box cuts (Haiku saw seams on 9 of them). Flip and beam in `page8.py`.

**Accepted** (point 3797); the Standing Torch and the Iron Lantern have changed places.

**Learned:** Codex now and then paints a faint backdrop on a transparent sheet (3 of 12): `cut.py` shows it as "see-through" under 0.4; draw again.

**Four more** (31 December, v6-todo B58, D-1103 points 4099, 4103), for the goals Changing sides, One of us, Thrall recovery and the epithet Already Friends: Silver Wind Chimes, Tall Bookcase, Strawberry Pot, Golden Carousel. One sheet, `all16`: each twice, the carousel three times. Outline 3 px outside, 2 inside. Haiku: all nine whole, no writing; the carousel's lamps have a little painted glow, and faint patches show beside the strawberries: `pick16.py` takes the better tries and takes the faint pixels off; what is left is no more than on the accepted ones. The middle horse's hind legs looked slightly doubled to it. The chimes swing (the soft bend). The first thrall is now called Introduction to thralls in `list.txt` and `game.txt`. Three of them are replaced (below). The sounds of E-0758 do not have the four.

**Three of the four thought up again** (point 4112: the Strawberry Pot "make no sense for thrall related"). Proposed, nothing drawn:

| Goal | Concept | Why |
|---|---|---|
| Changing sides | Flower Cage: a tall iron birdcage standing open, climbing roses growing out through its bars. | a cage that is no longer one; iron and red, as the captives' others. Free Golden Bird has a cage too, but there the bird is the picture |
| One of us | Friends' Bench: a wide carved bench with furs and red cushions, a lantern hanging from its arm. | a seat among the others; the other two seats are for one |
| Thrall recovery | Red Smoke Burner: a black iron incense burner hanging from a tall hooked stand, red smoke curling out. | incense is burned where people rest and heal; black iron and red, as the thralls' others |

**Drawn** (point 4113: "One of the thrall one should be a classic hanging cage"): Hanging Cage for Introduction to thralls, whose Black Thorn Lamp moves to Thrall recovery (no smoke burner); Flower Cage; Friends' Bench. Sheet `all17`, each three times, nearly alike; `pick17.py` takes one each and clears the haze between the bars. Outline 4 px outside, 2 inside. Haiku: whole, no writing, the door open, room for three. The cage sways 2.5 degrees; its two outermost positions looked right (post straight, no tear), the movement itself seen by nobody. The wind chimes, bookcase and strawberry pot are out of the game's files.

**Accepted, but for the carousel** (point 4114: "Carousel makes no sense in our game. Rest good"). Idea for its successor, not answered yet: Friendship Cup.

**The newsboard** (point 4117: "put a newsboard"), for Already Friends in place of the carousel. Sheet `all18`, one text nine times: nine different looks came back (roof and crest differ), outline 3 to 4 px, no readable writing (Haiku). `pick18.py [number]` takes one, number 1 now; then `finish.py points newsboard`, `export.py`, E-0744 `export.py deco`, `doctable.py`. The papers don't sway: the soft bend would bend the board behind them. **Accepted** (point 4119).

**Six for the goals of point 4421** (2 January 2027, point 4627: "decorations: sure", "the decorations look fine"): Lion Shield, Fire Arrows, Spinning Wheel, Flower Ladder, Mug Tree, Old Book Stand. Sheets `all21`, `all22`, three takes each, shown with `page21.py` (https://claude.ai/artifact/5mvhmfLoKTUAqEUFeWYBSS). `wheel21.py` makes the Spinning Wheel's turning spokes out of the drawing itself. The flames of the shield's torches are measured by their colour, Haiku had them too far to the middle. `into21.py` brings all into the game (run on 2 January; its last step stopped at the goal Production Tiles, which comes with point 4613's split: folder 1 gives it `"wins": "flower-ladder"`; the other five were set by hand).

## Verdict

Drawn like the people with a slimmer outline (3 to 4 px at the size seen), nine a sheet, each with a moving effect. All, 161 since 31 December and 169 with the two of point 4302 and the six of 4627, are in the assets repo `v6/decorations`; everything the implementor needs is in [decorations.md](../../docs/design/decorations.md).

## Next

Nothing; the game is built from [decorations.md](../../docs/design/decorations.md).
