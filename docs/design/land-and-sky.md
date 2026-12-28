# The land and the sky round the fort: how it is built

What stands behind, under and over the fort in v6: how many layers, what OpenAI paints, what Godot makes. The look is the designer's word, "very good" (D-1103 points 3065, 3067, 3076). A working example is the tab "The sky" of [The land round the fort](https://claude.ai/artifact/TfyEr3ia6qsRdmaTD6KtTV) ([E-0700](../../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/README.md)). *Rows and rules marked (C) are Claude's proposals, not yet settled.*

**In one line: OpenAI paints things that stand still, Godot makes everything that moves or changes.**

## The layers, back to front

| | Layer | Made by | Follows the camera |
|---|---|---|---|
| 1 | Sky: three colours, top to horizon | Godot | not at all |
| 2 | Sun, moon, stars | Godot | not at all |
| 3 | Clouds, two banks | OpenAI paints 12 cloud shapes once for the whole game; Godot tints, scatters and drifts them | almost not |
| 4 | **Far land:** mountains, hills | OpenAI | 0.12 |
| 5 | Mist | Godot | |
| 6 | **Middle land:** groups of trees, a lake | OpenAI | 0.3 |
| 7 | **Near land:** the meadow behind the fort, a few big trees, the road behind the Gate | OpenAI | 1 (pt 3107) |
| 8 | Rain, snow, leaves in the air | Godot | with the near land |
| 9 | **Ground:** a thin surface, the cut earth under it | OpenAI; Godot repeats it sideways, every other one turned over | 1 |
| 10 | The fort and its rooms | done already (E-0674, E-0691), in spring and snow | 1 |
| 11 | Weather touching the fort: splashes, drips, smoke | Godot | 1 |

1 moves with the fort, 0 stands still. **Only far things have parallax** (pt 3107): the near land moves with the fort, so its road stays at the Gate. Going closer enlarges each layer by the same share, so the far land stays far and sharp.

## What to ask OpenAI for

**A 14th land is coming: the Wasteland (pts 3181, 3182, 3184, FT-158);** **it covers old battlefields and old ruins (pt 3213)**; three whole drafts are drawn as ideas, and every "13" below becomes 14.

**THE ROAD GOES DOWN (pt 3188), the principle for every land:** the Gate stands at the top of a rise, on a narrow strip of ground. Right behind it the land drops, much or little as the country is, and the whole country lies open below. The road starts at the Gate and goes straight over the edge; it does not wind about in front. This gives the best view through the Gate (pts 3171, 3175). The Taiga, made before it, stays as it is.

**START HERE: the exact steps, the checks with their numbers, the price and every mistake already made are in [E-0700's HOWTO.md](../../experiments/E-0700-the-land-round-the-fort-for-v6-ground-background-and-weather/HOWTO.md) (pt 3167). Every country starts with a demo on Codex. Where the older text below differs, the how-to is right.** Done: the Taiga in four seasons (pts 3161, 3162, 3165). The Mountains are painted at full size in four seasons (pt 3174), both with their deep ground. **The best Gate view comes from a narrow strip of ground at the Gate with the land dropping away behind it and the path going straight over the edge (pts 3171, 3175)**; the Plains are being made again so, with only a small drop. The Plains are draft B (pt 3188). The Wasteland is dark, grim and majestic: battlefield remnants and great ruins (pt 3194), H, the dead cathedral city (pt 3197), with a ruin at each side in front and a fourth layer, the near ruins, between middle and front (pt 3204). At full size since pt 3209, in four seasons since pt 3449: spring dead tan grass on ash, summer a green creeper on the ruins, autumn the same creeper blood red, winter frost and ice. **Nothing gigantic stands in front of any land** (pt 3210): trees and stones there have a natural size beside the fort, a trunk no thicker than the footpath is wide. **And no front is empty** (pt 3220): it is as rich and bright as the Taiga's and the Mountains', full at both sides, trees or rocks stepping down to an open middle where the road goes down. **Each land is made from its own accepted concept picture** (pt 3226): the same trees, plants and landmarks. The Savanna may be prettier than its picture (pt 3231). The Forest and the Jungle are at full size in summer (pt 3230). **Every land has three moving layers behind its front: near .5, middle .3, far .12 (pt 3248; Taiga and Mountains still have two). The front ground is thin at the road and curved like a shallow bowl, never a thick flat band (pt 3249); the Waterside's is the bar (pt 3257).** **No peak at the back is cut off by the top of the screen (pt 3241). The road never seems to lead into water: no river or lake in the middle behind the Gate (pt 3242).** The Waterside has a new concept, with islands, not its first picture (pts 3243, 3250), and a beach one can see. **The Riverlands stand on water** (pt 3211): a painted cave with a lake, all of it under the tenth floor down (pt 3254); the Waterside has a sea cavern there (pt 3260). The Savanna has no pink or purple patches (pt 3258). **Every land is painted in even daylight, the dark ones too, with no sun, rays, mist or glow in the picture, so that it works at every hour and in every weather (pt 3198). Statues, graves, walls and weapons are measured against a person like the plants (pt 3197).** **Plants at the front are never over half a person high, flowers only specks (pt 3183).**

**Three strips a country, each in four seasons: far, middle, and the near land with the ground under it as one picture** (pt 3117: both stand still with the fort, so nothing needs them apart). Far and middle are 3:1, the near one 2.4:1 (E-0700 round 14), on flat magenta, with no sky, cloud, mist or falling snow, in even midday light.

0. **First the country's final concept picture, on Codex, until the designer accepts it** (pt 3080): the whole view with the fort in it, in summer on a clear day (E-0700 `views.txt`, `final.py`). Its far, middle, near and ground lines become the three strips, with that picture attached, so one paid call a strip is enough.
   - **Only what stands still** (pt 3086): no ship, bird, animal, person, smoke, steam or sunbeam; Godot adds what moves later.
   - **No lone building** (pt 3086): no single house, tower, windmill, monastery or tent camp. A big city is fine. *Kept (C): villages, and old ruins such as the jungle's pyramid.*
   - **Nothing is paid for until the low-resolution strips are accepted in the moving scene** (pts 3109, 3111). **SCALE (pts 3147, 3156):** measure plants against the fort before a picture is shown or paid for: a floor is 84 units (picture = 2,332 wide), a person 55, a flower or fern at most half a person; name low plants, a plant's name sets its height. A full-size picture is mended free in pieces of Codex's own size (E-0700 round 28).

**AT THE GATE THE GAME PULLS THE LAND BACK (pt 3154; "looks good methinks", pt 3156).** The land stays three layers with one front piece. On a screen close to the Gate (the end of a quest, for example) a plain zoom would show only grass through the opening; there each layer gets a smaller size of its own, so that the opening shows meadow and path, water, forest, whole mountains and sky. Sizes tried on the Taiga: E-0700 round 27. (A flat ledge with a valley as a fourth layer was built and turned down, "its ugly", pts 3148, 3151.)

**The Taiga itself is the exception (pt 3144): of the two full-size pictures the designer picked the one painted from Codex's version B, as far better than the one from the white template. The Mountains' free Codex draft goes the same way: the accepted fort picture is attached (pt 3169).** **THE RULE FOR EVERY PANORAMA (pt 3141): the whole country with its road is painted from scratch, without the fort, from words and a white template that has only a few lines on it (the ground's edge, the path, the lake's shores). Never attach a finished picture to it: not the accepted fort picture, not a Codex draft, not our layers. The same on Codex and on the paid API.** Only the split comes with a picture: three calls, each with that whole picture attached and a short prompt, take out the front, the middle and the back (tried on the Taiga: every layer within 1 px of its place, E-0700 round 21) (pt 3131, replacing the block plans of pt 3116; E-0700 round 19). *(C): the first paid strip is measured before the others are paid for.*
   - **A far layer is judged as a background, at the size it is seen** (pt 3126): calm, big shapes and soft contrast, darker or paler as a whole, never prettiest close by. **Its prompt is short:** what it is, that it is a far background layer, one line of style; the plan gives only the outline (E-0700 round 18, `short.py`). Near trees left in a far plan come back as giants.
1. **Drafts on Codex; finals on the paid API at 3840 x 1280** (pt 3062), the widest it makes, **at quality high, not max, and only once the designer says go** (pt 3119). About $0.07 a picture (measured).
2. **A slice of the real fort with its people stands at the left of the near, middle and ground plans; it is cut off afterwards** (pt 3076). Without it, ferns came out taller than people.
3. **Say sizes by those people:** grass to the ankles, ferns to the knees, bushes to the chest, a near oak three floors high, a middle tree one and a half; leaves as masses. The far land needs no slice.
4. **Ground (the lower part of the near strip):** the plan is flat brown below the line of the fort's foot. The surface is a thin edge on that line; from there down it is solid earth, dark and calm (pt 3065).
5. **Summer first. The other seasons are edits of the summer picture:** "every tree and stone keeps its place; only the season changes". They then fade into each other.
   - **How a strip is asked for (E-0700 round 11, `strips.py`):** near land first, from the accepted picture. For the others code clears away everything that is not the layer and leaves the rest of it grey: "what is painted there is final, paint only the grey". All strips share one canvas, so that at rest they add up to the picture.
6. **Checks by code:** the magenta share, the ground's line level, the outlines unmoved between seasons (95% or more the same area). Then one cheap look for sizes.

The prompts: E-0700's `scale.py` (near, middle, ground) and `layers.py` (far, clouds).

**How many: one panorama a country** (pt 3078); more when there are free credits. Its strips belong together and are never mixed with another's.

| | Pictures | About |
|---|---|---|
| One panorama: 3 layers x 4 seasons, all 3840 x 1600 so that they fit on each other (quality high, about $0.07 each, measured in E-0700 round 22) | 12 | about $0.90 |
| All 13 countries, at most | 156 | about $11 |

An estimate at $0.11 to $0.14 a picture, from High pictures 3072 wide with a picture attached (E-0439, E-0659); this size is not measured. At the widest view it is sharp on a 1080p screen and stretched about 1.7 times on a 4K one. **Every country has a winter, the Jungle too; a dry one's (the Wasteland) is cold and icy, without snow (pt 3333).** **A season changes the plants themselves (bare branches, blossom, seed heads, fallen leaves), never only their colour: tint is the work of the weather and the time of day (pt 3480). **The Tundra feels like winter all year (pt 3558).** **Fallen leaves lie only under trees (pt 3565).** Desert, Riverlands, Marsh and Waterside have a cold winter with frost and ice but no snow, like the Wasteland (pt 3473).** **The Jungle stays green all year, its seasons only small differences (pt 3465).** **The Wasteland looks desolate in every season (pt 3426): bare ash, hardly a blade of grass, colour only on the ruins.**

## The road behind the Gate

The Gate is open magenta right after its floor (pt 3103). **The road is painted into the near land** (pt 3107): a small, quiet start of a road where the Gate stands, which goes straight over the edge (pt 3188; the Taiga's older one bends away) and is soon lost between the country's own trees or rocks. No road runs through the rest of the panorama, and the land must look whole without the fort too (pt 3106). The Gate never moves, so the road's place is fixed. *(C): close by, a sharper picture of the same road shows through the Gate, with a narrow strip of earth over the floor's edge.* **It is about half as wide as the Gate's opening** (pt 3111; *the half is Claude's*), with grass on both sides. A painter widens a road when only asked in words, so code draws its course into the plan, measures the painted road and corrects it (E-0700 `roadsize.py`). The Taiga's: E-0700 rounds 9 to 12.

## Water (C)

**The lake, river or sea is left empty in the painting; Godot makes the water** (E-0700 round 11, shown to the designer, pt 3109): a shader turns over what stands above the waterline, in thin swaying rows, and lays the water's own colour and ripples on it. So it always mirrors the sky, light and season of that moment, and no weather needs a second painting. Rain adds rings, fog pales it, the moon lays a path. In winter the same shader makes ice: a pale cover, a still faint mirror, blown snow, no ripples (E-0700 round 30, accepted, pt 3162).

**The Marsh's water needs its own water effect in Godot (pt 3401).** The painted water stands still but for small lights in the demo, which is fine there. In v6 (C): slow ripples, a soft sway in the mirrored trees, mist drifting over it.

**Where the painting's own mirror image is the beauty of the lake, the painted water stays** and the game adds only lights, ripples and rain rings (C; the Taiga L, whose snowy peaks stand in the lake, E-0700 round 60).

**The near shore belongs to the near land** (pt 3120): everything on this side of the water moves with the fort. The middle layer has only the far shore and what stands behind it; its lake is open down to the bottom.

## How the sky works

**One set of values describes the whole air:** the sky's three colours, the clouds' colour and number, the wind, the mist, the light on the land, what falls and how much. Three things set it, in order:

1. **The season** gives the clear sky: fresh blue in spring, deep blue in summer, pale gold at autumn's horizon, white-blue in winter.
2. **The weather** covers it with its own colours.
3. **The hour** darkens it. It is always day at the fort; when a week ends, one dusk, night and dawn pass in about 7 seconds (C).

Godot glides from the old values to the new over a few seconds, so nothing ever jumps. A new weather is a row of numbers and needs no new picture.

**The light:** one colour lies over land, ground and the fort's outside. Rooms keep their own light and nothing falls in them. At night the lit rooms and windows glow.

**The ground goes at least ten floors down (pt 3170):** the land's picture holds about 2.5 floors of earth; one more picture a country, the deep ground, goes on from its last strip to 11.6 floors. Each season has its own join; the rock below is the same all year (C). It grows darker with depth by code, and no rain, snow or fog falls in it (C).

**Fog comes in layers (pt 3163):** "every parallax becomes fainter and fainter". Each layer is painted over with more of the fog's colour the further back it lies; in the demo (C): fort none, front 0.2, middle 0.6, back 0.86, and none down in the cut earth. **The clouds sit high in the sky (pt 3164)**, in the demo with their foot 80 to 210 units from the top of 941 (C).

**The weather is dealt once a week** from the country's list for that season, clear about half the time (C). It is looks and sound only; no rule of the game reads it (C). Winter's stop on food belongs to the calendar ([base.md](base.md)).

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

The snowy fort and snowy land show in winter only, so snow falls only in winter; in the Wasteland never: its winter is frost and ice (pt 3333), though its fort has the winter roofs (pt 3535). Countries' weathers: E-0700 `lands.txt`, a draft.

## What Godot has for it

From Godot's own documentation (4.8, read 2026-12-27); not yet tried in our project.

- **Rain bouncing off roofs: yes.** 2D particles can hit outlines (`LightOccluder2D`), and each hit can start a small splash (`SUB_EMITTER_AT_COLLISION`); the documentation names raindrops hitting the ground as a use. Each roof piece needs an outline.
- **Parallax:** `Parallax2D`, with a speed for each layer and sideways repeat. **An open sea, river land or plain is one ground to the horizon, not layers (pts 3264, 3290):** each row of the water moves by its depth, 0 at the horizon, and each island, sail and palm moves with the row it stands on; in Godot a plane shader and sprites.
- **Light:** `CanvasModulate` tints a whole layer group; `PointLight2D` for lamps and windows, `DirectionalLight2D` for the moon. Lights can be kept off chosen pictures, so rooms stay as they are.
- **Sky, clouds, mist, swaying trees:** small shaders on plain rectangles and on the painted strips.

**First thing to try in v6:** one roof, rain and splashes, on the graphics settings the game ships with.

## Polish for v6, not in the demo (pt 3076)

**Some panoramas get particles and lights of their own (pt 3406)**, "eg city glowing at night, lava, etc". The first two are the designer's; the rest is a first list (C), to be settled when v6 is built:

| Country | What lives in it |
|---|---|
| Wasteland | the dead city glows at night: windows and lamps come on, faint lights drift between the ruins |
| Volcanic | the lava glows and flows; sparks and embers rise from it, heat shimmers over it, ash drifts |
| Marsh | fireflies at night, small bubbles, wisps of mist |
| Forest, Jungle | pollen and small insects in the light by day, fireflies at night |
| Desert, Savanna | thin blowing sand or dust |
| Tundra, Mountains, Taiga | glittering ice dust on cold days; northern lights at night over the Tundra |
| Waterside, Riverlands | glints on the water, spray where waves or falls break |

In Godot: `GPUParticles2D` on the layer the thing stands in, so it moves with that layer; glowing places from a mask of the painting (the Volcanic land has one, `tg-<layer>glow.webp`). They follow the setting for weather effects (C).


What was taken out of the paintings, moving: ships and gulls, deer, sheep and elephants, parrots and herons, a camel caravan, the volcano's smoke (pt 3086). Splashes and drips; smoke and flags that bend with the wind; trees that sway; puddles; snow puffs; lightning on the roofs' edges; soft moving fog in place of the demo's flat veil; birds on clear days; the weather's sound ([sound.md](sound.md)). Settings: weather effects full, less or off, and lightning flashes off (C).
