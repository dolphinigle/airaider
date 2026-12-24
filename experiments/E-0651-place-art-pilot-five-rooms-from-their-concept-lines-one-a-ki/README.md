---
id: E-0651
title: Place art pilot: five rooms from their concept lines, one a kind, tiers I to IV
date: 2026-12-24
status: running
type: lab
question: Do short prompts built from the concept lines give five rooms that are different, natural, and have places for the people in the slots table?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-24: "ok go ahead and pilot about 4-5 rooms". Step 4 of [place-art.md](../../docs/design/place-art.md): do the concept lines (E-0648) draw as rooms that differ from each other, look natural, and hold the people of the slots table without a kept-clear strip?

## Setup

- Five rooms, one from each of five kinds, tiers I to IV: Mine I (a tunnel, 5 people), Port II (open back, 1 + 1), War Room III (a table in the middle, 3 around and behind it), Pillory Hall III (a stepped floor, 5 in the wide attack poses), Bathhouse IV (a pool in the middle, 1 + 2). The Workshops are the kind left out.
- `prompts.py` writes `prompts/*.txt`: one shared frame, each room's space, things and floor, the shared Clean Cel B lines without the character line; about 280 words (E-0606's rooms ran to about 700). No colours assigned, no list of bans.
- The picture is the empty room with its middle piece in it. One attached picture, the accepted fort of the same tier (`docs/img/concept-art/hold/final/mixed-T<n>.jpg`), never another room (pt 1877).
- `draw.sh`: E-0606's call, the Codex subscription's image tool, one picture a room, no redraws before the designer has seen them.
- Then a Haiku read finds five standing places in each picture, in front of or behind the middle piece (pts 2215, 2219).

## Result

Five rooms drawn once each, no redraws (`samples/<room>.jpg`; with their people `samples/<room>-people.jpg`), on the first tab of https://claude.ai/artifact/1ojtRVYEQ2LSqnvftK9zN4. A zero-context Opus read of the prompts came first; taken: "a room", not "an empty room"; the ship on its slipway with the water behind; the pool's spouts on its own rim; the cart on its rails; plain-dyed banners; carved markers, not armies.

- **Places** (`place.py`, Haiku, one call a room): the first ask gave places too low (under the walkway) and none behind the table. Asked again with a lowest line (89% of the height) and "behind a waist-high piece is a good place", it gave five usable places in every room; the War Room got one line of its own saying where its first two stand.
- **People behind a piece:** the piece is drawn again alone on magenta from the finished room (`prompts/*-front.txt`, about 50 seconds each) and laid over the people: the War Room's table, the Mine's cart, the Pillory Hall's desk.
- **People:** real v6 sprites cut from E-0646's sheets, each scaled so its idle figure is 45% of the room's height.
- **Haiku on the staged pictures** (`check.py`): no feet in the air or in water, no people painted into a room, no text or crosses; the rooms' own naturalness 7 to 8 of 10. Flagged: the Punisher behind the judge's desk may look cut off at its top; the Port's wolfman large beside his stool; a basin on the Bathhouse's back wall without a support.

**Round 2** (the designer, point 2236: "they look great", some rooms could be brighter, the Port's woman belongs behind the furniture).

- **The Port:** its near furniture drawn as a front layer (`prompts/port-T2-front.txt`); `place.py show` now draws every front piece and person in the order of where they meet the floor. Haiku: she stands behind the workbench, legs hidden, looks right. `pieces.py` (Haiku lists each room's loose floor pieces) found no other room of the five with a person wrongly in front.
- **Brightness** (`bright.py`; mean lightness, 0 to 1; the accepted forts are 0.45 to 0.51): only the closing style lines change.

  | Room | A, round 1 | B, same style, bright light | C, light and airy finish |
  |---|---|---|---|
  | Mine I | 0.32 | 0.37 | 0.45 |
  | War Room III | 0.38 | 0.39 | 0.44 |
  | Pillory Hall III | 0.40 | 0.43 | 0.48 |

  The Port (0.47) and the Bathhouse (0.49) were already there. C reaches the forts' level, B hardly moves the War Room. C also changes the finish line of Clean Cel B, so it needs the designer's pick.

**Round 3** (point 2238: three layers, nobody in front; "more VIBRANt not brighter"). B and C are dropped.

- **Layers:** `place.py` pastes the people, then every front piece over them. The War Room's squad of three now stands behind the table. Haiku's new places put the War Room too low (y 76) and moved the Port's woman off the workbench, so those two and the Pillory Hall use round 2's places (the War Room's third set by hand). The Mine uses the new ones.
- **Vibrant** (`vivid.py`, checks `look.py`): D changes only the style and lighting lines (rich colour, warm light against cool, coloured shadows); E also names stronger colours for the room's own things. Colourfulness (Hasler and Susstrunk's measure; the accepted forts are 61 to 78), with lightness in brackets:

  | Room | A | D | E |
  |---|---|---|---|
  | Mine I | 47 (0.33) | 59 (0.33) | 64 (0.35) |
  | War Room III | 64 (0.39) | 71 (0.37) | 77 (0.37) |
  | Pillory Hall III | 44 (0.41) | 61 (0.42) | 65 (0.40) |

  Both reach about the forts' level at the same lightness. Haiku found no people or text in any; its 0-10 "natural" marks swing too much to rank them (A 4 to 5, D 1 to 7, E 3 to 4).

**Round 4** (point 2242: "vibrant + colorful is best. but ensure you dont overspec"): E's look, but no colour named for any thing. `tiers.py`: one closing wording ("The things in the room are colourful"), and the War Room in 55 words through its four tiers. Colourfulness 65, 68, 76, 69 (forts 61 to 78); Mine 69, Pillory Hall 56 (E: 65). No people or text painted in.

**Round 5, two layers** ("figure out how to write which ones are foreground which ones are background" / "two calls or one calls?"). `layers.py write | stack`, `layers.sh`; the four rooms side by side took 2 minutes.

- **Two calls work:** the background without its front pieces, then the front pieces on magenta with that picture attached. All four fronts cut clean, waist high, and nobody floats.
- **One call** for both layers came out 887 px wide a layer, against 1672.
- **Places:** Haiku's places put a Punisher under the edge of the desk twice, so that room's are set by hand; one of its five is still mostly covered by another. The desk is 41% of the width, too wide for five people. Five wide poses need small front pieces.
- **The Mine's background** drew a cart of its own, unasked.
- Every building now has a Background and a Front column in E-0648 `buildings.tsv`.

**Round 6, the whole room first** (point 2248). `whole.py`, `whole.sh` (W whole, WF front, WB background), `fit.py` (alignment, then people). It replaces round 5's way.

| Room | Front: match, shift | Background: match, shift |
|---|---|---|
| War Room III | 0.95, 1 px (third try) | 0.93, 0 px |
| Mine I | 0.94, 1 px | 0.95, 0 px |
| Pillory Hall III | 0.92, 1 px | 0.90, 0 px |
| Port II | 0.88, 1 px | 0.88, 0 px |

- The War Room's table came back larger twice (match 0.20 and 0.09) and exact the third time: the check finds it, a redraw mends it.
- The background's colours drift by 9 to 14 of 255 from the whole picture, evenly.
- The pieces fit their rooms better than in round 5: the desk is 29% of the width, and all five Punishers show. Haiku: nobody floats, nobody hidden, 7 to 8 of 10 for a believable room.

**Round 7, short prompts and more pilots** (point 2251). `room.py` builds the prompts from a building's row, `room.sh` draws the three pictures, `whole-only.sh` the whole room alone; `look.py`, `ask.py` for Haiku; `gate.py` stages an opening.

- **Overspecified before:** six or seven things a room, places in the picture, one warm-and-cool light for all. Now 272 to about 185 words, the rows 24 to 17 words. Colourfulness 68 to 77 in the five first ones (round 6: 60 to 75), nobody painted in, no text.
- **Below ground** took three wordings. D-1197's ladder (cellar, vault, undercroft) and one line in the middle of the prompt both gave ordinary halls without windows; the same line in the opening sentence made all eight read as dug underground.
- **Dormitory II:** four beds, front match 0.90, background 0.96. **Prison III:** four cells, one thrall in each. Its bars came back wrong three times (0.23 to 0.50), so `thin.py` cuts them from the whole picture: whole and clean by Haiku.
- **Gate III and I:** about 60% of the width is clear floor; two strangers and a cage (E-0650's cut-outs) with two guards fit, also with one uncovered.
- Haiku on Dormitory and Prison people: nobody floats, sizes fit. The Garden above ground shows the attached fort's winter behind its glass; in play the land comes from the land layer.

The Gate as the place for openings was dropped (point 2252); its accepted picture stands, `gate.py` and the gate pilots are history.

**Round 8, open backs, seasons, the Prison two ways** (point 2253).

- **See-through:** the background call returns the outdoors in flat magenta, `open.py` cuts it with its own key (only flat, near-exact magenta, so pink flowers stay), `land.py` lays v5's panorama behind. One sentence inside the paragraph left the sky painted in 3 of 12 (Guard Post, Pasture, Port); written as a short list of changes, all of them cut. Haiku: edges clean, no gaps; a faint pink rim on the Captive Yard's fig tree and the Port's far sails.
- **Seasons:** Farm I and Pasture II in four seasons, each painted from the one whole picture with one more sentence: all eight cut clean, the room stays in place. Haiku names autumn and winter at once; spring and summer look alike, the spring needs a clearer sign (bare beds with shoots). The winter Farm still has flowers along its fence.
- **Open rooms:** the first try gave free-standing yards; "one room of the fort, with the fort's own floor and side walls" and "nothing behind it but empty sky" mended it. The Guard Post has no roof.
- **Prison III:** four cells and one big cell, each with four thralls behind bars cut by `thin.py`. The first cast had a tied, barely dressed rest sprite (easterner-woman--thrall-cooking-2); swapped for dressed ones.
- v5's panorama is made for the ground floor: from a higher floor only a low strip of land shows.

**Round 9, the designer's corrections** (point 2258): the Port only underground on a river, two or four seasons, balconies, the Farm's own crops and flowers, one big cell.

- **Real transparency against magenta:** the front pieces came back clean and in place each time (match 0.90 on both measured), and the Garden's glass half see-through. The first three backgrounds looked fine too, so all were switched; then 8 of 20 came back with the sky hazy (alpha 40 to 220) or still painted. Magenta cut in all of the redraws. So: front pieces and glass transparent, other backgrounds magenta. `alpha.py` measures it.
- **The cut:** `open.py` now also takes small gaps (between spokes and beams) and removes the pink cast within 9 pixels of a cut. Left: a faint tint in the Discipline Yard's wheel and cages.
- **Seasons:** one sentence naming both snow and leaves put snow in the autumn Farm. Each season now names only its own signs, and the winter one says the room under its roof is dry: no snow indoors in the Farm or Pasture (Haiku). The beds inside keep their ripe crops all year; spring still shows pumpkins.
- **Balconies:** the Archery Range and Discipline Yard have a railing and only sky beyond; the Work Yard's floor ends at the sky with no railing.

**Round 10, more in front** (point 2263): Garden IV, Library IV, Kitchen II, Laundry II, Apothecary II, each with floor pieces and something hanging at the top.

- **Hanging pieces:** "above everyone's heads" alone let the Library's banners reach 40 to 45% of the height; "short, within the top fifth" brought them to 21 to 27%. Haiku: no face covered in any of the five, nothing drawn twice.
- **Match with the whole picture:** no layer moved more than 1 pixel. Front match 0.88 Kitchen, 0.66 to 0.72 the others; background 0.90 to 0.93, the Garden 0.69. Under the 0.85 line (soft herbs, cloth, flowers and leaves repaint differently), but with no doubles to see.
- **Glass:** see point 2263. Real transparency worked in 4 of 4 open gaps with a plainer sentence, but in 2 of 5 tries at glazed rooms; magenta plus a pane laid by code worked in 2 of 2.

**Round 11, the Library's flags and the Prison's front** (point 2267).

- **Library:** the word "banners" also fitted two small ones on the back wall, so the front call lifted them and they floated. "Things of the same kind farther back stay" mended the background but not the front. `fit.py` now compares each front piece with the background: the two wall banners differ by 22 and 23, every real front piece by 53 to 94; under 36 is dropped.
- **Apothecary:** with the same wording its background came back with the front floor empty (round 10 had left a basket and a planter there).
- **Prison:** the first bars had gaps of 5% of the width, narrower than a face, so a bar crossed two of four; "as wide apart as a person" gave 6 to 9%. `cells.py` puts each head in a gap. Haiku: no bar over a face, bars whole.

**Round 12, six rooms from scratch, three calls each** (point 2271; `three.sh`): Garden IV, Kitchen II, Library IV, Laundry II, Apothecary II, Prison III. 18 of 18 pictures came back at the first try, and all layers were used as drawn: no piece dropped, no bars cut by code.

- No layer moved more than 1 pixel. Front match 0.81 to 0.90 (Apothecary 0.70), background 0.81 to 0.92 (Garden 0.66, its glass wall now magenta).
- Haiku: the backgrounds' front floor is empty in all but the Prison (a barrel and a planter at the right edge); no face covered.
- The people's places: Haiku's own were crowded in the Garden and the Laundry, set by hand there; `cells.py` for the Prison.

**Round 13, people sized by depth** (point 2278). They had all been pasted at 45% of the height, wherever they stood.

- **Size near the front:** the same man at six sizes, Haiku picks the one that fits (`depth.py`, three shuffled tries). Noisy: 24 to 47% by room, pooled 37%. Each room uses the middle of its own and the pooled figure (31 to 42%).
- **Shrink with depth:** `horizon.py` reads the eye line from the room's edges. Only the Library's is sure (43% of its edges meet at one point, 55% down); the other five are too mixed (6 to 12%) and use 42%, *Claude's* figure.
- Haiku on the restaged rooms (`people.py`, `cells.py`): sizes right in all six, the far ones naturally smaller, no face covered.
- **The designer: too small, like kids** (point 2279). Matching full height to the furniture is the wrong measure for big-headed sprites. Now 42% near the front in every room and 34 to 39% farther back; `raw/depth/*.json` keeps the measured figures beside. The tool still draws furniture smaller than the prompt asks.

**Round 14, one scale for every building** (point 2282: "babies in laundry, giants in library"). The six rooms again, 18 calls, 18 pictures.

- **The guide:** `raw/ref/people.png`, three sprites at 42, 36 and 42% of the height, sent with the fort to the first call. All six rooms drew them at their places; `norm.py` found them at 100% of the guide's size (Library), 98 (Kitchen), 88 (Laundry), 84 (Garden, Apothecary), 74 (Prison).
- **The crop:** the three pictures cut alike until the people match the guide; the Prison loses the most (keeps 74% of its width).
- **Haiku:** no person left in any of the twelve layers; the furniture nearest a character reaches knee to waist in 17 of 18 readings, chest in one. Its verdicts are mixed for the Kitchen, Laundry and Garden and "adults" for the Apothecary and Prison.
- The guide also fixes where people stand, the same three places in every room.

**Round 15, people 20 to 30% larger** (point 2283), two ways.

- **Kept: larger sprites in round 14's rooms,** 50% near the front, 47% behind. Haiku: no face covered, no head cut by the hanging pieces, nobody a giant; one child-sized (the crouching elf in the Laundry), the Kitchen's orc bulky.
- **Dropped: the rooms redrawn around a 50 / 47% guide** (18 calls). The tool drew the people at 68 to 84% of it, so the crop to scale would cut the top 8 to 25% of the room, hanging pieces with it. The guide stays at 42 / 36%.

**Round 16, the rooms redrawn around people of the settled size** (point 2288; `guide-make.py`, `redraw.sh`).

- **The reference:** round 14's room with three standing sprites at 50 / 47 / 50% (the Library's far one 38%) behind its front pieces. Drawn at 100% of it in the Library, 86 Garden, 84 Apothecary, 82 Prison, 80 Kitchen, 78 Laundry (round 15's blank guide: 68 to 84), then cropped to scale. The hanging pieces stay, about a third shorter in the Garden, Laundry and Apothecary.
- **Haiku on the standing people:** "adults" in 15 of 18 (the Prison's on its first redraw), large or giant in 3 (two of them the Library, whose table was asked for "low"; the word is out of its row now); tables at the thigh in 11, knee 4, waist 3.
- **Prison, twice:** the first redraw left the bars open in the middle and lost the rack and the rope; the prompt had dropped the line that the bars cross the whole room. With it: unbroken, door shut, all pieces there. `cells.py` now finds the four places itself, where the bars cover the least of each head (0 to 3%) and nobody overlaps.
- One of 21 calls came back without a picture and drew at the second try.

**Round 17, short prompts and a second painting** (point 2291; `full.sh`, `short-chain.py`, `size.py`, `quality.py`, `samples.py`).

- **What was wrong in round 16:** the crop took front pieces off (share of the picture covered, round 12 to 16: Garden 32 to 10%, Laundry 29 to 5, Prison 28 to 15, Apothecary 27 to 14) and softened all but the Library (edge strength as drawn to cropped: Prison 10.7 to 8.9, Laundry 10.3 to 8.5). The page also compressed each picture twice; now once.
- **Painted again after the crop** (the FIN prompt, front pieces still listed): sharp, but the front looked "somewhat stuck on" in the Garden (Haiku).
- **"A rich natural foreground, some of it hanging into the top"** put vines and wisteria into the Kitchen, Library and Prison. Dropped; now "What is nearest the viewer belongs to this room and is where it would really be".
- **The short prompt** is about 125 words. It ignores the size reference more (people at 54 to 96% of it), so the crop is deeper and the second painting matters more. "At exactly the same size: no zooming out" has to stay in the second painting; without it five rooms zoomed out.
- **Final:** Garden, Laundry and Apothecary at 98 to 106% of the asked size; Kitchen and Library were still 84 to 90% and were painted three more times, the first of each (100, 98%) used. Sharpness 11.9 (Prison) to 17.2 by room, against 8.4 to 13.9 on the page before.
- **Front still covers less than in round 12:** Garden 14%, Kitchen 18, Library 28, Laundry 11, Apothecary 11; the Prison 30, bars included.
- **The Prison is not from the short prompt.** That one first left the bars out, then drew them so dense that they covered a quarter of every head. The one shown is round 16's room painted again with no list of front pieces (bars over 0 to 3% of each head).
- Haiku on the six staged rooms: no face covered, sizes right, nothing doubled; the backgrounds have no person left. The Apothecary's blue potion stands awkwardly in front of the cat-girl's legs.

**Round 18, the top beam, the corridor, one painting** (point 2294; `one.sh`, `corridor.py`, `first-prison.py`).

- **Repainting is what spoiled the Prison.** Haiku, asked for the better prison with the first one above or below: the first (round 8's one cell) won all 7 times, against the page's and six new ones.
- **Beam added by one more repaint** (`beam.sh`): right beam, things hung from it, but teacups, inkpots and cutting boards on the floor. Dropped.
- **One painting from the text** (ONE in `room.py`): with "a wide side-view" the people came at 58 to 82% of the target; with "close up: a person in it is half as tall as the picture, and the ceiling is low above them" at 82 to 102% in 12 tries. Used: Garden 92, Kitchen 94, Library 92, Laundry 90, Apothecary 102.
- The size guide's own pouch and pickaxe got into the front layers; "with everything they hold, wear or carry" is in the prompts now. The Laundry's layers were redrawn with it, and Haiku still lists a pouch there.
- **Finest detail is lower than in round 17:** 9.3 to 11.6 against 13.4 to 17.2 for these five; the first Prison was not measured. Round 12's five were 8.1 to 13.0.
- **Behind the real corridor:** the arch hides the beam's two corners, about half of it. The walker is the size of the people in the rooms. The T2 rooms stand behind T3 pieces; no T2 pieces exist.
- **The first Prison's bars are close-set:** 0 to 21% of a head covered at the best places, and Haiku sees a bar on three of four faces. The new one (86% of the size) is no better, 6 to 30%.

**Round 19, one foreground at most, scale room by room** (point 2299; `rooms.py`, `scale.py`, `stage.py`): Library, Garden IV; Laundry, Kitchen, Apothecary, Bathhouse II; Prison, War Room III.

- **Painted with no people, a room comes out vast:** Haiku read a grown-up at 13 to 31% of the picture in the five rooms with no foreground (28 to 55 in the other three). With the stand-ins and "the ceiling is low above them": 76 to 100% of the asked size in 16 tries, the ones used 82 to 100. Without that line: 66 to 90.
- "Where a corridor passes" painted a ledge or a railing along the bottom in most tries; "the room's own floor fills the bottom of the picture to its very edge" gave none in 16.
- **Scale:** with the painted people as its measure Haiku's readings agree far better than on an empty room (Library, front: 47 to 53% in seven readings). A person at y 85 and y 65: Library 52 and 28%, Laundry 51 and 37, Kitchen 44 and 34, Bathhouse 44 and 38.
- **Foregrounds named in their own call** came back whole. The tool drew the War Room's table 29% too large and one bath 8% too large; `stage.py` finds the size and shift by colour and undoes it. The bath was lifted again and then fitted exactly.
- Haiku on the finished views: nobody a giant or tiny. The Kitchen's orc looks large to it; in the Prison one bar still cuts a face (bars over 16 to 19% of each head).

All eight have a ceiling, 10 to 25% of the picture by Haiku: the prompt asked for one. `rooms.py` now says the walls run on up out of the picture; that line is **untested** (its drawings were stopped, point 2300).

**Round 20, a blank screen as the scale** (point 2304; `blank.py`): Library IV and Laundry II, one drawing each, asked for empty with a blank screen of five sprites in a line attached. Both came back with no people, the floor to the bottom edge and the outdoors in magenta; the Library shows no ceiling, the Laundry some roof beams. The same five back on their spots: right-sized by Haiku in both (shelves a third taller than a person, tubs at the waist). The two at the ends overlap a basket, a barrel or a bench at the sides.

**Round 21, the feet points by job** (point 2306; `spots.py`, no room drawn): Haiku reads five finished rooms, three readings each, code takes the reading nearest the others. All 15 were usable; the points sit at the job's own things (launderer at the middle tub, bathers behind the bath's far rim, attendant at the towels). Without a limit on depth the Dormitory's people went back to 66 to 72% down and 55 to 71% size; with it they stay in front. Asked about shrinking from the EMPTY room it guesses (Laundry 100, 70 and 50%); asked with the people in view, five times: Laundry, Bathhouse, Library and Dormitory 100%, Kitchen 70% (60, 65, 70, 75, 100). Open: no Infirmary picture exists yet.

**Round 22, numbered floor dots instead of coordinates** (point 2311): the designer saw the Librarian on the shelves. The paste was right to within 2%; dots drawn at round 21's points showed the points themselves on a shelf (Library), a tub, a stool and a table (Laundry), and round 21's own check had missed it. Now Haiku picks among dots it first called open floor: 8 of 33 in the Library, 12 in the Laundry, 24 in the Kitchen, 18 of 32 in the Bathhouse, 33 of 33 in the Dormitory. A close-up of the empty room under each of the 18 people: open floor for all. Sizes with the sprites in view: everyone at full size in all five rooms (the Kitchen read 100% three times, against 70% in round 21, where the people stood elsewhere). Haiku shrank the Dormitory's Maid to 85% at the same depth as the others; code now allows that only farther back.

**Round 23, pointing on a numbered grid** (point 2315; `point.py`): the effect scan's way. First answers, last runs: 4 of 25 points on a thing (three in the Library, one in the Laundry), one too far down, one too close; all put right by sending them back (tries: Kitchen 1, Laundry, Bathhouse and Dormitory 2, Library 4; one spare point in the Library still close to the Visitor). Two things pointing alone could not do: the floor behind the bath (it pointed at the wall five times, until it got the room without the bath) and the Library's narrow floor (it kept returning to the shelves until it was given the floor dots). The close-up was tried first on round 21's points: it names the bookshelf, and calls the Laundry's three floor, so round 22's "tub, stool and table" came from the big dots, not the points. Everyone at full size.

**Round 24, the Library again, feet close to the bottom** (point 2317): the blank screen's five at 92% down; three rooms with the gallery (c1 to c3), then two with one storey (d1, d2). All five got every feet point right at the first try, at 92%, since open floor crosses the whole front. Haiku's opinion on giants is no use (it passed the old Library), so `scalecheck.py` has it measure the nearest bookcase on the grid: c1 to c3 0.9, 0.8, 0.8 of a person tall, the old one 1.3, d1 1.6 or more (runs out of the picture), d2 1.2. d1 and d2 wait on the designer. The other four rooms keep round 23's points (feet at 80 to 89% down).

**Round 25, Tavern, Torture Chamber, Handlers' Hall** (point 2322): the designer took Library d2. Torture Chamber IV and Handlers' Hall III: one drawing each, all ten feet points right at the first try, everyone at full size, no ceiling, no gore. The Tavern took four drawings: "a low taproom", then "high walls", then "that wall alone fills the top edge" all came back with ceiling beams; "a back wall stacked with huge casks, row over row, to the very top edge" did not. Its counter was lifted twice (the first lift took the arch and the hanging hams too). Haiku shrank the barkeep to 80% because the counter hides him; he now keeps full size and shows from the chest up.

**Round 26, a mood for each room** (point 2328; `mood.py`): the designer found the Tavern, Torture Chamber and Handlers' Hall nothing like what they are. Six drawings, each room with the fort picture as a source of stone and timber only (f1) and without it (f2). Haiku, not told what they are, with fright 0 to 10: Torture Chamber 6 before, 8 and 8; Handlers' Hall 4 before, 6 and 5; Tavern cosy 8 before, 7 and 8 empty, 9 and 9 with its people. f1 brought ceiling beams back in both dungeons, f2 in none, so f2 is shown there; both Taverns are shown. Torturers recast to grim work poses (an axe thumped down, a raised crop, a catch-pole, a whisper, a club), since the first cast had a honey cake and a hug. Windows darkened to the mood, people tinted to the room's light.

**Round 27, clearly lit, with background people** (point 2333; `mood.py` g versions and hand-made variants after them; `light.py` measures). Round 26's Torture Chamber was 14% light and 66% nearly black; now 32% and 22%, the Tavern 24% then 38%, the Handlers' Hall 15% then 40% (Kitchen 42%, Library 45%). Fright by Haiku, empty: Torture Chamber 7, Handlers' Hall 7. What the drawings taught: "stained" walls bring blood; "snug" and "many candles" bring ceiling beams to the Tavern (gone without them, 1 of 3 fully, one 3%, one 13%); the Tavern wants the fort picture, the dungeons do not; a pit of coals takes the front floor, a furnace at the back leaves it; "a few captives" came with one that could pass for young, so four are named by age and build, and all read as adults. Shown: tavern-T3m1, handlers-hall-T3j2, torture-chamber-T4n2.

**Round 28, a believable Tavern, background people in public places only** (point 2336): the Handlers' Hall back to its empty cells (T3g2). The Tavern without the keg wall: three back walls (plaster with trophies; a staircase; a hearth between windows) all came with ceiling beams, 8 to 13% of the height. With "its top edge cuts straight through the chimney, the windows and the plaster of the back wall": q1, a measure picture with a bare wall to its top edge, no ceiling, only a flat timber along the wall, taken; q2, the plain measure, a blank white strip on top; q3 a stray band. Wide sprites now move in from the edge until whole (a handler was cut off).

**Accepted** (point 2337): the Tavern (T3q1), the Torture Chamber (T4n2, the best of the three) and the Handlers' Hall (T3g2, empty cells); the silhouettes in the work poses stay. Copied with the Library (d2) to `docs/img/concept-art/rooms/`.

Room art stops here until the buildings' concepts and names are designed (point 2253).

## Verdict

Open.
