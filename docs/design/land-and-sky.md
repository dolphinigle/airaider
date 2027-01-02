# The land and the sky round the fort: the core document

What stands behind, under and over the fort in v6. **The pictures are finished: 14 lands, each in four seasons with its deep ground, all accepted (2026-12-29, D-1103 points 3576, 3585).** What is left is building it in Godot. The look is the designer's word, "very good" (pts 3065, 3067, 3076). *Rows and rules marked (C) are Claude's proposals, not yet settled.*

- **See it moving:** [The land round the fort](https://claude.ai/artifact/TfyEr3ia6qsRdmaTD6KtTV): every land, season, weather and hour, down into the ground and through the Gate.
- **The files for the game:** assets repo `v6/land`, its `README.md` and `lands.json` (which picture is which, how it moves, where each cut-out stands).
- **How it was made, step by step, if a land is ever drawn again:** [E-0700's HOWTO.md](../../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/HOWTO.md), with every check, price and mistake. The page's code (`taiga.js` there) is the working model for Godot.

**In one line: OpenAI paints things that stand still, Godot makes everything that moves or changes.**

## The 14 lands

| Land | How it moves | Its winter | What is its own |
|---|---|---|---|
| Taiga | one ground | snow | like Canada's mountains: snowy peaks mirrored in a lake whose near shore hides behind the treetops (pts 3365, 3388, 3561) |
| Mountains | layers, two behind the front | snow | the bar for a thin front strip (pt 3543); one deep ground a season |
| Plains | one ground | snow | only a small drop behind the Gate (pt 3188) |
| Forest | layers | snow | |
| Hills | layers | snow | the two big hills move apart |
| Jungle | layers | a thin dusting of snow | green all year, its seasons only small differences (pt 3465) |
| Savanna | one ground | cold, no snow (pt 3488) | no pink or purple patches (pt 3258) |
| Desert | one ground | cold, no snow | |
| Riverlands | one ground | cold, no snow | stands on water: a cave with a lake, wholly under the tenth floor (pts 3211, 3254) |
| Waterside | one ground | bare trees, no snow (pt 3515) | islands and a beach; a sea cavern under the tenth floor (pts 3243, 3250, 3260) |
| Marsh | one ground | cold, no snow | a witch's marsh, eerie (pt 3301); needs its own water effect (pt 3401) |
| Tundra | one ground | snow | feels like winter all year (pt 3558) |
| Volcanic | one ground | snow, melted round the lava | burned, grim land; its lava glows |
| Wasteland | layers | frost and ice, never snow, but the fort has its winter roofs (pts 3333, 3535) | old battlefields and a dead cathedral city (pts 3194, 3197, 3213); desolate in every season, colour only on the ruins (pt 3426) |

## The layers, back to front

| | Layer | Made by | Follows the camera |
|---|---|---|---|
| 1 | Sky: three colours, top to horizon | Godot | not at all |
| 2 | Sun, moon, stars | Godot | not at all |
| 3 | Clouds, two banks | 12 painted cloud shapes for the whole game; Godot tints, scatters and drifts them | almost not |
| 4 | **The land behind,** in one of two ways (below) | painted | by its distance |
| 5 | Mist between the layers, and each layer tinted by its distance; the near land darker, so that the fort stands out (1 January 2027) | Godot | |
| 6 | **Front:** the ground at the fort's foot, the start of the road, a few trees or rocks at both sides, the cut earth | painted | 1 |
| 7 | **Deep ground,** from the front's last strip to 11.6 floors down | painted | 1 |
| 8 | Rain, snow, leaves in the air | Godot | with the front |
| 9 | The fort and its rooms (E-0674, E-0691) | painted | 1 |
| 10 | Weather touching the fort: splashes, drips, smoke | Godot | 1 |

1 moves with the fort, 0 stands still. **Only far things have parallax** (pt 3107): the front moves with the fort, so its road stays at the Gate. Going closer enlarges each layer by the same share, so the far land stays far and sharp.

**As built in v6** (`Fort/LandPicture`, `GroundPicture`, `Mist`; 2 January 2027, points 4360, 4364, 4365): at rest and nearer the game lies within one unit of the mock. *Claude's:* past size 3, the mock's nearest, what is behind the fort grows no more (on one ground the rows at the horizon would climb over each other); the mock never looks up, so behind each layer lies a strip that goes on below its painted edge (`<season>-<layer>-under.webp`, made by `v6/tools/media/land_under.py`); the mist lies in the air and moves with its layer; the nearer a layer, the darker and cooler. The road ends at the Gate wherever that stands; the widest view is the mock's, for a larger fort as far as the land is painted. Each land's clear mist is in `lands.json`.

**Redesigned and accepted (pts 4413, 4433):** how the game draws it is the next section; the other lands and seasons are being drawn the same way.

**The faults it was redesigned for (4387):** the land is coarse when one goes near a building; the parallax; its colours are too like the fort's; a line cuts between the ground and the underground; two small dark wedges at the sides of the Mountains seen from high up. It touches no rule.

**The land behind moves in one of two ways:**

- **Layers** (pt 3248), for hills, woods and mountains: near .5, middle .3, far .12.
- **One ground to the horizon** (pts 3264, 3290), for open land and water: one surface whose every row moves by its depth, 0 at the horizon, and cut-outs (trees, rocks, islands, sails) that each move with the row they stand on. In Godot a plane shader and sprites; the numbers are in `lands.json`.

**Where a picture lies on the screen.** Every picture of a land is laid the same way, then moved and sized by its layer's share `f` (1, .5, .3, .12; on a land of one ground, the row's own). In a screen 1,672 units wide and 941 high, the fort at rest at size 1, a point `x, y` of the picture (in its 2,332 units) lands at:

- across: `836 + Z * (x - 325 - 836 - camera * f)`
- down: `700 + Z * (y - 47 - 700) - down * f`, with `Z = 1 + (zoom - 1) * f`; the deep ground's top lies at 805 in place of -47. `down` is how far the camera has gone down from rest, in units of the screen (up: negative). **So the far land moves less up and down too, as it does sideways** (left out here until 1 January 2027; the mock always did it)

The Gate view has sizes of its own, below. The same numbers are in `lands.json`.

**The ground goes at least ten floors down (pt 3170).** The rock is the same all year; it grows darker with depth by code, and no rain, snow or fog falls in it (C).

## The land close up: how v6 draws the new pictures (pt 4433)

**The same land, sharp enough for one room over the whole screen.** Each land and season is its accepted painting, painted again piece by piece. What it is, where it lies and how it moves stay as they were; only the pictures are larger and come in pieces. Accepted on the Taiga in summer: [the page](https://claude.ai/artifact/SxSCTADm8ySXvx2AZrtvN6). The pictures in the assets are the new ones, mended after the designer's look (point 4457): all 56 accepted (point 4794), in since 3 January 2027. [All 56, with the fort](https://claude.ai/artifact/N4T54xrCCGLWPCVNdeZipp).

**Files:** assets `v6/land-near/<land>-<season>/`: WebP pictures and **`near.json`, the only list the game reads for it.** A file named `land/...` there is one of the old pictures, in `v6/land`. They lie outside `v6/land` so that the packer leaves them out until the game draws them; it then needs a set for them (without `look/`), and the old pictures that no `near.json` names can go. `lands.json` keeps what is not about pictures (weathers, the Gate view, winter roofs).

**Build it by the mock's core concepts (the designer, point 4633: "the core conceps like what parallax to use one ach"):** each layer's own share as `near.json` has it for that land, never one set of shares for all lands; the order, places and sizes; slight fog between the layers; the colours; moving water. It need not match to the last point. The mock: https://claude.ai/artifact/N4T54xrCCGLWPCVNdeZipp and the two pages behind its menu.

**One formula places everything, and it is the one the game has: `LandPlace.Put(at, share)`, `ScaleOf(share)`.** Every piece has `at` (its upper left corner) and `size` in the land's page units (1,672 x 941 at rest), and a share. Its corner lies at `Put(at, share)`, its size is `size * ScaleOf(share)`. **No piece, layer or kind of land gets an offset, a speed or a case of its own, sideways or up and down.**

**The up-and-down parallax is part of that formula: `Sunk * share`.** It was lost in v6 once. When the camera goes up by 100 points of the screen, the fort and the front sink by 100, a layer of share .5 by 50, one of .3 by 30, one of .12 by 12, the horizon by 0. **The test for it:** [put-check.json](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/all/put-check.json), 270 points worked out by the accepted page's own code: for 9 places of the camera (two high up, one deep down) and 2 screens, where points of each share lie. `Put` as it stands in the code agrees with all of them to a thousandth of a point (checked 2 January 2027). Keep it as a unit test of `LandPlace`, with `Zoom`, `Slide` and `Sunk` worked out from the camera by the code that draws, not by the test.

**Layers, back to front, as `near.json` lists them:**

| `name` | What it is | Share |
|---|---|---|
| `far`, `middle`, `close` | a layer of a land in layers | its `share`, **another one in each land** (about .12 to .6): always read from `near.json` |
| `ground` | a land of one ground. Its `rows` are the old `ground_rows`; each row of a piece has the share of its own row, `ShareOf(y + 47)` with `y` in page units | by row |
| `standing` | what stands on that ground, each one whole. `s` is its box on the sheet, in points. Drawn in the order of the list | its `share` if it has one, else `ShareOf(row)` |
| `mist` | the air between two layers. **The game must draw it, as slight fog between the layers in every weather (the designer, point 4457); none is painted** | its `share` |
| `front` | the ground at the fort's foot and the trees beside it | 1 |
| `deep` | the deep ground, **drawn over the front**, as the game does | 1 |

`glow` (the Volcanic land only) is what glows by night on that layer: the old masks, lying by the same formula; on `standing` a list of its own, each with its box `s`. Draw each right after its own layer, so that what stands before it covers it.

**What moves** (point 4457: "that v6 animates the waterfall and water (like most others)"): a layer may have `effects`, the form of [particles.md](particles.md) section 8 with the same kinds (`flow`, `spray`, `mist`, `ripples`, `glint`), but lying as its pieces lie: `at` the upper left corner, `size` and `start` in the land's page units. A place on a layer with a share moves with that share; on a ground it has its `row` and the share of it; on `standing` it has a `share` of its own. Where a land has such a list, it stands in place of that land's old marks in `v6/land/effects.json`, which belong to the old pictures. `flow` moves the painted water itself, straight down in a waterfall; `ripples` only breathe, they never carry the river sideways. Made by [moves.py](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/all/moves.py); nine lands have it (Riverlands, Jungle, Plains, Taiga, Desert, Waterside, Marsh, Tundra, Volcanic; still water under ice has none). The boxes of `ripples` hold only water ([wet.py](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/all/wet.py)), so that no island or tree shimmers. Forest, Mountains, Hills, Savanna and Wasteland have no list: nothing there moves but the weather.

`under`, where a layer has it, is the strip below its painted edge, drawn before the layer's own pieces, as now.

**The colours** (`look` in `near.json`; they make the fort stand out), for each point, in this order:

1. times the tint, `1 - (1 - near) * min(1, share)^1.4` for red, green and blue: the nearer, the darker and cooler;
2. mixed with `haze` by `air` at this share (between two entries a straight line; 0 at share 1): the farther, the paler;
3. its saturation times `sat`, .86 (the sky's too).

The hour, the weather and fog come after that, as now.

**Memory:** a land and season is about 7 to 25 MB on the disk, all 56 are 738 MB, but 400 to 550 MB once unpacked with mipmaps (a quarter of that in BC7). Load a piece when it comes into view, let it go a while after it has left, and give every picture mipmaps. At the widest view all pieces are in view at once: a half-size copy of each is enough there.

**Size:** behind the fort nothing grows past zoom 3, as the game has it; the pieces are drawn for that.

**How it must look:** `look/` beside each `near.json` has pictures of the same land made from that list alone, by [see.py](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/all/see.py), a short program that reads nothing else: each is named after its place of the camera (`look.json`). Put the game's camera there, hide the fort, the weather and the clouds, and compare. [near.js](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/all/near.js) does the same in a shader.

## The Gate view: the squad comes home

**The end of a quest plays inside the Gate, with the land seen through it (pts 1818, 2574, 3154; "looks good methinks", pt 3156).** The finished screen, with its XP cards, prizes and the squad on the floor: [concept-art.md, "The homecoming"](concept-art.md#loot-on-cards-everywhere-notes-for-the-v6-implementor-ft-119), picture `loot/quest-end.jpg`. This is what stands behind them. To see it: the page's moving scene, "At the Gate".

**The Gate fills the screen, and the land is pulled back.** A plain zoom through the opening would show only grass. So here each layer has a size of its own, and the opening shows path and meadow, water, forest, whole mountains and sky.

Back to front:

1. **Sky, sun, clouds,** as at the fort.
2. **The land,** at these sizes (1 = its size round the fort at rest):

| Layer | Size | Moves sideways, against the Gate's 1 |
|---|---|---|
| Front | .95 | .52 |
| Close | .86 | .43 |
| Middle | .82 | .25 |
| Far | .80 | .10 |
| One ground and its cut-outs | .82, all of it | .82 x the row's own share |

3. **Rain, snow, mist:** outside only, behind the Gate's picture.
4. **The Gate** of the fort's own tier, `v6/fort/rooms/gate-t<tier>.webp` (tiers 5 and 6 use tier 4's until theirs are drawn): as high as the screen, in the middle, its sides a little over the screen's edges (1,882 of 1,672 units). It is see-through past its floor. At night it darkens a little.
5. **The squad** on the Gate's floor, then the cards.

**The land meets the end of the Gate's floor,** and each Gate's floor ends at its own height. Lay the land so that line 722 of the fort's screen (the front's grass, at the start of the path) falls on it:

| Gate | Floor ends at, of the picture's height | On a screen 941 high |
|---|---|---|
| Tier 1 | 77.8% | 732 |
| Tier 2 | 81.9% | 771 |
| Tier 3 | 82.3% | 774 |
| Tier 4 (5, 6) | 75.3% | 709 |

As a formula, with `line` from the table and `Z` the layer's size: across `836 + Z * (x - 325 - 836 - camera * f)`, down `line + Z * (y - 47 - 722)`; the front's camera share is .55 here, not 1.

**The camera stands still or drifts a little,** at most 100 units to each side; then the land slides softly behind the opening. *Tried with the four finished Gates on five lands' seasons, from the middle and both ends (E-0700 round 82): no gap at the floor, the path in the middle of the opening.* The mock on the page still shows an older tier 3 Gate; the designer needs no new one (pt 3599).

**Season, weather and hour are the fort's own at that moment.** The Gate's picture is the same all year (C).

## The Port: the weather outside

**The Port's opening shows the real weather, hour and season too, all four tiers, usual and winter (points 3916, 3926, 3927: "yes port good now. do for all 4 ports").** See it: https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn, first tab.

- **The files.** `v6/fort/rooms/port-t<n>[-winter].webp`: the accepted picture with only its sky cut out, ropes and rigging kept. In tier 3 only the cave's mouth on the right is open; behind the ship is cave rock. `v6/fort/rooms/outside/` has a picture of the same name: red says how much of the day's light falls on each point, green is water, blue is land outside; `outside.json` gives the horizon and the middle of the opening. Tiers 1 and 3 have cloth: their pictures in `v6/fort/cloth` are open in the same way.
- **What the game draws, back to front:** the sky, sun, moon and clouds of this document; rain or snow, only behind the opening; the room; then the light. Land outside takes the full light of the hour. **Water loses its painted midday turquoise and takes the colour of the sky above the horizon,** or every grey day and every night looks pasted in. Inside the cave only the red share of the daylight falls; at night the lamps carry the room.
- **Lamps light the cave, never the sea or the sky.**
- **The numbers that were accepted:** E-0744 `portplay.js`; the cut: E-0755 `portview.py`, `portgame.py`.

## The rules every land follows

They hold for any land drawn later, too.

**The view**
- **The road goes down (pt 3188).** The Gate stands at the top of a rise, on a narrow strip of ground. Right behind it the land drops, much or little as the country is, and the whole country lies open below. The road goes straight over the edge and is soon lost between the country's own trees or rocks. The strip at the road is as thin as the Mountains' (pt 3543) and curves like a shallow bowl (pts 3249, 3257).
- **The Gate is open past its floor and has no road of its own (pts 3101, 3103);** the road belongs to the land (pt 3107), about half as wide as the opening (pt 3111).
- **The road never seems to lead into water (pt 3242).** Behind it lies forest or dry land, never mud or water close by (pt 3366).
- **No peak at the back is cut off by the top of the screen (pt 3241).**
- **Nothing gigantic in front (pt 3210), and no front empty or dark (pt 3220).**
- **The land looks whole without the fort (pt 3106). No lone building (pt 3086);** a big city is fine.

**Sizes** (a picture is 2,332 units wide; a person is 55, a floor 84)
- **Everything is held against a person (pts 3147, 3197).** No plant at the front over half a person, flowers only specks (pt 3183).

**Light and what moves**
- **Even daylight, with no sun, rays, mist or glow painted (pt 3198),** so the picture works at every hour and in every weather.
- **Only what stands still is painted (pt 3086):** no ship, bird, animal, person, smoke or steam.
- **A far layer is judged as a background, at the size it is seen (pt 3126):** calm, big shapes, soft contrast.

**Seasons**
- **A season changes the plants themselves** (bare branches, blossom, seed heads), never only their colour: tint is the work of the weather and the hour (pt 3480).
- **Fallen leaves lie only under trees (pt 3565).**
- **Every land has a winter (pt 3333).** Desert, Riverlands, Marsh, Waterside, Savanna and Wasteland have a cold one without snow (pts 3473, 3488).

**Making one**
- **From the land's own accepted concept picture (pts 3080, 3226), its style from samples of that picture, never from a style line (pt 3357).** Drawn from scratch; only a picture the designer already likes is attached, to change one thing in it (pt 3382).
- **Free drafts on Codex; the full size (3840 x 1600, quality high, about $0.07 a picture) on the paid API only on the designer's word (pts 3062, 3119).**
- **One panorama a country (pt 3078),** its pictures never mixed with another's; more when there are free credits.

## Water

**The painted water stays, with its own mirror image; the game adds what moves on it:** glints, slow ripples, rings when it rains (**for v6 way finer** than on the page, on the Taiga's lakes for example: point 3901), paler in fog (C, as on the page). `water.webp` of each land says where. In winter `winter-water.webp` leaves only the open water; ice lies still.

**The Marsh's water needs its own water effect in Godot (pt 3401).** The painted water stands still but for small lights in the demo, which is fine there. In v6 (C): slow ripples, a soft sway in the mirrored trees, mist drifting over it.

## How the sky works

**One set of values describes the whole air:** the sky's three colours, the clouds' colour and number, the wind, the mist, the light on the land, what falls and how much. Three things set it, in order:

1. **The season** gives the clear sky: fresh blue in spring, deep blue in summer, pale gold at autumn's horizon, white-blue in winter.
2. **The weather** covers it with its own colours.
3. **The hour** darkens it. It is always day at the fort; when a week ends, one dusk, night and dawn pass in about 7 seconds (C).

Godot glides from the old values to the new over a few seconds, so nothing ever jumps. A new weather is a row of numbers and needs no new picture.

**The light:** one colour lies over land, ground and the fort's outside. Rooms keep their own light and nothing falls in them. At night the lit rooms and windows glow.

**Fog comes in layers (pt 3163):** "every parallax becomes fainter and fainter". Each layer is painted over with more of the fog's colour the further back it lies; in the demo (C): fort none, front 0.2, middle 0.6, back 0.86, and none down in the cut earth. **The clouds sit high in the sky (pt 3164)**, in the demo with their foot 80 to 210 units from the top of 941 (C).

**The fort's weather is chosen anew each week, at random with weights, from all the weathers its land can have (the designer, point 4636).** It is looks and sound only; no rule of the game reads it (C). It follows from the company's own seed and the week's number, so a loaded game shows the same weather and nothing new is saved (C). The weights (C), by the names in the game:

| Land | Spring, summer, autumn: clear 5 and | Winter: clear 5 and |
|---|---|---|
| plains | rain 3, storm 1, fog 1 | snowfall 3, fog 1 |
| forest | rain 3, storm 1, fog 1 | snowfall 3, fog 1 |
| jungle | downpour 3, storm 1, fog 1 | snowfall 2, fog 2 |
| riverlands | rain 3, storm 1, fog 2 | fog 2 |
| savanna | downpour 1, storm 1, dusty 2 | dusty 2 |
| hills | rain 3, storm 1, fog 2 | snowfall 3, fog 1 |
| mountains | rain 2, storm 1, fog 1 | snowfall 2, blizzard 2, fog 1 |
| waterside | rain 3, storm 1, fog 2 | fog 2 |
| marsh | rain 2, storm 1, fog 3 | fog 3 |
| taiga | rain 3, fog 1 | snowfall 3, blizzard 1, fog 1 |
| tundra | fog 2 | snowfall 3, blizzard 2, fog 1 |
| desert | sandstorm 2, downpour 1 | sandstorm 2 |
| volcanic | ashfall 3, storm 1 | ashfall 2, snowfall 2 |
| wasteland | rain 2, storm 1, fog 2 | fog 3 |

Winter's stop on food belongs to the calendar ([base.md](base.md)).

| Weather | Sky and clouds | Mist | In the air | On the fort |
|---|---|---|---|---|
| Clear | the season's own, few clouds | thin, far only | petals in spring, leaves in autumn | smoke from the chimneys |
| Rain | grey, full | some | rain | splashes on roofs and ground, drips from the eaves |
| Downpour | dark grey, full | much | heavy rain | the same, stronger; puddles |
| Thunderstorm | near black, fast | some | slanting rain | as rain; lightning lights the roofs |
| Fog | pale, few | in layers: each parallax layer further back is fainter (pt 3163) | nothing | lamps glow |
| Snow | light grey, full | some | slow flakes | small puffs where flakes land |
| Blizzard | white-grey, fast | thick | flakes flying sideways | snow blown off the roofs |
| Sandstorm | brown-yellow, no clouds | thick, brown | sand flying sideways | flags stretched |
| Ashfall | dark red-grey | some, grey | slow ash, a few embers | ash puffs |

The snowy fort and snowy land show in winter only, so snow falls only in winter; never in the six lands without snow (above). Which land has which: `lands.json`. Countries' weathers: E-0700 `lands.txt`, a draft, all 14. Rain and thunderstorm never come in winter (C), so the Wasteland has only fog then.

## What Godot has for it

From Godot's own documentation (4.8, read 2026-12-27); not yet tried in our project.

- **Rain bouncing off roofs: yes.** 2D particles can hit outlines (`LightOccluder2D`), and each hit can start a small splash (`SUB_EMITTER_AT_COLLISION`); the documentation names raindrops hitting the ground as a use. Each roof piece needs an outline.
- **Parallax:** `Parallax2D`, with a speed for each layer and sideways repeat. The lands of one ground need a plane shader and sprites (above).
- **Light:** `CanvasModulate` tints a whole layer group; `PointLight2D` for lamps and windows, `DirectionalLight2D` for the moon. Lights can be kept off chosen pictures, so rooms stay as they are.
- **Sky, clouds, mist, swaying trees:** small shaders on plain rectangles and on the painted strips.

**First thing to try in v6:** one roof, rain and splashes, on the graphics settings the game ships with.

## Polish for v6, not in the demo (pt 3076)

**Some panoramas get particles and lights of their own (pt 3406)**, "eg city glowing at night, lava, etc". The first two are the designer's; the rest is a first list (C), to be settled when v6 is built:

| Country | What lives in it |
|---|---|
| Wasteland | at night one or two windows of the dead city are lit, very faint; nothing else (point 3901) |
| Plains | at night the village lights up a bit: warm windows (point 3901) |
| Riverlands | at night the city glows faintly: small warm windows (point 3901) |
| Volcanic | the lava glows and flows; sparks and embers rise from it, heat shimmers over it, ash drifts |
| Marsh | fireflies at night, small bubbles, wisps of mist |
| Forest | falling leaves, a few of them close and larger (point 3829); fireflies at night |
| Jungle | pollen and small insects in the light by day, fireflies at night |
| Desert, Savanna | thin blowing sand or dust |
| Tundra, Mountains, Taiga | glittering ice dust on cold days; northern lights at night over the Tundra |
| Waterside, Riverlands | glints on the water, spray where waves or falls break |

In Godot: `GPUParticles2D` on the layer the thing stands in, so it moves with that layer; glowing places from a mask of the painting (the Volcanic land has its own, `...-glow.webp`: **each is drawn right with its own layer and cut-out, under what stands before it,** or the lake shines through the cliff, point 3829; the Wasteland's city has 48 windows, E-0744 `raw/wasteland-windows.json`). Where the falls, surf, crystals and blossom are: E-0744 `raw/lands-ok.json`; all of it moving, by day and night: [the effects page](https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn), tab "Lands". They follow the setting for weather effects (C).

What was taken out of the paintings, moving: ships and gulls, deer, sheep and elephants, parrots and herons, a camel caravan, the volcano's smoke (pt 3086). Splashes and drips; smoke and flags that bend with the wind; trees that sway; puddles; snow puffs; lightning on the roofs' edges; soft moving fog in place of the demo's flat veil; birds on clear days; the weather's sound ([sound.md](sound.md)). Settings: weather effects full, less or off, and lightning flashes off (C).
