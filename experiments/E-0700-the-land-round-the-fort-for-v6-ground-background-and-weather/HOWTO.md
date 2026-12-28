# A country's panorama, step by step (the Taiga's way, D-1103 point 3167)

Read this whole page before a country is begun and again at every step that costs money. It is what was really run for the Taiga, the one accepted panorama (rounds 20 to 31 of README.md), with the mistakes it cost. The design rules are in `docs/design/land-and-sky.md`. Work in this folder. `<c>` is the country in small letters.

**Units:** a picture is 2,332 units wide whatever its size. A floor of the fort is 84, a person 55, the Gate's opening about 80.
**Free:** everything on Codex (`draw.sh`), about 1,944 x 809 (a Codex picture cannot be asked for a size). **Paid:** `paid.py`, 3840 x 1600, high, about $0.07 and one minute a picture.
**The designer looks four times:** after steps 1, 3, 5 and 7. "Looks good" with changes means: make them, show again.

## The steps

| | Step | Made with | What is attached | Money |
|---|---|---|---|---|
| 1 | Summer, the whole land without the fort: two takes | Codex | the country's accepted fort picture | free |
| 2 | Checks and mends of step 1 | code, Codex | the draft, for a mend | free |
| 3 | Its three layers, in the moving scene | Codex | the picked draft | free |
| 4 | Summer at full size: the whole, then its 3 layers | OpenAI | the draft; then the full-size whole | 4 pictures, $0.29 |
| 5 | Checks; the full-size summer in the scene | code | | free |
| 6 | Spring, autumn, winter: a whole each, then 3 layers each, in the scene | Codex | the full-size summer made small; then each season's own draft | free |
| 7 | The three seasons at full size: 3 wholes, then 9 layers | OpenAI | each season's draft; then its full-size whole | 12 pictures, $0.86 |

A country is about 18 pictures with its deep ground, **$1.29**; name the price and what is attached in one line before each paid step, and wait for the designer's go.

### 1. The whole land on Codex
0. **Open the accepted concept picture (`raw/pics/t-<c>f.png`) first and hold every draft beside it (point 3226).** The land is made from it: `python3 fromart.py <c> <out>` lays it at its true place and scale in the wide frame with the fort cut out (add the fort's boxes for the country, and what is gigantic in it), prompt `whole-jungle30.txt`. Edits of edits drift away from it and grow dark: compare again before showing; `lift.py` for the shadows. **Name the true ground of the country in the FIRST prompt** (`whole-waterside3.txt`, `whole-savanna6.txt`: "a finger-high mat ... no standing grass, no tall blades"), then it passes at once. Rocks and logs: `rocks.py`, none over 1.2 persons. Front edge at 769 or so, else `up.py`. Plants still too high: say what the true ground of that country is (`whole-jungle36.txt`), or `lowmiddle.py`.
1. Read the country's accepted picture's row in `views.txt` (what it shows) and `lands.txt` (its seasons). **Every landmark in the row goes into the prompt** (the Jungle's pyramid, the Riverlands' bridge were forgotten once).
2. Write `prompts/whole-<c>1.txt` from `prompts/whole-taiga6.txt` (155 words). Keep its frame: 2.4 times as wide as high, straight from the side, the ground cut open along the bottom, clear summer day, the far land calm and soft, no buildings, nobody, no animals, no writing. Change only what the land is.
3. **Say only where the path STARTS, never where it goes (points 3171, 3175; THE PRINCIPLE for every land, point 3188: the road goes down).** The layout that gave the best Gate view, for every country that can take it: a narrow strip of ground at the Gate, the land dropping away behind it, the path straight over the edge. "Winds back over the summit" gave two wrong Mountains; the draft with the starting point alone was picked. The land behind the Gate is said instead ("only a narrow strip of grass, behind which the mountain drops away"). The words: "a slim footpath of packed earth, just wide enough for one person, about one fiftieth of the picture's width, starts at the front edge in the middle, where the fort's gate stood."
4. Name only plants that are low in nature (heather, daisies, forget-me-nots). Fireweed, lupines, foxgloves and big ferns come out as high as a floor.
5. `./draw.sh whole-<c>1 3840x1600 <attached picture>`, two takes in parallel.

### 2. Checks before the designer sees it
- `python3 scale.py raw/pics/whole-<c>1.png` and `python3 ruler.py whole-<c>1`: no flower or fern over half a person (27 units); bushes to a person or so.
- **`python3 flowersize.py raw/pics/whole-<c>1.png`: big flower heads under 5 units, no plant over half a person. A draft that fails is NEVER shown (point 3183: shown twice, turned down twice).** It is mended with `prompts/whole-plains8.txt` ("paint the meadow again as a low, grazed pasture ... tiny specks of colour ... everything else stays").
- **`python3 plants3.py raw/pics/whole-<c>1.png`: the same asked three times in five crops, and whether the path is there; the one to believe when `flowersize.py` is near the limit.** A stubborn front: `prompts/whole-wasteF3.txt` ("a thin, flat cover on the ground, no higher than a hand"), two takes.
- `python3 pathwidth.py raw/pics/whole-<c>1.png`: 32 to 50 units at the front edge, in the middle (1,166). It only works beside green: not in autumn or winter, nor on bare rock, so there measure by eye with the fort stood in.
- `python3 standin.py raw/pics/whole-<c>1.png <out.jpg>`: the fort stands in it; the path meets the Gate. `python3 gatewhole.py raw/pics/whole-<c>1.png <out.jpg>`: the same draft At the Gate.
- **`python3 skyline.py raw/pics/whole-<c>1.png`: the far land's highest peak at 60 units or lower (the screen starts at 47), else it is cut off (point 3241).** To lower it: `whole-jungle44.txt`, "only as much as they need to", twice; never "a third lower".
- **The road leads over open land, never toward a river or lake in the middle (point 3242).**
- By a cheap look: no water, trees or shapes that make it the twin of another country.
- **A fault in one spot is mended, never the whole repainted:** attach the draft, ask for the one change, "everything else line for line". Only the changed spots are taken from the answer (`lowflowers.py` shows how, also for a full-size picture cut into 1920 x 800 pieces).
- Show both takes on the page, each also with the fort. The designer picks.

### 3. Three layers and the moving scene, still free
1. Prompts from `prompts/sp-taiga-front1.txt`, `-mid1`, `-far2`: say what the layer is in this country, "keep this layer exactly as it is", where it runs on behind what hides it, the rest flat magenta. No plan, no list of things.
2. `./draw.sh <layer id> 3840x1600 raw/pics/<picked>.png`, three in parallel.
3. `python3 splitcheck.py <whole> <front> <mid> <far>`: shift 0 to 1 px (paid: up to 4), size 0.99 to 1.01. The far layer has few marks to find, so its numbers are looser.
4. `TRENCH=1 NAMES="<X>front <X>mid <X>far" python3 cutsplit.py <whole> <front> <mid> <far> <page folder>` (`FULL=1` for paid pictures, `FROST=1` too for winter; `FARLOW=.37` where the hills sit lower than the Taiga's). It holds the colours, takes off the pink rim, fills holes in flowers, runs the hills on behind the forest, covers the trench under the path. **"Really empty" holes and a rim that is not near 0 are looked at.**
5. `python3 fillfar.py <far.webp>` (holes inside the back layer), then `python3 gapcheck.py <far.webp> <mid.webp>`: 0 columns with a gap at every camera place. A cheap look misses these gaps.
6. The scene (`taiga.js`): front 1 (it is locked to the fort), middle 0.3, back 0.12. The waterline numbers `WL`, `WT` and 505 are the Taiga's; a country without water has no `water()`.
7. `page.py <page folder>`, then `TG=1 SEASON=<s> shots.mjs` through E-0674's `heavy.sh`: both ends of the camera, zoomed in, both forts, night, each weather, `VIEW=1` for the Gate. Missing files 0, about 60 frames a second (run a low number again: the machine is often busy).

8. **`python3 together.py <whole> <page folder> <prefix>`: the cut layers laid together against the whole.** It shows what no layer took: the Mountains' great peak, and the snow on the valley's ledges, were in none. A big thing: that layer is asked for again with the lost thing named. Small spots: `python3 layin.py <whole> <page folder> <prefix>` lays the whole's own pixels in, free. Then `python3 footcheck.py <mid.webp> <front.webp> fix` where the front is low (Mountains, Plains).

### 3b. The deep ground (point 3170)
The land's picture has 2.5 floors of earth; the game can go 10 floors down. One more picture:
1. `python3 deep.py ask <front.webp> deep-<c>`: the land's last strip on top, the rest flat. Prompt from `prompts/deep-taiga1.txt`. `./draw.sh deep-<c>1 3840x1600 raw/earth/deep-<c>-ask.png`; `python3 deep.py lay ...` (likeness of the kept strip near 1, moved 0 or 1).
   **Then the join is always painted anew over an empty band** (`deep.py asks`, `prompts/paid-mountains-deepjoin.txt`, `deep.py lays`): the painter leaves a line where the strip ended. `python3 linecheck.py <front.webp> <deep.webp>`: over 5 is a line, as the designer saw in the Mountains.
2. The other seasons: the same deep rock, only the join painted anew: `deep.py asks`, `prompts/deep-taiga-winter.txt`, `deep.py lays`.
   **A dark rim along the foot of the draft becomes a dark band in the deep ground (Forest):** print the brightness of its rows; a dip is cut out as a magenta band and painted anew (`deep-FO-band1.txt`) before the deep ground is paid.
3. `python3 lookdeep.py <front.webp> <deep.webp>` (a line at the join?), `node down.mjs <page folder> <out>` (the scene looked down into).
**Something at a fixed depth (the Riverlands' lake, point 3211):** a flat strip of its colour is laid on the attached picture at that height, and the prompt says it is only a placeholder; scene y = deep picture units + 805. The lowest cellar ends at scene y 1,628.
**Write in every season's prompt: "The cut-open [granite] below stays exactly as it is, stone for stone."** Then the seasons' ground is about 0.9 alike and ONE deep picture serves all four (`deep.py lay` once for each season's front): 2 more paid pictures a country (the rock, the join), $0.14. The Taiga's seasons had been painted without it and needed 3 joins.

### 4 and 5. Summer at full size
1. `prompts/paid-<c>-whole.txt` from `paid-taiga-whole.txt` ("paint the same picture again as the full-size final... add nothing"); `python3 paid.py paid-<c>-whole 3840x1600 raw/pics/<picked>.png`.
2. Checks of step 2 again, on the full size. **The plants' height is measured BEFORE the layers are paid.** Mend it free first.
3. Then the three layers, the full-size whole attached, never the draft (it gives a sharper layer: 18.5 against 13.8).
4. Checks of step 3. `sharp.py` for the finest detail.

### 6 and 7. The other seasons
00. **Season drafts:** one prompt a season from `prompts/vseason-*`, `dseason-*`, `jseason-*` (the landmarks named once, then only what the season changes, then what the land must stay), checked by `seasoncheck.py "<what the land is>" <finished small> <pics>`: under 7 of 10 for "still clearly this land" outside winter is drawn again. **Name every unclear thing on the near ground (the Savanna's round lumps are termite mounds), or the artist turns it into a plant (round 70).** **Name the colour of new shoots (they come out green), ask for frost as "only the tips ... a thin rim", and say bushes are "a little smaller than in the attached picture" (they grow by a third; round 71).**
    **A season changes the PLANTS' form, never a tint (point 3480): the light, sky, rock and water stay as they are; tint is the game's, from weather and hour.** Prompt: `prompts/rseason-autumn7.txt`; check: `plantcheck.py "<land>" <finished small> <pics>` (trees, bushes, reeds 5 or more) and the sky's mean colour (under 5 of 255 from the finished picture's). Desert, Riverlands, Marsh and Waterside have a winter of bare plants, thin frost and ice WITHOUT SNOW (point 3473), so the scene needs `dry: true` for them, as for the Wasteland.
0. **The short way (the Wasteland, round 65): pay the whole and only the layers in front of the back one; `seasonland.py ... body` makes the back layer, the cut earth and the missing parts from the finished season, free.** After `cutsplit.py` and `detint.py`, in place of `footcheck.py fix`. Then `scenecheck.py` for each season (`SEASON=` in `shots.mjs`), `LAND=<land> turn.mjs`.
0b. **The short way for a one-ground land (plane + stand; round 72), $0.14 a season:** pay the whole (attached: the accepted draft) → `holdtone.py` gives it the draft's colours back (the paid artist lightens or blues it by 10 to 30 steps) → pay the front (attached: that picture) → `cutsplit.py` with only the front, `detint.py` → free on Codex: `behind-<land>-<season>` (the land without its front) → `seasonplane.py ... behind= ask=` → free on Codex: `ground-<land>-<season>` (the cut-outs painted away) → `seasonplane.py ... behind= ground= trim`. Volcanic: `glow.py` too. `taiga.js`: `year`, `deep` (one picture for all), the line under `STAND`, `ripples` for ice. Check with `scenecheck.py` and with the camera at -320 and 320, enlarged: without the two free pictures green shrubs and pale rims slide into view.
0c. **The same for a land with moving layers (Forest): $0.14 a season.** Pay the whole and the front as in 0b; `cutsplit.py` with `NAMES=<P>front` and `detint.py`; free `behind-<land>-<season>`; `seasonmove.py ask`; free `rest-<land>-<season>` (the near bushes gone); `seasonmove.py lay`. A frozen lake gets an empty ripple mask (`ripples: { winter: 'FOWwater' }`).
1. The finished summer, front layer laid in, made 1,942 wide, is attached to every season (`raw/earth/summer-small.png` was the Taiga's).
2. Prompts from `season-spring1`, `season-autumn1`, `season-winter1`: "the very same place... only the season changes", then what each season does to this country's plants, water and mountains; "nothing on the ground is taller than in the summer picture".
3. `splitcheck.py <summer> <season>`: 0 px shift. The seasons fade into each other, so a moved tree would show double.
4. `splits.sh` for the layers. In spring and winter the front's prompt says that blossom, snow and frost on twigs belong to it.
5. Winter: the fort is its snowy version (`WINTER=1 node gate.mjs`, made once, in the page folder), water is ice, snow falls in place of rain and thunder.
6. `node turn.mjs <page folder> <out>`: every season's button and "A year passes".
7. After the designer's yes, step 7 as steps 4 and 5.

### Last
The link to the designer first; then the README's round, the points word for word, `land-and-sky.md`, commit, push.

## Mistakes already made, so they are not made again

| What went wrong | What to do |
|---|---|
| A finished picture was attached to a paid call without a word (point 3141) | Say what is attached before every paid call |
| Layers painted one by one from words, plans and blocks never fitted (rounds 11 to 18) | The whole first, then its layers from it |
| Prompts of 300 words that listed every tree gave an ugly far land (point 3126) | About 150 words; far land "calm and soft"; judge it at the size seen |
| Flowers as high as a floor, found after three paid pictures (point 3147) | Steps 2 and 4: measure before showing and before paying |
| The path far too wide | "Just wide enough for one person, about one fiftieth"; never "road" or "cart track" |
| Repainting the whole to mend one thing made the meadow bare or moved the land | Mend the spot, lay only the spot in |
| The front moved more slowly than the fort (points 3107, 3117) | The front and its ground are one piece, locked to the fort |
| Through the Gate only grass was seen | The game pulls each layer back there (point 3154); no ledge, no fourth layer ("its ugly") |
| Sky showed between forest and mountains | `gapcheck.py` |
| Fog as one flat veil (point 3163) | Fog by layer: the fort none, front 0.2, middle 0.6, back 0.86, none in the cut earth |
| Clouds too low (point 3164) | A cloud stands by its foot, 80 to 210 units from the top |
| A statue, grave or knight far too large (point 3197); the painter makes small things larger whatever the words say | Clear the front, paint the pieces large on a magenta sheet, set them in small by code (`things.py`), one pass to make them belong, `grew.py` |
| Sun, rays or mist painted into a dark land (point 3198) | Every land in "plain, even daylight from above, no sun, no rays, no mist, no glow"; its mood is in its materials and its own sky in `LANDS`; then `hours.py` on stills of every hour and weather |
| A pink tint on stone edges and in small windows | `FLOOR=-99 detint.py` for grey stone, plain `detint.py` where there are flowers |
| A thing stands in two layers and shows twice (the Wasteland's leaning tower) | In the prompt of the layer behind: "belongs to another layer: leave it out completely"; then ask a cheap look at stills with the camera at both ends whether anything appears twice |
| A gigantic tree or boulder in front (point 3210; "one mighty old oak", "one giant tree" were my own words) | Never "mighty", "giant", "huge" in front. "Ordinary young trees of a natural size beside a fort, trunks no thicker than the footpath is wide", or an open front |
| An empty or dark front (point 3220) | **`fullness.py` before showing:** the sides busy 38 or more, dark under 30%. `REACH="610 1700" python3 groves.py <whole with an open front> <out>` sets the Taiga's trees in as size guides; prompts `whole-forest17.txt` (turn them into this country's plants), then `whole-forest19.txt` (the low growth half as high) |
| A deep join was paid and had a line | First lay the paid rock straight under the land (`deep.py lay`) and run `linecheck.py`; pay a join only if that fails |
| Haiku asked which is prettier | It cannot tell; it only finds faults. The designer's eye decides |

## What is attached in step 1 (settled for the Mountains)
The country's accepted fort picture, `raw/pics/t-<c>f.png`: the designer, "codex gets my accepted mountains picture". The accepted Taiga was made so too (point 3144). This is for the free Codex draft. Paid calls keep to their own rows above, and say what is attached first.

## Where the countries stand
- **Taiga:** L, summer and deep ground at full size (points 3388, 3402; `paid-taiga2-*`, deep `paid-taiga-deep`), `TLplane TLstand` by `belt.py`, README round 60. Left: its autumn, winter and spring, made again from it. **Drawn again from its concept art (point 3536, round 74): U is picked (point 3561): `new-taiga-rt1`, T's front (`raw/tcomp/sky/tg-UT1front.webp`) over `behind-taiga-r1`. Its seasons, `uuseason-spring3`, `autumn2`, `winter1`, wait for the designer (round 77); then all four at full size, about $0.72 with the deep ground.** The winding path belongs to the layer behind the front.
- **Old Taiga:** four seasons and deep ground, all full size; in the scene as `taigaold` until the new one has its seasons.
- **Mountains:** done at full size, four seasons and deep ground (round 34); waiting on the designer's word. `LOW=775 HIGH=.76` for `cutsplit.py`; `mount.sh` holds every command. No lake: no `water` in `LANDS`. Summer has old snow (point 3172). The blizzard is not made yet.
- **Plains:** all four seasons at full size in the scene (points 3203, 3534; `PN PNS PNA PNW`, step 0b, round 74). The deep ground `DPU` is still a Codex draft and serves every season; at full size 1 picture, $0.07. Cut with `LOW=775 HIGH=.76 TRENCH=1`.
- **Wasteland:** done in four seasons at full size (point 3449, README round 65): spring `WH*` (the first finished picture, `paid-waste-*`), summer `QS*`, autumn `QA*`, winter `QW*` (`paid-wsummer-* -wautumn-* -wwinter-*`), each front, close, mid, far. **Desolate in every season (point 3426): bare ash, hardly a blade; colour only on the ruins.** Deep ground `DWS` for all four, still a draft. Left: the deep ground at full size ($0.07), a frosted fort without snow.
- **Riverlands:** summer and deep ground at full size (point 3221; `paid-river-*`; `FULL=1 FARLOW=.37 LOW=775 HIGH=.76 TRENCH=1`), river mask `RVwater`, the cave with its lake in `DRC` (point 3254; a draft under the paid ground: at full size 1 picture, $0.07, attached `cave-A`). **All four seasons at full size in the scene (point 3559; `RVS RVA RVW`, step 0b, round 76).**
- **Forest, Jungle:** summer and deep ground at full size (point 3230; `paid-forest-*` moved up by `up.py`, deep `paid-forest-deep2`; `paid-jungle-*`; `FULL=1 LOW=775 HIGH=.76 TRENCH=1`, `FARLOW` .28 and .3), water masks painted (`FO-water1`, `JU-water1`). **The Jungle has all four seasons at full size in the scene (point 3559; `JUS JUA JUW`, step 0c, round 76).** **The Forest has all four seasons at full size in the scene (point 3534; `FOS FOA FOW`, step 0c, round 74).**
- **Hills:** B, summer and deep ground at full size (point 3416; `paid-hills-*`; `FULL=1 FARLOW=.28 LOW=775 HIGH=.76 TRENCH=1`, then `layin.py`, the free split, `FULL=1 ownfar.py`), three moving layers `HLfront HLclose HLmid2 HLfar`, README round 61. **All four seasons at full size in the scene (point 3561; `HLS HLA HLW`, step 0c, then `snowfar.py` for winter, round 77).**
- **Waterside:** summer, deep ground and sea cavern at full size (point 3260; `paid-sea-*`; `FULL=1 FARLOW=.36 LOW=783 HIGH=.76 TRENCH=1`, then `blossom.py`), water mask `WAwater`. The sea is one surface to the horizon (point 3264): `WAplane` and `WAstand`, not layers. **Seasons accepted (point 3508): the finished picture is its spring; summer, autumn and winter (bare trees, no snow) at full size in the scene (`WAU WAA WAI`; point 3515), rounds 72, 73.**
- **Savanna:** I, summer and deep ground at full size (point 3266; `paid-savanna-*`; `FULL=1 FARLOW=.36 LOW=779 HIGH=.76 TRENCH=1`). **All four seasons at full size in the scene (point 3559; `SAS SAA SAW`, step 0b, round 76).** No pink or purple patches.
- **Tundra:** H, summer and deep ground at full size (point 3317; `paid-tundra-*`), one ground `TUplane TUstand`, `bend`. **Winter-like all year (point 3558).** **All four seasons at full size in the scene (point 3561; `TUS TUA TUW`, step 0b, `LOW=779`, then `icewater.py`, `rockown.py`, `noghost.py`, round 77).**
- **Volcanic:** C, summer and deep ground at full size (point 3332; `paid-volcanic-*`), one ground `VOplane VOstand`, `glow`, README round 53. **Seasons accepted (point 3508): its spring, autumn and winter at full size in the scene (`VOS VOA VOW`), round 72.**
- **Desert:** K, summer and deep ground at full size (point 3340; `paid-desert-*`), one ground `DEplane DEstand`, README round 54. **All four seasons at full size in the scene (point 3559; `DES DEA DEW`, step 0b, `LOW=782`, round 76).**
- **Marsh:** T, summer and deep ground at full size (point 3389; `paid-marsh2-*`), one ground `MWplane MWstand`, README round 59. **Seasons accepted (point 3508): its spring, autumn and winter at full size in the scene (`MWS MWA MWW`), round 72.** The older N (`paid-marsh-*`, `MA…`) is put aside.
- **After every separately painted front: `pathown.py <page> <P> <whole.png>`** lays the painting's own path back; the painter makes stacked ledges of it (round 76).
- **A grove or anything that reaches from near to far stays painted on the ground**, never one cut-out.
- **Winter: every land has one, the Jungle too; the Wasteland's is frost and ice, no snow (point 3333).**
- **A one-ground land's still water is made by the game, as the Taiga's (point 3329):** mask `<L>-water1`, `planewater.py`, then `ripple`, `mirror`, `deepw` in `LANDS`.
- **`python3 weeds.py <pic>` before any draft is shown: no weed or bush on the near rise over .6 of a person** (point 3331).
- **A new land is a panorama seen from high up:** say how small the largest tree below is; `panorama.py` 6 or more.
- **When the designer likes a picture and wants one thing changed, attach that picture** and say what stays, then the change (words: `prompts/new-taiga-c6.txt`, point 3382). Drawing it again from scratch loses what they liked. From scratch is for new lands and for faults in a turned-down draft.
- **Behind the path lies forest or dry land, never water or mud (point 3366):** near water brings lily pads, humps and logs as wide as the path. **Mountains stand high only when the prompt gives the layout from top to bottom with a high horizon** (`prompts/new-taiga-y.txt`).
- **A new land's art style comes from samples, never from a style line (point 3357):** attach the plain template (`lip-plain.png`) and a sheet of pieces of the land's accepted concept picture (`stylesheet.py`; its grass and flowers at .42 of their size); words from `prompts/new-taiga-p.txt`. **Check with `checkland.py`: detail near the concept picture's own (Taiga 15, Marsh 12), plants under .6.** `stylelook.py` is not a test of it.
- **A new land's draft, the quick way (round 48):** layout and accepted concept attached (`prompts/new-desert-1.txt`), then `newfront.py` (the Savanna's proven front) and `prompts/new-desert-1b.txt` (only its material changes), then one edit for tall plants (`-1c`), and water or lava taken out of the middle where there is some (`new-marsh-1c`, `new-volcanic-1c`).
- **Before every publish: `tabs.mjs <page folder>` (one browser): as many tabs as sections, each tab's name against its picture, nothing missing** (round 55: the names were a fixed list, and the new Taiga sat behind the tab "Forest"; they now come from the same lists as the sections).
- `stills.py` makes a country's three page pictures. Use a letter no older picture has (`ls` the page folder first). The page may hold 256 MB: before a publish that adds a land, take away online what `index.html` and the scripts no longer name. **A cave under the ground (points 3254, 3260):** `raw/earth/seacave-ask.png`, `prompts/seacave-A.txt`, then the paid pair (deep, cavern) and `joincave.py`; `tall: 1396` in `taiga.js`; all of it under the tenth floor.

## Three moving layers behind the front (point 3248), after step 3 and after step 4

Every land: front 1, `close` .5, `mid2` .3, `far` .12. Paint and pay for three layers as above; the middle one is split free.

1. `near-<L>1`: attached the middle layer on magenta; the near land only, everything else magenta (`prompts/near-FO1.txt`). Its top must stand well above the front's back edge (`strip.py`), else nobody sees it; if it does not, `nearhole.py ... curve` cuts it higher (`near-JU2.txt`).
2. `nearhole.py <page> <L> near-<L>1 raw/earth/hole-<L>.png`; `rest-<L>2`: only the orange place is painted (`prompts/rest-RV2.txt`).
3. `split3.py <page> <L> near-<L>1 rest-<L>2 write` (`edge` after a curve cut); `same3.py` under 0.5%; `gapcheck.py` far and mid2; look for black in the far layer; `taiga.js`: `['<L>front', '<L>mid2', '<L>far', '<L>close']`. Each season has its own near and rest.

**The strip at the road is as thin as the Mountains' (point 3543):** about 65 to 70 units; attach `raw/earth/lip-taiga-mt.png` (their front's own shape as a flat template) first and the land's concept picture second, words in `new-taiga-u5`; `checkstrip.py` measures it. **The draft's front (point 3249):** 45 units thick at the road, a shallow bowl rising to both sides, never a flat band: `bowl.py`, then `lip.py` for the lawn at the road, `closepath.py`; `thick.py` against the Waterside G (49 at the road, 89, 129 to the sides), `lipcheck.py`.

**After the cut, look at what the far layer SHOWS, not only for holes (point 3268):** the Hills' was a flat blue sheet behind the valley, "the weird fog". `ownfar.py ask`, one free picture, `ownfar.py lay`; then compare the scene's colours in the opening with the painting's: over 10 steps apart is a haze the designer sees.

**An open sea is never cut into layers (point 3264):** its water seems to fall off an edge. One plane, each row at its own speed, the islands cut out and standing on it: `prompts/WA-isles2.txt`, `WA-beach1.txt`, `sea-plane1.txt`, `standups.py`, `sea()` in `taiga.js`.

## One ground to the horizon (points 3264, 3290): Waterside, Riverlands, Plains, Savanna, and the Marsh when picked

For open water and plains, in place of the three moving layers. Paid layers stay as they are; everything here is free.

1. `plane.py open <page> <P> <L>far.webp <L>mid2.webp <L>close.webp`. If the land ends before the bottom edge where the front hill stood (print the last row of each column), paint it on first (`prompts/SA-under1.txt`).
2. The mask: `prompts/RV-stand1.txt` on `open-<P>-s.png`; one flat colour a thing. `plane.py hole <P> <mask>`.
3. The empty ground: `prompts/RV-plane1.txt` on `hole-<P>.png`.
   `ownback.py <page> <P> <front.webp> <whole.png>` after step 1: the painting's own pixels. Tall things mirrored in water: `bend` in `LANDS`, as in the Tundra.
4. `plane.py lay <page> <P> <plane> <mask> sea=<horizon>,<front>`; horizon = the row where the plain meets the far hills. `standjs.py <P>stand=<P>`; `taiga.js`: `['<L>front', '<P>plane', '<P>stand']`, `sea: [horizon, front]`.
5. `slide.py`: anything over 20 with a long contact is seen. Cliffs in terraces: near ones from the whole picture, those behind from a picture without the near ones (`back=`), and far hazy cliffs left in the ground picture.
6. Shots at -320, 160, 320 shown to the cheap look BESIDE the painting, and the Gate view.

7. **`scenecheck.py <painting> <still none:clear:0>`: any patch over 30 is something lost** (the Marsh's reed belt, round 59). A mask piece wider than half the picture belongs on the ground: take it out of the mask, then run `hole` and `lay` both with that mask.

**A lake behind a near forest whose tops hide the shore: `belt.py`** (the Taiga L, round 60).

Lands of hills, woods and mountains keep the three layers.
