---
id: E-0659
title: Six tiers: how the fort and a room look from tier 1 to tier 6
date: 2026-12-25
status: done
type: lab
question: What do tiers 1 to 6 look like, on the whole fort and in a room, so that each step reads as better and the place stays the same?
verdict: Upgrading one picture through the tiers was rejected (all the same); each tier is drawn on its own, with one line for the kind of place it is; waits for the designer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2348): v6 has six tiers, and their look comes before the tier names. Tiers 1 to 4 of the whole fort are accepted (pt 1864), the foyer in all six (pt 2298). Open: the fort at 5 and 6, and whether one room can climb all six and stay itself, a warm public room and a frightening one.

## Setup

`six.py` writes the prompts and `jobs.txt`; `draw.sh <id> <refs>` draws (Codex subscription). Every picture is drawn from its accepted one as the anchor: the Tavern from tier 3 (E-0651 T3q1), the Torture Chamber from tier 4 (T4n2), the fort from tier 4 (E-0605, mixed company); the tier's materials from the fort picture (1 to 4) or the foyer (5, 6). The ladder of materials is the accepted one: logs; timber and plaster; stone; carved stone, dark wood and gold; white marble and gold; dark enchanted marble, silver and pale-blue light. The Torture Chamber has its own underground version of it (*Claude's*): earth; brick; stone; accepted; black marble and brass; enchanted dark marble with blue fire.

## Result

Pictures: `samples/` (`fort`, `tavern`, `torture`, T1 to T6; accepted ones: fort 1 to 4, Tavern 3, Torture Chamber 4), on the page's Six tiers tab (https://claude.ai/artifact/PKphysBF8zMGtkn2DPH1HQ). 21 drawings, 12 of them used, none refused; read by Haiku.

- **Same place in every tier:** yes, all three. Drawing each tier from the accepted picture keeps the layout.
- **Round 1, material only:** "recolors of one template", 6 of 10 distinct. Tier 6 came out gloomy: the Tavern 33% light, 36% colour; the fort cold grey, poorer than tier 5.
- **Round 2** (`b`, `c`): tier 1 lacks things (a bar of planks on barrels), 5 and 6 add one (a wine fountain; floating tankards, a dragon in the fire), tier 6 is told to be joyful. The Tavern 6 then 41% light, "the grandest", not gloomy; the fort 6 green marble, silver, floating crystals.
- **Distinct:** Tavern 6, Torture Chamber 7, fort 6 of 10.
- **Weak steps left, both at accepted pictures:** Tavern 2 to 3 (3 is the plainest; a full-stone 3, `T3c`, fits worse and has beams) and Torture Chamber 3 to 4 (the cracked, rusted 4 reads as decay beside a clean 3). Fort 3 to 4 is the weakest there.
- **Traps:** log props below ground bring a roof of logs ("its top edge cuts straight through the earth wall" cured it).
- Haiku found one torturer's sprite (the kneeling dark silhouette under a hand) could be read as sexual; the page shows the rooms empty. For the designer.

**The designer's verdict on rounds 1 and 2 (pt 2354): rejected.** "it looks absoolutely the same now just difefernt seatings etc." Haiku's "same place in every tier: yes" was the fault, not the success.

**Round 3** (`free.py`, `prompts/free/`): each tier from its own short prompt, no picture attached but a measure (a bare wall and floor with five of our people), "invent the room yourself". New rooms, but the tool fell back to one layout: something left, fire in the middle, something right. Different by Haiku: Torture Chambers 4 of 10, Taverns 6.

**Round 4:** one line a tier for the KIND of place (alehouse on two floors, garden pavilion; cave, kiln cellar, drowned cistern, theatre, island before a chasm), everything else left open. Haiku 5 to 6, but each now has a centrepiece of its own. The fort at 5 and 6 from words alone (`freefort.py`): 7.

**People:** Haiku placed three in each room, one room at a time (`place.py`; E-0651's numbered dots). The torturers' work poses hold kneeling silhouettes that Haiku reads as sexual, one as a child: the page shows them standing instead (`stand.py`). **For the designer: those silhouettes should be redrawn or dropped.**

**Used** (`samples/`, empty rooms; `raw/page/` with people): Tavern 1, 2b, accepted 3, 4, 5b, 6; Torture Chamber 1b, 2b, 3b, accepted 4, 5b, 6b; fort accepted 1 to 4, free 5 and 6.

**Stopped by the usage limit** of the Codex subscription (until 2026-12-30 16:20). The prompts are ready, `jobs5.txt`: ceilings to paint out of Tavern 2, Torture Chamber 1, 2, 3 (cropping does not cure them); another Tavern 4 (now close to 5, both with a raised bar in the middle); `free/fort-T5b`, `fort-T6b` (6 has a healer with a red cross on the arm).

**Round 6, the whole fort by building material** (pt 2357; `matfort.py`, `prompts/mat/`, `api.py`: paid Sunburst 2.6 medium, 12 pictures, $0.68). The designer on round 5: 1 and 2 too similar, 3 and 4 kinda similar, basements of 5 and 6 like the earlier ones, uppers of 5 and 6 great. Each tier now takes the materials the game builds with there (balance.md R122) and an underground of its own, 7 to 15 rooms.
- First draw: materials distinct, but Haiku gave 6 of 10 above ground: 3 and 4 were both an upright front with the gate in the middle. **An outline of its own for each** (a sprawling camp, a long saw-tooth works, a climb to one glass tower, a galleon's stern) made it 8. Underground 7 both times; the closest pair is now 1 and 4 (both wood, a bath).
- Tiers 5 and 6: the accepted upper half (cut at the ground line, `raw/ref/upper-T5.png`, `-T6`) on a taller grey canvas, "paint the grey". Tier 5's first came back zoomed in without its gate; naming what stays (every wing, the gate, the sky at both sides) held it.
- Used: `T1b T2b T3b T4b T5c T6` (`samples/fort-T1..6.jpg`). Not final: drawn at High once accepted.

**Round 6 rejected** (pts 2361, 2363): tier 1 a camp and not a fort, roots as walls, tier 2 industrial and orange, tiers 3 and 4 not our game. Asking for "an outline of its own" had thrown away the accepted layout.

**Round 7, the game's layout at High** (`game.py`, `prompts/game/`; 13 pictures, $0.87): the accepted E-0605 brief (five columns of room bays in straight storeys, corridors, stairs, uneven roofs), only materials, colours, roofs, rooms and floor counts by tier; basements built like the rooms above. Tiers 5 and 6: accepted upper half kept, three basement storeys painted under it.
- Tier 2's first came out half-timbered and like tier 1; "every outer wall, pier, arch and tower is brick, no plaster outside" with two round towers fixed it. Tier 4's first fell into five towers: "wall to wall as one broad, unbroken building".
- Two figures corrected by an edit of the same picture (a walker who read as a child, a topless bather).
- High costs only about a fifth more than Medium here ($0.063 against $0.050): the brief, more than the setting, made the difference (*Claude's* reading; not tested with one brief at both).
- Haiku: 8 of 10 different; alike 1-2 4, 3-4 5, 5-6 6; floors above/below 3/2, 4/2, 4/3, 5/3, 4/3, 4/3; basements of 3 and 4 the closest.
- Used: `game/fort-T1 T2e T3e T4b T5 T6` (`samples/fort-T1..6.jpg`).

**Round 7's undergrounds rejected** (pt 2368): they looked like more floors of the same building. The design was then agreed in words (pt 2375).

**Round 8, dug cellars** (`cellar.py`, `cut.py`, `ruler.py`, `prompts/cellar/`; 12 pictures at High, $0.98).
- One call for both halves kept them alike (Haiku, difference of cellar and building: tiers 1 to 4 got 5, 4, 6, 6 of 10). **Two steps work:** draw the fort, cut it at the ground line (Haiku reads it off ruler lines), paint only the cellar on flat grey under it: 8, 8, 9, 9; tiers 5 and 6 (done so from the start) 9 and 8. On a small sheet of all six, asked side by side, Haiku was harder: 2, 3, 5, 8, 6, 5.
- **In a cut-open fort the rooms' back walls and the walkways are most of the picture:** tier 2 stayed wooden until the inside was named too (brick and stone back walls, stone floors and walkways, wood only for furniture and balconies); then its materials were 3 of 10 alike with tier 1.
- A throne brings curtains with it: the wall behind the seat had to be named (carved hardwood and a flat tapestry).
- Used: `cellar/fort-T1u T2u T3u T4u T5 T6`.

**Round 9** (tiers 5, 6 and 3's cellar accepted, pt 2380; tier 4 rejected as wood after stone; `boxes.py`, 9 pictures, $0.75).
- **Rooms that run together:** describing thick walls failed (Haiku 3 of 10 apart). Drawing them in worked: `boxes.py` lays the cellar's plan under the kept upper half, solid earth with one grey box a room, "each box is one closed room". It took a log frame round each box, earth darker than the rooms, and walls 150 px wide: 9 of 10.
- **Tier 2 above:** "three rows of brick at the foot" vanished behind railings and jumped to pillars and arches. The lower third of every wall, stone above, brick nowhere else, as an edit of its own picture (`T2g`): 10 of 12 rooms.
- **Tier 2 below:** cream clay plaster in dark timber frames on a brick footing; alike with tier 1 5, with tier 3 4.
- Used: `cellar/fort-T1y T2y T3u T5 T6`; tier 4 open.

**Round 10** (tier 1 accepted; tier 2's brick-and-stone walls "really weird", its clay basement "terrible", pt 2382; 3 pictures, $0.25). Tier 2 is now one rough brown stone (edit of its own picture; `T2i`, the browner of two; the sandier one read as too orange) over tier 1's kind of cellar, boarded (`T2z`). Haiku: cellars 1-2 7 of 10 alike, 2-3 4; castle against cellar 8 different.

**Round 11** (pt 2385; 5 pictures, $0.40): tier 3 a new medieval castle of neat grey blocks (`T3a`), tier 4 the former tier 3 castle in white-ish brick with red carpets and tapestries (`T4a`, an edit), tier 5 with gold as its feature (`T5a`, an edit). `join.py` puts an accepted cellar under a new castle, one more edit draws the ground line and the stairs between them (`T3j`, `T4j`). Haiku: above ground 2-3 and 3-4 7 of 10 alike (3 and 4 both have blue roofs), 4-5 5, 5-6 4; about 60% of tier 5 reads as gold, "heavy". For the final drawing: one shield in tier 5 has a cross-like pattern.

**Round 12, the finals** (pt 2387; `final.py`, 11 pictures at 3072 wide, $1.51): each an edit of its own accepted picture, with more windows and a farm at the right end of the ground floor. Finals in `raw/pics/final/`: `T1`, `T2b`, `T3b`, `T4b`, `T5b`, `T6`. Tier 2 has red-brown clay roofs and a new basement of rough brown fieldstone and timber (`T2cellar`, painted over a drawn plan), then a correction that turned a flat black band and black gaps into grass and lit earth. Tiers 3 and 4 needed a second try: "the room is now the Farm" kept their garden until the brief said to take the garden out. Tier 4's frames and railings are hardwood; tier 5 has black granite on about 3% (Haiku) of a close-up. Haiku: farm in all six, 36 close-ups; one bare-chested cook in tier 5 clothed (`T5b`).

**Round 13, windows by room** (pt 2390; `windows.py`, 8 pictures, $1.08). "Nearly every room has one or two arched windows" had given one window repeated: Haiku 7-9 of 10 samey. Now a table of one window idea for each kind of room (garden: a whole glass wall; Alchemy Lab: a round porthole; Training Ground and Laundry: open at the back; Smithy, Warehouse: none), in the tier's own materials, as an edit of each final: 4-6 of 10, and nearly every window suits its room. Finals now: `T1w`, `T2w`, `T3x`, `T4x`, `T5w`, `T6w` (the two `x` correct small details of people and a wall ornament).

**Round 14, the farm above the ground** (pt 2392; `farmup.py`, `place_check.py`, 4 pictures, $0.52). "The room at the right end of the ground floor" had come out one floor too low, in the first basement, at tiers 1, 4, 5 and 6, and tier 1 had basement windows. My checks had asked "is there a farm at the right end?", never on which floor. Fixed by pasting: the old basement back, the farm moved up onto the Gate's floor, then one edit to draw the seams. Haiku over a percent grid: one farm in each fort, on the Gate's floor; the underground halves on their own: no window, daylight or field. Finals: `T1u`, `T2w`, `T3x`, `T4u`, `T5u`, `T6u`.

**Round 15, tier 6 redesigned** (pt 2396; `legend.py`, 3 pictures, $0.39). Tiers 1 to 5 accepted; tier 6 "not very majestic because of the walls looking weird". Haiku: rough tan blocks, plaster and wood beside glossy crystal; its green marble had been lost in the window edit of round 13. Three fresh drawings, one wall material throughout, columns of 3-4-5-4-3 storeys, a two-storey Throne Hall in the middle: A mithril, B emerald marble, C starstone. Haiku on majesty: old 7, A 8, B 6, C 9; farm on the Gate's floor and no basement daylight in all three.

**Round 16, emerald above and mithril below** (pt 2397; `legend.py`, 3 pictures, $0.39). `D` edits B: right materials everywhere, but riveted plates, "like a factory", majesty 6. `E` draws afresh: majesty 8, some rock and brick walls left. `F` edits E: engraved mithril, no rivets, green marble in nearly every room (Haiku still sees some stone in the Tavern and the Smithy). Haiku on F beside tier 5: 7 against 8. F and D are on the page.

**Round 17, from scratch, the material and not the design** (pt 2401; `scratch.py`, 6 pictures, $0.75). The backgrounds of round 16 were "really really bad": edits of older pictures, and briefs that dictated the walls ("huge slabs", "riveted plates"). No reference now and no word on how a wall is made. `a`-`c`, materials named once: walls natural 7-8 of 10 (round 16: 2), majesty 8-9, but basements mostly grey stone and brick, about 10% metal. `d`-`f`, materials said for every part: 60-75% green above, 40-75% silver-blue below, walls natural 6-8 and majesty 6-8 in the whole picture, 4-7 close up. On the page: `f`, `e`, `c`; `d` left out for a possible basement window, `a` for a bare torso in the Laundry.

**Round 18, tiers 1 to 5 from scratch too** (pt 2406; `scratch.py`, `takes.py`, 18 pictures, $2.24). The brief of tier 6's accepted picture for every tier: one sentence on the place, its materials named once, the rooms, nothing on how a wall is made, no reference. The first ten (`p`, `q`) came out in snow at every tier: a leftover winter line in the base brief; 1, 2, 4 and 5 were drawn again (`r`, `s`) in spring, summer, autumn and late spring, with the walls of 2 and 4 named as stone and brick. Haiku: walls and beauty 7-9 of 10 (the older versions 6-8), the new take better at every tier; farm on the Gate's floor and no basement daylight in all; all 108 close-ups clean. Neighbours alike: 1-2 8, 2-3 5, 3-4 7, 4-5 3, 5-6 5. Picks (second take): 1 `r` (`s`), 2 `s` (`r`), 3 `q` (`p`), 4 `s` (`r`), 5 `r` (`s`).

## Verdict

A fort's tier changes its materials, colours, roofs, rooms and number of floors, never the way the fort is built; its cellar is painted on its own, over a drawn plan of its rooms, in other materials. Single rooms are free drawings. A thing whose place matters is pasted there, not described, and checked by its floor on a grid. **Tier 6 accepted (pt 2405, `raw/pics/scratch/fort-T6c.png`); tiers 1 to 5 from scratch wait for the designer (pt 2406).** Their earlier versions, accepted in pt 2396, are kept: `T1u`, `T2w`, `T3x`, `T4u`, `T5u` in `raw/pics/final/`, small in `samples/before-scratch/`. The best brief is the short one: name the place, the material and the rooms, and let the model design. A legendary material works as an accent on pillars, arches and roofs; as the wall of every room it came out flat.
