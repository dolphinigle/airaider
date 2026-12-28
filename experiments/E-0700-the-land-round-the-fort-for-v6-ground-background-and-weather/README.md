---
id: E-0700
title: The land round the fort for v6: ground, background and weather by country and season, first concept pictures
date: 2026-12-27
status: done
type: lab                 # sim | playtest | lab | judge | research
question: How do the fort's ground, the land behind it and the weather look in each country and season?
verdict: works: 13 countries accepted as final concept art (pt 3092); a working sky with parallax, seasons and weather by code; the system in docs/design/land-and-sky.md
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Key list item 2 (D-1103 point 2879), ordered in point 3054 with the weather added: how the country (biome) changes the fort's grounds and its background, in four seasons and in different weather. The fort (E-0674) and its rooms (E-0691) are decided and used as they are.

## Setup

1. **The fort:** `python3 ../E-0674-*/pack4.py <folder>`, then `node bare.mjs <folder> raw/bare`: the real fort at tiers 1 to 4 with its 28 finished rooms, spring and winter, on flat magenta, 1672 x 941. Its land, ground, turf, loose rocks and the stand-in white bust are left out.
2. **The countries:** `lands.txt`, 13 rows, v5's thirteen: behind the fort, the ground, below the ground, four seasons, the weathers. *Claude's draft;* the land grows out of v5's panoramas (E-0430 `data.mjs`).
3. **The prompts:** `words.py` joins a country, a season and a weather. *Claude's:* nine kinds of weather, those the quests have sounds for (point 301) and a blizzard; the weather stays outdoors and never enters a room.
4. **Drafts on Codex; the final land on the paid API, since it must be huge** (point 3062); size and price are proposed first.
5. **Drawing:** `./draw.sh <id> 1672x941 raw/bare/bare-t<n>.png`, Codex, free, about 150 s each.
6. **Checks:** `python3 look.py <id>:bare-t<n>`: how far the fort moved (edges against edges), magenta left, and Haiku's comparison with the real fort. `python3 page.py <out>`: the page.

## Result

### Round 1: six countries, each in its own season and weather

Page: https://claude.ai/artifact/TfyEr3ia6qsRdmaTD6KtTV (slug `d7fe86d9-cf6a-4dd7-95fc-60c32919e0cc`; files in `airaider-splash/pages/fort-land/`). Six pictures, first try each: desert in a sandstorm (tier 4), taiga in snow (2, the snowy fort pieces), jungle in a downpour (1), volcanic under falling ash (3), waterside on a clear day (4), forest in autumn fog (2). The last tab is `lands.txt`, all 13 countries.

- **The fort holds:** 0 px moved in all six, no magenta left, no weather inside a room; the people unchanged (`people.py`, 18 crops).
- **Haiku's weak point, five of six:** the cut earth at the bottom is busy or reads as a flat block. Not changed before the designer has seen it.
- **Not tried yet:** one country through its four seasons; the other seven countries; the same land in two weathers; the land as layers for the game (point 1852).

**Waiting for the designer.**

### Round 2: a tall fort, five floors above ground and two below

The designer: "for the sample, try with a building with 2 undergrouna and 5 uperbround floors". `tall.py <folder>` fills it with 20 different finished rooms (`node bare.mjs <folder> raw/bare tall`; whole fort about 10% of a room's real size, 0.12). The same six countries, seasons and weathers, `<country>-2`. One line new in the prompt: the cut earth is one calm mass, darker and plainer than the rooms (*Claude's*, after round 1's weak point).

Drawn at one go, first try each; page updated (version label "Tall fort, 5 up, 2 down"). Again 0 px moved, no magenta, no weather indoors.
- **At this size (0.12 of a room's own size, a person about 50 px) the painter softens the people.** So `rooms.py <id>:tall-t<n>` lays the real finished rooms back in, tinted to the painter's light by at most 15%: `raw/pics/<id>r.png`, what the page shows. Haiku reads five of six as one picture; the forest's rooms look lit a little apart from its walls.
- **Haiku's weak points now:** the two lowest rooms sit in the earth with a hard edge; the forest's and jungle's big side trees draw the eye. Left for the designer.

### Round 3: the ground begins at the fences' feet; the sky by code (points 3065, 3067)

The designer: "the undergrounds are all drawn incorrectly" / "the first floor in particular is always incorrect" / "but overall, yes, very good." Haiku's read agreed on five of six: open sand, snow or grass beside the first floor down. `earth.py ask` paints everything under the ground's line flat brown up to the cellar's walls, Codex paints only that, `earth.py lay` puts only that back (`<id>f.png`); `under.py` asks Haiku. All six now have solid earth beside both floors; the seaside took three tries (sandy words read as beach: its earth is now dark grey-brown rock). For a new picture, begin with this brown ground in the plan.

**The sky** ("it also needs parallax", "sky is unlikely drawn and most likely godot doing right", "also most need 4 seasons"): a working scene, the forest, tab "The sky" (`sky.js`, built by `layers.py` > `draw.sh` > `cut.py` > `page.py`; stills and speed by `shots.mjs`, 60 frames a second).
- **Painted:** far hills, middle land, near land, ground, each a 3:1 strip on magenta without a sky; the fort; twelve clouds on one sheet. Other seasons are edits of the summer strip: 11 of 12 kept the outlines within 4% of the area; the winter near trees 8% (bare twigs).
- **By code (*Claude's design*):** the sky's three colours by season, covered by the weather's colour; two banks of clouds that drift at two speeds, tinted by weather and hour; sun, moon, stars; mist between the layers; rain, snow, falling leaves and petals behind the fort only; lightning; one light over land and fort, the rooms keep their own. Changes glide. "A week passes" plays one dusk, night and dawn; whether the week should show that is the designer's.
- **How far each follows the camera:** far 0.12, middle 0.3, near 0.6, ground and fort 1.
- **Weak:** thick fog lies flat over the near trees (Haiku); no sandstorm, ash or blizzard made yet.

**Price of the finals (estimate, not approved; replaced by point 3078: one panorama a country, 16 pictures, about $2, all 13 about $23 to $29).** API, `gpt-image-2.6-sunburst` high, 3840x1280, the widest it makes: about $0.11 a picture (3072x2048 cost $0.112 in E-0439; this size not measured). A panorama is 3 strips x 4 seasons = 12; the ground is one a country x 4. 13 countries: 3 panoramas each = 520 pictures, about $57; 5 each = 832, about $92.

### Round 4: the land at the fort's own size; the system's design (point 3076)

The designer: "yes good HOWEVER in your demo, there are hug leaves on the floor making the fort looks weird. the ground also wrong." Cause: size, not resolution: round 3's strips were painted with nothing to show how big a person is (Haiku: ferns taller than people, flowers as big as heads). `scale.py plan` puts a slice of the real fort with its people at the left of the plan; `scale.py cut` takes it off. Near, middle and ground drawn again, 12 pictures, first try each; between seasons 95.7% or more the same area. The ground is now one tile, repeated and turned over. `cut.py` also takes out what the magenta left on bare twigs (8% of the winter near trees).

**The design: [docs/design/land-and-sky.md](../../docs/design/land-and-sky.md)**, and the page's tab "How it works". Haiku still calls the big oak at the right large (about four floors); kept, a real oak's size.

### Round 5: the final concept pictures, all 13 countries (point 3080)

The designer: "you first do the FINAL concept art with openai codex, then we translate it into the panorama, so that one call is enough" / "lets maximize how pretty you can get them". `views.txt` is the table (far, middle, near, ground, earth, colours); `final.py` makes the plan and the prompt; two takes a country, summer, clear, 1672x941, Codex. Order: `final.py plan` > `draw.sh` > `rooms.py` > `final.py soil` > `draw.sh` > `final.py set` (`round6.sh`, `round7.sh`).
- **Sizes said by the people in the fort** ended the giant leaves (jungle before: leaves 2 to 3 people long, Haiku). Eight near lands were still too big at first and drawn again: plants named one by one (irises, lilies, cattails) come out large; "tiny yellow flowers", "thin reeds no higher than the fences" come out right.
- **The earth is a second call of its own.** Painted together with the land it came out as a flat slab in nearly all (Haiku); painted alone, with bending layers, roots, a few finds and a shadow round the cellars, Haiku preferred it in 22 of 26.
- **Checks:** fort moved 0 px in all; solid earth beside both cellars in all 26 (`under.py`). Haiku's one doubt left: savanna B's big rocks.

(Answered in round 6.)

### Round 6: the picks, tidied (point 3086)

Plains A, Forest A, Jungle A, Riverlands B, Savanna B, Mountains A, Waterside B, Marsh A with B's big tree, Taiga A, Tundra A, Desert A, Volcanic B: `raw/pics/t-<country>f.png`. Hills: both turned down ("should be way more hilly"), two new ones drawn (`f-hills-af`, `f-hills-bf`).
- `tidy.py` takes out what would have to move or stands alone, `tidy2.py` the small leftovers on a piece at twice the size. **An edit softens the whole picture (down to 0.74 of its sharpness), so only the changed spots are taken from it:** 0.97 to 0.99 kept.
- Also taken out by the same rule, not named by the designer: the plains' windmill and sheep, the forest's deer, the jungle's parrots, the savanna's animals and volcano smoke, the lighthouse, the marsh's herons, the tundra's deer, the camel caravan, the volcano's plume and the lake's steam. Kept: the villages in the plains and at the seaside, the river castle town, the pyramid, the marsh ruin, the standing stones, the half-buried statue.
- **Clouds:** the same sheet of 12 for all countries today; the clouds in these pictures are not used in the game.

**Round 7 (point 3089):** Hills B (`t-hillsf.png`). The mountains read too much like the taiga (lake, pines), so two new ones: the fort on a bare summit over a deep valley, no trees near (`f-mountains-af`, `f-mountains-bf`; Haiku 9 and 8 of 10 different from the taiga). The plan and prompt carry one more line than the other countries', written straight into `prompts/f-mountains-*.txt`. Then: mountains B (`t-mountainsf.png`). All 13 are final (point 3092): `docs/img/concept-art/hold/land/`; `views.txt` now says what the accepted pictures show.

### Round 8: the road out of the Gate, Taiga (point 3095). Turned down: "its ugly"

The accepted picture had no road, and the painter had filled the Gate's opening with a church window and a purple view (the real Gate, E-0691, is an open arch).
- **First try, the road straight back and out to the right: wrong.** We look down on the land, so beside the fort it came into view at roof height, "ends at the roof" (Haiku; `raw/pics/old-road/`).
- **Second, kept (*Claude's design*):** a short drive leaves the Gate and meets a country road running left to right just behind the fort. It shows at ground level on both sides, turns back at the right, follows the lake and climbs to the pass. The Gate always stands in the middle of the ground floor, so the road's place in the land is fixed and fits every size of fort. A road that runs sideways can slide with the near land's parallax and still meet the drive (reasoned, not tried in the working scene).
- **The Gate:** cobbles with wheel tracks run from the hall under the arch without a step; oak doors swung outwards, the portcullis raised.
- Scripts now in `prompts/old-road/`, pictures in `raw/pics/old-road/`. `road.py plan` (the course drawn in flat tan on the accepted picture, the fort's place magenta) > `draw.sh` > `gate.py join`, `plan` > `draw.sh` > `gate.py put`; `gate.mjs` renders the small forts at the tall one's scale and the Gate close by. Checks: `seeroad.py`, `seegate.py` (Haiku). Pictures: `raw/pics/gate-taiga.png`, `-tall.png`, `-small.png`; the land alone `road-taiga-land.png`.
- **For the strips:** the road crosses the near, middle and far land; each crossing must be hidden behind trees or a rise.

### Round 9: a road piece behind the Gate (point 3103). Waiting for the designer

The designer: the panorama stays as accepted; the Gate is "fully magenta right after it"; the panorama lays a small picture of a road there. All on Codex, about a minute each:
1. **The Gates 1 and 3** (E-0691's drawings) with their short road made magenta: `raw/pics/gate-t<n>.png`; copies, E-0691's own files are untouched. The other Gates need the same.
2. **The road piece**, `piece-taiga-b.png` (A was the stiffer one): attached are a plan (the road in tan, the ground in green, the Gate's outline, two guards for size) and the accepted Taiga picture. Cut out on magenta, loose leaves on three sides.
3. **The join**, `piece-taiga-b-edge.png`: earth and moss over the floor's edge. Made by code it looked like torn paper, so the artist painted it. *In the game it is a narrow strip over the floor, one for each Gate's floor (Claude's).*
4. **The land without the fort**, `land-taiga-whole.png`: the accepted picture, only the fort's place filled; also of use for the strips.

`round9.sh` has the order. Checks: `seegate.py` (Haiku). The page's guards cast a shadow on the opening; taken off. Not tried: the piece in the moving scene, its other seasons.

### Round 10: the road grown into the land, without the fort (point 3106). Waiting for the designer

`blend.py`: the piece is pasted into the land's middle at three times the size and the artist paints that part as one land (`ask`, `lay`); a second call paints the front edge, where the road ended in a straight line (`front`). Only that middle is put back, the rest stays the accepted picture. Shown: `raw/pics/blend-taiga-bf-land.png` (B; Haiku: nothing pasted), `-small.png` (the small fort in front of it, nothing else laid in). *So the strips need no separate piece at the fort's own scale; close by, the piece of round 9 is the sharp version of the same road (Claude's).* `seeblend.py` checks.

**Ruled (point 3107):** the road is painted into the near land, no separate piece; only the far things have parallax, the near land moves with the fort.

### Round 11: the Taiga's four strips, low resolution, put together (point 3109). Waiting for the designer

Page: tab "The Taiga, moving" (`taiga.js`, made from `sky.js`). Codex, 2172 x 724 each, summer, about a minute a strip. `strips.py plan` > `draw.sh st-taiga-<layer>` > `strips.py join`, `forts`; `gate.mjs ... big` renders the forts.
- **All strips share one canvas** (2332 x 777 of the page's units), so at rest they add up to the accepted picture. The accepted picture, with the road, stands in the middle of each plan.
- **First try:** only the near land kept its place; the mountains, lake and earth came back at other sizes, up to 1.4 times. **Second:** code clears away what is not the layer (the near land's own outline makes the others grey where it covers them) and the prompt says "what is painted there is final, paint only the grey". Then every measured block sat within 2 px (`blocks.py`). *Do it this way for every country, near land first.*
- **The lake is a hole in the middle strip; the water is code:** what stands above the waterline turned over in thin swaying rows, the water's colour, ripples, rain's rings, the moon's path. No second painting for the weather.
- **Near land and ground move with the fort;** middle land 0.3, far land 0.12. In grey weather the land also loses colour. Zoomed in, the sharp road of round 9 shows through the Gate.
- **Checked:** `shots.mjs` with TG=1 (no file missing, 60 frames a second), `seetaiga.py` (Haiku, 10 stills: no gap or end at the far left and right, water believed in clear weather, rain and night).
- **Weak:** the near land is soft when zoomed in (low resolution); fog is thin over near trees; the mirror image is too crisp in rain; winter, spring and autumn not drawn.

### Round 12: the road's size as a number (point 3111). Good (point 3113)

The road had been painted 180 to 240 units wide at the front against a Gate's opening of about 80: the blending call of round 10 widened it and nothing measured it. Now `roadsize.py`:
1. **The course is a table** (`T`): middle and width by height; 44 at the Gate's floor (half the opening), 22 at 54 units farther up.
2. **`plan`:** code clears the old road to flat green and draws the course in flat tan, in the land's middle and in the close picture alike; the prompt says "fills the tan exactly: never wider".
3. **`measure`:** the painted road row by row. First try, the land's was within 5 units everywhere (46 and 48 at the Gate).
4. **`lay`:** code nudges it, by at most a fifth, to within 2 units, and puts it into the near land and the ground. In the scene: 44 / 44.

The first plan cleared too little and left the old road's gravel at both sides; clear wider than the old thing. The close picture matches at the Gate and narrows a little faster than planned. **For the paid call:** the finished low-resolution strip is attached and asked for again, finer; one strip first, measured, then the rest. Not tried yet.

### Round 13: the near land painted from flat blocks (point 3116). Waiting for the designer

`blocks_plan.py` turns the accepted near land into eight flat colours (crowns, trunks, spruces, meadow, ferns, boulders, flowers, road) on magenta; the prompt says what each colour is, how big things are, and that it is a plan and not a picture to copy. No finished picture is attached. Codex, 2172 x 724, four takes; take c is in the scene (switch "Near land").
- **The layout holds:** land and empty space agree with the plan at 95 to 96% of the dots in the takes measured. **Finer:** detail 51.5 against 46.8 for the strip painted from the picture, same places, same size (+10%).
- **The road, drawn as one band, came back 90 to 105 wide against 44** (takes a and b): the painter knows how wide a cart track is and paints that. **Its two ruts drawn as two thin lines: 47 and 57** (c and d), c without any correction.
- **My ruler was wrong first:** `widths()` missed the left rut and called take a good; a Haiku look disagreed. `outer()` counts every run of bare earth. By it the accepted round 12 strip is right too (44 to 46).
- **Cut-out:** `cutnear.py` takes the pink off the crowns (23,091 dots to 2,935) and gives the meadow's front the ground strip's colour. **Weak:** a slight colour step at the grass edge, since the ground strip was painted for the other meadow.
- Not tried: the other strips from blocks, the paid API, full size.

### Round 14: near land and ground as one picture, from blocks (point 3117). Accepted, "excellent" (point 3118)

`blocks_plan.py taiga front` (plan 2332 x 977 units, down to the bottom of the view; earth, rock and deep earth as three more colours), `frontcheck.py`, `cutnear.py <id> <page> front`. Codex gave 1938 x 812. Take b is in the scene (switch "Near land").
- **Layout 97.4% as planned; the road 46 against 44, within 2 units in every row; no magenta hole below the meadow; no seam between grass and cut** (the seam of round 13 is gone, there is no second strip).
- Thick fog now ends softly at the fort's foot, since the ground is no longer a layer of its own.
- **Full size:** 3840 x 1600. The guide (read 2026-12-27) allows edges to 3840, multiples of 16, up to 3:1 and 8,294,400 dots; it gives no price above 1536. It lists `xhigh` and `max` above `high`; max costs four times high at 1024 (7,024 tokens against 1,756). Not tried.

### Round 15: the lake's near shore moves with the near land (point 3120). Good (point 3122)

The grass under the lake was painted in the middle layer (speed 0.3) and showed over 77% of the view, about 34 units high, so ground in front of the lake lagged behind the meadow. `shore.py` moves it by code into the near land and opens the middle layer's lake downward; the game's water lies behind. Measured: all 1,855 patches of the near land move fully with a drag. Weak: the shore is a rather straight line of grass against water. For the full-size strips: the near land's block plan reaches to the water, with reeds and stones at its edge; the far forest's plan has no near shore.

### Round 16: the far forest and the mountains from blocks (point 3122). The forest rejected (point 3124)

`blocks_back.py` (plans and prompts), `backcheck.py`, `cutback.py`. Codex, 2172 x 724. In the scene: far take b, forest take e (switch "Layers": new, before).
- **Layout 99% and more as planned; detail +24% for the forest (32.8 against 26.5), +53% for the mountains (35.0 against 22.9)**, same places, against the strips painted from the picture.
- **The forest took three plans.** The old strip had near spruces left in it, up to 85 units over the tree line; as blocks they came back as big pines. `clip_tall` cuts them off. Where the band was thicker at the sides, one big tree filled it: the band is now even and the words say "more rows of the same small trees, never a bigger tree".
- **The hills under the mountains are drawn by code** as rolling bands in three tones; as cut from the picture they had a ruler-straight shelf.
- One check saw a "tower" on the mountains; the skyline's numbers and two closer looks found none.
- **Weak:** the dark rock at the very bottom of the near piece starts in too straight a line (seen in most looks): break it up in its plan. The far lake shore is even and dense.

### Round 17: a prettier far forest (point 3124). Rejected (point 3126)

The designer: "the forests are noticably less pretty than before." Round 16's plan was one dark even band and its words asked for trees all of one size; I had judged it by its fine detail. `forest.py` makes two plans, each with words asking for a lively forest ("not a wall", no two neighbours alike):
- **A:** rows one behind another (pale blue, deep blue, green), groups with gaps, sunny sides of crowns, birches, clearings, a shore in bays, all as blocks.
- **B:** only the outline and the shore; the inside in words.

Two takes each, in the scene beside the old forest (Haiku, asked which is prettier, both orders): A1, A2 and B2 beat the old one both times, B1 once; round 16's once. A2 beat B2 both times. On the page: A (A2), B (B2), the old one. No gap or pink rim found, dragged to both ends, in fog and at night.

### Round 18: the far forest from a short prompt (point 3126). "still not as good" (point 3131)

"its prettier close by, but as a background the old one is far better"; "you overspec? pls read prompting guide". Rounds 16 and 17 used 326 to 381 words, listed every crown, birch and stone, and never said the picture is a far background. In numbers the old forest was calmer: brightness 68 against 88 to 101, middle contrast 12 against 16 to 18, big shapes 10 against 14 to 20.
- **`short.py`:** what it is and that it is a far background layer; the plan has two flat shapes (forest, shore); "calm and simple"; one line of style, without "richly detailed". 93 words with the plan (P), 121 without any picture (W).
- **Result:** brightness 66 to 80, middle contrast 11 to 12, as the old one; small contrast 10 against 21.
- **Haiku cannot judge this:** it named the first picture in most pairs whatever it was. The designer's eye decides.
- On the page: old, New A (P2), New B (W1, slid up to the waterline); and the mountains old and new, since the new hills are busier too (small contrast 20 against 13).

### Round 19: the whole Taiga as one picture, then three calls (point 3131). Its step 1 rejected (point 3132)

**Step 1:** `whole.py` puts the liked layers together on the full canvas (old mountains and forest, the one-piece front, a stand-in sky and lake); that is image 1, the layout; the accepted Taiga picture is image 2, the look. A short prompt (135 words). Codex, 1938 x 812, two takes, page tab "The Taiga, whole". Road at the Gate's line 46 and 50 (wanted 44). **Step 2, after the designer's pick:** front, middle and back, one call each, with the picked picture attached.

A test begun just before (old forest and mountains repainted from their own pictures, `prompts/again-*`) was overtaken by this and not looked at.

### Round 20: the whole Taiga from scratch (point 3132). B picked, "much better" (point 3133)

Only the accepted Taiga picture (the cut-open fort in its land) is attached; about 155 words (`prompts/whole-taiga5.txt`). Codex, 1942 x 809.
- **Takes 3 and 4** ("a narrow cart track, half as wide as the gate"): 76 to 88 units wide at the front, wanted 44. **Takes 5 and 6**, only that sentence changed ("a slim footpath, just wide enough for one person, about one fiftieth of the picture's width"): 44 and 37. *The name of the thing sets its size.*
- `pathwidth.py` measures the path, `standin.py` stands the real fort in: through the Gate the path fills about half the opening, in the middle, and meets the floor.
- On the page: A (5), B (6), each also with the fort. The ground's cut edge lies at 767 units instead of 748, so the picture slides up by about 2% in the scene.

### Round 21: B split into front, middle and back (point 3133). Good, but for the water, which is Godot's to make (point 3135)

Three calls, each with B attached and nothing else, 131 to 143 words (`prompts/sp-taiga-<layer>1.txt`): what the layer is, "keep this layer exactly as it is in the picture", where it runs on behind what hides it, the rest flat magenta. Codex, 1944 x 809, two takes each.
- **All six kept their places:** shift 0 to 1 px, size 0.999 to 1.000 for front and middle (`splitcheck.py`, blocks of the layer looked for in the whole picture). No other way of this experiment came near.
- `cutsplit.py` cuts them out, holds their colours to B's (the forest had lost some blue), takes off the pink rim and fills the holes the key made in purple flowers. In the scene: front take 1, middle take 1, back take 2 (it goes on far enough down).
- Checked in the scene: both ends, zoomed in, both forts, rain, fog, night. No gap, pink rim or doubled shore.
- **Against B:** the front looks the same; sky and lake are the game's own, so the painted clouds and their mirror image are missing.

**The recipe for every country (corrected by point 3141):** white template of lines > the whole land from scratch, only the template attached > the designer picks > three calls, the picked picture attached > `splitcheck.py`, `cutsplit.py`.

### Round 22: the first paid pictures, full size (point 3137). The one from the full-size picture is better (point 3139)

`paid.py` (gpt-image-2.6-sunburst, high, edits, 3840 x 1600), three pictures: B painted again at full size, and the front twice with the same words, once with Codex's B attached and once with the full-size B. About a minute each.
- **Cost: about $0.07 each, $0.21 in all, half the estimate** (1,955 output and 1,500 picture input tokens; `paid-cost.json`; the picture input is reckoned at $8 a million, not looked up).
- **Places kept:** within 2 px of 1,942 against B; the front from the full-size B up to 4 px of 1,942 lower down (0.6% taller). Path 36 to 38 wide.
- **Finest detail at 3,840 wide** (`sharp.py`), front from Codex's B / from the full-size B: leaves 15.8 / 19.8, meadow 13.8 / 18.5, path 11.3 / 15.6, earth 5.5 / 9.8. The small draft blown up: 6.2, 4.9, 3.9, 2.8. More is not always prettier (round 18): the designer picks.
- `cutsplit.py` with FULL=1. Page: tab "Front, full size" (100% or fit), and a switch "Front" in the moving scene.

### Round 23: the whole Taiga at full size from a white template only (point 3141). Not picked: the one from Codex's is far better (point 3144)

**The rule from here on: no finished picture is attached to a whole picture.** Rounds 20 and 22 broke it (the accepted fort picture; Codex's B). `template.py` draws the white template: ridge grey, far shore green, near shore blue, the path's two edges red, the ground's edge brown; the prompt (216 words) says what each marks and that none is painted.
- **Two free checks on Codex first.** Without "just wide enough for one person, about one fiftieth of the picture's width" the path came out 85 to 145 wide between lines 46 apart; with it 43 and 49. The lines alone do not hold a width; line and words together do.
- **Paid, once** (`paid-taiga-template`, 3840 x 1600, $0.07): path 38 to 50 wide at the front; far shore and ground's edge on their lines; the near shore lower than its line by a few percent (a cheap look's guess). No line painted.
- **Finest detail** against the full-size picture made from B: leaves 11.6 / 16.9, meadow 13.2 / 16.6, mountains 6.0 / 14.6, far forest 4.8 / 13.3. Calmer, the far land most of all.
- `wholecheck.py` checks a whole picture against its template. Page: tab "The Taiga, full size": new, new with the fort, the last one.
- Paid so far in this experiment: four pictures, about $0.29.

### Round 24: the picked Taiga in three moving layers, full size (point 3144). Not accepted: the scale is bad (point 3147)

The picture is `paid-taiga-whole` (Codex's B at full size). The front was there (`paid-taiga-front-fromopenai`, picked in point 3139); the middle and the back were drawn now, one paid call each, with that picture attached and the words of round 21.
- **Places:** no shift sideways, 3 px of 1,942 at most up or down.
- **The back stopped too early:** hills to 213 units, forest tops down to 232, so sky showed through the forest's notches in 647 of 3,840 columns, up to 19 units. The cheap look missed it or called it "a distant lake"; `gapcheck.py` found it. `cutsplit.py` now runs the hills on to 490 behind the forest: no gap at any camera place. Run `gapcheck.py` on every country.
- Scene: 60 frames a second, no file missing. Paid so far in this experiment: 6 pictures, about $0.43.

### Rounds 25 and 26: the scale, and the ledge at the Gate (points 3147, 3148, 3151). Turned down: "nvm its ugly" (point 3154)

All free, on Codex. Units: the picture is 2,332 wide; a floor of the fort is 84, a person about 55.
- **The fault:** B's tallest flowers were 98 to 104 units, as high as a floor; through the Gate one saw a slope with the path's first steps. `scale.py` measures flowers and the path, `ruler.py` has a cheap look read plants off a ruler.
- **Round 25 (17 pictures, `scale-taiga-*`): the scale.** "A grown person is one eighteenth of the picture's height" shrank everything but left the meadow bare. Naming fireweed and lupines brought rich colour and tall spikes back (1 to 2 persons); heather, forget-me-nots, buttercups and daisies stayed low. **The name of a plant sets its height.** Two samples (j1, i2) shown: "both still bad": the land still rose like a slope behind the Gate.
- **Round 26 (`ledge-taiga-*`, `lp-*`): the designer's build.** The Gate's floor goes on as a flat ledge, 40 units deep (half the Gate), locked to the fort; behind its edge a valley, lower and far. `template2.py` draws the lines. "Paler with air" turned the valley into mist; "clear sunshine, tiny with distance, groves like toys" worked (p1, then q2 with the tall plants at the sides gone).
- **Repainting a picture wears the ledge away:** in q2 it was 6 units deep, though the cheap look at the Gate had said a third of the opening; the split showed it. The ledge comes from its parent k2 (`lp-ledge3`: 40 deep, path 36 to 48 wide), valley, forest and mountains from q2.
- `cutsplit.py`: the valley runs on behind the trees and down behind the ledge; the earth is laid over a trench the painter had run down under the path.
- Scene (`taiga.js`): ledge 1, valley 0.6, far forest 0.3, mountains 0.12. No gap (`gapcheck.py`), 61 frames a second.

### Round 27: back to round 24's Taiga, and the land pulled back at the Gate (point 3154). "looks good methinks" (point 3156)

`taiga.js` and `page.py` are round 24's again (Codex's B at full size, three layers), with a second view, "At the Gate": E-0691's Gate of tier 3 fills the screen, its opening cut out, and each layer gets its own size there instead of the zoom's. The slider runs from a plain zoom to fully pulled back.
- **Sizes (a layer's scale; the fort at rest = 1):** near land 7.4 to 0.95, forest 2.92 to 0.82, mountains 1.77 to 0.8; near land's front edge held to the Gate's floor. Moving sideways: Gate 1, near land 0.52, forest 0.25, mountains 0.1.
- **Seen through the opening (a cheap look):** meadow about 0 to 37%, lake to 57%, forest to 70%, mountains to 81%, sky above. With a plain zoom: only grass.
- Weak: the path is about 5% of the opening's width, a footpath; the grass meets the hall's floor in a hard line (round 9 painted a soft join, `piece-taiga-b-edge.png`).
- No paid call, no new picture. 57 frames a second.

### Round 28: only the tall flowers changed, at full size, free (point 3156). "looks ok i think" (point 3159)

The full-size front was cut into two halves of 1920 x 800 (Codex gives back 1942 x 809, so one to one), each repainted with one change: tall spikes and ferns become low flowers of the same colours. Both came back with nothing moved by a pixel. `lowflowers.py` lays only the changed spots into the paid picture (38% of the two halves, all in the meadow).
- **Tallest purple flowers:** 102 units before, 43 now, most under 35 (a floor 84, a person 55). The first mask looked for purple only and left a clump of blue lupines and two ferns; the cheap look beside the fort found them. No single flower or fern near the fort is over half a person now; flowering bushes stay.
- **Sharpness** where new: 16.2 of 18.5 (finest detail); leaves, path and earth as before.
- Page: switch "Flowers: Low, new / Before". No paid call.
- **This way of mending works for every full-size picture:** cut out a piece at Codex's own size, ask for one change, lay the changed spots in.

### Round 29: the front painted by OpenAI with the low flowers (point 3159). ACCEPTED, "looks good, finally!" (point 3161)

One paid picture, `paid-taiga-front-low` ($0.07; 7 paid in this experiment, about $0.50): the mended full-size whole (`taiga-low-whole`) attached, round 21's words for the front and one sentence that the flowers stay low.
- Nothing shifted sideways, up to 4 px of 1,942 lower; tallest purple flower 30 units; path 32 to 40 wide at the front. Pink rim dots 2,301 to 8. Finest detail in the meadow 15.6 (the mend 16.2, the first front 18.5): lower flowers have fewer edges.
- The painter had run the path down through the earth like a trench in every front since B; `cutsplit.py` covers it with the best fitting earth beside it.
- The Taiga's layers now: `tg-PLfront`, `tg-POmid`, `tg-POfar`. Page: switch "Front: OpenAI, new / Codex mend, before".

### Round 30: the Taiga's spring, autumn and winter, drafts on Codex (point 3161). "yes, very good" (point 3162)

"go and creaet the other 3 seasons then demo it". Free, about 1,944 x 809; nothing paid.
- **The whole first:** `season-<season>1` and `2`, two tries each, the accepted summer (`raw/earth/summer-small.png`) attached, "only the season changes". Nothing shifted (0 px, size within 0.2%). Try 1 is used; try 2 is spare, never shown.
- **Then three layers from each whole** (`splits.sh`, prompts `ss-<season>-<layer>`), cut by `cutsplit.py` (`TRENCH=1`, winter also `FROST=1`: white twigs had taken the magenta's tint, 15,276 dots to 0). Shift at most 1 px; no gap at any camera place. Layers `SP`, `AU`, `WI` + front, mid, far.
- **Winter by code:** the lake is ice (pale cover, still mirror, blown snow); the fort is its own snowy version (`WINTER=1 node gate.mjs`, same places); snow takes the place of rain and thunder, in winter only.
- **The page:** a Season row, a fade of 1.5 seconds, "A year passes" (5 seconds a season); `turn.mjs` presses them. 53 to 61 frames a second; one run of three showed 14, not repeated.
- **Weak spots:** a faint lilac shade in winter's birches, painted so; faint streaks on the ice; the Gate's own picture is the same in all seasons. Haiku: spring 8, autumn 8.5, winter 7 to 8 of 10; the designer's eye decides.
- **At full size:** a whole and three layers a season, 9 to 12 paid pictures, about $0.65 to $0.90 (at $0.072).

### Round 31: spring, autumn and winter at full size; fog in layers; higher clouds (points 3162 to 3165). The Taiga is done

Twelve paid pictures (`paid-<season>-whole`, `-front`, `-mid`, `-far`), $0.86; 19 in this experiment, $1.36. The wholes from the accepted Codex drafts, the layers from the full-size wholes.
- **Places:** wholes within 1 px of the draft; layers no shift sideways, up to 4 px of 1,942 lower. No gap at any camera place; pink rims to 0. `fillfar.py` (new) fills holes inside the back layer, which `gapcheck.py` does not see.
- **Size:** tallest flowers 11 units in spring, 30 in autumn (a person 55); path 29 to 45 in spring. `pathwidth.py` cannot tell the path from straw or snow, so autumn and winter rest on the unmoved places.
- **Fog (point 3163):** the flat veil is gone; fine contrast kept in fog: mountains 11%, forest 37%, near trees 71%, meadow 72%, cut earth 90%.
- **Clouds (point 3164):** placed by their foot, 80 to 210 units from the top.
- **The Taiga's twelve layers** in the page folder's `sky/`: `tg-PLfront`, `POmid`, `POfar` (summer), `PSP*`, `PAU*`, `PWI*`; the two snowy forts `tg-fort-*-winter`. 56 to 61 frames a second.
- **Weak spots left:** a hint of lilac in winter's birches; under rain the sky low down is lighter than the clouds; the Gate's own picture is the same in every season.
- **The steps for the next country: [HOWTO.md](HOWTO.md) (point 3167).**

### Round 32: the Mountains begin, two whole drafts on Codex (free)

The designer: "codex gets my accepted mountains picture". `whole-mountains1`, `whole-mountains2`: one prompt, `t-mountainsf.png` attached, one take each.
- **Kept from the accepted picture:** the tall left peak, the ring of snow peaks, the deep valley with its river thread, the waterfall, crags, old snow. Not the Taiga's twin (a cheap look: 3 and 4 of 10 alike).
- **Size:** tallest flower about 0.2 to 0.3 of a person; path 42 to 44 units in A, 35 in B (A widens to about 60 at the very front edge). The cut edge at 759 and 769 units, level from side to side, so the fort stands without a mend.
- **`gatewhole.py` (new):** a whole draft seen At the Gate before it is split. `tabs.mjs` (new): presses every tab and picture button of the page.
- **Turned down:** "neither is good. i want the road to go STRAIGHT DOWN to the valley". My words had sent the path winding over the summit.

### Round 33: the Mountains' road, layers and scene; the Taiga's ground eleven floors deep (free; points 3170 to 3172)

- **The whole again:** `whole-mountains3` (A, only where the path starts) and `4` (B, "goes straight down to the valley"). Both say the summit is a narrow strip behind which the mountain drops away. "A is better." Path 30 to 43 units, front edge level at 769.
- **Its layers:** `sp-mountains-front1`, `-mid3`, `-far2`; shift 0 to 1 px. The first back layer left out the great peak and the first middle layer the snow on its ledges; naming them in the prompt mended it. `together.py` (new) lays the layers together and finds such losses: 11 cells that differed, then none. No gap at any camera place, pink rims 0, 61 frames a second.
- **The scene holds two countries** (`LANDS` in `taiga.js`), the Mountains in summer only, no water. Fog's lower edge showed as a line over the open valley; it now runs on to the bottom.
- **The deep ground (`deep.py`, new):** the land's last 120 units on top of an empty picture, Codex paints on below: strip kept, likeness 0.99, moved 0 px, 11.6 floors in all. The four seasons' own ground is only 0.33 to 0.49 alike, so each has a join painted between its strip and the summer's deep rock (moved 1 px). Haiku found no line at the join in any of the four.
- **The camera goes down** by drag or by "Look underground"; the ten floors are the cellar row repeated, a stand-in. Rain and snow no longer fall in the cut earth.
- **Weak spots:** one Haiku look calls the deep boulders dense and monotonous; the deep ground is Codex size under full-size land; no deep ground yet for the Mountains.
- **Waiting on the designer:** both demos.

### Round 34: the Mountains at full size in four seasons, both undergrounds; the Plains begun again (points 3174, 3175)

"mountains is amazing. taiga works. ok go ahead and create underground for both." and "for mountains go ahead and make everything in the opeani". 21 paid pictures, about $1.50 (`paid-cost.json`).
- **Mountains:** the whole from draft A, three seasons from free Codex drafts of the finished summer (`mseason-*1`, 0 px moved), each whole again at full size (1 to 2 px), three layers each (0 to 1 px sideways, up to 4 lower). `mount.sh` pays and cuts.
- **The granite "stays exactly as it is, stone for stone"** in the season prompts kept the cut ground 0.90 to 0.93 alike (the Taiga, without those words: 0.33 to 0.49), so ONE deep picture serves all four seasons. Say it for every country.
- **Mended free:** autumn's and spring's middle layer lost the snow on its ledges; `layin.py` lays the whole's own pixels in where the seen layer differs (7.0% and 3.7% of the picture). `footcheck.py`: can one look under the middle layer over the summit's edge; its foot runs on down.
- **The Taiga's deep ground:** one summer picture and three joins from the Codex drafts; strip 0.92 to 0.95 alike, moved 0 to 1 px, no line seen.
- **Checks:** 0 missing files, 61 frames a second, no gap at any camera place, pink rims 0, underground clean in four seasons (Haiku). A mirrored strip at the picture's foot made the granite zigzag; the deep ground is now always drawn there.
- **The Plains again:** `whole-plains1` and `2` ran on level (not shown); `3`, `5` (words: "as one sees it from the top of a hill as high as a house") and `4` (the Mountains attached as a second picture for the layout) are A, B, C on the page. Haiku disagrees with itself on how far they drop; the designer's eye decides.
- **Waiting on the designer:** the Mountains' seasons and both undergrounds; the Plains' pick.

### Round 35: the Mountains' line mended, the Plains with real-sized flowers, a new country proposed (points 3183 to 3185)

- **The line:** the designer saw it, the checks had not. The painter drew a thin dark line where the finished strip ended (row excess 33; the slabs did not carry on). The three Taiga seasons made with an EMPTY BAND between strip and deep rock had none. So the Mountains got the same (`deep.py asks`, `paid-mountains-deepjoin`, $0.07): 2.0 to 2.7 in all four seasons. `linecheck.py` (new): over 5 is a line. A Taiga join was paid too ($0.07) before the designer said "the taiga one is fine i think"; not used, the Taiga is unchanged.
- **The Plains:** "all your plains bad because the flowers are as tall as the first floor again". `ruler.py` had said so and they were shown all the same. `flowersize.py` (new) measures flower heads and plants: heads 11 to 12 units before, 3.6 to 4.8 now; plants 0.6 to 2.1 persons before, 0.4 at most in the three shown. A = `whole-plains7` (new words: "a grazed pasture, ankle-high ... only tiny specks of colour"), B and C = `8`, `9`, the earlier A and B with only the meadow painted again.
- **The Wasteland, proposed:** three ideas as whole drafts (Codex, free, the full-size Mountains attached for style and layout): A an old battlefield (`whole-wasteA2`), B a dried-up sea (`whole-wasteB2`), C a land burnt by a spell (`whole-wasteC1`). A and B had grass up to 1.5 persons and were mended the same way.
- **Waiting on the designer:** the Plains' pick, the Wasteland's idea.

### Round 36: Plains B moves, three bolder Wastelands (points 3188, 3189)

"B is best for plains. pls record this principle about road going down, its a good principle. wasteland: C is best but still not great. can you make it pretty or otherworldy or cool looking"

- **The Plains in three layers** (Codex, free, `whole-plains8` attached): shift 0 px, no gap at any camera place, 0 pink dots, 61 frames a second. Summer only, no deep ground yet. The first cut left the back layer empty: `cutsplit.py` compared it only above the Taiga's height; now `FARLOW` (0.37 here) sets that, and it stops with a message when nothing matches. `together.py`'s "land left out" here was white cloud.
- **The Wasteland, round two** (Codex, free): D floating islands in a ring (`whole-wasteD2`), E one giant crystal on dark glass (`whole-wasteE4`), F two stone titans (`whole-wasteF3`). The first takes had plants of 0.8 to 1.2 persons. D passed after one mend, E and F after two ("a thin, flat cover ... no higher than a hand"). In E the land does not drop behind the Gate, by the cheap look.
- **`plants3.py`** (new): the plants' height asked three times in five crops, the middle answer; steadier than `flowersize.py`'s one question. Passed: D2 0.3 to 0.5, E4 0 to 0.5, F3 0.1 to 0.3, Plains B 0.3. `scenelook.py` (new): faults in the scene's stills.
- **The designer:** "plains looks good. wasteland all looks bad." (points 3193, 3194)

### Round 37: the Wasteland dark, a great war's remains (points 3193, 3194)

"i think wasteland shouldb e things like battlefield remnants, ruins, etc, so dark and cool vibe." "like dark souls vibe". Four whole drafts (Codex, free, the full-size Mountains attached for brushwork and layout, the mood said to be another): G a silent battlefield (`whole-wasteG1`), H a dead cathedral city (`whole-wasteH3`), I the last dragon's bones over a castle (`whole-wasteI2`), J rows of fallen stone kings (`whole-wasteJ1`). "Dry grass no higher than a hand" in the first prompt held in G and J; H and I needed one mend. `plants3.py`: all four 0.3 of a person or less.

The Wasteland needs its own dark sky in the scene (the game's sky is drawn by Godot): colours, weather and light to set once a picture is picked.


### Round 38: the Plains' summer at full size; Wasteland H at true sizes, at every hour and in every weather (points 3197, 3198)

"plains go. H is best, we want that concept i think. but the dead knight scale is wrong, pls fix the scales." "also for H do make sure it works with different time of day / weather"

- **The Plains:** 4 paid pictures, $0.29 (`paid-plains-whole`, `-front`, `-mid`, `-far`). 1 px moved, layers up to 5 px of 3840 lower, no gaps, 61 frames a second. A "1.5 persons" for the grass at the left was the cheap look measuring my own yellow ruler.
- **H's sizes:** the knight sat over 4 persons high, his sword was over 3 long, graves 2. Three ways, one worked:
  1. Red person figures in the picture as a measure and words (`whole-wasteH4` to `6`): only shrunk part of the way.
  2. Flat placeholder shapes at the true size (`dummies.py`, H9, H10): the right places, but painted larger than asked, the knight about twice as large.
  3. **The pieces painted large on a sheet (`wasteH-things1`, `2`), made small by code and set into the cleared land (`things.py`, H11), then one pass to make them belong (H12, H13): kept.** `grew.py`: knight x1.0, pillar, arch, tree x1.0, graves x0.75 to 1.2. H13 is the one.
- **The light:** H7 cleared the front and took out sun, rays and mist; the picture is in even daylight. The scene has a sky, sun, dusk and weathers of the Wasteland's own (`LANDS.wasteland` in `taiga.js`) and buttons Day, Dusk, Night. `hours.py` (new): between the ruins and the sky there is a step of 22 (night fog) to 79 (day) of 255; at most 1% of the land nearly black.
- **Magenta that seeped into small openings** is taken off by `detint.py` (new), for the Plains too.
- **The designer:** "plains look good. wasteland i think need extra level of parallax ... H is almost good" (points 3203, 3204)

### Round 39: the Plains' other seasons, the Wasteland in four layers with ruins in front, Forest, Jungle, Riverlands begun (points 3203 to 3205)

All on Codex, free.
- **The Plains:** spring, autumn, winter (`pseason-*1`; 0 to 1 px from the summer), 3 layers each (`ps<season>-*1`), the deep ground (`deep-plains1`, join `deep-plains-join2`). The first join had a line (8.3, where the strip ended); `linecheck.py` caught it before anybody saw it; two new takes 4.0. `FROM=835` leaves out the turf edge above the join.
- **The Wasteland:** two big ruins painted on a sheet (`wasteH-ruins1`, `2`), set in 5 persons high by `things.py`, made to belong (`whole-wasteH15`, all sizes x1.0 by `grew.py`). **Four layers:** mountains .12, far city .3, near ruins .5 (`WHclose`), front 1; the scene takes a fourth picture for any land (`CLOSE` in `taiga.js`). The first cut showed the leaning tower twice (left in the far city) and a dark patch in the near layer; both painted anew (`sp-waste-mid3`, `-close2`).
- **Forest** A `whole-forest5`, B `whole-forest8`; **Jungle** `whole-jungle10`; **Riverlands** A `whole-riverlands4`, B `whole-riverlands7`. The first takes had grass and ferns a person high and more (only Riverlands 4 passed); mended once or twice ("cut the grass as short as a lawn"). Jungle 9 (0.7) is not shown. Jungle 1, 2 and Riverlands 1, 2 lacked the accepted landmarks (pyramid, waterfall; bridge, castle town) and are not shown.
- **The designer:** points 3209 to 3212

### Round 40: the Wasteland at full size, Riverlands B moving with a lake under the tenth floor, Forest and Jungle without giants (points 3209 to 3212)

- **The Wasteland, paid:** 5 pictures, $0.36 (`paid-waste-whole`, attached `whole-wasteH15`; `-front -close -mid -far`, attached the full-size whole). Pieces x0.95 to 1.1 of the draft, layers 0 to 2 px, no gaps, grass 0.3 to 0.5 person. Its deep ground is a free draft (`deep-waste1`, join `deep-waste-join1`, layer `DWS`). `linecheck.py` says 8.3 at 850 there, but the row changes across the join are even (27.4, 27.5, 27.7) and the cheap look sees no seam: taken as an artefact of the very fine stone made small, not proved.
- **Riverlands B, free:** layers `sp-river-front1 -mid1 -far1` (0 to 1 px), deep ground `deep-river2` with join `deep-river-join2` (2.0). The water was asked for with a flat blue strip on the attached picture, said to be a placeholder: its surface came out level at 825 units, scene y 1,630; the lowest cellar ends at 1,628. The scene has two new things for any land: `ripple` (a mask of the painted river, `RVwater`: lights drift on it, rain makes rings) and `pool` (the lake's moving rim).
- **Forest C, D and Jungle B, C, free:** edits of `whole-forest5` and `whole-jungle10`: `whole-forest9`, `whole-jungle12` an open front; `whole-forest10`, `whole-jungle13` slim trees at both ends. "Trunks no thicker than the footpath is wide" held (0.5 to 0.8% of the width).
- **The designer:** points 3220, 3221

### Round 41: the Riverlands at full size; new fronts for the Forest and the Jungle, after the Taiga's (points 3220, 3221)

- **The Riverlands, paid:** 6 pictures, $0.43: `paid-river-whole` (attached: draft B, `whole-riverlands7`), `-front -mid -far` (attached: the full-size whole), `-deep` (attached: the mended draft), `-deepjoin` (attached: the full-size ground above and below a gap). Layers 0 to 5 px, no gaps. The paid join had a line (5.9 at 962) and is not used: the paid rock, painted from a draft whose join was already clean, laid straight under the land gives 2.8, no line. So a join is only paid for when that fails. The lake's surface is level at 824 units.
- **Why the fronts were ugly, measured (`fullness.py`):** Taiga's sides busy 51, 10 to 11 colours, a third near black; Mountains 40, 5 to 6, 12 to 14%. The Forest and Jungle without giants: busy 16, 6 colours, 42 to 49% near black.
- **What failed:** asking in words for a grove (`whole-forest11`, `12`, `jungle14`, `15`): trunks 2.5 to 5% of the width, shrubs 3 persons.
- **What works:** `groves.py` sets the Taiga's own trees and stones in at both sides as size guides; the painter turns each into the country's plants, "as tall and with a trunk as slim as the one it replaces", bright, "the shade never black" (`forest17`, `18`, `jungle20`, `21`: busy 38 to 41, 5 to 9 colours, dark 20 to 29%); one more pass makes the low growth "less than half as high, three times as many" (`forest19`, `20`, `jungle22`, `23`).
- **Shown:** Forest E = `whole-forest20` (plants 0.3 everywhere), F = `whole-forest19` (0.3, a bush of 1.0 at the left edge), Jungle D = `whole-jungle22` (0.3 to 0.5; the 1.0 read in the middle was the forest behind the strip). Jungle 23 (0.9 to 1.0) failed and is not shown. The far lands kept their likeness, 0.91 to 0.94.
- **The designer:** points 3225, 3226

### Round 42: the Jungle made from its original concept picture, the Forest's oaks back (points 3225, 3226; free)

- **What had gone wrong:** each edit went further from the accepted pictures (`t-junglef`, `t-forestf`). The Jungle had become a garden with palms, the Forest a birch grove.
- **`fromart.py` (new):** lays the accepted picture at its exact place and scale in the wide frame (the scene and the fort share their units), cuts the fort out as magenta; the painter fills it. The land that was accepted stays, so do its sizes. `whole-jungle24` to `32`: 7 or 8 of 10 the same place.
- **The low middle:** ferns of 2 to 3 persons stood there. `lowmiddle.py` cuts the spot out with a flat green strip as high as plants may reach, said to be a placeholder (`jungle33` to `35`): down to about 1. What finished it: **"No grass grows in a rain forest ... the true floor of a jungle: moss, fallen leaves, creeping roots, tiny seedlings"** (`jungle36` to `38`): 0.3 to 0.8.
- **Darkness:** the sides went to 55% near black over the edits. The original's own sides (a slightly different piece of the picture) have 19 to 24%. `lift.py` lifts the shadows by code to 34%.
- **The Forest:** the original's giant oaks came back whenever it was painted from the original (`forest21`, `22`: trunks 4 to 5%). So F keeps its places and heights and only the kind of tree changes (`forest27`, `28`), then the halving pass (`forest29`, `30`): trunks 2.5 to 3%, plants 0.3 to 0.6.
- **Shown:** Forest F, G = `whole-forest29`, H = `whole-forest30`; Jungle E = `whole-jungle36b`, F = `whole-jungle37b`. The trunks of G and H are above the path's width (1.8%); said to the designer.
- **The designer:** points 3230, 3231

### Round 43: Forest H and Jungle F at full size with deep ground; drafts of the Savanna, the Hills and the Waterside (points 3230, 3231)

- **Paid: 11 pictures, $0.79.** Forest and Jungle: whole (attached: the draft), front, middle, back (attached: the full-size whole), deep ground (attached: the mended draft). One of them, the Forest's first deep ground, was lost: it had a dark band.
- **Jungle F was mended free before paying:** its fallen leaves were as wide as a person and the path ran down through the cut earth (`whole-jungle40`, only the floor laid in: `jungle40b`).
- **The Forest's front edge lay at 793 units, the other lands' at 750 to 780:** the fort would stand over a band of grass. `up.py` moves the whole and its layers up together.
- **The dark band:** the draft had a nearly black rim along its foot, and the deep ground took it over (rows of 14 against 45 around it). `linecheck.py` did not call it a line; the row profile did. Lifting the light by code left a trace; the strip painted anew (`deep-FO-band3`) is smooth.
- **Layers:** 0 to 4 px, no gaps, 59 to 61 frames a second. **Water masks:** colour alone cannot tell the lake from the blue woods; the painter made the masks free (`FO-water1`, `JU-water1`).
- **The three new countries come from `fromart.py`** (boxes for them; flat orange as the empty colour where the plants are pink). **What passes at once: the true ground of the country named in the first prompt** ("the wind keeps everything low here: a springy, finger-high mat of turf ... no fern, no bush, no tall grass"): Waterside 3, 4 and Savanna 7. Without it three mending passes were needed (Savanna 2). "Short grass" alone gave 1 to 2 persons.
- **`rocks.py` (new)** measures rocks, logs and trunks at both sides: the Savanna's rocks were 1.5 to 1.7 persons, now 0.7 to 0.9; Hills and Waterside 0.7 to 1.2; trunks 0.2 to 0.8.
- **Shown:** Savanna A = `whole-savanna2v` (close to the picture, with a river and flowers), B = `whole-savanna7r` (after the rains); Hills A = `whole-hills2`, B = `whole-hills1b`; Waterside A = `whole-waterside3`, B = `whole-waterside4`. Plants 0.2 to 0.6 of a person by the close-up look (`Savanna B` one bush of 0.6). A cheap look finds all six the same place as their picture, 7 to 8 of 10; in the Savanna it does not see the land drop behind the Gate.
- **The designer:** points 3241 to 3243

### Round 44: the Jungle's peaks whole; Hills A in the scene; the Savanna without its river; four new Watersides (points 3241 to 3243)

- **The Jungle:** its highest peak stood at 12 units; the screen starts at 47. No other land had it (Mountains 60, Taiga 77). `skyline.py` (new) measures it. "About a third lower" sank the range to 187 and only its top 100 units showed over the trees (`whole-jungle41`, and the two paid pictures made from it: not used). "Only as much as needed", asked twice (`jungle44`, then `46`), gave 72 with the range as mighty as before. **Paid: 4 pictures, $0.29** (`paid-jungle-whole2 -far2` lost; `-whole3 -far3` in use; the layer is laid 18 units lower, peak at 90). Front and middle are still the first paid ones.
- **Hills A, free:** layers `sp-hills-*1`, `HIfront HImid HIfar` (`FARLOW=.25`), `layin.py` for the heather the front had left out, deep ground `deep-HI2` (chalk with flints; no join needed, 2.2). A dark rim on the ridge wall was taken off.
- **Savanna C, D = `whole-savanna9v`, `8v`:** A (`savanna2r`) with the river painted away; the front strip laid back from A by code. D still has a corner of the watering hole left of the middle.
- **Waterside, a new concept:** only the front strip of `waterside3` attached, everything above it empty (`raw/earth/sea-ask.png`), four ideas (`whole-sea1` to `4`): islands with arches and waterfalls; a white harbour city; a crescent bay with sea stacks and pink blossom; a drowned marble city. Boulders and bushes were halved afterwards (`sea2b`, `2c`, `2d`, `3b`, `4b`). Shown as C (`sea1l`), D (`sea2d`), E (`sea3l`), F (`sea4l`). Plants 0.3 to 0.7.
- **Waiting on the designer:** the picks; money: Hills at full size (5 pictures, $0.36), the Plains' rest (14 pictures, $1.00).

### Round 45: three moving layers behind every front; the Savanna and the Waterside with a thin, curved front (points 3248 to 3250)

- **The split is free, the paid pictures stay as they are:** `mid` becomes `close` (.5) and `mid2` (.3). The painter shows which land is near (`near-<L>1`, 5 to 8 from the paid layer); `nearhole.py` empties that place; the painter fills only the hole (`rest-<L>2`, 4 to 7 beside it; asked to repaint the whole layer it was 20 to 28 off); `split3.py ... write` cuts the layer's own pixels. `same3.py`: standing still 0.1 to 0.4% of the dots differ, the Jungle 2.2% (its near edge was cut along a curve and its crowns painted new: `edge`).
- **Done:** Forest, Riverlands, Jungle, Hills, the Plains in four seasons. 61 fps, 0 files missing. The Wasteland had it. **Taiga and Mountains are as they were** (two layers); asked.
- The Jungle's first near land lay wholly behind the front: compare its top with `strip.py` first.
- **Fault found:** the Hills' far layer was black behind the big hills and the parallax uncovered it; painted on (`far-HI2`). The other lands have none.
- **Savanna E = `whole-savanna14`, Waterside G = `whole-sea8`:** `bowl.py` empties everything between a shallow bowl and the far land, so the painter puts a near land there (golden swells; the beach). Front ground at the road 100 to 130 units before, 45 to 70 now, 130 to 250 at the sides. `closepath.py` empties the earth where the path ran down through it.
- **Waiting on the designer:** Savanna E, Waterside G; Taiga and Mountains; money: Hills at full size (5 pictures, $0.36, the split is free), the Plains' rest ($1.00).

### Round 46: a painted cave under the tenth floor; the Hills' valley runs on; the Savanna's front a deep bowl (points 3254 to 3257)

- **The Riverlands' cave, free draft:** before, a see-through teal strip with a ruler-straight rim, and moving lines by code on it: both gone. The ground is deeper now (`tall: 1396` in `taiga.js`): rock on to scene y 1,726, one floor under the lowest cellar (1,628); the cave with pillars, dripstones and crystals; its lake from 1,960; the end at 2,202. `cave-A` (attached: `raw/earth/cave2-ask.png`), joined to the paid ground by code at 1,470 to 1,540 (`DRC`). Takes `lake-A` to `F` had their roof beside the cellars: not used.
- **The Hills:** no layer ended in view (tested with the layers' ends coloured). The front was 91 thick and flat across the valley: `whole-hills3`, `4`, then the lip `5` = B; 52 now. Layers `sp-hills-front3 -mid3`, `near-HI3`, `rest-HI3`; the far layer kept.
- **The Savanna F = `whole-savanna19`:** `bowl` with 43 at the road, 85 at 330 from it, 145 at 530, 265 at the sides; measured 49, 69, 109, 209.
- New tools: `thick.py` (the front's thickness across the picture; the Waterside G: 49, 89, 129), `lip.py` (the lip emptied for a smooth short lawn: tufts there came back at a person's height three times), `lipcheck.py`.
- **Waiting on the designer:** the cave, Hills B, Savanna F; money: the cave $0.07, the Hills $0.36, the Plains' rest $1.00; Taiga and Mountains in three moving layers.

### Round 47: the Waterside at full size with a sea cavern; four Savannas from scratch (points 3258, 3260)

- **The Waterside, paid: 6 pictures, $0.43,** none lost: `paid-sea-whole` (attached: draft G, `whole-sea8`), `-front -mid -far` (attached: the full-size whole), `-deep` (attached: the draft `deep-sea-mended`), `-cavern` (attached: the draft `seacave-C`). Layers 0 to 3 px, no gaps, 58 to 61 fps. Cut with `FULL=1 FARLOW=.36 LOW=783 HIGH=.76 TRENCH=1`.
- **Free:** the beach as its own moving layer (`near-WA1`, `rest-WA1`), the water mask (`WA-water1`; only blue dots count, or sand and rock glitter), the join in the rock (`deep-sea-join1`, 16 to 4.4), three cavern takes.
- **`blossom.py` (new):** taking the magenta out washed the pink blossoms out (246,158,199 to 226,180,184): the whole's own pixels are laid in there.
- **`joincave.py` (new):** ground and cavern as one tall picture; the cavern's roof is at scene 1,690 or lower, the lowest cellar ends at 1,628.
- **The Savanna from scratch:** only the thin curved lip attached (`raw/earth/savanna-ask.png`), four ideas (`new-savanna-a` to `d`), boulders and tufts made smaller afterwards (`-a2` to `-d2`). Shown as G (golden grass, snowy mountain), H (baobabs, red boulders, a cliff with waterfalls), I (a rift valley), J (after the rains). Boulders 0.5 to 0.8 of a person, plants 0.25 to 0.5; pink and violet 0 to 2%, H's being its red rock.
- **Waiting on the designer:** the Savanna's pick; the Riverlands' cave and Hills B at full size ($0.07, $0.36); the Plains' rest ($1.00); Taiga and Mountains in three moving layers.

### Round 48: the open sea, Savanna I at full size, the Hills' valley, drafts of the last four lands (points 3264, 3266 to 3268)

- **The Waterside's sea is one surface:** layers at .3 and .12 slid past each other and the water seemed to fall off an edge. Now `WAplane` (the paid sea with everything upright painted out, `sea-plane1`, free) is drawn in rows 4 units high, each at its own speed, 0 at the horizon to .5 at the beach; 96 upright things (`isles.py` reads the painter's mask, `standups.py` cuts them from the paid picture into `WAstand`) each move with the row of their foot. The ripple light follows the rows. `sea: [190, 665]` in `taiga.js`. 42 to 61 fps. Haiku saw no edge, ghost or gap in 8 views.
- **Savanna, paid: 5 pictures, $0.36,** none lost: `paid-savanna-whole` (attached: draft I, `new-savanna-c2`), `-front -mid -far` (attached: the full-size whole), `-deep` (attached: the mended draft `deep-savanna-mended`). Cut with `FULL=1 FARLOW=.36 LOW=779 HIGH=.76 TRENCH=1`; three moving layers free (`near-SA1`, `rest-SA1`; `same3.py` 0.4%); the join 13.6 to 5.0 in the draft, 2.2 in the paid one.
- **The Hills' fog:** `gapcheck.py` was clean, because the far layer was not missing but EMPTY OF DRAWING: one flat blue (66,154,201) in every row of the opening, where the painting has a lake and fields. `ownfar.py` (new) puts the painting's own pixels in the opening, the painter runs them on behind the hills (`far-HI3`), and the middle layers' colours are moved to the painting's (10 to 13 steps greyer before). The clear day's haze is a quarter there (`haze: .25`). The scene is now within 10 steps of the painting. Six other lands measured: none has a flat sheet.
- **Marsh, Tundra, Desert, Volcanic:** layout (a bowl lip) and the accepted concept attached; the painter kept the look but painted a thick, uneven front, so `newfront.py` (new) set the Savanna's proven front under each and the painter changed only its material (`new-<c>-<n>b`). Then: the Marsh's and the Volcanic's middle emptied of water and lava and painted as firm land; tall shrubs and the Marsh's giant oaks made small. Shown: Marsh A (`new-marsh-1d`), Tundra A, B (`-1d`, `-2c`), Desert A, B (`-1c`, `-2b`), Volcanic A (`-1c`). Not shown: `new-marsh-2d` and `new-volcanic-2e`, plants over half a person.
- **`cutedge.py` (new):** where the cut-open earth begins on any ground; `edge2.py` wants grass.
- **Waiting on the designer:** which of the four go to full size ($0.36 each); the Riverlands' cave ($0.07), Hills B ($0.36), the Plains' rest ($1.00); Taiga and Mountains in three moving layers.

### Round 49: one ground to the horizon for Riverlands, Plains and Savanna; new concepts for the last four lands (points 3290 to 3292)

- **`plane.py` (new)** does for any land what round 48 did for the sea: `open` (the land behind the front as one picture), a painted mask of the standing things (`prompts/RV-stand1.txt`), `hole`, the empty ground painted free (`RV-plane1`), `lay` (ground, sheet of cut-outs, their feet); `standjs.py` puts the feet into `taiga.js`. All from the paid pixels, $0. Riverlands 148 things (horizon 240, front 690), Plains 83 in each of four seasons (345; the summer's mask fits all, shifted 1 to 2 px), Savanna 123 (325). 55 to 61 fps.
- **The Savanna took five tries. What was wrong, in order:** (1) the land behind ended where the front hill covered it, sky showed when dragged: `SA-under1` paints it on; (2) read from that picture, the mask made all left cliffs one piece: `pieces.py` keeps the first mask's pieces and grows them into the second; (3) terraces that touch slid up to 83 units apart: the near ones are cut from the whole picture, those behind from a picture where the near ones are taken away (`SC-under1`), and long shared edges move as one; (4) edges smeared on in code were seen as grey slabs; (5) cliffs nearly at the horizon now belong to the ground picture. `slide.py` lists what slides apart. A made-up purple cliff on the right was taken out.
- **Stills at the camera's middle hide all of this: look at -320, 160 and 320 beside the painting.**
- **Four lands from scratch:** `lipask.py` (only the finished front attached), nine ideas (`new-<c>-e -f -g`), then mending: water and lava out of the middle, the volcano lowered, boulders halved, and after every edit `lippaste.py`, because the painter lets the front's plants grow again each time. Shown: Marsh B `-e6`, C `-f8`; Tundra C `-e6`, D `-f6`; Desert A, B (old), C `-e`, D `-f5`; Volcanic B `-e5`, C `-f5`, D `-g5`.
- The Volcanic drafts have a dark sky; in the scene the land needs a sky of its own, as the Wasteland has.
- **Waiting on the designer:** the pick for the four lands ($0.36 each at full size); as in round 48 the Riverlands' cave, Hills B, the Plains' rest, Taiga and Mountains.

### Round 50: a witch marsh, a colder Tundra, Desert D without the kings, a hotter Volcanic land (points 3301 to 3303)

- Free, on Codex. Shown: Marsh D (`new-marsh-g5`, a witch hut on stilts) and E (`-h5`, a sunken chapel under thorn vines), from scratch on `lip-marsh.png` with the front's material changed to black mud and roots; Tundra E (`new-tundra-g2`, from scratch) and F (`-h2`, made from D); Desert E (`new-desert-g`, D with bare rock for the kings); Volcanic E (`new-volcanic-h2`) and F (`-i4`), both made from C.
- Mended after the first take: water or lava out of the middle, peaks and pillars cut off at the top lowered, boulders, trunks and one tall rock cluster on the near rise. "Slim trunks" had to be asked twice; bubbles had to be asked for as "fat, glossy, with clear highlights" to be seen.
- **Waiting on the designer:** the pick for Marsh, Tundra, Volcanic, and a yes to Desert E; then $0.36 each. Marsh: `plane.py`; Volcanic and Marsh need a sky of their own in the scene.

### Round 51: the art style put right, four lands from scratch (points 3309 to 3311)

- **What was wrong, measured with `stylelook.py` (new; how a picture is drawn, two cheap reads):** the witch marshes read anime 1 to 3 and grit 6 to 7 of 10, from their FIRST drawing on; the flower marsh, Savanna and Waterside read 8 to 9 and 2 to 3. Cause: "eerie", "black mud", "clawing" pull the painter to western dark fantasy when the style stands last; edits then add grit (Savanna, before its paid drawing: 8).
- **The cure:** the style line stands FIRST, with "Big, simple, clean shapes with smooth surfaces" in place of "Richly detailed"; the mood is told by things and jewel colours, shadows deep teal and indigo, never black. A second picture attached for the style (`new-marsh-k`) gave no more than the words alone.
- **Drawn from scratch, a fault is answered with a new drawing, not an edit** (points 3310, 3311).
- Shown: Marsh F (`new-marsh-l`), G (`-n`); Tundra F (the old one), G (`new-tundra-k`), H (`-n`), low land green in summer; Desert F (`new-desert-h`), G (`-i`); Volcanic C, E, F (old) and G (`new-volcanic-l`).
- **Waiting on the designer:** the pick for each land; then $0.36 each.

### Round 52: the Tundra at full size; Marsh, Desert, Volcanic drafts again (points 3316 to 3319)

- **Tundra H, paid: 4 pictures, $0.29,** none lost: `paid-tundra-whole` (attached: draft H, `new-tundra-n`), `-front` and `-behind` (attached: the full-size whole), `-deep` (attached: the draft `deep-tundra-mended`). Cut with `FULL=1 LOW=779 HIGH=.76 TRENCH=1 NAMES="TUfront TUclose"`. **A land with one ground needs only TWO layers, the front and all the land behind,** not three. `ownback.py` (new) lays the painting's own pixels in wherever the front does not hide it, and takes pink rims off. The empty ground behind the cliffs stays the free one (`TU-plane1`).
- **`bend` in `LANDS` (new):** with a straight curve every row of water moves at its own speed, and the tall ice's mirror image in the water broke into steps. The far fjord now moves nearly in one piece (0 to .13 down to y 580, then .32 at 690), in rows of 2. Control: the cheap look finds 2 of 10 faults in the painting itself, 3 in the scene; 61 fps. Deep ground softened to contrast 30 like the others (43 as painted), join 2.7.
- **"Too close", measured with `panorama.py` (new; beside the accepted Savanna, 9):** the turned-down marshes 3, the new ones 6 to 8. The words that did it: "a grand, wide panorama seen from high up ... dozens of miles deep ... the largest tree below is no taller than the footpath is wide, the pools are small shining patches, hundreds of them".
- Shown: Marsh H (`new-marsh-v`), I (`-r`); Desert H (`new-desert-l`, a belt of palm groves with the river inside it), I (`-m`); Volcanic H (`new-volcanic-q`), I (`-r`): a purple cast had come from the violet sky, gone with a charcoal or ash grey one.
- **Waiting on the designer:** the pick for Marsh, Desert, Volcanic; about $0.29 to $0.36 each. The Tundra's other seasons: only on the designer's word.

### Round 53: the Volcanic at full size, the Tundra's living water, new Marsh and Desert drafts (points 3329 to 3333)

- **Volcanic C, paid: 4 pictures, $0.29,** none lost: `paid-volcanic-whole` (attached: draft C, `new-volcanic-f5`), `-front` and `-behind` (attached: the full-size whole), `-deep` (attached: `deep-volcanic-mended`). Cut with `FULL=1 LOW=782 HIGH=.76 TRENCH=1 NAMES="VOfront VOclose"`; plane `sea=400,690`, `VO-stand1`, `VO-plane1`; the right cliff with its ruins and lava falls moves as one block (`block.py VO 1395 2340 530 520`, new). A dark smoky sky of its own, no sun. 61 fps; the cheap look finds no more faults in the scene than in the painting; join 2.2.
- **Lava glows (`glow.py`, new; `glow: true` in `LANDS`):** the lava of each layer is laid over the darkened land, so it still shines at night and in storms: `python3 glow.py <page> VOplane+ VOstand VOfront@778 DVO`.
- **The mask left out the bright core of the lava falls,** so they turned grey: `plane.py` now gives a lava fall to the cliff it runs down. Found by counting hot pixels against the painting (3,305 painted, 3,010 in the scene); the cheap look only spoke of a "red ghost", which measuring showed is not there.
- **The Tundra's water is made by the game (`mirror`, `ripple`, `deepw` in `LANDS`; `planewater.py`, new, cuts its mask):** the mountains turn over at the far shore, each spire and cliff at its own foot, in thin swaying rows, then the water's colour and the ripples; rain rings. With the weather's grey it read as murky (6 of 10); a glacier turquoise of its own and half the sway: 7. 61 fps.
- **Fog on a one-ground land** began with a hard line at the horizon; it now fades in over 150 units above it.
- **`weeds.py` (new): the tallest weed or bush on the WHOLE near rise, five crops.** Desert I had passed because only the front edge was measured; it reads 1.7 to 2.0 persons there. The bar is .6, now asked of every draft.
- **Marsh, from scratch:** J (`new-marsh-x3`: panoramic 8, weeds .4) and L (`new-marsh-x5`: panoramic 7, likeness to the Black Marsh 7 of 10, weeds .25; it replaced K, `new-marsh-x2`, whose moss mat read as .8 to 1.0).
- **Desert, from scratch:** K (`new-desert-q`, weeds .25 to .4; the river scored like I's, 7 of 10); it replaced J (`new-desert-o`), where one bush by the pool was a person high. Their line work is still softer than the other lands (anime 4 to 7).
- Recorded, for later: every land gets a winter; the Wasteland's is icy, without snow (point 3333).

### Round 54: the Desert at full size, the Marsh swampier (points 3340, 3341)

- **Desert K, paid: 4 pictures, $0.29,** none lost: `paid-desert-whole` (attached: draft K, `new-desert-q`), `-front`, `-behind` (attached: the full-size whole), `-deep` (attached: `deep-desert-mended`). Cut with `FULL=1 LOW=782 HIGH=.76 TRENCH=1 NAMES="DEfront DEclose"`; plane `sea=240,690`, `DE-plane1`, `DE-stand2`; `block.py DE -1 760 500 440`; river lights `DEwater` (`LOOSE=1 planewater.py`). 56 fps; the cheap look finds no more faults in the scene than in the painting.
- **The palm grove along the river stays painted on the ground:** the mask took it as one piece reaching from near to far, and it would have slid over the river by up to 87 units. `DE-stand2` is `DE-stand1` without the groves.
- **A level line in layered stone** (6.7 at 972 units, where the attached strip had ended): `wavy.py` (new) bends the rows round it into a wavy layer; 3.1 after.
- **Marsh, from scratch, eight takes (`new-marsh-z1` to `-z8`).** Shown: M (`-z7`: firm mud behind the path, likeness to the Black Marsh 7 of 10, weeds .4, anime 6 to 7), N (`-z5`: panoramic 8, weeds .4, anime 6). What made it a swamp: opaque black-brown water half under duckweed, mud banks and hummocks between the pools, trees on stilt roots; "patches of water simmer with fine bubbles, each as tiny as a pebble". **"Dead", "rotting" and "half-dead" pulled the style to western painting (anime 3 to 4);** plain words for the same things and "clean, dark ink outlines ... flat colours in two or three clear tones" brought it back.

### Round 55: the Desert's far mesa, the Marsh at full size, a new Taiga (points 3347, 3349, 3350)

- **The mesa:** `plane.py lay` and then `block.py` had tied it to the cliff before it (slide 22 units, now 9). `ownfoot.py` (new) gives a cut-out its own distance; the sign is its haze: as pale as the farthest mesas. A block takes only pieces of one haze.
- **Marsh N, paid: 4 pictures, $0.29,** none lost: `paid-marsh-whole` (attached: draft N, `new-marsh-z5`), `-front`, `-behind` (attached: the full-size whole), `-deep` (attached: `deep-marsh-mended`). `FULL=1 LOW=782 HIGH=.76 TRENCH=1 NAMES="MAfront MAclose"`; plane `sea=210,700`, `MA-plane1`, `MA-stand1` (104 cut-outs), quiet water lights `MAwater`; a hazy olive-gold sky of its own. The colossal tree touched the top of the screen (47 units), so its cut-out was made 14% smaller about its foot. Join 2.4; 61 fps.
- **Fog on a one-ground land:** standing things now fade with their distance; before, the far tree stayed crisp and seemed to float.
- **The new Taiga, from scratch,** attached only the bare front strip (`lip-tundra.png`): nine takes (`new-taiga-a` to `-i`). Shown: H (`-h`: panoramic 8 to 9, anime 8, plants .5 at most) and I (`-i`: panoramic 7, anime 8 to 9, plants .5). Not shown for plants over .6: `-a` to `-g`, `e` among them at 1.2 in one reading. What cured the bushes: "one smooth, even, close-mown green, and the front edge has only a thin fringe of short grass".
- **Waiting on the designer:** H or I; then 4 paid pictures ($0.29) for summer and deep ground; the old Taiga's three other seasons fall away with it.

### Round 56: back to the original art style, Taiga and Marsh (points 3357, 3358)

- **Why the style had moved:** from round 49 on the prompts opened with a style line of their own ("anime ... hard-edged cel shadows ... big, simple, clean shapes"), for the Marsh even "ink outlines, flat colours", and the only attached picture was the smooth front strip. The accepted lands took their style from the attached concept picture.
- **Measured as fine detail** (steps between neighbouring dots at draft size): the old Taiga's draft 16.9, its concept picture 14.8, the Marsh's concept 12.4; the turned-down H 10.4. The cheap look cannot see it: it gave H the same 8 of 10 as the good ones, and `stylelook.py` had rewarded the wrong style.
- **What works, from scratch:** two pictures attached: the bare front as a plain template in flat colours (`raw/earth/lip-plain.png`, `stylesheet.py lip`), and a sheet of loose pieces of the accepted picture (`style-taiga2.png`, `style-marsh.png`): "take only the style from it; the place is a new one". No style line of our own.
- **The sheet's large grass and flowers came out one to two persons high;** shown at .42 of their size, with "a smooth, close-cropped lawn ... flowers only as single dots of colour", they stay under .5. For the Marsh the far land then lost its richness (6 to 8) until the prompt asked for "every reed bed with its single blades, every root, every curtain of moss".
- `checkland.py` (new): plants in five crops with a one-person bar, detail, path and faults, one call.
- **Shown:** Taiga O (`new-taiga-o`, 15.1) and P (`-p`, 15.1); Marsh P (`new-marsh-p8`, 12.0). `new-taiga-j` to `-n` and `new-marsh-p1` to `-p7`, `-p9` not shown: tall plants, too plain, or a crown at the top edge.
- **Possibly the same drift, accepted by the designer:** Tundra, Desert and Volcanic measure 11 to 12 at full size, the older full-size lands 15 to 31.

### Round 57: the Taiga's snowy mountains, the Marsh without near mud (points 3365, 3366)

- **Taiga:** the prompt had said "low, rounded blue mountains". With "like the Canadian Rockies" the range still stood low (its top at 200 to 306 units from the top; the concept's about 77) and the lake small, until the prompt gave the layout from top to bottom with a high horizon ("sky, an eighth of the picture; the mountains; foothills; still in the upper half the lake; then forest down to the foot of the rise"): 161 and 170. Style sheet `style-taiga3.png`, from the first concept picture.
- **Hanging ferns at the front edge** (.6 to .7 of a person, `new-taiga-v`, not shown): cured by "one smooth, even, close-mown green ... only a thin fringe of very short grass, without ferns or leaves hanging over the earth".
- **Marsh:** without the mud, water came up to the path with lily pads as wide as the path (`-p10` to `-p15`); calling it far below did not help. What works, as in the Taiga: a belt of forest at the foot of the rise, "straight behind the footpath lies only this forest", the water beyond it.
- New: `plants.py` (three more readings of a crop near the bar), `askland.py` (one question on several pictures).
- **Shown:** Taiga Y (`new-taiga-y`, detail 13.8, plants under .5) and W (`-w`, 12.5, plants .5 to .6; two first readings of .7 were not borne out by three more each); Marsh Q, R (`new-marsh-p17`, `-p18`, 11.5 and 11.2). A cheap look still calls the Marsh's nearest crowns fairly near (3 to 5 of 10): they are two to three path-widths across, a small tree's true size.

### Round 58: the Taiga from the current one, only the foreground new (point 3382)

- Round 57's drafts were all turned down. Now the picture itself is attached (`raw/earth/current-taiga.png`, the full-size one made small), and the prompt says what stays, then what changes: "it is loved as it is. Paint it again with one change: the footpath goes straight down over the edge of a hill".
- **It holds:** highest peak at 146 to 151 units (the current one 147), detail 17 to 19 (from scratch: 10 to 14), the far land alike at .77 to .88.
- **The first four** (`new-taiga-c1` to `-c4`) had lupins and fireweed one person high at the sides: not shown. "The tall flower spikes, ferns and bushes are gone ... tiny flowers, like coloured dust" gave .4 to .6 (`-c5` to `-c7`). The plain template as a second picture made no difference.
- **Marsh:** draft P (`new-marsh-p8`) attached, only the mud changed: far land alike at .92 and .94, plants under .3.
- **Shown:** Taiga J (`new-taiga-c6`), K (`-c5`); Marsh S (`new-marsh-c1`), T (`-c2`). For the full size: in the Taiga the path still runs down through the cut earth, as in the current one; `TRENCH=1` in `cutsplit.py` mends that.

### Round 59: the Taiga's hidden shore, the Marsh T at full size (points 3388, 3389)

- **Taiga L** (`new-taiga-d2`, attached: J, `new-taiga-c6`): "the near shore of the lake is hidden behind tree tops ... water meets only tree tops". Three takes, the shore hidden in all three crops of each; L is the most alike (9 of 10), detail 19.4, plants .6 at most. Waits for the designer.
- **Marsh T, paid: 4 pictures, $0.29,** none lost: `paid-marsh2-whole` (attached: draft T, `new-marsh-c2`), `-front`, `-behind` (attached: the full-size whole), `-deep` (attached: `deep-marsh2-mended`). About $19.10 of the $80 left. `FULL=1 LOW=782 HIGH=.76 TRENCH=1 NAMES="MWfront MWclose"`; plane `sea=190,700`, `MW-plane1`, `MW-stand2` (37 cut-outs), `LOOSE=1` water lights `MWwater`; the ordinary sky. Deep line 5.6 at 882 (a level seam in the painting's own peat), 4.8 after `wavy.py`. 61 fps.
- **The belt of reeds behind the path was lost at first:** the mask had taken it as one thing as wide as the picture, so `plane.py hole` cut it out and plain water was painted there. `MW-stand2` is the mask without the pieces wider than half the picture or hidden behind the front; **both `hole` and `lay` must be given that mask.** `scenecheck.py` (new) finds such a loss: scene against painting, 78 before, 17 after (unsoftened).
- `down.mjs` needs `SEASONS=summer` for a land with one season.

### Round 60: the new Taiga at full size (point 3402); two notes for v6 (points 3401, 3406)

- **Taiga L, paid: 3 pictures, $0.22,** none lost: `paid-taiga2-whole` (attached: draft L, `new-taiga-d2`), `-front`, `-behind` (attached: the full-size whole). About $18.90 of the $80 left. **No deep picture was needed:** the old Taiga's (`paid-taiga-deep`) laid under the new front gives no line (3.3; a new Codex one 4.8). Try the country's older deep ground first.
- **The scene:** `FULL=1 LOW=782 HIGH=.76 TRENCH=1 NAMES="TLfront TLclose"`, `plane.py open TL`, `ownback.py`, then `belt.py` (new): the near forest is one piece as wide as the land and goes at .4, the lake runs on under it (`TL-plane1`), the mountains go at .05, the far shore at .09. So the tree tops slide over the water and the shore stays hidden at every camera place. 61 fps.
- **The game-made water (as on the old Taiga) was tried and taken out:** it lost the bright mirrored peaks (lake 4 to 6 of 10; painted 7 to 8). The painted lake moves almost with the mountains, so its mirror stays true; the game adds small lights and rain rings.
- `scenecheck.py` now softens both pictures first: in a very detailed one a dot's shift had looked like a loss. The bar is 30.
- In the scene "Taiga" is the new one, summer only; "Old Taiga, four seasons" is the last button until the new one has its own.
- v6 notes in `land-and-sky.md`: a water effect for the Marsh; particles and lights for some panoramas.

### Round 61: Hills B at full size, the last country's summer (point 3416)

- **Paid: 5 pictures, $0.36,** none lost: `paid-hills-whole` (attached: draft B, `whole-hills5`), `-front -mid -far` (attached: the full-size whole), `-deep` (attached: the draft `deep-HI2`; its fit to the land was measured before paying, 2.8). About $18.50 of the $80 is left.
- **Checked on the whole before the layers:** 0 to 1 px from the draft, detail 22. The heather bank on the left reads as 1.0 to 1.2 persons in the draft and the paid picture alike: a cover on a slope, not one plant; nothing grew.
- **Scene:** `FULL=1 FARLOW=.28 LOW=775 HIGH=.76 TRENCH=1` (`HLfront HLmid HLfar`), `layin.py`, split free by `near-HL1` and `rest-HL1` (0.14% of the dots differ), the valley's far end by `ownfar.py` (`far-HL1`; `FULL=1` is new there, it had shrunk paid layers to half size). Scene against painting: worst patch 17, most under 7. Deep ground 3.1, no line. 61 fps, 0 missing, no gap at any camera place.
- The draft layers `HI*` were taken away online.

### Round 62: the Wasteland's spring, autumn and winter, free drafts (point 3422)

- **Each season has a colour of its own on the grey stone, else a dead city looks the same all year** (Claude's idea, for the designer to judge): spring wet dark ash, thin moss, tiny snowdrops between the graves; autumn wine-red creeper on the ruins and rust-brown grass; winter frost, icicles and blue ice, no snow (point 3333).
- `wseason-<season>1`, `2`, attached: the full-size summer made small (`raw/earth/waste-summer-small.png`). 0 to 1 px moved, every landmark kept, no snow found.
- **Turned down by the checks:** spring 1 (flower clumps .8 of a person); both winters (frosted grass tufts .7 to 1.0; the summer's own are .4 to .5). The winters' grass was lowered in an edit of the picture itself (`wseason-winter1b`, `2b`): .3 and .5.
- **Shown:** Spring (`spring2`), Autumn A, B (`autumn1`, `2`), Winter A, B (`winter1b`, `2b`), tab "Wasteland seasons".
- **For later:** the cut earth is only .55 to .77 like the summer's though the prompt asked for "stone for stone": lay the summer's own earth in by code. The winter fort is the snowy one; the Wasteland needs a frosted one without snow, and no snowfall in the scene.
- The page holds about 252 of its 256 MB: take something away before the next land's stills.

### Round 63: the Wasteland desolate in every season; the finished picture becomes spring (points 3426, 3427)

- **The designer on round 62:** winter fine; spring and autumn "a grassy field"; autumn's creeper the right idea.
- **Spring = the finished full-size picture** (ash and dead tan grass). **New summer:** drought, bare cracked ash (`wseason-summer4` = A, `summer3b` = B). **New autumn:** bare dark ash, creeper on the ruins only (`autumn5` = C, blood red; `autumn4b` = D, sparse).
- **The words that did it:** "the ground is bare", "the grass is gone but for a few single withered wisps", "nothing thrives here". A cheap look asked "wasteland, grassy field or overgrown ruin?" called the old two an overgrown ruin (desolate 7, plants up to 30%) and the new ones a wasteland (9, plants 2 to 10%).
- "Dying, torn patches" took the red from 11% of the picture to under 1%, and autumn read as no season; "deep blood red ... the only colour in a dead grey land" gave 5.6% (C). `autumn6` is a spare.
- Single tufts came out .7 to 1.4 of a person: `summer3b`, `autumn3b`, `4b` are edits that flatten only them.
- The page holds about 255 of its 256 MB.

### Round 64: the Wasteland's summer with autumn's creeper in green (point 3431)

- Spring (the finished picture), autumn C, D and winter A, B are good; which of the two letters goes on is still to be picked.
- **Summer C = `wseason-summer10`, D = `summer7`**, attached: autumn C (`wseason-autumn5`), so the creeper stands in the same places and only turns red. "Dull, dark green with dry brown edges" gave almost no green (.1% of the picture); "every red leaf is a deep ivy green one, clearly green" gave 6.6%, beside autumn's 5.6% red. Ground bare and cracked in both. `summer9` is a spare, `summer8` had no green.

### Round 65: the Wasteland's four seasons at full size, in the scene (point 3449)

- **Paid: 12 pictures, $0.86,** none lost: `paid-w<season>-whole` (attached: summer `wseason-summer10`, autumn `wseason-autumn5`, winter `wseason-winter1b`), then `-front -close -mid` (attached: that season's full-size whole). About $17.65 of the $80 is left. Layers 0 to 3 px. Spring is `paid-waste-*`, already there.
- **`seasonland.py` (new) saves money on every later season, free:** `far` = the finished back layer in the season's colours, with the season's own pixels where it is seen (no paid back layer); `earth` = the finished season's cut earth stone for stone, its brightness going over by 852 (so ONE deep picture, `DWS`, serves all four); `body` = every layer reaches as far as the finished one's and shows the whole's own pixels where it is seen.
- **Fault found by `scenecheck.py`:** the painter had stopped the near ruins at 70% of the height, and `footcheck.py ... fix` filled the visible slope with mirrored stones (up to 82). With `body`: worst patch 14, 21, 14 (spring, made without it: 33). Do not run `footcheck fix` before `body`.
- Layers `QS`, `QA`, `QW` (`FULL=1 FARLOW=.33 LOW=778 HIGH=.76 TRENCH=1`, winter `FROST=1`; `FLOOR=-99 detint.py`). 59 to 61 fps, looking down 31 in one run beside other work, not repeated; 0 missing.
- **Winter without snow:** `dry: true` in `LANDS`: the plain fort, no Snow button, rain and storm clear up; `skies.winter`, a colder sky (Claude's choice). Left: a frosted fort.
- `turn.mjs` takes `LAND=`. The page's other "with the fort" stills are 2,332 wide now, 21 MB less: about 243 of 256 MB.

### Round 66: season drafts of the Volcanic land, the Desert and the Jungle (point 3457)

- Free, 15 pictures on Codex, attached: each land's finished picture made small (`raw/earth/<land>-summer-small.png`), which stays its summer. Ideas from `lands.txt`. 0 to 1 px moved, landmarks, lava and water in place.
- **Shown:** Volcanic: Spring A `vseason-spring4` (ember-red buds on charred trees), B `spring2` (a few ash-white blossoms), Autumn `autumn2`, Winter `winter1`. Desert: `dseason-spring1b`, `autumn1`, `winter1` (frost and ice, no snow). Jungle: `jseason-spring1`, `autumn1`, `winter1`.
- **Turned down before showing:** Volcanic spring 1 (pink cherry blossom, read as a garden), 3 (read as frost), autumn 1 (pale ash read as frost, a tuft of .9); Desert spring 1 (flowering shrubs of 1.4, lowered in an edit). **A grim land's spring needs its own colours named and "nothing is pink, nothing is green, nothing thrives here"; pale ash reads as frost: say "dark, warm grey ash and black cinders".**
- The Jungle's near ferns are 1.5 to 3 persons in its finished picture too (the .6 rule was made for open ground later); the seasons are no higher.
- **`seasoncheck.py` (new):** a season's drafts against the finished picture in one go.
- Page: about 250 of 256 MB, after the lands' Gate stills were made 2,332 wide.

### Round 67: the Jungle's seasons as small differences (point 3465)

- The first three repainted the forest (large colours moved by 27 to 47 of 255, green from 58% of the picture to 16 to 51%). Now "Edit the attached picture ... the jungle looks nearly the same all year ... with only small changes": moved by 17 to 20, green 63 to 73%.
- **Shown:** Spring `jseason-spring4` (lighter green, more of the pink vine flowers), Autumn `autumn4` (a touch deeper, few yellow leaves), Winter `winter2` (thin dusting on the crowns, white peaks). Orange blossom on some crowns (`spring2`, `3`) read as autumn; "deeper and darker, wet" (`autumn2`, `3`) made the whole picture dark (33 to 36).
- **For a land that is green all year (perhaps the Riverlands' and the Forest's evergreens too): small differences by an edit, never a season repaint.**

### Round 68: the Desert again, then Riverlands, Marsh and Waterside (points 3472, 3473)

- Free, 23 pictures on Codex, all edits of the finished picture made small, as in round 67. Numbers = how far the large colours move from the finished picture (of 255).
- **Desert:** Spring `dseason-spring4` (5), Autumn `autumn4` (15), Winter `winter5` (50; the first two, 14 to 15, were made before the designer's "colder").
- **Riverlands:** Spring `rseason-spring2` (13), Autumn `autumn1` (19), Winter `winter1` (36).
- **Marsh:** Spring `marseason-spring3` (11), Autumn `autumn4` (16), Winter `winter1` (30).
- **Waterside:** the finished picture blossoms pink, so it is SPRING (Claude's choice, not yet confirmed); Summer `cseason-summer1` (18), Autumn `autumn1` (19), Winter `winter1` (35).
- **Turned down before showing:** Riverlands and Marsh spring 1 ("a little fresher" moved 4: nobody would see it); Marsh autumn 1 (rust leaves read as a cosy orange wood), 2 and 3 ("dark olive, damp and heavy": 41, far too dark).
- **What works:** 10 to 20 for spring and autumn is a small difference one can see; a cold winter without snow is 30 to 50, from "the light is cool and blue white ... thin frost, never snow ... clear, thin ice along the banks".
- The cheap look calls the Marsh's and the Riverlands' springs nearly the same as summer: the designer's eye decides.
- Page about 255 of 256 MB: the Volcanic and Jungle drafts' fort and Gate stills were taken off. **Before the next stills something must leave the page.**

### Round 69: the plants change, not the tint (point 3480): Desert and Riverlands first

- **The prompt** (`prompts/rseason-*7.txt`, `rseason-winter9.txt`): "The season shows in the PLANTS: each one stays where it stands, with the same trunk and height, but its leaves, branches, flowers and stalks have visibly changed, redrawn, not just tinted", then one sentence for each kind of plant, then "The daylight, the sky and the colours of rock, sand, earth and water are the same as in the attached picture; nothing is tinted or toned".
- **Shown:** Desert `dseason-spring9`, `autumn8`, `winter10`; Riverlands `rseason-spring7`, `autumn7`, `winter9`. Sky moved by 0 to 4 of 255, the land's edges by 0 to 2 px (one patch at the water 6, on the ice rim); tufts at most .5 of a person in the Desert.
- **Turned down before showing:** winters 7 (asked for cool light: the sky moved by 86 to 110), Riverlands winter 8 (thick frost, near snow: say "only the tips ... carry a thin rim of white frost. No snow, no white ground"), Desert autumn 7 (dry tufts as high as a person: say "withered down ... no higher than a person's shin"), Desert spring 7 (bushes .7).
- **`plantcheck.py` (new):** a cheap look at three thirds beside the finished picture: each plant's form changed, or only its colour, 0 to 10. The round before scored 1 to 3 on palms and bushes; this one 5 to 10 on trees, bushes and reeds.
- **Both ACCEPTED (point 3481), the bar for every land's seasons.** Saved in `docs/img/concept-art/hold/land/seasons/`.
- **Drawn then, looked at in round 71:** `vseason-*7`, `marseason-{spring,autumn}7`, `marseason-winter8`, `cseason-{summer,autumn}7`, `cseason-winter8`, the same way.

### Round 70: Jungle and Savanna the same way (point 3481)

- **Both ACCEPTED (point 3488), the Savanna's winter without snow too.**
- Free, 28 pictures on Codex. **Shown:** Jungle `jseason-spring15`, `autumn12`, `winter12`; Savanna `sseason-spring17`, `autumn18`, `winter16`. The land's edges in place (0 to 1 px), nearly no tint (spring and autumn; the winters' sky up to 20 bluer).
- **The Savanna's winter has frost and no snow: Claude's reading of "for things like wasteland, it doesnt snow" (point 3333).** The Jungle's keeps its thin snow (point 3333).
- **Mistake: the word "bushes" turned the Savanna's red termite mounds into bushes a person high (11 to 14); "no round clump there" then took the mounds away (15, 16).** Mend: name the thing ("The rounded red-brown lumps ... are termite mounds of bare earth, ten in all: every one stays"). **Before a season prompt, ask a look what every round or unclear thing on the near ground is.** `moundcheck.py` (new) compares them.
- "Coppery new leaves" in the Jungle's spring (13, 14) read as autumn: light green only.
- The Jungle's far crowns change least in spring (the look's score 1 to 3); its palms, ferns and vines 4 to 8.

### Round 71: Volcanic, Marsh and Waterside the same way (point 3488)

- Free on Codex (29 pictures with round 69's first tries). **Shown:** Volcanic `vseason-spring12`, `autumn8`, `winter9`; Marsh `marseason-spring9`, `autumn7`, `winter10`; Waterside `cseason-summer10`, `autumn9`, `winter9`, its finished picture as spring (Claude's choice, not yet confirmed). Edges in place (0 to 1 px), sky moved by 5 at most.
- **Turned down before showing:** Volcanic 7 (ground plants up to 1.8 persons), spring 8, 9 (red creepers on the ruins read as bloodstains), 10, 11 ("new shoots" came out green: name the colour); Marsh spring 7 (hanging violet blossom: a fairy grove, no witch marsh), winter 8 (thick frost, 60% of the ground white; now a thin rim); Waterside summer 7 to 9 (bushes a third bigger: "a little smaller than in the attached picture" mended it).
- The Waterside's bushes are 1 to 2 persons high in its finished picture too; the seasons keep their size.
- Page: the accepted lands' tabs keep only the plain view, to stay under 256 MB (about 248).

### Round 72: the coast's winter bare; Volcanic, Marsh and coast seasons at full size, in the scene (point 3508)

- **The coast's winter:** the old one (`cseason-winter9`) left the islands' trees in green leaf, greener than autumn (20% against 13%). `cseason-winter11`, drawn from the autumn picture ("every broad-leaved tree and bush is only trunk, branches and fine twigs"; only the pines keep green): 3%. Edges in place. Waits for the designer.
- **Paid: 16 pictures, $1.15,** none lost: `paid-<land>-<season>-whole` (attached: the accepted draft), `-front` (attached: that season's own full-size picture). About $16.50 of the $80 is left. Layers 0 to 4 px.
- **The paid pictures came back lighter or bluer than their drafts** (Volcanic +14 everywhere, Marsh and coast skies up to 29): `holdtone.py` (new) puts the draft's large colours back, free; `fin-*.png` are the pictures to use.
- **`seasonplane.py` (new):** a season of a one-ground land from its whole, one paid front and two free Codex pictures (`behind-*`, `ground-*`). First tried with recolouring alone: green shrubs came into view in the Marsh's winter, and cut-outs had pale rims.
- **Checks:** scene against painting, worst patch 11 to 25; the coast 30 and 33, in a corner where the accepted spring has 31. 59 to 61 fps. Rims enlarged: 0 to 4 of 10 to notice (Volcanic winter's broken column 4).
- The page: the three lands' season stills are off (they are in the scene), the Wasteland's fort and Gate stills too; the new layers are saved at quality 88 for the page, the originals in `raw/sky-q94`.

### Round 73: the coast's winter in the scene; season drafts of the Taiga, the Plains and the Forest (point 3515)

- **The coast's winter, paid: 2 pictures, $0.14** (`paid-coast-winter-whole`, attached: `cseason-winter11`; `-front`, attached: its full-size picture), layers `WAI`, by round 72's way with its two free pictures from the start: no fault found at either end of the camera, 61 fps. The Waterside has its year. About $16.35 of the $80 is left.
- **Free drafts on Codex, 19 pictures.** Shown: Taiga `tseason-spring2`, `autumn3`, `winter2`; Plains `plseason-spring2`, `autumn2`, `winter1`; Forest `fseason-spring2`, `autumn2`, `winter2`. Ordinary four-season lands: blossom, gold, snow. Edges 0 px, sky moved by a few steps.
- **Turned down before showing:** the first Taiga spring and autumn (the birches only changed colour: "seen through thin leaves" is too weak, "only loose handfuls of leaves left at the twig ends, the lake seen through the crowns" works); ferns and dry stalks as high as a person in the first Forest and Taiga pictures ("no stalk and no weed sticks out", "ends below a person's ankle" mended it).
- The Forest's and the Plains' bushes stay as big as in their finished pictures (up to 2 persons).
- The page: the big stills saved at quality 78 (15 MB less; the originals in `raw/whole-q90`).

### Round 74: Plains and Forest seasons in the scene; the Taiga drawn again; the Wasteland's winter roofs (points 3534 to 3536)

- **Paid: 12 pictures, $0.86,** none lost: `paid-{plains,forest}-{spring,autumn,winter}-{whole,front}`, attached: the accepted draft, then the full-size picture (`fin-*`). About $15.49 of the $80 is left.
- **Forest, $0.14 a season instead of $0.29:** `seasonmove.py` (new) makes the three layers behind the front from the finished summer's shapes and two free pictures (HOWTO step 0c). No fault found at either end of the camera, 61 fps.
- **Plains:** by step 0b. A flat purple smudge beside the oak at one end of the camera: a spot the summer's cut-out had never painted, hidden behind another one (dark green in summer). `seasonplane.py` now cuts such flat hidden spots away; the summer is mended too.
- **Wasteland:** `snowroof` in `LANDS`; the land has no snow.
- **The Taiga, 12 free drafts.** Shown: R (`new-taiga-te1`) and S (`new-taiga-te3`). The concept picture was laid into the wide frame (`fromart.py taiga`), the painter filled the rest.
  - Turned down: the first four (fireweed 1.4 to 2.4 persons high, because what is painted was to stay; path 90 to 120 units; a trench through the earth). With the banks emptied too, the plants are .3 to .6.
  - A placeholder path of the exact width was painted twice as wide. What worked: an orange column over the too wide path, "a footpath exactly half as wide as the orange column", and plain earth under the edge: 53 to 64 units (the old one 29).
  - Kept in both: the near shore hidden behind tree tops (point 3388), the lake with the mountains in it, the peaks (point 3365).

### Round 75: the Taiga from scratch, the strip as thin as the Mountains' (point 3543). Waiting for the designer

- Eight free drafts (`new-taiga-u1` to `u8`), nothing edited: attached a flat template with the Mountains' own front shape and a path 60 wide, then the accepted fort picture for place and style.
- **Shown: T (`u7`, lowered by 33 units to the fort's floor: `u7low`).** Strip 712 to 775 (the Mountains 710 to about 780; R and S 110 to 130 thick), path .7 to 1 person, plants .3 to .6, near shore hidden, 8 of 10 beside the concept picture.
- **Turned down:** u1 to u4 (flowers in the middle over a person high; "plain, closely mown turf" there mended it; u4's strip only 25), u5, u6, u8 (a shrub or tuft over .6, or the near shore seen).

### Round 76: four lands' seasons at full size; Hills and Tundra drafts; Taiga U and V (points 3557 to 3559)

- **Paid: 24 pictures, $1.72,** none lost: `paid-{riverlands,jungle,savanna,desert}-{spring,autumn,winter}-{whole,front}`, attached: the accepted draft, then the full-size picture. About $13.77 of the $80 is left. In the scene: `RVS RVA RVW`, `JUS JUA JUW` (step 0c), `SAS SAA SAW`, `DES DEA DEW`. 49 to 60 fps; no fault left at either end of the camera.
- **Mended by code, free:**
  - The separately painted fronts made stacked ledges of the near path. `pathown.py` (new) lays the full-size picture's own path back, also in the Plains' and the Forest's seasons.
  - Hidden magenta in cut-outs that stand before the sky (the Savanna's far mountains, seen at one end of the camera; also out of sight in the Marsh's spring and the coast). `seasonplane.py` finds it now; those lands were laid again.
  - The Desert's rock under the path had a smeared patch since the summer (the trench cover); the painting's own rock is back in all four seasons.
- **Free drafts on Codex, waiting for the designer.** Hills: `hseason-spring1`, `autumn2`, `winter1`; turned down: `autumn1`, `autumn3`. Tundra: `useason-spring1` (41% white), `autumn1` (19%), `winter1` (38%), no green in any. Edges 0 px.
- **Taiga U (`new-taiga-rt1`) and V (`new-taiga-st2`):** T's front cut out and laid over the land of R and of S, whose hidden part was painted in free (`behind-taiga-*`). Strip 710 to 775.
- **The page:** the old Taiga (rounds 20 to 31) is off it, the finished lands' stills are 2,332 wide: 260 of the 268 MB it may hold.

### Round 77: Hills and Tundra seasons at full size; the picked Taiga U through the year (point 3561)

- **Paid: 12 pictures, $0.86,** none lost: `paid-{hills,tundra}-{spring,autumn,winter}-{whole,front}`, attached: the accepted draft, then the full-size picture. About $12.91 of the $80 is left. In the scene: `HLS HLA HLW` (step 0c), `TUS TUA TUW` (step 0b, `LOW=779`). 61 fps, no fault left at either end of the camera.
- **New small tools, all free:**
  - `icewater.py`: the fjord's living water only where the season's sea is open (spring 32%, autumn 57%, winter none); `darker` in `LANDS`: the seasons' darker water.
  - `rockown.py`: the painting's own rock under the path (the trench cover had smeared the Tundra's ice wedge, in summer too; round 76's Desert mend made a tool).
  - `noghost.py`: outlines of the ice spires left on the hidden ground, seen as thin wires beside them when the camera moves.
  - `snowfar.py`: summer green on winter hills that only show when the camera moves.
- **Taiga U's seasons, 7 free drafts, waiting for the designer:** `uuseason-spring3`, `autumn2`, `winter1`; attached: U. Birches bare 6 to 8 of 10, near and in the valley; edges 0 px; plants .6 at most.
  - Turned down: `spring1`, `autumn1` (the valley's small birches only changed colour; "no round leafy crown is left anywhere" mended it), `spring2`, `autumn3` (bushes over .6 on the near ground).
- The page is at about 267 of 268 MB: the older Taiga L has to leave it when U is at full size.

### Round 78: the new Taiga in the scene; its autumn again (point 3565)

- **Paid: 7 pictures, $0.50,** none lost: `paid-taigau-{summer,spring,winter}-{whole,front}` (attached: U, `uuseason-spring3`, `uuseason-winter1`; then the full-size picture) and `paid-taigau-deepjoin` (attached: the new front's last strip over the finished rock). About $12.41 of the $80 is left. The deep rock is the older Taiga's; only its join is new (`DTN`).
- **In the scene:** `TN*`, `TNS*`, `TNW*`, one ground; the belt of trees before the lake is one piece as wide as the land. The land behind was free (`behind-taigau-*`), as were mask, empty ground and water. No trench cover: the painting has no trench (cut without `TRENCH=1`). 61 fps.
- **The older Taiga L is off the page** (`TL*`, `whole-taiga-l`).
- **A mistake of round 77, mended:** `noghost.py` read the packed sheet of cut-outs as if it were the picture, and so blurred the Tundra seasons' far land. Rewritten; the Tundra's three grounds were made again from before.
- `winterclean.py` (new): the last summer yellow on a winter's cut-outs.
- **Autumn, 3 free drafts.** Shown: `uuseason-autumn4` (attached: autumn 2; only the ground changed): leaves only at the birches' feet, clean straw grass, bareness 6 to 7. Turned down: `autumn5`, `autumn6` (full round crowns in the valley).

### Round 79: the Taiga's autumn; all 14 lands of the scene have their four seasons (point 3576)

- **Paid: 2 pictures, $0.14:** `paid-taigau-autumn-{whole,front}` (attached: `uuseason-autumn4`, then the full-size picture). About $12.27 of the $80 is left. In the scene: `TNA*`; no leaf on open ground.
- `twigwater.py` (new, spring and autumn): lake water caught between bare twigs is let go. Not for winter: it takes snow for water.
- `noshade.py` (new, all four seasons): dark shade on the hidden ground under the cut-outs.
- **Left, on the designer's word only:** the deep ground of the Plains and the Wasteland at full size ($0.07 each), the Riverlands' cave ($0.07).

### Round 80: the last three underground pictures at full size (point 3585)

- **Paid: 3 pictures, $0.21,** none lost: `paid-plains-deep`, `paid-waste-deep` (attached: the drafts `DPU`, `DWS`), `paid-river-cavern` (attached: `cave-A`). About $12.06 of the $80 is left. `holdtone.py` first (the cave had come back up to 27 steps lighter and bluer), then `deep.py lay` and `joincave.py`. No line at the joins in any season (2.8 to 4.4, `FROM=835`).
- The Plains' dark zone at 950 to 990 is a wavy layer of earth, not the leftover rim that spoiled a paid Forest picture: its darkest row wanders by 16 units.
- The page was full: `DFO`, `DWA`, `DJU`, `DRC` are saved there at quality 80; the full-quality files are in `raw/sky-q94`.
- **Every land is now at full size, its four seasons and its deep ground.**

### Round 81: saved for the game (point 3597)

- **Assets repo `v6/land`:** 229 pictures, 272 MB, full quality, with `lands.json`; made by `export_land.py`. `exportcheck.py` puts all 56 seasons together from those files alone: like the paintings (2 to 8 steps of 255 apart by patches), no holes under the skyline but the gaps in tree crowns.
- **The core document `docs/design/land-and-sky.md` is rewritten** for the finished lands: the table of 14, how each moves, the rules, what Godot still has to make. The old plan of twelve strips a country is out.
- **The Gate:** the newest four (E-0691, assets `v6/fort/rooms`) have nothing painted past the threshold (alpha measured, one cheap look each). **The page's Gate view still shows an older copy of Gate 3 (`tg-gate3.webp`).**

### Round 82: the Gate view written down (point 3599)

The designer needs no new mock, only that v6 can build it. Until now the Gate view's numbers stood only in `taiga.js`. Now: land-and-sky.md "The Gate view" and `gate_view` in `lands.json`.

- **The four finished Gates' floors end at 732, 771, 774 and 709 of 941** (alpha measured); the mock's older Gate 3 at 726. The land has to be laid to each Gate's own line.
- **Tried on a local copy of the page,** 15 stills: Taiga summer (tier 1) and autumn (3), Mountains winter (2) and summer (4), Riverlands summer (2), the camera in the middle and at both ends. `gatefloor.py` (Haiku): no gap at any floor, the path in the middle and touching it.
- **The written numbers alone give the same picture:** `gateviewcheck.py` builds the view from the game's files and `lands.json`; against the page's stills it fits best with no shift at all (Mountains, summer and winter, three camera places). Not run for a land of one ground, whose size there is one number.

## Next, in an experiment of its own

1. **One country as a real panorama on the paid API, about $2** (16 pictures at 3840 x 1280), on the designer's word: quality and true price before the other twelve. Every strip gets the accepted picture attached, the slice of the fort for size (`scale.py`), its line from `views.txt`; summer first, the other seasons as edits. Best tried free on Codex first, in the working scene.
2. Two more cloud sheets, thin streaks and storm banks (Claude's proposal, not answered).
3. Sandstorm, blizzard, ash and downpour in the working sky.

