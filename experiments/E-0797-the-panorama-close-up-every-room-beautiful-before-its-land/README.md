---
id: E-0797
title: The panorama close up, every room beautiful before its land
date: 2027-01-02
status: running
type: lab
question: Does a land repainted in pieces make every room beautiful when that room fills the whole screen?
verdict: yes; accepted on the Taiga in summer (D-1103 points 4413, 4433, 4439, 4443), all 56 lands and seasons drawn the same way and in the assets
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 4396): the panorama makes most rooms ugly once a room fills the screen. We look for a land that stays sharp and quiet behind a room at the nearest zoom, and still moves in depth, sideways and up and down.

## Setup

One land first: the Taiga in summer. Work folder: `airaider-data/panorama-page/` (the page `index.html`, `pan.js`; the pieces and their scripts in `work/`). Each piece of the old painting is enlarged, painted again sharp on Codex at 1774x887 (`draw.sh`), laid back by `fit.py` and joined (`join.py`, `build.py`). `view.py` shows one room over the land by the game's own rules, without a browser.

- Near ground, the trees beside the fort: at the rooms' own sharpness.
- Far land and loose trees: 1.6 times finer than now.
- Deep ground: the old colours with a stone's detail over them, no line at the join.
- Farther land lighter and hazier, the near ground darker, so that the room stands out.

## Result

Measured in build 0.6.3 at the nearest zoom, 1080p: rooms are drawn about 1:1, the near ground and the deep ground are stretched 6.3 times. That grass fills over half the height behind every room on the ground floor.

The repainting in pieces works: nine meadow pieces fit the old painting with no shift, likeness .94 to 1.00, and colour steps at the joins of at most 2.4 of 255. The other 32 pieces are being drawn.

## Verdict

Accepted (D-1103 point 4413): "yes very good ... very clear even if i zoomed all the way in". Left: the other lands and seasons; counted by this method, about 40 pictures a land and season.

## The first page (2 January 2027)

All 32 pieces drawn (none failed; likeness .90 to 1.00, shift 0) and joined by `work/build.py`; the page draws them in `new.js`. In Chrome: no errors, all pictures load. Found and mended: no grass between the new trees and the new meadow's ends at both sides of the fort (the old front's grass stands there now). `work/shots.mjs OUT mode:what:key …` takes pictures of the page; `work/all.py` makes the small whole fort. [The fort and its land, close up](https://claude.ai/artifact/SxSCTADm8ySXvx2AZrtvN6) is accepted.

## Mended after the designer's look (2 January 2027; points 4422, 4426)

- **Big trees beside the fort** were cut by my fixed box: 10 more pieces, up to the highest crown and in to the last branch. `build.py trees` prints how much is opaque on its own top and inner edge: it must be near 0. Far out at both sides trees and meadow fade into the old front (two more meadow pieces, `join.py`).
- **Loose trees in the distance:** about half were damaged in the accepted painting (cut apart where they overlapped). `whole.py` lays every cut-out on a sheet with room round it, `prompts/whole.txt` and `prompts/row.txt` have them painted whole; `build.py whole` tells the trees apart by their own outline and writes `whole.json`. Bare pieces of trunk (six) are out. 8 pictures instead of the 8 loose sheets.
- Taiga in summer now: 12 far, 8 loose, 22 big trees, 11 meadow: **53 pictures** (the stone tile is out again).
- Nine views in Chrome, looked at by Haiku: no fault of the land left. `seeat.py` shows a place of the land without a browser.
- Waiting: the designer looks again. Then other lands; known faults there: Hills (a road sticks out), Forest (the same on its second layer), Waterside (its coconut trees).

## Under the ground, and without the fort (2 January 2027; point 4431)

- The stone tile with its detail is out: the accepted `deep.webp` lies there as it is. The sharp meadow fades into the old front's cut earth over its last 80 units (colour and sharpness measured row by row: no step), and the old front ends at 1,000, where it is the same as the deep picture to 1.6 of 255; at its own end, 2,177, the two differed by 49.
- "Hide the fort" (or F) on the page. Seen without it, the near grass stood yellow against the far meadow's blue-green: it now begins in that colour and grows warm towards the rooms' feet (`back` in `new.js`).

## All lands and seasons (from 2 January 2027; point 4433): `all/`

One pipeline for every land. Work folder `airaider-data/panorama-all/<land>-<season>/` (`ask`, `prompts`, `raw`, `out`, `look`). **Since 3 January 2027 `raw` is in Google Drive only, and `ask` follows** (sets `lands-drawn-2027-01`, `lands-guides-2027-01`; [archive.md](../../docs/archive.md)): restore a land's two folders before mending it. The page's light copies (`panorama-near/near`, `pack`) are removed: `light.py`, then `pack.py` makes them.

| Script | Does |
|---|---|
| `cutall.sh`, `cut.py LAND SEASON`, `words.py` | cuts the old painting into pieces, writes each one's prompt, and `todo.txt` |
| `bulk.sh LANES` | the whole run: two lands at a time, `drawall.sh` draws (Codex only), `like.py` holds each piece against its old one and has it drawn once more under .8, `join.py` joins, `small.py` turns the working pictures into WebP. **Stops at 94% of the Codex week** (`STOP`). A land's name in `HOLD` makes it wait. Start it again and it goes on where it was |
| `join.py LAND SEASON` | `out/*.webp` and `near.json`, the one list for the game and the page |
| `see.py`, `check.py LAND SEASON` | the land from `near.json` alone; six views, each looked at by Haiku (`look/`) |
| `vectors.mjs` | `put-check.json`, the test numbers for the game's `LandPlace` |
| `near.js` | the page that shows any land from `near.json` |

About 800 pictures a season, 3,200 in all, a minute each. Old faults mended on the way: the Hills' road that stuck out (`cut.py`), the Forest's path on its second layer (`words.py`, NOPATH), the Waterside's palms (PALMS).

**Everything in its true size (point 4439).** The first words said "at the same size" of a blurred picture, and the artist made its blobs into giant plants: flowers of 15 to 40 cm in the Forest. `words.py` now gives each near piece's real size (4.9 x 2.4 m, a person two thirds of its height) and what that means for grass, leaves and flowers (SCALE, GROUND, CROWNS), and for far pieces that no single leaf can be told apart (AWAY). `scale.py OUT PICTURE...` draws a person at true scale on a near piece and has Haiku measure the plants. `reword.py` gave the lands already cut the new words and sent their near pieces back to be drawn. The Taiga as it was accepted: `airaider-data/panorama-taiga-summer-accepted`; the trial: `airaider-data/panorama-trial-scale`.

**The view through the Gate (the designer's measure: near ground a fifth to a half).** `gate.py` measures every land; `cut.py` `LOW` and `lower()` lay the near ground down where it stood too high, `clear()` moves the Desert's grove to the right of the Gate. `recut.py LAND-SEASON...` cuts a land again and keeps the drawings of pieces that did not change.
`veil.py` measures how high the layers behind reach in the Gate's view; `join.py` `DOWN` sets the Forest's and the Jungle's close layer lower, in `near.json` itself. The Forest's by 75 in summer and by 45 in the other seasons, where the ground is higher: lower, only the bushes' tops looked over it, as if sheared. `edge.py` measures how wavy the near ground's edge is. **The step at both sides of the fort (2 January, about 05:15):** `cut.py` `lower` gave two columns one key and averaged them, so the lowered ground jumped by 30 cm at x 640 and 7340 in 17 lands and seasons; mended, and m-3 to m-7 drawn again there (`FORCE="m-3 …" recut.py`). `hit.py` tells which cut-out shows at a place of a view. **Filler in the old paintings:** in Plains and Riverlands, autumn, winter and spring, the ground picture's rows from 662 down are stretched pixels, a mosaic the near ground hid until it was lowered; `under.py` (called by `join.py`) puts the new painting above there, mirrored. The mark of surf in the Waterside's sea belongs to an islet and is in the old painting.

**The designer's page** (`airaider-data/panorama-near/`, its sources here): `light.py` makes light copies, `pack.py` one file a land, `shots.mjs` looks at it in Chrome. `pages.py`: three pages with one menu, since an artifact holds 256 MiB (slugs aa8b359f-9a14-46a6-b8df-9cd12f0ac4a9, 3df5bd78-2507-41db-9823-8bb66b325246, fdb08534-ecab-41d1-9514-dfa971dcc36f).

**Result (2 January 2027, 07:45):** all 56 lands and seasons drawn, 3,176 pictures in use and about 310 drawn again, from 44% to 62% of the Codex week. Each was looked at by Haiku in seven views; the assets hold what was joined, file by file. Left as they are: a soft patch in the Desert's old deep painting under the Gate; foam in the Waterside's sea round an islet, seen apart from it from very high; a stone slab on the Marsh's path; all three in the old accepted paintings.

## Mended land by land after the designer's look (2 January 2027; point 4457): summer first

**State (3 January): all 56 are made, looked at with own eyes from the Gate, both sides and high up, mended, on the designer's three pages, marked for movement and in the assets.** All are accepted: the 14 summers on 2 January, the other seasons, made by the session alone, on 3 January ("i think they look fine", point 4794). The Mountains have the summer's deep rock in autumn and winter too (`land/mountains/autumn-deep.webp` and `winter-deep.webp` are another land's earth; a new `join.py` run puts them back). The Desert's row of palms on the right, in three seasons but not in summer, stays ("eh w/e. they all look fine i think").

**Mending by eye, after `join.py` (each keeps the originals in `airaider-data/panorama-all/kept/` and can be run again; a land joined anew needs its own again):** `slope.py` (Forest), `shore.py` (Riverlands), `mendfront.py` (near ground of eight lands), `behind.py`, then `farhole.py`, then `seam.py` (Hills' far layer), `stain.py` (Plains in spring), `ghost.py` (Volcanic in winter), `stairs.py`, then `scraps.py` (Volcanic), `falls45.py`, then `cliff12.py` (the Tundra in autumn, winter and spring: cliffs, falls, far hills; the designer saw holes in the falls there, point 4802). Then `wet.py`, `moves.py`, `look/` (three views), `export.py`, and for the page `light.py`, `pack.py`, `pages.py`. Look from the sides and from high up too: the Gate hides most faults.

**How the seasons are made.** What was set for a summer (how low a layer lies, the horizon, the curve, what is dropped) now holds for all four (`each`, `Y4` in `join.py`, `layer.py`, `rim.py`). The plants change, never light, rock or water (point 3480); no snow in Desert, Riverlands, Marsh, Waterside, Savanna, Wasteland.
1. `season.py` has every new summer picture painted again in the three seasons (75: the layers of Forest, Jungle, Riverlands; Hills' sides, the Mountains' far range, Waterside's island), `drawlist.sh LIST LANES` draws any list. The shapes hold to the point.
2. `bowl.py LAND SEASON cut` cuts those layers, drawn in `<land>-hi-<season>`; `recut.py` cuts the lands again whose front or far layer changed; `missing.py LAND-SEASON...` lists what is undrawn.
3. `fine.py cut|put`: the near ground without leaves as large as a person (Forest, Hills, Volcanic, Marsh, Wasteland, Plains in autumn, Marsh in winter): the blobs are taken out of the guide, the summer piece beside it shows how small things are. Words alone had not helped.
4. `grove.py`, `dune.py join SEASON`: the Desert; only the oasis' bushes are drawn again. `waterline.py SEASON`: Waterside's island.
5. `join.py LAND SEASON`, then `moves.py`, then look with your own eyes.

**Next:** nothing but what the designer names; folder 1 builds it (v6-work 7.5b).

**How Riverlands is made:** `bowl.py riverlands cut`, draw `riverlands-hi`, `join.py riverlands summer` (front and all), `moves.py`. The river (`shoal.png`, painted from the concept t1 as the Gate sees it, `shoal-0` to `-3` in detail) is turned by `river()` into the ground's rows, so every ripple keeps its shape; its far edge fades in over the far shore's own water, so the coast and its mirror are seen. No lilies (the designer). The farthest layer is the concept's soft blue hills (`riverlands-leap` hills.png), never a snowy mountain; `deep()` lays them deeper, because the game's air makes far things paler: painted in the concept's own blue they looked like snow. `ease()` brings the near hill down to the low ground beside it, `whole()` keeps purple flowers that the magenta key took for background, `unpink()` takes the key's pink out of the leaves.

**Look at the lands with your own eyes (the designer, 2 January: "pls vision it yourself too there are many issues"):** the Gate, high up, both sides, beside the concept, and each cut layer on yellow. Haiku gave 9 of 10 and missed a torn front, holes, a missing coast and squashed water.

**The Desert's ground:** `dune.py cut`, draw `desert-hi`, after every `join.py desert summer` run `dune.py join`. **Waterside's island:** `waterline.py`. Two pictures that only touch leave a hairline: lay them two units over each other.

Before this: (14:30) accepted: Plains, Wasteland, Hills and Forest (both in full detail, joined), Savanna, Taiga (all four seasons), Mountains, Marsh, Tundra, Volcanic, Desert (but its pathway has to be seen from the Gate). Waterside (one island, .75, in open water) and Desert (the caravan road, `desert-ground/raw/pics/R.png`, built in) wait for a look. Jungle, made again from the original concept picture (`original/raw/pics/jungle.png`, without the fort; layers in `jungle-layers`, used from `jungle-bowl/raw/pics`): back, valley with ziggurat and river, ridge, near. Riverlands, the chosen delta seen from our hill (`riverlands-concept/raw/pics/h3.png`; layers in `riverlands-layers`, used from `riverlands-bowl/raw/pics`): blue hills, one water country with 71 standing things, the slope. Both quick versions are on pages 2 and 3 and wait for a look. After that full detail (`HI` in `bowl.py`, `cut`), then the other 13 lands' three seasons (Taiga's are done).

**What was learned**
- Count layers from the front. A higher factor is nearer.
- Show a rough version before drawing in detail.
- A painted layer pressed flat looks squashed wherever things stand on it. What works: the bare ground painted flat anew, with the standing things as pieces of their own on top.
- What crosses several pieces (a cliff, a waterfall, a hillside) is painted whole in one picture first, then cut. Pieces that each paint their own part do not meet.
- A ground painted anew moves its water: run `ashore.py` after it (Riverlands: 44 of 145 things had their feet in water).
- When a layer goes down, its mist goes with it.
- Near and far of one land need one palette: measure the hue of the greens (Hills' valley was 123 to 136 against 70 in front; 93 to 101 now; the concept has 77 against 63).
- The painter puts a light rim on the crowns against magenta: it shows as a white border. `bowl.py`'s `load` takes it off.
- A cut-out that shows a near and a far thing in one piece must be painted as two (Waterside's middle island). Leave each in its old place and size: the ground has its sandbank painted there, and anywhere else it floats (its foot belongs on the sand path's front edge: measure the sand by column). Only its `row` sets its depth.
- Taiga had a loose crown without a trunk, cut flat, right of the road's end in all four seasons: taken out by `patch.json`. Look for cut-outs whose foot is dead flat.
- A far layer looks far only by the size of its trees. Jungle beside the accepted Forest: a crown 15% of the picture's height against 9, the tallest 65% against 14. Words alone ("a tenth of the height") did not hold; what did: attach a rough guide, the layer's own picture at a third of its size laid side by side and in rows, and say that only its sizes are right (`jungle-bowl/ask/*-far.png`).
- A layer without an end, among layers (Riverlands, `bowl.py` `country`): the bare country painted as one ground, its rows moving from the horizon's factor (.02, the hills behind get the same) to the front's, and trees and bridge cut out as pictures of their own. A ground with other water than before: what stands in it is moved to dry land, the bridge goes where both ends are dry (searched). "Islands" alone came out as flat discs with hard rims; with the concept attached and banks, sand and shallows named, they are natural.
- **A new look is a whole new picture first,** not a patched layer: Jungle and Riverlands got worse with every mended layer, and right at once when the layers were taken from one beautiful picture (the original concept; the chosen delta). Every land is seen from the top of a hill that goes down to the scenery.
- The rows of an endless ground move evenly (Plains: .5 over 345 rows). A table that goes faster near us smears the nearest water when one looks from high up.
- The far trees are the same kinds as the foreground's: say the plants by name and a share ("nine of ten"), attach the foreground as the second picture, then ask for the share of round leafy crowns layer by layer. "Tropical jungle" alone gave round crowns and blossom trees.
- The back layer carries a land: one great sight in it (a waterfall, a pyramid), peaks whole at the Gate, its foot just under the ground's line.
- Trees too large in a good painting: no words make them smaller; a guide does, the layer's own leaves at a third of their size in thousands of ragged patches from chance places (laid side by side they repeat, and the painter copies the repeat; `repeat` of the autocorrelation under .05), with the finished layer as the second picture. The folds get lost: put the old light back by code.
- What is very far away has a factor of .01 or less, and the ground's horizon the same, or the foot slides.
- A thing on an endless ground moves with the row where its own foot stands, never with the thing it was grouped with (Volcanic's horn of rock slid up to 34 points over its ground): `feet.py` lists and mends it, `join.py` calls it.
- What lies flat on a ground (Riverlands' clear shallows) is a piece IN that ground's `pieces`, not a layer over it: then it stretches row by row with it. As a layer with one factor it floats.
- A front whose old large pieces were cut before the small side woods (`front-bowl.webp` in `near.json` is the sign: half as sharp): `cut.py LAND summer`, move the changed `f-` and `m-` pieces out of `raw/pics` and the old `.webp` cuts out of `ask`, draw, `join.py LAND summer` (it builds the far layers too, about 3 minutes).
- Each layer is richer and has more contrast than the one behind it, as SEEN (with the game's air on it): measure, then set `TONE` in `bowl.py` before cutting the pieces.
- **Tree sizes are checked over ALL layers together,** each against the next: height on the screen at the Gate, at most about a third of the way from the horizon down to its foot. Two rounds were lost by mending only the layer named (Jungle's huge palm stood in the valley layer; Riverlands' far woods were bigger than the willows before them). To find a thing's layer: draw the land with one layer more each time.
- Look at what a script says at its END before looking at its picture: the first new Riverlands had not been built, and the old one was judged and reported.

**Scripts in `all/`, beside those above:** `foot.py` (cut feet painted down), `layer.py` (a layer's missing lower part, or a whole new one), `rim.py` (edges), `floor.py` (one flat floor; Jungle only now), `stand.py` and `parts.py` (a land built from floor, back and separate standing things), `ashore.py`, `bowl.py` (a land of a few whole layers, each set by its height in the Gate view; the new Forest), `patch.py` (what was mended by hand, laid on again after every join: `<land-season>/patch/patch.json`; its pictures come from `mend/`), `draw2.sh` (two attached pictures). In `join.py`: `SET` (how much lower, and the factor), `BIG` (layer enlarged), `NEARER`, `DROP`, `SINK`, `EVEN`. Heavy steps share one lock (`panorama-all/heavy.lock`) and run niced; `NICE=0` for an urgent one.

**Not repeatable from the scripts yet:** these went straight into `out/near.json` and a new `join.py` run would undo them: the whole Forest (run `bowl.py` again), Desert's `ground-bushes.webp` (from `desert-ground/raw/pics/G.png`), Riverlands' `ground-flat.webp` (from `riverlands-ground/raw/pics/G.png`, then `ashore.py`). After a yes, each is recut from its new source and drawn in detail. Waterside's cliff is its piece `b71-0-0.png` and stays.
