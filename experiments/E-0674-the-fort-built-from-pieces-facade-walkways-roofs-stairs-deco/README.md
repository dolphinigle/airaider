---
id: E-0674
title: The fort built from pieces: facade, walkways, roofs, stairs, decorations and how they join, as a playable tier 1 demo
date: 2026-12-26
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one set of drawn pieces a tier, put together by code, look like the accepted fort concept picture for any fort the player builds?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

**With the designer now (D-1103 point 2635):** the demo, https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z (slug `cae220e8-cbfa-40d8-8978-bf2928bc7287`). Everything below is Claude's design until they accept it. **Picked (point 2652): big and bold, 3:6. Round 4 is on the page: a full fort of 19 rooms from the six pictures, with depth and rim light: "this works" (point 2655). The rooms' look is accepted: big and bold, 6:3, the whole room darkened (points 2657, 2660). Next: a nicer fort, see Next.** Round 3 (seven ways of drawing, point 2647) is an earlier version of the same page. Round 2 was "much better" (their faults with round 1: point 2640).

## Setup

Drawn on the Codex subscription, one try a sheet, 24 sheets, 51 to 105 s each. A sheet's prompt gets two pictures: a flat plan (where each piece goes, magenta elsewhere) and a close crop of the accepted tier 1 fort (the look).

1. `plan.py`: the plans and prompts (all sizes are in its header). `draw-all.sh [N]` draws what is missing.
2. `pieces.py [sheet ..]` (`cut.py` keys the magenta): the kit and `raw/kit/kit.json`, each piece's size and the point that sits on its place.
3. `ground.py`: one long piece of earth quilted from the drawn sheet, turf along it; the pits' rims recoloured to the earth. Run it after `pieces.py pit` or `grass`.
4. `assets.py`: rooms (E-0648 `raw/final`), their people, the walkers.
   Round 2: `pieces2.py` cuts the clean frame, gables, flat top, rails, stairs and corner posts (`N2` in `plan.py`; run it after `pieces.py`, never at the same time, both write `kit.json`); `shade.py` darkens the rooms (`raw/page/o` as drawn, `raw/page/r` shaded).
5. `build.py`: `page.html` + `how.html` + `kit.html` + the fort's plan (rooms, kinds, stairs, decorations, hangings) -> `raw/page/index.html`. `pack.py <out>`: the same in 18 files for the artifact.
6. Checks: `try.mjs` (controls, phone width), `shots.mjs` + `look.py` (Haiku reads the assembled fort), `light.py` and `colour.py` (light and colour in numbers against the concept picture).

The page's `layout()` is the assembly itself, to be followed by the game: which piece goes where for any set of built rooms.

## Result

- The painter follows a plan closely: the first two sheets agreed with theirs over 95.8% and 94.4% of the picture, so pieces are cut by position.
- Haiku's reads: frame, walkways, rails and stairs run on unbroken from room to room. Round 1's faults, fixed: earth as a repeating tile, a ruler-straight ground edge, hard pit rims, side ornaments crowding the rooms (now .7 of their size, on the posts), a bare outside (palisade on both sides).
- Still named by Haiku against the concept picture: the gable reads as a block on top, the lowest basement as a stub, the ivy as stuck on, the light flatter. Its reads of a whole fort are rough (it also called joined stairs broken), and Claude has not looked at the screenshots (point 807), so the likeness is the designer's to judge.
- Not in it: other tiers and seasons, 40 of the 48 decorations, the land in three layers, the other companies' banners. The three stone footings were drawn but not used.

### Round 2 (point 2640)

What the concept picture does, measured: a post is twice as light as the wall behind it (141 against about 70); round 1 had 118 against 95. Its walkway is pale grey and its earth greyish mauve; round 1's were orange-brown. Its timber is planed and squared with a thin brown line; round 1's prompts had asked for round logs, bark and a near-black outline. Its roofs are open gables seen end-on with flat stake-topped walls between; round 1's were shingle slopes, one whole roof a column, running into each other.

| Whole fort | light | darkest tenth | lightest tenth | spread | colour | brown share |
|---|---|---|---|---|---|---|
| Concept picture | 123 | 54 | 206 | 57 | 106 | 57% |
| Round 2 | 119 | 51 | 194 | 53 | 107 | 51% |

Near view, Depth off to on: colour 142 to 120, brown share 79% to 65% (concept picture 113 and 67%).

Changed: eight sheets redrawn; rooms darkened and cooled by code with fires and lamps kept; the frame's shadow and the lantern's pool baked once into each room; small views drawn from halved copies, so edges stay smooth. Two earlier rulings are set aside by the designer's newer words: no recess shadow (1916) and never dark (2333). People keep their size, five a room.

Haiku on round 2: roofs 4 of 10 (banners and ivy look stuck on), busier than the painting, the prison the hardest to read. Still from round 1, with the thick line: details by kind, decorations, palisade outside, ivy.

### Round 3 (point 2647): how the rooms are drawn, their shape, their colour

Six rooms (smithy, gate, cookhouse, farm, mage's study, brewhouse underground), 36 new pictures on the subscription, one try each, about 70 s each. `styles.py` has the style words (`ALL`) and the wall colours (`WALL`); the concept lines are E-0648's own. `python3 styles.py wide` lists what is not drawn; `SHAPE=".. 2:1 .." xargs -P 6 -L1 ./draw.sh`. `wide.py`: who stands where and the picture of five attached to a prompt. `stylerooms.py`: cuts windows and sky. `page2.html`, `build2.py`, `shots2.mjs`, `pack.py <out> six`, `try2.mjs`: the page. `compare.py`: Haiku on all seven.

- **Shape:** the rooms were 16:9, about 3:5.3, so 3:5 would have been narrower; 3:6 it is. Someone of 185 cm in front stands 60% high (was 48%). Five at 60% would fill 102 to 143% of a 16:9 room and 87 to 123% of a 3:6 one (`wide.py`), so they overlap a little in the farm, the study and the smithy.
- **Colour:** each room's own dark wall colour in the prompt; nothing darkened by code but in "As now".

| Rooms | brown share | wall light |
|---|---|---|
| Rich detail, 3:6 | 62% | 74 |
| Big and bold | 50% | 68 |
| Colour woodcut | 54% | 64 |
| Picture book | 53% | 72 |
| Hand-painted and chunky | 53% | 66 |
| Animated film | 55% | 64 |

- **Haiku:** zoomed out rich 3:6, bold, film, then woodcut; zoomed in bold, woodcut, chunky, then as now. As now is last zoomed out. The picture book does not look like gouache. Small thumbnails, one read: rough.
- **Two workers a room (point 2651)**, five behind a button. `two.py`: Haiku reads each picture's open floor and its main thing (two reads, kept in `raw/check/two-*.json`), code picks two places 30% of the width or more apart, clear of the stairs. In Haiku's read of four near views nobody is hidden or inside furniture. The rooms were still drawn with room for five.
- **Not done:** the five of a full crew were not moved to fit each picture, so some stand in front of or in the furniture. The farm of "As now" had gone grey because `shade.py` cooled daylight rooms too: fixed.

### Round 4 (point 2652): the full fort, people that stand out, depth

`page3.html` (the page and all the drawing code), `build3.py` (the fort, the stairs, who stands where), `python3 pack.py <out> bold`, `shots2.mjs`, `try2.mjs`, `crew.mjs`, `fps.mjs`. Every second copy of a room is mirrored and has the next two of its five people.

- **People:** a warm light edge inside the figure on its upper left (the figure less itself moved 3 px down and right), a faint glow behind, a lift in light, the room dimmed by about 14%, the person's soft shadow on the wall. Far views have a stronger glow and a thin line. The first try, an even cream outline, read as a sticker (Haiku: 4 of 10; now 6).
- **Depth:** dark edges and corners in the room, a dark inner side on posts and beams that shifts with the view, soft shadows of frame, stairs and walkway, a stronger parallax (room about 44 px at most, was 24). Haiku: 7 of 10 with, 4 without; it calls the corners a little muddy, and the stairs' shadow was softened after that read.
- All of it is made by code from the plain pictures; two buttons switch it off.
- Speed: 10 to 15 frames a second in a browser without a graphics card; not measured with one.
- Still from round 1, with a rougher line: details by kind, decorations, palisade outside, ivy.

### Round 5 (point 2655): the room's shape, 9:5 beside 6:3

Two buttons on the same fort and a "Side by side" tab. `page3.html` `RH` is the room's height (720 or 800, width 1440); posts and corner posts are lengthened in their plain middle, stairs and pit rims grow whole, what hangs from the ceiling follows it. `shots3.mjs`, `shapecheck.py` (Haiku), `geo.mjs` (stairs against both floors: they meet them in both shapes), `shape.mjs` (the buttons).

- People keep their size: 60% of a 6:3 room, 54% of a 9:5 one.
- The rooms are the 6:3 pictures, enlarged by a ninth and trimmed 5% at each side.
- Haiku picked 9:5 in two of three reads but contradicted itself on sizes: no evidence either way.

### Round 6 (point 2659): dark borders only

The room style is accepted. "Dark" on the page: Borders only (opens with it), Whole room (round 4's), Off. `cellOf` in `page3.html`: a soft band of about 150 px along the beam and the posts and 75 px on the floor, small dark corners, no dimming of the whole room. Measured by `dark.mjs` as a share of the light with it off: the middle 101 to 103% (was 87 to 89%), the sides 50 to 58%, under the beam 41 to 53%. The stairs' and frame's own shadows stay. The first try had a steeper edge that Haiku read as a picture frame; the smoother one reads as natural shadow.

**The designer: "whole room is better" (point 2660)**, so the page opens with it; the choice becomes a toggle in the game's fort screen later (FT-137).

### Round 7 (point 2669): roofs by their neighbours, joins, ends, ground

Looked at close up, the concept picture's edges are handsome because everything overlaps: eaves hang past the posts, beam ends are lashed, walkways stick out on a bracket, grass hangs over the rock, boulders stand in front of the lowest floor. 18 new sheets on the subscription, about a minute each, one try each but the wide gable (its first came back 3:1; the prompt now names the plan's shape). They agree with their plans over 93 to 99.9% of the picture (six measured).

- **The pieces:** `roofs.py` (plans and prompts), `round7.sh <id> ...` (draws), `fitcheck.py`, `pieces3.py [roofs|side|ground|loose]` (cuts, `raw/kit/kit3.json`, in the page's own size), `ground3.py` (the long ground picture).
- **The rules:** `page4.html` `roofs()`, `end()`, `earth()`, `stairsNow()`, `banners()`: every roof, end and edge follows from which rooms are built. The tables are in `how4.html`. `build4.py` has the room for every place and the six outlines.
- **Wide roofs** are drawn a column at a time and joined at an upright on the seam; wide gables use their left side mirrored.
- **Checks:** `gaps.mjs` (magenta sky, solid rooms: closed-in magenta is a gap): it found magenta flecks in the rock and a sliver of sky between the double posts, both fixed; what is left is true openings between stakes, fence rails and banner cords, read from their places, not looked at. `try4.mjs` on the packed copy: all shapes, 40 random adds and removals, phone widths, no errors. `near4.mjs` and `asknear.py`: twelve joins, one narrow question each to Haiku, 5 to 7 of 10. It still names the straight cut of a walkway's end and rock against posts. Wide shots are useless to it.
- **Not done:** details by kind and decorations are still round 1's rougher drawings; five workers not moved per picture; speed not measured again.

## Next

**Every heavy step through `./heavy.sh <command>`** (the shared lock, one at a time, lowest priority; the designer's PC lagged on 2026-12-26). **Browser checks open through `browser.mjs`,** on the graphics card (its driver is on since the restart of 2026-12-26), and the page draws only on a change during a check: `gaps.mjs` 100 s -> 8 s, `try4.mjs` 110 s -> 17 s, a waiting check costs nothing. Run one check a round, on what changed. `gaps.mjs` counts fences, benches, brackets and railings as gaps: set `on.yard=false` first; round 20 has none at the floors. **START HERE: round 28: a toggle for the whole second floor's style; the designer picks.** "instead of putting everything in a line, have it a toggle to replace the styles of ALl 2nd floor ones": seven buttons (`STY` in page4.html), the other floors stay bold; the numbered row of rounds 26-27 is gone. The sprite style now has smithy, cookhouse and mage's study (`prompts/wide/sprite-*.txt`), the three rooms that floor uses. Haiku, whole fort: sprite, bold and rich all 8 for prettiness and 8 against the people; no winner, the designer's eye decides.

**Round 27: the sprite style on one room and one roof.** "ok try this: ask to draw both room and roof using the sprite style". The rendering line of `v5/src/unitart/sprite-prompt.json` word for word (Shaded Mini G without its body proportions). Room: `prompts/wide/sprite-smithy.txt`, drawn new from the rich room's words, number 7 beside number 6. Roof: `c-5s`, tier 1's five-wide roof redrawn from `c-5p`; piece `crown-5s`, on a button (`SROOF`). `crown` takes `alt` for such a trial. Haiku, one look: number 7 is nearest the people; prettiness sprite 8, bold 7, rich 9; detail 9, 4, 8; the roof is nearest rooms 5 and 4. On a yes: the other rooms, every roof, and a check whether walls, floors and stairs need it too (their style line is nearly the same words).

**Round 26: the designer picks the rooms' style.** "i think you drew several rooms on different arstyles before right? please put it all on the second floor os i can comap[re and see". The page's second floor shows one room in five styles (1 rich, 2 film, 3 picture book, 4 hand-painted, 5 woodcut), 6 (bold, in use) under the middle one; buttons change the room (`CMP` in page4.html; `styles6.mjs` looks). The five-wide roofs are bold now too (`c-5q`, `t2-c-5q`). Haiku, 4 looks: best looking always 1; nearest the roof 6 twice, 5 and 4 once each. The roof had two steps, rich first and then redrawn bold; the bold rooms were drawn bold at once from "a few big things" and plain walls, so a room redrawn from its rich picture the same way is untried and Claude's proposal.

**Round 25 (point 2775): the bold roof won; the designer settles the fort's art style, and the rooms will follow the roof.** Round 24: `floors1.py` (tier 1's walkways, deeper and lighter: accepted), `stairs4.py` (no pillars; no corner post near a stair, `STN` in page4.html). Round 25: `bold.py` redraws a finished roof (`<id>p`) in the bold style with `bold-smithy` attached as the look (`<id>q`, which `pieces3.crown` prefers); only c-3 and t2-c-3 so far, shape "Three on top". Left: every other roof and its winter twin, the rooms, `export.py 1/2` (the game files still have the old walkways, stairs and roofs).

**Round 23 (point 2772): no beams, people `BIG` 0.9, railings on each walkway's edge (`RO` in page4.html), game files exported without beams; the designer looks.** Open: the outer walls' inner sides are straight; acceptance of both tiers; then tier 1's rooms.

**Round 22 (after point 2767): beams on a toggle, since chosen off.** They asked for the walls between rooms to be "a TINY BIT uneven" after all ("i think the wall needs to have that jagged thing i mention") and for the beams as a toggle ("can we just remove the beam?" / "just make it a toggle so i can see first"). `jag.py plan`, `queue.sh raw/queue-jag.txt`, `jag.py cut` (run after every other wall step; the straight originals are in `raw/kit/straight`): 63 walls, tier 2's stones about 5% of the width in or out, tier 1's upright posts nearly straight. `beams.mjs` shows both. Haiku: with beams better built, without them cleaner rooms; Claude recommends off. Open: the outer walls' inner sides are still straight; the game files (`export.py`) wait for the choice.

**Round 21 (point 2767).** Hanging things cut at each roof's foot (`pieces3.py` `FOOT` 50, the drop in coverage finds it), beams over the walls (`cut3.py beams`), front-facing lanterns (`cut3.py lamp`, after `walls`), `GP` 160 with `WS`, `WT`, people `BIG` 0.8, `below` = no snow in page4.html; `askjoin.py` asks Haiku. Open: tier 2's roofs still read to Haiku as a band set on the rooms (one building 4-7 of 10).

**Round 20 (point 2760): tiers 1 and 2 drawn whole, spring and winter; the designer looks.** 100 or so pictures on Codex. `bulk.py roofs|more|winter|morew` writes plans, prompts and `raw/queue-*.txt`; `queue.sh <queue>` draws six at a time and goes on where it stopped; `prekey.py` takes the magenta out once a picture (kept in `raw/key`); then `pieces3.py crowns` (tier 1), `cut2.py roofs` (tier 2), `cut3.py` (walls, yard, floors, beams, stairs, winter), `build4.py`, `pack4.py`. A roof's picture is `<id>p`, its snowy twin `<id>pw`; a snowy piece is its name + `w`, and worn floors and rails wear the first one's snow. Tier 2's roofs use tier 1's measures, the free-standing ones mirrored. Checks: `edgecheck.py`, `snowcheck.py` (twins 0.92-0.96 the same outline, no shift), `asksheet.py`, `near14.mjs` (every outline, tier, season: nothing missing), `nearby.mjs` + `askby.py`, `try4.mjs` (40 adds and removes, no errors). Haiku: roofs 8-9, forts and yards 7-8. Open: small gold-looking finials and emblems on some tier 2 roofs (six with much gold were redrawn). Next, on the designer's word: tiers 3 to 6, or tier 1's rooms.

**Round 19 (point 2755): tier 2's walls accepted; three prettier roofs, accepted at point 2760.** `pretty.py <id>` redraws a roof from itself (`c-5p`, `t2-c-1p`, `t2-l-2p`; Haiku 3-4 before, 8 after; the three may show a little gold trim, the prompt now says no gold); `near13.mjs` looks. **On the yes:** tier 1's other 23 and tier 2's 22, then the winter twins from the pretty ones. **Round 18 (point 2753): tier 1 accepted and exported; tier 2 redone by the same rules.** `tier2b.py` (then `tier2b.py foot`) plans `t2-out`, `-foot`, `-rock`, `-wu-a`, `-wd-a..c`, `-short`; `cut2.py walls2 strips edges3 rail2` cuts; `near12.mjs <page> raw/near8 2`, `askedge4.py 2`, `askt2b.py` look. The outer walls of `tier2.py` (`t2-edge-up`, `-edge-down`, `-ends`) and its two railings are no longer used. Left for tier 2 on the designer's yes: 22 roofs, six dressed walls above, variations of floor, yard, stairs. **Round 17 (point 2748).** `edges2.py` `o-up3` (from the accepted strip itself, only the outer post new) and `o-foot` (the same five on stone); `rails.py` `q-rope` (the accepted posts, a rope for the bar); `askedge4.py` looks. Blind, three orders: the new wall fits best each time; as a corner alone Haiku likes the sideways logs of round 16 ("really ugly", the designer) more in two of three. **Round 16 (point 2740).** `edges2.py` plans `o-up` (outer walls: a first try with a post on the room side still read as two things; logs only works), `o-down`, `w-down-a..c` (stones laid out by the plan); `rails.py` six railings (`rail-q0..5`); `winter.py <roof>` its snowy twin (`crown-5w`, outline overlap 0.94). `pieces3.py edges2 rails` cuts, AFTER `walls` and `edges`, whose old pieces of the same names it replaces. A look picture with the same layout as the sheet gets copied, layout and all: give a small crop instead. `near12.mjs`, `asknear12.py`, `askedge3.py` look. **On the designer's yes:** the other 23 winter roofs with winter land, turf and yard, then `export.py 1`. **Round 15: tier 2's first look, one fort (the page's "Tier: 2"); the designer looks at it and at tier 1's new outer walls.** `tier2.py` makes eleven plans and prompts (`t2-wall`, `-beam`, `-strip`, `-edge-up`, `-edge-down`, `-ends`, `-stair`, `-parts`, `-yard`, roofs `-c-1`, `-l-2`), drawn once each (the tower's roof twice: my plan had a stray bracket); looks are crops of `fort-T2.jpg` only. `drawt.sh <id>:<look> ...` draws side by side; `cut2.py [part]` cuts to tier 1's sizes and brings stone and tiles to one colour (measured against the accepted fort); `near11.mjs`, `asknear11.py` look: 6 to 8 of 10 near, 6 of 10 whole (Haiku; the painted fort 9 to 10: plainer stone, less timber outside, flatter light). In `page4.html` `tk()` picks a tier's own piece, `setTier()` offers only outlines whose roofs exist. Four beams in one call and four outer corners in one call both work. **On the designer's yes:** the other 22 roofs, the wall dressings, more walkways, yard and stairs; then `export.py 2`. **Round 14** (point 2730): tier 1 accepted and saved; the new outer walls. `edges.py` draws the outer walls (`z-up`, `z-down2`), walkway ends (`z-ends`) and footings (`z-foot`) from the accepted strip itself; `pieces3.py edges` cuts; `outer()` and `end()` place them; `near9.mjs`, `asknear9.py` look. `fill.py <folder>` fills forts with new room pictures (tried on E-0648's `raw/final`: 121 pictures, four forts). `export.py <tier>` writes the assets repo's `v6/fort`. Limit: the widest roofs have about 0.27 picture dots a page unit, so they are soft when the view is on one room. **Round 13:** a second design for every roof on tier 1 (point 2720). `crowns.py` has them as `c-2b` ... `v-3b`; the three of one column share the sheet `s-1b`, which works. `draw12.sh <id> ...` draws up to six at once; `pieces3.py crowns:<id>,<id>` cuts only those (12 in 48 s) and writes `raw/kit/alive.json`, each roof's chimneys (from the drawing) and windows (from the plan). `roofs()` mixes the designs; the page's Roofs buttons show one set. `near8.mjs <page> <out> <shapes> 1` looks at the second set: 6 to 9 of 10 by Haiku, mostly 8. The whole-fort view cut off the taller tips; fixed and measured. **Then, once the numbers in point 2720 are agreed:** fill up tier 1 (walls, walkways, corners, stairs, yard, beams), then tier 2's plain wall and one roof for the designer first. **Round 12:** the polished fort, to be turned into a workable plan (point 2710: "it looks pretty now"). All roofs are new: `crowns.py` makes plan and prompt for `c-1..5` (free), `l-1..4` (beside a taller tower), `v-1..3` (between two); each was drawn with `raw/pics/c-5.png` as its second picture. `pieces3.py crowns` cuts them (over two minutes: run it alone in the background) into `crown-`, `slope-`, `vale-<n>`. In `page4.html`: `roofs()` picks, `meet()` shades a lower roof beside its tower, `ALIVE` holds each roof's chimneys and windows (measured from the drawings), `smoke()`, `petals()`, `cloths()` places the banners. `near8.mjs` and `asknear8.py` look at every outline and its roofs: 6 to 9 of 10, mostly 8, no fault above 2 of 5 left. `gaps.mjs`: nothing over 15 pixels in seven outlines; the small one's openings lie at its foot, and Haiku found no hole there. `try4.mjs` passes. 10 to 13 frames a second in the browser without a graphics card, about one less than without smoke and petals. The old knight, bear and scarecrow are off the page: they do not match. **Round 11:** the steep stairs (A, B or C) and the calmer walls (point 2699; the walls are "close to being accepted"). `stairs.py` draws both: three stairs on one plan (`y-stair`; B, logs and rope, stands by default) and the cracked walls (`y-crack2`; the first try's cracks could not be seen). `near7.mjs` looks at the stairs from near. **Round 10:** the one wall with dressings, and the taller rooms (point 2693; https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z). `walls2.py` pastes the accepted strip six times and asks only for what is added, so the wall stays the same (`x-up-a`, `x-up-b`, `x-down`; round 9's `walls.py` made the strips it copies). `pieces3.py walls` cuts; in `page4.html` the columns stand 1660 apart (room 1440, wall 220) and `WU`, `WD` say what hangs where. `tall.py` fills the page's second room shape: 35 accepted rooms at 4:6 (1440 x 960) with their windows filled as E-0648 `finish.py` does. Roofs are planned at 1440 a column and scaled by 1660/1440, all alike; the details by kind are off (made for bare posts). `near6.mjs` and `asknear6.py` look; `gaps.mjs` not rerun since round 7. No room is drawn until the fort's look is accepted (point 2655). The rooms' style is settled: big and bold, 6:3, rim light, whole room darkened.

1. The workable plan: what is drawn a tier, in what order, how the game puts it together. Settled (point 2712): rooms 3:6, stairs B; the pieces a tier needs: point 2720 (36 calls, 114 designs, proposed). Open: whether details by kind of room come back (6 more).
2. The details by kind and the decorations redrawn in the clean line, one sheet first.
3. **The rooms' size is agreed: Codex, 6:3, 1774 x 887 (point 2676).** Then the 101 tier 1 rooms (`styles.py wide()` has the words; each room needs its own dark wall colour; right with 1, 2 and 5 workers, two the usual), then the method into scene-art.md and place-art.md, then tiers 2 to 6 of the frame (about 22 sheets each).

How to build and look: `python3 build4.py`, `python3 pack4.py <out>`, then `gaps.mjs`, `shots4.mjs`, `near4.mjs`, `try4.mjs` (about a minute alone, not beside another browser). Older pieces: `plan.py`, `pieces.py` then `pieces2.py` (never at once). `raw/page/k/pennon.webp` was recoloured by hand: `pieces2.py` would undo it.
