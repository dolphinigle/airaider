---
id: E-0685
title: "The building screens for v6, the Build layer, the tree, a building going up, one not built yet (concept art)"
date: 2026-12-26
status: running
type: lab
question: What do building, placing and moving rooms look like in the v6 interface?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer: "ok lets do building related concept arts. go ahead and create the initial concept arts. pls look at some existing concept arts as well as guides to get the feeling of how the ui is". First set: building itself. What do the Build menu, the Build layer, a room going up, the moment it stands and a building not built yet look like in v6?

## Method

A playable mock put together from pictures that exist; nothing was drawn for it. The fort is E-0674's pieces with E-0648's rooms in it (`mock/fort.mjs`), its front (posts, rails, lamps, people) lifted off as a layer of its own, so that a room put in later stands behind it (`mock/front.py`: the view with white rooms less the one with black rooms). Buildings, prices, order and goods are v5's (`mock/data.mts`), names E-0648's, signs and icons E-0670's, islands E-0675's and E-0678's, paper E-0669's, the early top bar E-0673's, the font Merriweather.

Again: `mock/data.mts`, `mock/fort.mjs`, `mock/assets.py`, `mock/front.py`; `mock/shots.mjs` takes the pictures and lists what is cut off or overlaps, `mock/all.mjs` does so for all 53 buildings; `mock/pack.py OUT` makes the page. Open `mock/play/index.html`.

## Result

**Round 1, waiting for the designer.** Page: https://claude.ai/artifact/CZKV9Bf9bPEXoXrQBTaqo7 (slug `5d97b7c1-fdac-4b40-8f45-37a2ae75287a`, files in `/mnt/work/airaider/airaider-splash/pages/build`). Eight states, all playable:

1. **The Build layer**, dark and see-through over the fort (point 2722): "+" on empty rooms, Dig / Add with the price where a place can still be opened, and a shelf along the bottom with one family of buildings on their signs, where the unit cards stand otherwise.
2. **A building picked:** its fitting places turn green, others say why not; a panel with what it does, makes at each tier and costs.
3. **An empty place picked:** the other way round, the shelf shows what can stand there.
4. **The whole tree** on paper (points 778, 796, 797): seven families (point 2792) spreading from the company's fort in the middle; built, can build, too dear, later.
5. **Going up:** three hammer blows, the room rises behind a plank, the sign drops in; five seconds.
6. **"Your Smithy stands!":** what it makes and who could work there.
7. **Not built yet:** the building's own page with its room as a pale drawing, "Build" as the first step.
8. **Moving a room:** press to lift, green ones swap.

**Round 2 (points 2792, 2793):** Quests is the Map Room, the Contracts Office and the Arsenal; Others, new, the Market, the Envoy's Office, the Inn, the Training Hall, the Relic Room and the Warehouse; no build costs Prestige.

The Build layer shows a bare fort, nobody and no decorations in it; a ninth state, **Decorate**: nobody at home, each room's icon at its top left, a chest of the player's decorations (v5's pictures), pressed onto a walkway and off again. Behind each family of the tree lies a field of its colour. In v5 stairs slide on this layer too (point 1226); the mock cannot.

**Round 4 (points 2795, 2796):** the shelf sorted by when a building is meant to be built; a moved room flies to its new place, the other to its own (0.6 s); the states "Going up" and "Not built yet" are out. **Next: the two animations drawn from scratch**, a room being built and a place added to the fort (what the roof does). Tier islands exist for the farm, smithy, tavern and embassy only (FT-136); the others show their room.

**Round 5 (points 2798, 2799):** Build hides the stairs; the tree's links corrected in `mock/data.mts`. The tree's backdrop is ready to draw, waiting for the designer's word: `mock/plan.mjs` makes the plan (`raw/plan/tree.png`), then `./draw.sh tree-1 1536x1088 raw/plan/tree.png ../E-0675*/raw/pics/tu-c-2.png`.

**Round 6 (point 2802):** the tree laid out again (`TREE`, `LINES`, `LABEL` in `game.js`; `node mock/lines.mjs` checks every line against every sign and every link against the data). The woodcut backdrop waits for this layout's approval; then run `mock/plan.mjs` again and give the Gate its own small ground in `prompts/tree-1.txt`.

**Round 7 (point 2803): the tree's backdrop drawn**, seven woodcuts on one sheet (`prompts/tree-1.txt` with `raw/plan/tree.png` and E-0675's `tu-c-2.png`, 85 s on Codex → `raw/pics/tree-1.png`); the mock's boxes and faint woodcut are out. It came as 1536 x 1024, not 1088, so it is stretched about 6%. Weak spots: the dungeon and the mine start a little low (Prison, Obedience Classroom and Work Yard stand half on bare paper); Quests and Others are both blue-green side by side. **Rejected (point 2808): signs on top of scenes are wrong.** Round 8: whole pages painted, `prompts/page-tree-1.txt` and `page-stands-1.txt`, with the woodcuts in the blank space as the dividers.

**Rounds 9 and 10 (points 2811 to 2814):** the look of both painted pages is right and "Smithy built!" is accepted (`page-stands-1`; `page-stands-2` is a redraw with nothing cut off at the edges, not shown). In the tree: a flag in the middle (FT-143), no legend, and in the mock first: **built = full colour, a coloured name plate and the tier as a seal; not built = ink lines only (`i/n-*.webp`); waiting = faint, with a padlock.** After the designer's word: put these three states into `prompts/page-tree-2.txt`, take a new `raw/plan/page.png`, draw. `draw.sh`: the image tool has no size argument any more, pictures come at 1672 x 941.

**Round 11 (point 2816):** the ink lines "look weird": out. Three colour looks in the mock (`S.look` a, b, c): built on a gold ground; unbuilt as a blue blueprint; green against cream name plates. The designer picks, then the page is painted.

**Round 12 (point 2818):** the three looks "terrible": out. **Built = the sign in colour (a little richer) with its tier; can be built = sepia, pale like an old photo; locked = greyscale with a padlock.** "yup its good and clear". The page is painted after it: `prompts/page-tree-3.txt` from `page-tree-1.png` and the new `raw/plan/page.png`.

**Round 13 (point 2823): the four animations as storyboards**, six frames a sheet, 1672 x 941, Codex, about 130 s each. `mock/stages.mjs` puts the fort's pieces (E-0674) together before and after the change (`raw/stage/<id>-{a,b}.png`), so the roofs change as they will in the game; both are attached, `mock/boards.py` writes the prompts. `mock/frames.py <id> <sheet>` cuts the six frames, `mock/steady.py <id> <part> --fix` lays them on each other (the painter held the view within 4 px). Tabs 10 to 13 play them; how long each frame stands is in `ANIM` in `game.js`. Used: `anim-roof-3` (3 = 2 with the little roof really gone in frames 3 and 4 and the flag off its pole), `anim-move-1`, `anim-build-1`, `anim-dig-1`.

**Round 14 (point 2826): the same four, playable, by squash and stretch** (tabs 10 to 13; `ANIM` in `game.js`; Again, Slow, and the painted storyboard behind "Painted"). `mock/stretch.mjs [id]` renders the fort before and after and each changed roof by itself, `mock/stretch.py` cuts the pieces and prints how far they are from the real fort (under 0.2 of 255), `mock/moments.mjs` + `mock/moments.py` stop each animation at eight moments. To copy into Godot: scale from the foot, overshoot, settle; a room drawn at its new place looks about 23 px different (depth), so change pictures in mid-flight. Lengths: roof about 1.0 s, move 0.8 s, build 1.5 s, dig 1.5 s. The canvas, the pickaxes, the cracks and the raw hole are code stand-ins (`CANVAS`, `DIG`). `anim-roof-*` is out; `anim-build-2` replaces `anim-build-1`.

**Round 15 (point 2828): accepted.** A move is two drapes (`DRAPE`, shared with the new building; also in the Build layer's own move, `swap()`), no room flies. Painted boards filed as concept art: `anim-roof-5` (the roof as squash and stretch; 5 = 4 corrected in two spots), `anim-move-2`, `anim-build-2`, `anim-dig-1` -> `docs/img/concept-art/screens/build-anim-1..4`. Notes for Godot (particles, sound): concept-art.md "The fort's animations".

**Round 16: the Build layer and Decorate painted as whole pages** ("yup paint the build layer. whiel its painting pls do initial concept art for decorate. it should be realtively simple."): `page-build-1` from `raw/plan/build-plan.png` (tab 2, a building picked) and `page-deco-1` from `raw/plan/deco-plan.png` (`shots.mjs p`: Decorate with the hero bust in hand), each with `screens/fort-3-starter.jpg` for the finish. The mock's fort is now the accepted tier 1 (`fort.mjs`, flags hidden). Tabs 14 and 15. Haiku's reads: words right but for the places that can still be opened: only three outlines, "Room 20", "Wing 40", "Cellar 30", where the mock has ten with "Add" and "Dig"; the bust is solid, not see-through; the decorations stand at the front of the rooms' floors.

**Round 17 (point 2833), in the mock first:** the left menu is the agreed one (twelve menus on gold-rimmed plates, Settings gone from it; the relic icon is a stand-in, E-0670 has none); Decorate holds v5's 48 decorations (`DK` kinds, `PAGE` 34 a page).

**Round 18: accepted (point 2835), "looks good. save and record."** Both pages painted again from the accepted mocks (`page-build-2`, `page-deco-2`; Codex, 144 s and 89 s). Words and numbers match the mocks. Slips, for the implementor the mock decides: the Quarry's sign lost its "I" seal, the Quests icon differs a little, the bust stands glowing on its place, the rings are brighter.

**START HERE (2026-12-26, point 2835).** Accepted and saved: the building tree, "Smithy built!", the four animations, the Build layer, Decorate (`docs/img/concept-art/screens/build-*`; notes in concept-art.md). Left, each on the designer's word: the drape, a pickaxe and the raw hole drawn for the game; the 48 decorations (FT-145); then the other building pictures (Jobs and Toggles layers, tiles, winter, land for sale).

Claude's own, for the designer to judge: the shelf, the "who works here?" on the reveal, the pale drawing. Sample numbers. Not shown: taking an empty place down again (FT-139), choosing between two forts of different size, a full fort of 85 places.

**After round 18 (point 2855): demolish.** A pressed building or an empty place has a small button beside the question at the top right, asked twice; no animation. The mock's own foundations at the start cannot be taken down there (the painted fort stands behind them), only opened ones.

**The side quests' small notes (2 January 2027, for folder 3):** ten landscape papers and the red ribbon of a new one, in the hand of the notices: `prompts/side-*.txt`, `draw.sh` with the notice and the plain note attached, `cut_side.py file` puts them into assets `v6/quest-ui`. Haiku: all empty, middles light, no fringe; the ornament of four reaches a little past the sheet, as on the large notices.
