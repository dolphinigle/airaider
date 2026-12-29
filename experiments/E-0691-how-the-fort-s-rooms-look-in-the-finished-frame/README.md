---
id: E-0691
title: How the fort's rooms look in the finished frame
date: 2026-12-27
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: How should every room of the fort be drawn, so that it looks right inside the finished frame, zoomed out and zoomed in?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

# E-0691: how the fort's rooms look in the finished frame

## NOW: all 404 rooms of tiers 1 to 4 are drawn and accepted (point 3222); the designer looks at them in the fort

- **Every room:** https://claude.ai/artifact/SSp1M8KqAnNQqkv21aatMT. The pictures: `raw/pics/solo-<building>-t<tier>[-below].png`, a front piece `...-front.png`; the people's places: `from_row.py`.
- **In the fort, with roofs, walkways and stairs:** https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z: 92 rooms, one fort a tier (20, 22, 24, 26 rooms), every building at least once. The plans are the `FORTS` lists in `infort.py`.
- **Kept as they are** (point 3222, "nah its fine"): the table down the middle of the Guild Hall of tier 3, the round flask of the Alchemy Lab below at tiers 1 and 4.

**Round 57, the Training Pit's restraints, accepted (point 3252).** Its 8 rooms and rows are new, in the assets, `raw/final` and Google Drive (`fort-rooms-training-pit-2026-12`; the 8 before: `raw/pics/old57`). 18 rooms of the Thrall Mess, Captive Yard, Discipline Yard and Broker's Hall were drawn with restraints too, and went back on the designer's word: "just the training pit, keep the rest" (`raw/pics/not-used57`). `restraints.py` asks Haiku whether they show. The page of the rooms in the fort still shows the Training Pit's old picture.

Next, on the designer's word only:
1. What they say of the rooms in the fort.
2. ~~The pictures into the game's assets~~ done (point 3228, round 56): assets repo `v6/fort/rooms`, its README says how a room is put together; the PNGs are in Google Drive too, `fort-rooms-2026-12`.
3. Tiers 5 and 6 are not drawn before their upgrades are designed (2444, FT-072); tier 4's picture stands in.
4. Seasons of the open rooms (2258): none drawn.

**How a batch goes:** `python3 from_row.py "Salon 1 below" ...` writes prompts and plans; a queue file has lines `solo-<slug> solo-<slug>`; `(setsid nohup ./queue.sh raw/<file>.txt > raw/<file>.log 2>&1 &)`, six at a time, 60 to 90 s each. Then `bulkcheck.py <names file>` and `peoplecheck.py <names file> 0` and `1` side by side (it also makes the demo pictures), `feetcheck.py <names file>` (close-ups of the shoes: does anybody stand on a thing? A few sprites carry their own rock or crate; the empty room settles it), and a second question to Haiku on each doubt. Front pieces where the row has `front:`, prompts like `prompts/solo-tavern-t1-below-front.txt`: name only the piece, all above its top is magenta. Page: `rowspage.py` `demo20()`, `top.mjs`, `publish_files`. **Faults to look for:** a room open to the air for no reason, loose bits of wall, a hall running far away, modern things (gloves, a yellow sponge, a rubber duck, a teddy bear), guests who look too young or stand close, mud that looks like blood or lava, things in the front corners where people stand, a kitchen in a prison, two buildings of one tier with the same main thing, two tiers of one building that look alike, a counter whose foot ends above the people's feet, a hall that looks like a street, a beast that could simply step out.

## THE CHECKLIST FOR EVERY ROW (after round 27)

**The table pass asked at point 3046 is done (round 27, 2026-12-27):** all 404 rows read against the list below, 267 changed, shown on https://claude.ai/artifact/SSp1M8KqAnNQqkv21aatMT ("Changed in the last pass" lists them, each with its old words). Not yet accepted by the designer. **Twenty rooms drawn after it (round 28): sixteen good; four conceived again and 96 rows changed for it (rounds 29 to 32), all good since. **All 53 of tier 1 above ground are drawn (rounds 33 to 35, points 3087, 3094); 16 drawn again on the designer's words, waiting for their look.** Next, on their word only:** the bulk drawing (Claude's proposal: tier 1 above ground first, about 45 rooms, a handful shown early). The list stays the check for any new or changed row.

**Each row, asked in this order** (the point says where it was ruled):
1. **Does it make sense?** What would a real one have, at its real size, and who would put that there? (2990, 2936) What do its people DO: hunters go out, so their lodge has gear and a hearth, no caged beasts; animals live in the Zoo, behind low walls, rails or a ditch, never bars, which come out tangled (3068). **Nothing modern (3073):** no gym, sport, school, office or shop things; ask what an RPG would have there; `modern.py` asks Haiku. **No gags (3075):** no comic monsters, grins, geese or giant pickle jars; serious and good-looking. Nothing made giant or heaped to be striking; no hundred arrows or swords; no keys; no beds beside a front desk (2990, 2997).
2. **Is the first thing the focal point, clear from the whole fort?** It says which building this is (2960), its colors are strong and NAMED when it is made of many small things, such as books, bottles, cloth, shields (2984), and differ from the walls'. **No one color leads the table (3075):** the color the thing would really have; red alone in few rooms, and not yellow in its place. In a deep room it fills the far end or both sides, never something small far away or halfway (2953).
3. **Nothing small stands in the middle of a way through** (a carpet, an aisle, a corridor); if the long way back is the sight, leave it alone (3043).
4. **Does the main thing stand where it really would?** Never moved for variety (2936). Not on the people's places: they start at the left and right edges (2974), so a thing at one side leaves the other side free (2922).
5. **No two buildings of one tier have the same main thing** (round 40: two presses, each with golden juice; its shape AND its color differ). **A production room shows what the building makes**, of its tier or lower, many kinds where it makes many (3008; `made.txt`, `sense.py`). The Farm many crops in dirt, the Pasture many kinds of animals in one barn; both outdoors on the ground, a low fence at the back (`behind: field`, 3094).
6. **The floor fits the work:** dirt where they dig (Farm, Work Yard), sand where they fight or shoot, never bare planks under shovels (3018). **Where they fight, the sand is the arena (3068):** it reaches from edge to edge at the front, the people stand on it, and rings, dummies, poles and bags stand along the back.
7. **Indoors with a back wall, unless being outside is the point (3094):** `field` outdoors (Farm, Pasture), `posts` half outdoors (Shrine 1 and 4, Laundry 1, Garden 1 and 2), `out` a full back wall with one framed opening onto a terrace (a few higher tiers), `rail` the yards. Like rooms do not share one layout. **Is the space there and lovely, not one box refurnished?** What lies behind is part of it (2938, 2945, 2948): balconies above ground, halls behind both markets, bedrooms behind the Embassy and the Inn; the Shrine and the Laundry open to the air. The main thing never blocks it. **Seldom deep (3068):** `behind: far`, the long view, only in the Guild Hall, the tier 4 Library below, Mines 1 and 4; `behind: more` is a normal room a bit deeper; a hall behind runs ACROSS, its doors or pens facing us ("a wide arch with three bedroom doors just behind it"), for the word corridor is always drawn running away.
8. **One floor:** no way up or down to another; bunk ladders, altar steps, stands are fine (3018). Any gallery, upper walk or balcony overhead goes.
9. **Below ground another place** (2251, 2945), no windows, no daylight; tier 1 earth and logs, tier 2 brown stone or rock, **tiers 3 and 4 built halls**, rock only in a real cave, by a lake or a chasm (3043). The 64 rows changed for this had only their WALLS changed: their spaces and things ("cut into the rock", "in the rock") are still to be read. *The tier 1 and 2 materials are Claude's reading.*
10. **Balconies:** the battlement or railing at the BACK edge (2997); no hill, forest, hour, weather or season except at the Gate (2498).
11. **Front pieces only** in the War Room, Tavern, Bathhouse 1 and 2, Prison, Apothecary (2933); the Prison's bars slightly back (2935). **The Gate is one huge gate and nothing else** (2931).
12. **Doors only where they make sense** (2927). No banner, coat of arms, clock, cards, portrait, mirror, dressmaker's dummy, writing, unless the row is about it (the Embassy's flags).
13. **Read aloud: a plain, natural sentence with its place in it** (2938), short, nothing overspecified, no more than three things and about four small ones (2901, 2907). The small things repeat nothing of the big ones, and fit the tier.
14. **Two tiers of one building never share their main thing** (the archery range had the same round targets on a balcony twice, round 42). **Tiers climb:** each looks richer than the one before, above and below (the Library's tier 3 below did not), and all eight rows of a building are different places (2251).
15. **Two people usual, in a place, not an event** (2657, 2299); background people only in public rooms, few and always far away (3099; none in the Garden): the prompt adds them by itself from E-0648's `rooms.txt` (`from_row.py` `folk()`), captives in the Captive Market's pens (3075).

**After changing rows:** `python3 rows.py` (the machine's checks), Haiku on every changed row (`sense.py` for production rooms; the question in round 25 for the rest), build the page (`rowspage.py <out>`), update https://claude.ai/artifact/SSp1M8KqAnNQqkv21aatMT, and tell the designer what changed, building by building, short. **Drawn and accepted rows keep their picture:** change such a row only so that it says what the picture shows (list: `raw/pics/solo-*.png`, without the Smithy's old four, which are smaller people). **Still open, the designer's:** one sign a building (`signs.txt`, never answered), the bulk order (Claude's proposal: tier 1 above ground first, about 45 rooms, a handful shown early), the Pasture 2's painted windows (needs a redraw).

## START HERE (written before anything is designed or drawn)

**The task** (the designer, D-1103 point 2882): design how the rooms should look, based on the finished frame. The frame comes first on purpose, "so we dont make the room wrong again" (point 2655). Nothing is drawn yet; the first thing to show is a proposal and a few samples in the frame, not a bulk run.

**Read, in this order:** [place-art.md](../../docs/design/place-art.md) (Writing a room's prompt, Principles, The six tiers), [scene-art.md](../../docs/design/scene-art.md) ("For the rooms, when they are redone", the layers), [art.md](../../docs/design/art.md) 2 and 5, [concept-art.md](../../docs/design/concept-art.md) section 2, [tables.md](../../docs/design/tables.md) before any table; then look at the concept pictures `docs/img/concept-art/hold/tiers/fort-T1..T6.jpg` and `hold/rooms/`, and at the frame, https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z.

### Settled by the designer
- **Shape and size:** 6:3, drawn on Codex at 1774 x 887 (points 2657, 2676). In the page a room is 1440 x 720.
- **People:** two in a room is usual, one and five must look right too (2651, 2657). The tallest person is 60 to 70% of the room's height (2767).
- **Style:** "it should be richly detailed but redrawn" (2779); the rooms follow the roofs, "i cana make the room art fits there istaed, because the room arts arent that great i think" (2775). The roofs' style is the sprite style, the rendering line of `v5/src/unitart/sprite-prompt.json`. This replaces big and bold (2652, 2660).
- **It must look good zoomed out and zoomed in** (2647). Contrast was the main fault of the first tries, then everything brown (2640); the colours are asked for in the prompt, never darkened by hand (2647). A room stands darker than its frame, the whole room, and the highlights and shadows on its edges stay (2655, 2660; code does this on the page, "Dark").
- **What each room is:** 53 buildings, six tiers of names and concepts, final ([place-rooms.md](../../docs/design/place-rooms.md), E-0648 `tiers.txt`); one short prompt a room, never overspecified (2251); a room is a place, not an event; background people few, small and not noticeable; at most one foreground item, in five rooms (2299).
- **No ceiling** (2301) and no beams in the frame either (2772). Windows and the outdoors are flat magenta (2498). No tier 5 or 6 room yet: tier 4's picture stands in (2444).
- **How a tier's things are drawn** (2824): from that tier's own concept picture, never from an earlier picture of ours; everything of a tier in one art style.

### What the frame now does to a room (from the page and its rules)
- The walls beside it are light and one material a tier: honey logs, brown fieldstone, grey blocks, white brick, white marble with gold, pale stone with emerald. The room must stand off from all of that.
- The walkway crosses its foot and a railing 94 of 720 high stands in front; there are walkers on it. Stairs stand before the wall between two rooms and cover its sides a little.
- Nothing hangs into it from above.

### Does not fit together yet: settle these first
1. **Colour.** place-art.md says no colour is assigned to a room (2213); E-0674's accepted look gave each room a dark wall colour of its own in the prompt (`styles.py` `WALL`: slate blue, wine red, indigo), "away from the facade's honey brown". With white frames from tier 4 on, that may need another answer.
2. **Never dark** (2333) against darker rooms behind the frame (2640, 2660). *Claude's reading:* paint them clear and vibrant, let the game shade them.
3. **Style against size.** Rich detail reads well close up, big and bold read well from far. The sprite style has three trials only (smithy, cookhouse, mage's study; the page's "Second floor's style").
4. **Tier 4's rooms inside the white and gold frames of tiers 5 and 6:** never looked at.
5. **The tier 1 rooms already drawn** (E-0648 `raw/final`, 66 above and 55 below the ground, some of them variants, 16:9, accepted at 2616) are placeholders by point 2652; keep none, some or all is the designer's call.
6. **The pages to correct after the answers:** place-art.md and scene-art.md still speak of 16:9 bays and Clean Cel B for rooms.

### Tools
- **See rooms in the frame:** `python3 fill.py <folder of pictures> --out <folder>` in E-0674 (a picture is named for its room, `smithy.png`, `prison-below.png`), or drop a picture on a room on the page. Tested with the finished frame on 2026-12-27 (`fillcheck.mjs`).
- **Draw:** E-0674 `queue.sh`, `draw.sh` (Codex, six at a time, about 70 s each); the words of the trials in `prompts/wide/`, made by `styles.py`, `wide.py` (who stands where).
- **Look:** Haiku reads pictures (concept art excepted); `neark.py`, `nearby.mjs`, `light.py`. Browser checks and heavy steps through `./heavy.sh`.

### How to begin (*Claude's proposal*)
Look at the concept pictures and at the trials in the frame; answer the six points above in one short proposal; then one room, drawn once, shown in the frame of tiers 1 to 4 at both zooms; then three very different rooms; bulk only on the designer's word.

## Result

### Round 1: eight art styles inside the blank frame, tiers 1 and 4 (D-1103 point 2884; 2026-12-27)

**Page: https://claude.ai/artifact/X327uzXcrbxPqZs4SZVTsv** (the designer picked "Like the roofs", the sprite style: point 2890). The real frame, twelve rooms painted behind it, style, tier and one worker switched on it, zoom from far out to one room; under it the artist's own paintings.

**How it was made**
- The artist gets the finished frame with flat grey rooms, half a fort at a time, six rooms (`scaf.mjs`, 1536 x 1028: a room is 595 x 297). Stairs, rails and lanterns are left out and laid back by the page. 32 pictures kept, Codex, about 90 s each, six at once.
- The frame stayed in place to within 2 px in all 32 (`check.py`), so the page cuts the rooms out of the painting and puts them behind the real frame (`room6.py`, `page.html`, `page.js`; live copy built from the frame's own page). The worker is the game's own sprite, placed by Haiku over a ruler (`stand.py`).
- Words: `words.py`. The rooms' concepts are E-0648's own.

**Learned**
- With no word on colour the tier 1 rooms came out brown again. "The back wall of each room is painted, stained or lit in a strong colour of its own ... no two alike" fixed it, without giving any room a colour (open point 1; *Claude's* answer, to be confirmed).
- The finished frame pulls every room into its own look: asked for the style only at the end, sprite, ink and paper came out 4 of 10 apart (Haiku). Naming the medium in the painting instruction itself ("Paint each room's inside as a gouache picture book"), then its marks, and saying that fort and rooms differ on purpose, made it 9 of 10.
- **From far away** (112 px a room, workers in; Haiku matches 12 names to 12 rooms, two runs a tier, `far.py`; a rough test, mistakes are often two rooms swapped), right of 48: paper theatre 33, picture book 32, hand-painted 29, anime backdrop 27, woodcut 27, big and bold 26, comic ink 22, like the roofs 17. Not measured: how good each looks close up; that is the designer's eye.

**Tools:** `node scaf.mjs <frame page>`, `python3 words.py`, `./queue.sh raw/all.txt`, `python3 stand.py <pictures>`, `python3 room6.py <frame page folder> <out>`, `node shot.mjs`, `python3 far.py`. The frame page folder is the live files of the "Fort built from pieces" artifact (or E-0674 `pack4.py <out>`).

**The pick (point 2890): the sprite style.** It fits the game; the blind far-off test put it last, so that test does not say what fits. Open: making it read better from far away without leaving the style.

### Round 2: stand-outs, people beside them, a decoration slot (point 2894)

**Same page, https://claude.ai/artifact/X327uzXcrbxPqZs4SZVTsv** (waiting for the designer). Six rooms, tiers 1 and 4, five ways: before (round 1's), one big thing in the middle, one big thing to one side, three big things, focus by light and colour. People 0, 1, 2 or 5; the decoration slot empty or filled, eight decorations to swap.

- `focus.py`: each room names three stand-outs, the main one first, written from its concept; one sentence stages them. Eight pictures and one sheet of eight decorations (`drawt.sh`, transparent), Codex.
- `slots.py`: Haiku reads where the main thing stands; code puts five people beside it (overlapping its edges when there is little room), two first, then the decoration at the best place left, then the rest. In the real table the AI writer chooses all six places, as it does for the jobs.
- **How plainly a room has a focus** (Haiku, 1 to 10, the mean of six rooms, tier 1 / tier 4; `standout.py`, one read each): before 5.8 / 6.2; middle 6.7 / 7.3; side 6.7 / 7.2; three 6.3 / 7.0; light 7.0 / 6.8.
- The frame held to 1 px in all. `room7.py`, `page2.html`, `page2.js` make the page.

### Round 3: every room its own layout, open floor for the workers (point 2897)

**Same page, https://claude.ai/artifact/X327uzXcrbxPqZs4SZVTsv** (waiting for the designer). Twelve rooms, tiers 1 and 4, people 0, 1, 2 or 5, the decoration slot, and the table of layouts.

- `layout.py`: a row a room: the space, its big thing, where it stands (left, right, middle, back), what is behind, what the open floor is made of. The prompt says "It fills the right side of the room, about two fifths of its width ... The rest of the floor, all the way to the left wall, is ..., open and empty: that is where the workers stand." The six places follow from where the big thing stands.
- **136 of the 144 places stand on open floor** (`openfloor.py`, Haiku reads numbered dots); most of the others are the fifth person at the edge of the big thing, or the decoration on the frame's own bottom edge.
- **Words alone are enough:** marking the places with pale figures in the attached picture (`mark-...`) did as well, no better, on the one pair tried.
- **Nothing bright may compete with the big thing:** a fireplace in the taproom's back wall took the eye from the bar. In 21 of 24 rooms the eye goes to the big thing first; not in the tier 1 Taproom and Warehouse (a hanging lantern) and the tier 4 Treasury (its round door).
- `room8.py`, `page3.html`, `page3.js` make the page.

The designer: "yes looks good!" (point 2901).

### Round 4: one room to the end, the Smithy, tiers 1 to 4 (point 2901)

**Same page, https://claude.ai/artifact/X327uzXcrbxPqZs4SZVTsv** (waiting for the designer): the rows, the one picture the artist gets, its words, the result, and the room in the fort.

- **The row** (`table.txt`): space, big thing, where it stands, behind it, open floor, back wall, mood, five workers' places, the decoration's place. Concepts are E-0648's own; the furnace stands right, middle, left and at the back, so the four tiers are four rooms.
- **The picture fed** (`room.mjs`, then `one_room.py`): one, the blank room in its own tier's finished frame, 1774 x 887, the places marked with pale figures. A room alone is 1480 x 740 px, the size the game shows (1440 x 720); in the six-room pictures it was 595 x 297.
- *Claude's, for the designer to confirm:* **the wall's colour is a column of the row.** "No two alike" works only when the artist paints several rooms at once; a room drawn alone needs its colour from the writer, who sees all the rooms side by side.
- Four drawings, no re-rolls. `ask1.py`: the frame held to 1 px, no people, letters or unpainted grey, magenta only in windows, all 24 places on open floor. `room9.py`, `page4.html`, `page4.js` make the page; the outdoors is cut with E-0651 `open.py` and the land shows through.
- **Learned:** stairs and barrels in front of a room cover its outer 16% on either side (`cover.mjs`), so people and the decoration stand between 18 and 84% across. The four were drawn before this, with the places farther out; only the rows moved. A decoration has its own height (a suit of armour as tall as a worker), never one height for all.
- Left: the underground versions (the Smithy may stand below).

### Round 5: the Smithy again, the room alone and a short row (point 2907)

The designer on round 4: the row overspecified ("Behind it", "Open floor"), a room may have several big things, and the artist must not get or draw the facade and corridor. **Same page** (waiting for the designer).

- **The row** (`table.txt`): space; what stands out, one to three, each with where; a few of its things (E-0648's own four); back wall; mood; places. **The prompt** is about 240 to 300 words, was 350 (`one_room.py`).
- **The picture fed:** plain grey, 1774 x 887, with our people and the decoration as pale shapes at their real size. The room fills all of it: 1774 px wide, was 1480 inside its frame.
- Four rooms kept, three redrawn once: tier 1 (a "big open hatch" took the eye from the furnace, and roof beams came in), tiers 3 and 4 (the hall so grand that a suit of armour was half a worker's height; tier 3 with a gallery).
- **Learned:** the shared line "The back wall is far taller than the picture: the top edge cuts straight across its middle, well below any roof or beams" kept the beams out (four of four). "Build everything to their size, so that a suit of armor or a door is as tall as they are ... one storey, close to us, with no gallery" mended the size (tiers 3 and 4; tiers 1 and 2 were drawn without it and are right). A "big" in the space row competes with the big thing.
- All places on open floor at tiers 1, 2 and 4; at tier 3, between two machines, the two usual workers and the decoration are, the three others overlap things.

### Round 6: people the artist can read, walls with a vibe (point 2913)

**Same page** (waiting for the designer). All four Smithies drawn again with one wording.

- **The five white silhouettes did confuse:** a reader could not count them. Now the picture shows two plain standing people and a block for the decoration, apart from each other; it gives the size only. On tier 3, one drawing each, places on open floor went from 3 of 6 to 6 of 6.
- **Where people stand is said in words,** a column of the row ("on the left", "in the middle, between the two machines"): with two figures and no words a barrel and an anvil took the other places (tier 1, 2 of 6 open).
- **Walls** replaces "Back wall": colour and vibe ("deep teal planks, smoky and patched up"), "back and sides alike". The side walls take the colour wherever they show.
- An example in a shared line gets painted: "a suit of armor ... as tall as they are" put one in the tier 1 smithy. It now names a door and a table.
- 20 of 24 places open as drawn; four nudged in the row afterwards, 23 of 24 now (the fifth person at tier 1 overlaps an anvil's stump).
- To watch: the smiths' sprites bring their own anvils, and the artist paints another.

The designer: "overall i think it looks good" (point 2916).

### Round 7: all five outlined, a real decoration (point 2916)

**Same page.** The picture fed (`one_room.py`, `mark`): the room's own five workers with their anvils and a hero's bust on its pedestal, pale, their own lines faint in them, each with a dark outline; drawn from the back forward, so they may overlap.

- **24 of 24 places open as drawn, nothing nudged** (round 6: 20 of 24; round 5's flat white five: three of six at tier 3). Nobody painted in. On tier 1, five plain standing people did as well on the floor (6 of 6), but only the real smiths kept a spare anvil off it; use the room's own workers.
- "People stand" stays in the row for the reader; the artist sees it in the picture, so the prompt no longer says it. Tier 1's prompt says "with the tools and anvils they bring" where the others say "with everything they hold or work at"; the latter is the shared line.
- Not solved: tier 3's walls come out violet but clean, asked twice ("scorched by the heat", "blackened by heat and smoke"); tier 3 still has one spare anvil, by the hammer.

The designer on round 7: "that is worse. in particular the second room" (point 2922): the people stood in front of the forge.

### Round 8: people at the edges, the big thing clear (point 2922)

**Same page** (waiting for the designer).

- **The cause:** places were written as centres, with no thought for width. A working smith and the anvil take 17 to 28% of the room, so at tiers 2 and 4 the five left 12% of it free in the middle, for a forge a third wide. Round 4's "nobody in the outer 16%, stairs may cover it" had pushed them in; a little covering at the edge is the lesser harm.
- **Now a row has `clear`,** the span kept for the big thing (35-65 for one in the middle), and `one_room.py` prints every figure's real extent and "TOO FAR IN" if one reaches into it.
- Tier 3's hammer moved from the right to the back on the right, since two machines at the front left the people only the middle.
- 21 of 24 places open as drawn; tier 2's three spare workers were moved forward afterwards, all open now. By Haiku's eye nothing covers the big thing at tiers 1 and 4; at tiers 2 and 3 its cover figures counted the whole picture and say nothing about the furnace. The flower barrel covers the legs of tier 1's second worker.

### Round 9: the big thing out on the floor, no doors (point 2927)

**Same page** (waiting for the designer).

- **Why the forge stuck to the wall:** the prompt said "things only along the walls". Taking that out ("stand things anywhere") put anvils and crates on the people's places (1 of 6 open at tiers 1 and 2).
- **What works:** the fed picture has an empty round on the floor where the big thing stands (from the row's `clear` span), and the prompt says both halves, written by `floor()`: the people's floor stays empty; the big thing stands on the round with floor behind it, other things close around it. The iron smithy's forge went from its base at about 80% of the picture's height to 90%, floor behind and beside it. The foundry's forge moved from the back wall to the middle of the floor (*Claude's*, from "in the center").
- **Doors:** the size line's own example ("a door is a little taller than they are") was drawing them, then "a tall cupboard" drew a cupboard like a door; it now names a table only. The prompt says the way in is from our side and the room has no doors; a row's optional `doors` names those that make sense. None in the four.
- 21 of 24 places open as drawn, the usual two and the decoration in all four; the rest are spare workers overlapping things. At tier 4 the round came out as an ornate rug; it looks meant.

### Round 10: the forge at the back, and the rows of all 53 buildings (points 2930, 2931)

**The rows, for the designer to read before any drawing:** https://claude.ai/artifact/SSp1M8KqAnNQqkv21aatMT (slug `ce0f077a-b1d6-4bb6-a6cd-4e89aaf702c6`). The smithy page has the Foundry's new picture (forge against the back wall; six of six places open, no doors).

- **`layouts.txt`** is the source (208 rows; place and size codes are explained at its top), `rows.py` joins it with E-0648's names, moods and small things and prints the counts, `rowspage.py <out>` builds the page, `pageshot.mjs` checks it. The Smithy's four rows stay in `table.txt`.
- **Placed by sense** (point 2936). The first two drafts dealt the places round for variety, which put the War Room's table left and right: rejected. 103 of 208 rows were rewritten by asking where the thing would really stand. Never count the places toward a target.
- **Written by hand** (point 2938): every row's space and main things are plain sentences; the code in brackets serves only the sketch and the counts. Haiku read all of them for unnatural English (about 30 remarks, most taken).
- **Places now** (212 rooms, the main thing): middle 80, back wall 56, across the back 33, left 13, both sides 13, right 11, filling the back 4, back left 2. **Sizes:** a quarter 19, a third 62, half 70, nearly the whole width 15, the other 46 across the back or on both sides; 82 rise past the top.
- **The Prison** (point 2935): a strip of floor, a wall with the bars in it slightly back, the cell and its four people behind. The people are then a little smaller and higher than in other rooms; to be fitted at the drawing.
- **Front pieces** (point 2933): 18 rooms, the `front` field: which big thing (or `bars`) stands before the people, who is behind it. The page has a button for them. Making them stays as settled: the room is painted whole with its piece, then the piece is lifted out by name; a Prison's bars are a picture of their own, slim, nine or ten across.
- **The Gate:** one huge open gate up past the top edge, a worker on each side, nothing else.
- The prompt says the round only marks the spot: the thing may be wider and reach out of the top. Not drawn yet with that line, nor with a size. The first Foundry at the back came with a painted bust; the prompt now names it among what to leave out.
- **Still to do before drawing:** `one_room.py` reads the Smithy only. The other rows need `clear`, the round and the five places made from place, size and each sprite's real width; with a thing of half the room or more, the three extra people of a full room stand in front of it (*Claude's*). Then one picture first. Underground versions after.

### Round 11: the Gate at tier 1, drawn (point 2942)

**On top of the same page** (waiting for the designer): the Gate with the frame page's land behind it and its two guards (`demo_open.py`), the picture fed, the picture drawn.

- `one_room.py` has an `open` field: gate, rail, land or sea. The Gate's row is in `table.txt`; only it is tried so far, the other three are written and untested.
- First drawing: road and magenta right, but the opening 37% wide under a beam. Second, with the opening's width and height in the words and the leaves folded back: 58% wide, open to the top edge, 0% magenta left after the cut. Kept.
- The page's sketches show open air, sea or road behind the people where there is no wall.

### Round 12: what lies behind, and the underground rooms (point 2945)

**Same page** (waiting for the designer): 404 rooms, with buttons for above ground or underground, what is behind, the place and the size.

- `layouts.txt` has a `behind` field (out, rooms); `layouts-below.txt` holds the 192 underground rows, written from E-0648's agreed underground concepts; `rows.py` `rows(True)` reads them; `readrows.py` has Haiku read rows for unnatural English and for things standing in the way (about 60 remarks, about 40 taken).
- **Behind, above ground** (212): opens onto a balcony 31, open balcony 28, halls or corridors 18, windows or glass 64, a wall 55, land 8, the sea 4, the road 4. **Underground** (192): a wall of rock 168, halls or corridors 16, a wide view (lake, chasm, shaft) 8.
- `one_room.py` has the words for each (`behind()`) and the drawn opening for a balcony (`backdrop()`); only the Gate's is tried. The Smithy's underground rooms are written, its rooms above stay as drawn.

### Round 13: deeper rooms, no windows drawn, no side walls (point 2948)

- **`behind: far`**: the room runs on much further back; 38 rows above ground, 25 underground, their spaces rewritten to say so. In the picture fed its floor reaches up to 62% of the height (*Claude's*). `win` in `rows.py` marks rooms with windows, for the page only.
- **Sketches and picture fed:** no side walls, no windows, no corridors. Open backs now run from edge to edge; the Gate keeps its own posts. The prompt says there are no walls at the left and right, and no longer mentions side walls.
- **Drawn: the tier 3 Guild Hall** (`table.txt`, `raw/pics/solo-guild-hall-t3.png`), one drawing. Haiku: no side walls, no doors, people, ceiling or bust; the floor meets the back wall at about 60%; three tall windows placed by the artist; all six places on bare floor; magenta 4.5% of the picture, all in the windows, none left after the cut. Seen: the chair is about 45% wide where the row said a quarter; some squiggles on a parchment. On the page with its plan picture.

### Round 14: ten rooms piloted (point 2953)

**On the page, at the top, waiting for the designer:** Guild Hall 3 (deeper), Shrine 3 (terrace), Embassy 4 and Market 3 (halls behind), Dock 1 (sea), Guard Post 1 (open balcony), Prison 2 and War Room 4 (front piece), Kitchen 2 (a wall), Crystal Garden 4 (underground).

- **`from_row.py "Shrine 3" "Garden 4 below"`**: prompt and picture fed for any of the 404 rows, no hand-written entry: the main thing's place and size and the sprites' real widths give the people's places; bars or a plain block are drawn over the people where the row has a front piece. `raw/pilot.txt` is the queue.
- **A front piece is lifted** from the finished room (`prompts/solo-prison-t2-front.txt`, `...war-room-t4-front.txt`: keep it, all else magenta; queue line `<id>-front PIC:<id>`); `demo_row.py` lays it over the people with the room's own pixels. Both lifts lined up with no shift.
- `demo_row.py` puts the land and the usual people in; `askrow.py` has Haiku check a drawing against its row.
- **13 room drawings and 2 lifts for the ten:** the Guild Hall twice (the first had a chair as its landmark), the Market twice (a sky and a castle behind its arches), the Guard Post twice (a stool where a worker stands).
- **Known:** the two usual workers stand clear in all ten; the third to fifth places, seldom used, touch a thing in the Shrine, the Kitchen, the Guard Post and the Crystal Garden. The Dock's sea has small green islands.
- 15 other deeper rows got a landmark that catches the eye; not drawn.

### Round 15: clear at first glance (point 2960)

- **Redrawn:** Embassy 4 (giant flags on the right half, the corridor on the left), Market 3 (a painted wagon stall), War Room 4 (one giant map, the table before it; its first picture, liked as pretty, is `raw/pics/old11/solo-war-room-t4-table.png`). One Embassy drawing was wasted: a stopped drawing went on by itself and came out with the map asked for before.
- **All eight Embassy rows and all eight War Room rows** rewritten: flags, maps. `front: 2` = the table is the second thing.
- **`glance.py`** (a picture at 200 × 100, "what kind of room is this?"): the first Embassy read as a throne room, the scales Market as a market or a court. Now: Market a marketplace, War Room a war room, the Embassy still a throne or audience hall first, its flags seen first.
- **`glancerows.py`** (only the big thing's words, all 400 rows, against the 53 names): right at first guess 178, in two guesses 232. **`signs.txt`**, one sign a building: 45 of 53 at first guess.
- **Waiting for the designer:** the 53 signs, on the page. Then the rows are rewritten to them, before any bulk.

### Round 16: the wagon at the side, bigger people (point 2965)

- **Market 3:** two drawings. In words only the wagon filled about half the room; with its bulk drawn as a plain block in the picture fed (`wide` in `from_row.py`: a side place with size `w`) it fills 75% of the width and runs off the right edge and the top. The front strip of floor stays bare; the two usual people stand at the left, the others in front of it.
- **People:** `SIZE` in `one_room.py` is now 78 / 74 / 70 (x .9: 70% of the room for 185 cm near the front; was 54%), behind a front piece 66. The concept fort by Haiku: 77, 73 and 80% at tiers 2, 3 and 4. `raw/shots/people-size.webp` shows both beside it.
- The Embassy's picture, drawn for the old size, was given the bigger people without a new drawing. The other eight still show the old size. **On the designer's yes:** the frame page's people (`BIG` in E-0674 page4.html) follow, and all rooms are drawn for the new size.

### Round 17: the pictures fed, at the correct heights (point 2966)

- **One scale for everybody** (`SIZE`: 78 near, middle, far and behind a front piece; only the feet differ, 95 / 92 / 89 / 86): 185 cm is 70% of the room's height, 174 cm 66%, 234 cm (the tallest here, a wolfkin) 89%.
- `from_row.py`: with bigger people the seldom third to fifth stand in front of a thing at the back wall, and at the edges of one in the middle; in a deeper room only what stands in the middle keeps them away.
- `plansheet.py` puts the ten pictures fed on the page and writes the heights on the Market's. **Waiting for the designer;** the ten rooms are not drawn again yet.

### Round 18: 190 cm the baseline, the decoration as tall, three rooms (point 2968)

- **Scale:** the divisor is 190 instead of 185 in `one_room.py`, `from_row.py`, `demo_row.py`, `plansheet.py`: 190 cm = 70%, 234 cm = 86%. The picture fed has `PLAIN`, five standing people of 190 to 192 cm; `own()` gives the room's workers for the demo.
- **Decoration:** 70% tall, so 20% of the width. It stands a little behind the people, clear of the usual two first, and at most 60% before a big thing in the middle. The demo shows it now.
- **Prompt:** "about two thirds as tall as the picture, and so is the decoration" (70% of the room is 66% of the picture; it said three quarters).
- **Drawn:** Kitchen 2 (back), Guard Post 1 (side, open air), Crystal Garden 4 below (middle), one drawing each; the old ones in `raw/pics/old16/`. Haiku: furniture fits, nobody stands on a thing, the big things are clear. The Guard Post's stool, crate and barrel stand on the front floor at the right, 57% of the width is bare. **Waiting for the designer.**

### Round 19: people at the edges (point 2974)

- `places()` in `from_row.py` dealt people into the middle of the free floor (14 and 86, some 21 and 63). Now fixed places: the usual two at 10 and 90, the seldom others at 21, 77 and 65; a big thing on one side: 10 and 31 at the other edge. All ten pictures fed made again.
- `demo_row.py` puts the outermost people against the edge by their own width, and cuts the picture to what the fort's frame shows (48 and 27 px of 1536 x 768 lie behind its posts and floors), since the full picture made everybody look 3% further in.
- **No new drawing:** Kitchen, Guard Post, Crystal Garden, Market and Embassy only had their people moved. **Waiting for the designer.**

### Round 20: the other five at the new size (point 2978)

- One drawing each, plus the Prison's bars and the War Room's table lifted (no shift); the old ones in `raw/pics/old16/`. The zoomed-out test: great hall, chapel, harbour, prison cell, war room, each at the first guess.
- **War Room 4:** the table takes about 90% of the width and the map about half (it filled the back wall in the earlier drawing), so the table is the eye-catcher, not the map. The white bust is what the eye meets first in the Guild Hall and the Dock.
- `demo_row.py` stands the decoration in front of a front piece (bars, table), not behind it. **Waiting for the designer.**

### Round 21: the short prompt, a focal point seen from far, one room per kind of "behind" (point 2984)

- **The prompt** (`text()`, `behind()` in `one_room.py`, `floor()` in `from_row.py`): 370 to 470 words before, 224 to 311 now (`prompts/old20/` has the old ones). "The focal point: ..." has its own paragraph. Ten readers with no context each read one: "empty room" against "full of things" and a brown arch as focal point were mended.
- **Eleven rows rewritten** with one strong, colorful focal point: Armory 3, Library 2, Museum 3, Laundry 3, Tournament Grounds 2, Inn 3, Gate 2 (banners added), Farm 1, Port 4, and underground Alchemy Lab 4, Watchtower 3. **The other rows are not rewritten yet.**
- **17 drawings:** the Library first, then ten, then six again (`raw/pics/old16/solo-*-first.png`): banners by themselves, a ship and a gate a third of the width, a chasm painted as a wall. New kind `deep` in `behind()`: no back wall, the depth open.
- **At 200 x 100, `thumb.py`, the room alone:** known at once: Library, Laundry, Gate, Alchemy Lab, the ship; at the second guess: Armory, Museum, Tournament Grounds. **Not known:** Inn (keys not read as an inn), Farm (a pantry), Guard Post (an armory). The white sample bust makes a reader say "throne room".
- Left: the Farm has a beam in view. **Waiting for the designer.**

### Round 22: it makes sense first (point 2990)

- **Why it went wrong:** the line for every focal point said "huge, bold", and the rows were written to be seen, not to be real. The line now: "The eye goes to it first: its colors are strong and it is clear even in a tiny picture."
- **Conceived again:** Armory 3 (one red shield over neat racks), Inn 3 (three curtained box beds, a small front desk, the corridor), Tournament Grounds 2 (three targets on legs, two or three arrows each), Farm 1 (a pumpkin field in rows). Each has its own small things now; the old lists had jousting lances and a mead tent.
- **A sense reader before drawing** (the full prompt; "name anything unnatural, forced, or where nobody would put it") and after it (the picture). At 200 x 100 all four are known at the first guess, the Inn as a guest room.
- **To do with the other rows:** `signs.txt` still has things made giant; each gets the sense question before the rows are rewritten. **Waiting for the designer.**

### Round 23: a real guest house, the backyard behind, the battlement at the back (point 2997)

- **All eight Inn rows written again** from what the building is for (newcomers arrive, stay and are hired), without a key or a front desk. `behind: wall` in a row means a plain back wall (`rows.py`).
- **All eight Farm and Pasture rows:** a room in front, its own field, orchard or meadow behind. `behind()` says which part is outdoors; the picture fed shows the ground behind up to 46% instead of 66% (`backdrop()`), without a road.
- **Guard Post 3 below:** the battlement at the back edge; `deep` and `rail` say "behind the figures".
- **Seven drawings:** Inn 3, Inn 4, Farm 1, Pasture 2, Guard Post 3; Inn 4 again (its desk had brought some 40 little keys) and the Guard Post again (a ceiling beam). Haiku: no keys, beams or front walls left. **Waiting for the designer.**

### Round 24: no stairs, and rooms that fit what the building makes (point 3008)

- **No stairs:** out of every row above and below ground, and "no stairs" in every prompt.
- **`made.txt`:** the goods of the 16 production buildings by tier (v5 `balance.json`, tiers from balance.md). 52 production rows written again; the worst had been the Hunter's Lodge roasting meat, the Work Yard cutting stone and the Alchemy Lab 1 without its oil. `sense.py` (Haiku) reads all 112 rows against the list. The page shows each tier's new goods.
- **Three rooms drawn again:** Farm 1 (many crops), Pasture 2 (cows, sheep, goat, geese, hens), Hostel 3 (guests' luggage; a first try with cloaks and a red bench read as a throne room). Tiny, the Hostel reads as a storeroom, full size as an inn's entrance. **Waiting for the designer.**

### Round 25: one floor, dirt under the farmers, and the rooms in the fort (point 3018)

- **One floor:** the prompt says "only one floor, with no way up or down to another"; the steps inside rooms (an altar, benches, bunks) are back in the rows.
- **Farm and Pasture indoors**, all eight rows; the Farm's and the Work Yard's floors are dirt, since their people dig. `land` is no longer used. A closed room above ground says "No windows" unless its row has some.
- **The other 37 buildings read against what they are for:** about 25 rows changed (keys out of the Warehouse and the Reliquary, few arrows, bright books, the red shield below ground, no giant drum, lion or trunk). Haiku found only painted stone to object to in the 104 rows of the buildings changed; the rest were read by Claude alone.
- **Seven drawings:** Farm 1, Pasture 2, Gate 1, 3 and 4, Kitchen 1, Library 1.
- **In the fort:** `infort.py` puts 28 rooms with their own workers into E-0674's page, tiers 1 to 4 (6, 6, 9 and 7 rooms): https://claude.ai/artifact/S44wmXKRXAMP7t8VieGJ6z. People at a stair's edge step past it (`page4.html`, `nw`). `newfort.mjs` takes the pictures. Haiku: nobody hidden, no pink left, every room fits; the same white bust everywhere looks like a stamp. Pasture 2 has its windows painted with a view (drawn before "No windows"). The designer (2026-12-27): "all loosk good."

### Round 26: one building at every tier, above and below: the Library

- **Asked:** "next: demo one particular room, have all T1-T4 on both above and below grounds". Six new drawings (tiers 1 and 2 above were there), on top of the rows page.
- **Rows:** the books of tier 4 and of tiers 2 to 4 below are now named in bright colors.
- **Rule mended (`from_row.py`):** in a deep room with big things on both sides (14 rows) the people had been put 28% in; now they start from the edges like everywhere else (point 2974).
- **Haiku:** all eight read as libraries even tiny, above ground each tier richer; no doors, writing or background people. Weaker: below ground tier 3 looks no richer than tier 2, and tiers 3 and 4 below show little rock, so they read as dim halls (right for those tiers: point 3043).
- **The designer (point 3043):** no more rock; the globe out of tier 4 below, "the endless corridor is striking". Taken out by editing the picture (`prompts/edit-library-t4-below.txt`; the old one in `raw/pics/old17`).

### Round 27: the whole table read again against every lesson (asked at point 3046)

- **Done:** every building's eight rooms read side by side by Claude, then by Haiku (400; the Smithy's four above ground by Claude alone), then the machine's checks. 267 of 404 rows changed; no accepted picture is contradicted. No drawing.
- **What was wrong, most often:** the main thing had no named color, or was many small things without one; the big things stood at both edges, on the people's places; something small stood in the middle of a way through, or the main thing was tiny at the far end; "in the rock" was still in the sentences of tiers 3 and 4 below; banners left over in the small things; a room above and below that was one room twice (Guild Hall 1, Armory 1 and 3, Colosseum 2 and 3, Scriptorium 3, Atelier 1 and 3, Hunter's Lodge 4, Inn 3 and 4, Workshop 4, Work Yard 4, Tailor 3, Infirmary 3); one thing said twice in a row.
- **Made no sense, gone:** a scarecrow and a telescope under the ground, a fire pot between straw beds, fires on carpets, horseshoes in the Dock, a mead tent in a cave, dressmaker's stands at the Tailor's, a way down in the Quarry, galleries over the Training Pit.
- **New floors:** sand in the Training Ground and the Training Pit, dirt in all eight Work Yards. *Claude's:* the company's banner is bright yellow in every Guild Hall that shows one.
- **Haiku's one steady complaint, left alone:** "white brick" beside "walls: royal blue"; the walls are painted, and the accepted pictures come out right.
- **Page:** changed rows are marked and keep their old words (`WAS` in `rowspage.py`, `rows(was=commit)`); the sketches' people now stand at the edges, as they do in the pictures (point 2974). `chgshot.mjs` looks at it.

### Round 56: the rooms go to the game, the originals to Google Drive (point 3228)

- **`export_rooms.py`** (5 minutes for all, or name buildings): 404 rooms and 34 front pieces as WebP, quality 95, 1774 x 887, outdoors cut out, with `rooms.json` (names, places of people and decoration); 247 MB. `exportcheck.py` counts them against the originals and asks Haiku about 16 by chance. **A room drawn again: run both for its building,** and store the new PNG.
- **Two rooms have a window their row never says** (Garden 3, Kitchen 2); on the rooms page they still show pink. `demo_row.py` `opening()` now also looks for flat key colour.
- **Steam over an opening** (Laundry 2, Bathhouse 4) came out as pink patches; it is now half see-through (`slivers()`). A faint tint a few pixels wide is left there and behind the bench of Garden 1.
- **Google Drive:** `Archives/airaider/fort-rooms-2026-12`, 438 PNGs, 1.15 GB, all compared, one fetched back and equal. `raw/final/` holds the same files (hard links to `raw/pics`, no space of their own). Nothing was removed here.

### Round 55: the finished rooms in the finished fort (point 3222)

- **How:** `python3 infort.py` (100 s; sprites, cut-outs, `newrooms.json`), then in E-0674 `python3 build4.py`, `python3 pack4.py <out>` (60 s), `./heavy.sh node newfort.mjs <out>/index.html <shots> 1,2,3,4`. Only files that differ from the last build go up (94 of 467).
- **The Mine and the Port are below ground but have one row**, among those above: `infort.py` gives them no cut-out (the Mine's purple gems had been cut as windows).
- Haiku on all four forts, whole and close: every room filled, roofs whole, nobody hidden, no pink left. It named the dark figures beside some workers: they belong to those sprites.

### Round 54: a few restraints in the Captive Yards (point 3219)

- The Captive Grounds of round 53 "look good"; **they still show some minor restraints**: cuffs on the fence or wall, a short chain with an ankle cuff at a bench or stool, small beside the main thing. Painted into the liked pictures (`prompts/edit-captive-yard-*.txt`), not drawn anew.
- Captive Yard 2 above: its cots became a table with a board game and a fiddle (nobody sleeps there), cuffs on the posts.

### Round 53: what the Captive Grounds and the Port really are (point 3214; replaces round 52)

- **Captive Grounds = where captives have fun and relax in their free hours**: not sleep, not nursing. Games and shows, behind a high fence or a locked gate. Above: a puppet theater with benches, a ring toss. Below: a huge orange dragon head to throw balls into, board games.
- **The Port is a cave port**: a cavern under the fort whose mouth at the back opens onto the sea and the sky, painted, as at tiers 1 to 3 (those are right). `one_room.py`'s `cove` says so for tier 4: rock all round, one cave mouth. The whole ship fits when the row asks for a band of rock above its masts.
- Four drawings for three pictures: the first dragon was green on a green wall and swallowed the gate.

### Round 52: beds out of the Captive Grounds, a closed cavern for the Port (point 3207): both wrong

I read the thralls' goods (medicines, tea, cloaks) as nursing, and "underground" as closed in. **A place's purpose is asked or read from the designer's words, not worked out from its goods.**

### Round 51: ten named rooms of tier 4 and their twins (point 3206)

- **Tournament Grounds are for jousting** at tier 4: a striped barrier across raked sand, lances, horses in cloth, a stand. Tiers 1 to 3 stay archery ranges, as named.
- **A bar or counter with a person behind it stands close to us**, straight, top at the hip. The Tavern's row said "along the back" while its front piece said "near the front", so the bar was painted far away and the barkeep stood there full size. Round and horseshoe counters come out misshapen: **straight ones only.** Nothing tall on the bar's top.
- **A dungeon is never luxurious:** thick black bars, big locks, collars, cuffs and chains, rough stone. `from_row.py` takes "rich and luxurious" and the gold out for the Prison and the upper Captive Grounds of tier 4.
- **A pillory must be usable,** said in full: two posts, a thick board at a standing man's shoulders, one hole for the neck, a smaller one on each side for the wrists.
- **Captive Grounds:** where captives rest and heal, guarded: cots with a cuff at the foot, bars, a locked gate (above); a tiled stove with sleeping mats (below). No swing seat, no garden.
- **Kitchen:** a hearth with joints on spits (above; a whole ox floated twice), a cooking range under a copper hood (below). **Workshop:** a carved writing desk. **Port:** a pier, the whole ship in view, green sails. **Great Hall:** the table across, under the windows, the floor in front free for the mercs.
- **Who stands in a cell in our pictures:** plainly grown, fully clothed men (`CELL` in `from_row.py`), all tiers. With chains round them, two of the dealt figures read as young or undressed. The Tavern's barkeep is a tall orc woman for the same reason.

### Round 50: the other 77 rooms of tier 4 (point 3200)

- **77 drawn, 13 of them again before showing (16 drawings).** Faults: couches or a platform where people stand (Salon, Mage Tower, Bathhouse), sun rays, a starry ceiling or a hole in the roof below ground (Zoo, Salon, Colosseum, Prison), a chained dog (both Discipline Yards), modern taps (Prison), gym weights (Training Pit), ribboned gift boxes (Embassy, and then a missing ninth banner), a table without seats (Thrall Mess).
- **Most came from the old small things** (E-0648's `rooms.txt`: "a chained guard dog", "bronze taps", "reclining chairs"): a row's own `things:` replaces them.
- **Below ground, one more question a room:** does anything read as a window, sky or daylight? The Mess Hall below (older, accepted) has a glow far out over its lake.
- `demo_row.py` cuts the land in only where a room has an opening: it had cut holes into a purple curtain and pink crystals. **The game's own cut-out must do the same.**
- Front pieces of tier 4: `prompts/solo-{tavern,apothecary,war-room,prison}-t4[-below]-front.txt`.

### Round 49: the Great Hall of tier 4 (points 3177, 3179)

The statues were a bad concept. **The great hall is its big windows at the far end, one large table and lots of chairs.** Above ground (accepted, point 3179): tall arched windows, the table running down the middle. **Below ground nothing may look like a window, lamplit colored glass included** (point 3179): there the long table with its golden chairs is the main thing, tall arches with candle trees behind it. **The decoration** covered the nearest chair above ground: in a deep hall with a table down its middle (Guild Hall 3 and 4) it now stands at 20%, close to the left person (`from_row.py`).

### Round 48: the classroom's boards, tier 4's rows, its first ten rooms (point 3173)

- **Obedience Classroom 3:** the round 46 picture came back and only its four boards were painted over: cuffs, a collar, leg irons, a chain (`prompts/edit-broker-s-hall-t3.txt`; the rest of the room did not move).
- **Tier 4's rows:** about forty changed. Twelve buildings had the same main thing above and below ground (Salon, Shrine, Mage Tower, Contracts Office, Captive Market, Training Ground, Torture Chamber, Watchtower...), which `sametiers.py` finds only in part: **read the two rows of each building side by side.** Vases, tapestries, coats of arms and pennants are out of the small things.
- **The ten:** Farm, Pasture, Museum (dragon skeleton), Embassy (nine banners), Obedience School, Training Ground, Work Yard; below, Guild Hall, Shrine, Captive Market. Three drawn anew: the temple's walls had portrait banners (its small things named tapestries), the statues grinned and wore glasses (now closed helmets), the Museum's windows were blue: a room with another room behind it never said that windows are magenta (`r['win']`, `from_row.py`).
- **A slip:** a script crashed before it wrote the prompts, and three rooms were drawn from the old ones. Read the prompt before the queue starts.

### Round 47: nine rooms of tier 3 again (point 3166)

- **Farm, Pasture:** the land runs far out to a low, distant line, no wall or fence (`behind: open field`, tiers 3 and 4; tiers 1 and 2 are accepted with their fences). The Pasture was "cheap": now a stone stable with arched doors.
- **"Cheap" for tier 3** (Pasture, Work Yard, Masters' Training Hall): bare dirt or sand, stacks of raw goods, one lone thing. Richer: a floor of polished or cut stone, carved stone, dark oak with iron and gold, a great machine or a built thing. The names stand for two rooms each, so both Work Yards and both Training Halls were redone; the old pictures are `raw/pics/old40/*-r46.png`.
- **Training Hall below:** no horse; a duelling stage under a fan of swords. **Museum:** the dragon skeleton is tier 4's; tier 3 has a golden winged bull. **Obedience Classroom:** prison irons on red boards and a cage. Leather straps came out as body harnesses: **ask for iron only.**
- **The flags again (2026-12-29, point 3667), waiting for the designer:** five of the nine marks changed (point 3550), so `banners9.py` was run again and Embassy 4, 4 below and 3 below drawn anew from their rows; the pictures before are in `raw/pics/old-flags`. Only these three rooms copy the factions' banners; the other five have made-up foreign flags. **Refused (point 3672): "the flags look unnatural".** The painter had a flat sheet of nine equal banners to copy. Now `flags_natural.py`, `raw/queue-embassy-natural.txt`: real old cloth in folds, unequal, the emblems free to bend and change, in the room's light; `solo-embassy-*-a` with the bare marks attached as an idea (`raw/pics/marks9.png`), `-b` from words only. Both on the page (E-0673 `flags_page.py`), waiting for the pick. On the pick: the words into the rooms' prompts (`from_row.py` `words()`), the picture to `solo-embassy-*.png` and `raw/final`, `python3 export_rooms.py Embassy`, a commit in the assets repo, the originals to Drive.
- **Embassy below:** the nine factions' banners in their final colors and marks (points 2692, 2714), copied by the artist from a sheet, `raw/pics/banners9.png` (`banners9.py`, from E-0670's marks); Haiku named all nine rightly.

### Round 46: all of tier 3 (point 3158)

- **Asked:** "the samples look good." / "except for high envoy office" / "that chinese vases are very weird". The Embassy 3 below now has one enormous foreign flag, a golden sun on blue, over a treaty table.
- **Drawn:** 80 rooms and eight front pieces; the Gate anew, all magenta past its threshold. Twenty-one pictures of tier 3 from before stay.
- **Drawn again before the page (11):** Captive Yard 3 and 3 below (stools where people stand), Guild Hall 3 below (its table and benches ran to the front; then a grinning knight on the tapestry, twice), Mage Tower and Reliquary 3 below (a pool and a hole in the middle of the floor: now at the back), Arsenal 3 (weights like dumbbells), Tavern 3 below (a modern drum kit), Contracts Office 3 below (a horn like a gramophone's), Training Ground 3 below (a toy-like horse: now dark oak in armor), Market 3 below (like an open square), Zoo 3 below (lion and lynx behind a rope; a ravine did not come out in the picture: now two crocodiles behind a thick wall).
- **For the next rows:** a hole or a pool lies at the back, never in the middle of the floor; "drums" becomes a drum kit, so name one hand drum; a board game brings stools; faces on a tapestry grin, so close their helmets; pick a beast the drawn wall can hold.
- **New question to Haiku for every room:** what reaches down into the lowest 20% of the picture (x and y)? It found the stools, holes and benches the people check had passed.

### Round 45: tier 3's rows, the first six drawn (point 3149)

- **Rows first:** over forty of tier 3's 101 rows changed: the same main thing above and below ground (Fountain Garden, War Room, Relic Room, Embassy, Workshop, Tavern, Atelier and more), or in two buildings of the tier (`same.py`); long tables with benches moved to the back; the Tiled Wash House's flood drawn back to a pool along the back; the pickle jars out. **Kept alike on purpose:** the Captive Market, the Prison, the pillories, the Apothecary's counter: they say which building it is.
- **`from_row.py`:** the Colosseum's crowd is now always bearded men, grown women with their hair up and orcs.
- **Drawn:** Mess Hall, Training Ground, Zoo 3; Colosseum, Bathhouse, Embassy 3 below. No faults in the checks.

### Round 44: three rooms of tier 2 below ground again (point 3146)

- **Woodshop:** its water channel ran out to the front edge. Now dry: a great wheel at the back drives a lathe. **Water stays at the back, or in a basin; a row never puts it "along one side".**
- **Herbalist:** pools climbing the back, as in the Wash House, and nearly the same pink rock. Now mossy olive rock with mushrooms, herbs and a press on the counter. **Two rooms of a tier must differ in the back wall and its color too, not only in the first thing.** `same.py` had missed this pair: it compares main things.
- **Thrall Mess:** loose stools at the front, a person over one. Now one long table with log benches across the back. **Seats and tables in the middle bring stools to the front: put them at the back.** The first new drawing had no seats at all, and the herbalist's a brass tap; both drawn once more.

### Round 43: tier 2 below ground (point 3136)

- **Asked:** "yup all good now" (upper tier 2), then "go create the underground".
- **Rows first:** thirteen of the 48 changed, because the main thing was also that of another tier of the building or of another building of the tier: Tournament Grounds (glazed jugs on the ledges), Common Room (a game table among boulders), Embassy (flags round the table), Thrall Mess (tables cut from the rock), War Room (the land painted on the rock), Training Ground (a quintain), Kitchen (copper pots), Watchtower (a signal fire), Torture Chamber (a crane over a pit), Reliquary (a sealed well), Brewery (mead jars), Broker's Hall (hands and tools in chalk), Museum (a painted stone head). `sametiers.py` (new) has Haiku read a building's eight rows.
- **Drawn:** 46 rooms and four front pieces. **Drawn again before the page:** Tournament Grounds (guests by the targets: none now), Common Room (silly chalk drawings, a boulder under a foot), Mess Hall (the table stood before its pillar), Tavern (a stool under a foot; its front lifted again), Zoo (grinning otters, twice; now asleep), Colosseum (young-looking spectators, twice).
- **By hand:** the Colosseum's prompt names its crowd as bearded men, tall women with their hair up and orcs; `from_row.py` would write the dealt peoples back.
- **Known:** the Discipline Yard's rocks on the left come close to the left person's foot; Haiku was unsure of the Mess Hall's pillar (one look says it goes through the table, one says behind it).

### Round 42: five rooms of tier 2 again (point 3128)

- **The designer:** the archery range "looks too similar to T1"; "beast pens make no sense"; the taproom's bar "need to be more down"; the walled exercise yard "should have different things on the back not all shields"; "busy market looks not like a room. the rest are good".
- **Archery Range 2:** painted wooden birds on a tall mast (popinjay shooting) and a small striped tent. Tier 3's row changed too: an iron wheel with a small target on each spoke.
- **Beast Pens 2:** first a bear in a rocky den: no low wall holds a bear. Then a great stag behind a chest-high gate, and two peacocks. **Only beasts a low wall really holds**, or a glass house, a pool, a rail well away from them. No visitors: they would stand among the pens.
- **Taproom 2:** the bar's foot was at 81% of the room's height, the people's feet at 86; all other front pieces reach 93 to 101. `fore()` had put the plain block in the middle whatever the row said; it now stands on the row's side, and the words say "its foot close to the bottom edge". The foot is now at about 91%.
- **Walled Exercise Yard 2:** a wrapped post, a log on chains, a turning post with arms, one shield. Its row below ground was all shields too: now painted logs on chains.
- **Market 2:** a hall with a timber floor, shelves on its back wall, no awnings.
- **Drawn twice:** Archery Range (plush toys among the prizes), Exercise Yard (kettlebells), Taproom (a guest who looked too young), Beast Pens (the bear). Old pictures: `raw/pics/old40`, ending in `-r41` and `-r42`.

### Round 41: five floors cleared, upper tier 2 (point 3123)

- **The designer:** "yup sure draw the 5 above. then i think go ahead and draw upper T2".
- **The five, all with an empty floor now:** War Room 1 above and below (no stools; the table lifted again), Discipline Yard 1, Common Room 1, Mess Hall 1 below.
- **Tier 2: 47 drawn, six old pictures kept** (Guild Hall, Library, Kitchen, Training Ground, Prison, Archery Range). A handful first, with the first terrace (`behind: out`, the Laundry): a whole back wall with arches, as meant. Front pieces: War Room, Tavern, Apothecary, Bathhouse (the Prison's stood).
- **Drawn anew:** the Gate and the War Room (coats of arms: a row with the word banner or flag had lost the "no coats of arms" line; now "banners are plain cloth", and only the Embassy's foreign flags are free), Tailor and Workshop (their table reached under the people), Mine (stones), Mage's Study (a raised rim round the circle, now "painted flat on the floor"), Tailor twice more (a dressmaker's dummy: `NODUMMY` in `one_room.py`). The Archery Range's new crowd sat close, so the older picture stays, without people.
- **Row changed:** the Common Room's dartboard is a cider barrel.
- **Left as they are:** no visitors came out in the Beast Pens; the Workshop's and the Alchemy Lab's workers stand on planks and a step of their own (the sprite's). Old pictures: `raw/pics/old40`.

### Round 40: two presses, a prison with a kitchen, people on a rope (point 3114)

- **The designer:** the Brewhouse and the Alchemy Lab both have a press, above and below ground, "hard to distnguish. pls fix one of them"; the Prison below "isnt what we agreed and there are weird utensils like frying pan at the back"; the Whipping Yard "has sprite stepping on things. the rest looks good".
- **Alchemy Lab 1, above and below:** a round glass flask bubbling on a clay furnace (its sign in `signs.txt` too), the oil emerald green on pale grey walls. A first try with golden oil was still like the Brewhouse's juice.
- **Prison 1 below:** the prompt said "full of things that belong there" and "cosy", so it got a hearth, shelves, herbs and a pan. Every Prison now says "the cell is bare: only ..." and "humble and handmade"; built like the one above, four beds side by side.
- **Whipping Yard 1 below:** "a circle of log props" became a rope ring round the front, under both people. Now props along the back wall, and in every such prompt "bare down to the picture's bottom edge; all other things stand along the back wall".
- **The same main thing twice in one tier** (Haiku over all eight lists): seven rows not drawn yet changed: Laundry 2, Captive Yard 3, Mage Tower 4, Common Room 4, Arsenal 4, and below Training Ground 2 and Torture Chamber 3. Beds, dining tables and training posts stay alike where the buildings are.
- **New check:** `feetcheck.py`. The whole picture had hidden the fault from `peoplecheck.py`. Old pictures: `raw/pics/old40`.

### Round 39: tier 1 below ground, and the Gate without a road (point 3108)

- **The designer:** "realign yourself. then go ahead and draw those".
- **Drawn:** the Gate (magenta from its threshold to the top edge, the way through 39% of the picture wide with its doors folded back) and 46 rooms below; seven drawn anew. Four front pieces: Apothecary, Tavern, War Room, Prison.
- **Drawn anew, and why:** Market (a guest who looked too young), Zoo (its visitors stood among the pens: a small den has no far end, so it has none now), Training Ground (a yellow sponge), Atelier (a rubber duck, a teddy bear: "wooden toys" went from its things for carving knives), Inn (a guest who looked too young), Embassy (a hallway running away: now `behind: wall`), Discipline Yard twice ("red mud" was blood, "orange mud" lava; now dark brown mud, pale grey-green clay). Old pictures: `raw/pics/old35`.
- **Left as it is:** the Tavern barkeep's own raised jug hides their face, above ground too: the sprite's pose, not the room's fault. A chalk sponge lies in the classroom.
- **Checks:** Haiku on every picture and on every room with its people in; the page: 214 pictures, none broken.

### Round 38: the table checked again, the Gate without a road (point 3101)

- **All 351 rows not drawn yet read by Claude against tier 1's mistakes; 56 rows changed** (30 below ground), marked on the page with their old words. Haiku read the changed ones: only its usual complaint left, that painted walls and the stone's color differ.
- **What was found:** tunnels, passages and halls running away (Mine 3, Prison 3, Markets 2 and 3, below: Mage Tower 1, Contracts Office 1, Arsenal 1, Thrall Mess 2, Markets 1 to 4); things in the wrong place (a cabinet in the Farm, silkworm trays in the meadow, seats inside a fire, straw dummies hanging from roots); main things too small or dull to see from the whole fort (Captive Yards, Pillory 1, Discipline Yards, Shrine 2, Lounge); one layout too often (the tier 2 cooking rooms' hearth at the back, tier 4 below ground from 11 rooms alike to at most 5).
- **The Gate:** nothing painted past the threshold; words, measure picture and all four rows. Its tier 1 picture is still the old one.
- **Prompt:** the open yards (`rail`) now also say "no loose piece of wall"; a terrace's opening is one or several, as the row says. No background people in Tournament Grounds 3 below (a chasm, no far place).

### Round 37: the Garden without people, drawn anew (point 3099)

- **Rule: background people are always far away; where there is no far place, there are none.** `folk()` gives the Garden none, at any tier, above or below. The other nine keep "far at the back, a quarter as tall".
- Drawn from scratch, not edited, as the designer asked. No people, no loose wall, the sunflowers first.

### Round 36: the Garden's visitors at their true size (point 3096)

- They were about 14% of the picture tall, a few steps behind workers of 70%: toys. Three edits: bigger (they came out behind the railing, in mid-air), then in front of it. Now about 60% of the workers. `from_row.py` `folk()` says it for the Garden; the other nine rooms stay, the designer finds them fine.
- **Haiku called the tiny ones "believable":** for size, ask for head and feet in % of the picture and compare with the workers, never "is it believable?". Say "the railing is behind them, their bodies cover it".

### Round 35: outdoors, half outdoors, indoors (point 3094)

- **The cause:** `behind: out` was on 30 rows, and its words and its measure picture always gave the same thing: two loose bits of wall with a balcony between. It made the Cookhouse, Brewhouse, Alchemy Lab, Infirmary, Common Room, Warehouse and more half outdoors, all of one structure.
- **Now three kinds** (`one_room.py` `behind()`, `backdrop()`): `field`, `posts`, `out` (see NEXT 7). 25 rows changed: Farm and Pasture 1 to 4 outdoors; Kitchen, Brewery, Alchemy Lab, Infirmary (and 4), Common Room (and 4), Warehouse, Workshop, Scriptorium, Mess Hall, Training Ground 1 indoors, the main things in different places; Shrine 1 and 4, Laundry 1, Garden 1 and 2 on posts.
- **Drawn again, tier 1:** those 15 and the Market, now with shoppers. The Workshop, Scriptorium, Mess Hall, Training Ground, Garden and Laundry were not named by the designer: they had the same loose walls. Two edits: the Garden's visitors stood behind the railing, in mid-air; a Market shopper looked too young.
- **The page:** the newest names first, v5's in brackets; the pieces in front (War Room, Tavern, Apothecary, Prison) shown as layers. *The War Room's table was already cut out in round 34; only the finished picture was shown.*

### Round 34: all of tier 1 above ground (point 3087)

- **37 rooms drawn in one queue** (Codex, six at a time, about a minute each), one drawing each; the Smithy drawn again, since its rows now stand in `layouts.txt` with the others (they were only in `table.txt`). With the earlier ones that is all 53, on the page with two workers and the bust.
- **Checks:** `bulkcheck.py` (Haiku on each picture, faults only) and `peoplecheck.py` (Haiku on each room with its people in). They are cheap readings, not a promise: Haiku's small quibbles were left.
- **Mended:** Museum and Tavern (a guest looking too young: edited), Captive Market (a corridor ran away behind it: drawn again, its pens now in the back wall, and the same words in the rows of tiers 1 to 3 above and 1 and 3 below), Training Ground (boxing gloves and chalk marks like hopscotch: edited, the row's chalk marks became a rack of practice spears).
- **Guests:** the prompt now says "only three or four" and "mature, full-grown, between thirty and sixty years old"; the Inn and the Captive Market were drawn with it.
- **Front pieces lifted** for the Apothecary, War Room, Prison and Tavern. The Tavern's first took the kegs behind the bar along and hid the barkeep: say "only the bar counter", and that all above its top is magenta.

### Round 33: the dummies' weapons, the first six of tier 1 (point 3084)

- Training Ground 2's five dummies wield a sword and shield, an axe, a mace and shield, a bow, two daggers (two edits). The same in the row of tier 1 below.
- **First handful:** Salon, Tournament Grounds, Shrine, Training Pit, Dormitory, Alchemy Lab, one drawing each. Haiku: all known at a look, the people stand well. The Salon's "three or four guests" came out as six, one of them looking too young: edited to three clearly grown ones. **Count and age-check the people at the back in every public room.**

### Round 32: a crowd that grows (point 3079)

- The captive men's shirts edited away (`prompts/edit-captive-market-t2-below.txt`), and the men bare-chested in every Captive Market prompt with pens. Colosseum 1 is fine; Colosseum 4 drawn with full stands (`CROWD` in `from_row.py`; its row had no seats). **No other building gets people at the back** (point 3081: the Shrine, Contracts Office, Embassy and Port proposed, "makes no sense there"). Colosseum 4 is good (point 3084).

### Round 31: no gags, few people at the back, less red (point 3075)

- **The designer on round 30:** the practice ogre is silly, "gags bad"; captives in the Captive Market's cells and spectators in the Colosseum, "pls check rulings"; "do you relaly really like to use red".
- **A settled rule had been lost:** every prompt since round 1 said "with nobody in it". `folk()` now adds the ten buildings' accepted lines; the other 43 stay empty.
- **About 70 rows changed:** the ogre, the dragon, the troll and the monster faces out for straw dummies, fighting posts and practice armor; a goose, a toad, sweets, giant jars out; red alone in 55 focal points, now 11.
- **Drawn:** Training Ground 2 once; Captive Market 2 below twice (12 captives and a yellow rug that read as a heap of gold; now about five and a blue rug); Colosseum 1 twice (17 spectators, now 7). "A few" and "a small group" gave 12 and 17: **say the number.** Old pictures: `raw/pics/old31`.
- **Not drawn again:** the good pictures of the other public buildings (Market 1 and 3, Museum 1 below, 3 and 4, Zoo 4, Tavern 2, the Inns, Tournament Grounds 2) have nobody at the back yet.

### Round 30: nothing modern (point 3073)

- **The designer on round 29:** the climbing wall "breaks the rpg feeling. anything else that does that?"; "the rest looks fine"; Captive Market 2 below again, "its endless".
- **All 404 rows read for it** (Claude, and Haiku with `modern.py`): 40 changed, marked on the page. Most of Haiku's list was left: museums, tavern games, book colors, notice boards, and the Broker's Hall as a classroom, the designer's own idea (point 2436), now with slates.
- **Drawn:** Training Ground 2 (a giant straw ogre; two edits took out boxing gloves and a kettlebell, which "leather gloves" in the row had asked for); Captive Market 2 below twice: "two wide openings" were still tunnels, pens "side by side into the rock across the whole back" are not. Old pictures: `raw/pics/old29`.

### Round 29: two depths, sand to fight on, no bars before animals (point 3068)

- **The designer on round 28:** sixteen good, "mess hall underground in particular is excellent"; Colosseum 1, Training Ground 2, Hunter's Lodge 4 below and Zoo 4 not; too many rooms look endless; the great hall is the room for depth; two versions of the depth template.
- **96 rows changed** (marked on the page with their old words). `one_room.py`: `more` beside `far` (the floor's back line at 71% of the room, not 62%), and the halls behind are only a few steps deep.
- **Six drawn again, the Colosseum first; the Inn three times:** "a short corridor" still ran away, with its end wall asked for in words too; "a wide arch with three bedroom doors just behind it" did it. Old pictures: `raw/pics/old29`. Haiku: the arena, the gym, the hunters' hall and the parrot tree read rightly with their people in; the Brewery "a bit deeper than normal, not endless".
- `readall.py <commit>` reads only the rows changed since it. **Not drawn again:** Embassy 4, Market 1 and 3, Library 3, Guild Hall 3, Captive Market 2 below: pictures the designer called good, a little deeper than their rows now say.

### Round 28: twenty rooms, ten with changed rows and ten with untouched ones

- **Asked:** "demo 20 rooms / 10 changed 10 not changed". `raw/demo20.names` has them, the changed ones first; all four tiers, seven below ground. On top of the rows page. `demo20.py` puts the people in and has Haiku look (each picture tiny, whole, and with its people; `raw/demo20.json`).
- **Haiku:** nearly all are named rightly even tiny; no letters, no living people painted, nobody floating or standing in a thing. Small remarks: a crest on Guild Hall 2's banner and small pennants beside it; two saints in frames in Shrine 4; a plant on Inn 4 below's fireplace; Brewery 3 below has things in both front corners; the floor outside Colosseum 1's ring is planks.
- **Twenty-one drawings and two edits** (the tub and the bar, lifted for the people behind them). One was wasted: another process's `git pull --autostash` in this folder put the committed, old prompt of Inn 4 below back before it was drawn (the old picture: `raw/pics/old18`). `queue.sh` now keeps the words as queued and refuses a line without a prompt.
- **The same in the rows:** 64 of the 91 rows of tiers 3 and 4 below that said "rock" no longer do (caves, lakes and chasms keep it); the prompt then says "the wall runs up". Things standing in a way through moved or gone: the Laundry 4, Warehouse 3 and Brewery 3 below, the carpet of the Reliquary 4.
