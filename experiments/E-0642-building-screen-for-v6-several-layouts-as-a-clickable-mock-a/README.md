---
id: E-0642
title: Building screen for v6: several layouts as a clickable mock, a production building with its tiles and a general one
date: 2026-12-23
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: "How should v6's building screen be laid out, for a production building with its tiles and for a general one?"
verdict: "The room in close-up with its crew and cards, toggles at the top left, one tabbed panel at the right; production tiles are little places of work in v5's plain grid, and every other kind of building keeps the same frame with its own panel. All fifteen screens accepted (pt 2210)."
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The player spends a lot of time on the building screen (D-1103 point 2149), above all the production building's with its choosable tiles. Which layout reads best and is quickest to use, from a week 2 farm (one worker, two tiles) to a late smithy (six workers, 36 tiles, ten goods)? The designer, on starting it (2026-12-23): "ok building screen next. go ahead and create several mocks / images".

## Setup

A clickable mock, `mock/` (`build-img.py` makes `pics.js`; `shot.cjs <out> AB` and `CD` side by side take the pictures and check that nothing clips or overlaps). The content is v5's (`Building.tsx`, `Tiles.tsx`, `JobSlots.tsx`): the workers with their skill level and work, work × effectiveness, the tiles (their good, how much is worked, who works there, a missing input, a level too low), buying a tile, the goods with stock and the week's change, the inputs, the toggles with their steps, Auto with its checks, lower limits and priorities, the upgrades in the building (pt 1445), the step to the next building. Tiles are still bought (pt 2165). Yields, inputs, gates, work by level, tile prices and upgrade prices are the engine's (dumped from v5); stocks, flows and people are made up. The room pictures are the accepted concepts, the fort is `fort-4-one-row.jpg`.

Five buildings: the farm in week 2 and week 25, a week 80 smithy, a tavern (Morale), a museum (Prestige). Four layouts:

1. **In the room:** the room picture fills the screen, the crew along its front, tiles and goods on one panel; the upgrades on the panel's second tab.
2. **Over the fort:** a window on the fort screen; the unit cards below it sort by the building's skill and a press puts one to work.
3. **A shelf per good:** no painting: each good is a row with its inputs, − and + for its tiles, what it makes and its stock; a locked good is a shelf with its price.
4. **The big field:** the tiles are the screen, the goods a hand of cards to lay on them.

Page: https://claude.ai/artifact/NbPG2x5Vwpq4koMXVjFXqn (slug `aedceaf2-4647-41a6-9940-76ed8a70db15`).

**Round 1 checked** (code and Haiku): fixed prices running into the bonus on the upgrade board, the fort's labels showing through the window, a covered word on a toggle, half-empty museum and tavern screens. Waits for the designer's pick; Claude leans to 3 for production (goods, tiles and stock on one line, still readable at 36 tiles).

**The designer on round 1** (points 2174, 2175): "in general it looks good. however, missing a lot of features such as work calculation, upgrades, tier numbers. its fine if you want to separate or make them something that is clickable but it should be there" / "also i suggest you also conceptualize how the tiles is formed to make it fun" / "remember v5 tiles are prototypes".

## Round 2: the missing features, and four ideas for the tiles

**Added to every layout,** after going through v5's `Building.tsx` and `Tiles.tsx` again:
- the work calculation, behind the work figure ("12 × 1.7 = 20"): each worker's work and trait, each part of the effectiveness, then the goods made (or the Morale, or the Prestige);
- tier numbers: beside the building's name, on goods, over the upgrade columns;
- an Upgrades button or tab with words and the count that can be bought; on hover what an upgrade does to the output and the goods it takes; gold levels at T4; Prestige held here, an owned upgrade switched off with a press;
- Auto's own panel (what it makes, never below, stop at, priority), out of the goods rows;
- buying a worker's place; what a thing is, on hover (a good's stock, weeks left, made and used here, inputs, level needed; a tile; a worker; a switch).

Left out: the AI's theme text, and the special buildings' own parts (War Room, Inn, Embassy, Training Pit, Warehouse, Arsenal, Reliquary).

**The tiles.** Ruled before: no bonuses for what stands next to what ("meh adjacency wasnt fun in loop hero"), seeing the place grow is the fun (D-0291), tiles are bought (pt 2165). Games looked at: Townscaper and Dorfromantik (placed pieces join up into something bigger; no score needed; the act done most must feel good), Manor Lords (fields drawn in any shape), Stardew Valley (growth is seen, not read), Triple Town (alike pieces become one bigger), Two Point Hospital (a room's worth from size turns into spamming items). Shallow: search summaries only, no source on the prototypes' own question of growing tiles in a management game. Four ideas, playable on the farm and the smithy (`mock/tiles.js`), none adding a number except W:
- **J, land that joins up:** hexes; the same good side by side is one field with one fence, and gets a haystack, a scarecrow, a windmill as it grows (the smithy: crates, a crane, a furnace); a new tile is a wild plot the player picks to clear.
- **W, a plot for each worker:** each has a row as long as their work, half a tile more a level. It changes a rule: tiles come with people, nothing is bought.
- **M, four make a big one:** four alike become one big tile, sixteen one giant, so 36 tiles read as a few things.
- **Q, land in odd pieces:** each purchase is one of three pieces of one to four tiles with a landmark (a well, an oak, stones, a pond, beehives), turned and placed by the player.

**Round 2 checked.** `shot.cjs` runs the layouts, popups and tile ideas (nothing cut or overlapping, no page errors, apart from a worker's "away" label counted 5 px over its box and layout B's upgrades popup, where the check counts the window behind it). It also recounts each building's calculation: work, goods, Morale and Prestige agree. Fixed on the way: the museum's Prestige (27 shown, 192 by its own steps), the yield's parts shown in the calculation, props appear from smaller fields, a second farm at week 80 so the ideas can be seen on a big farm.

**The designer on round 2** (point 2177): "the current way of doing tiles is better i think. just need presentational things to make it look nice, concept art in another word. ok i think i want you to concept art just that first, without most of the ui element. for produciton, in the room is best." So v5's plain grid of bought, painted squares stays, the four tile ideas are set aside, and production buildings use layout 1, In the room.

## Round 3: the look of the tiles in the room, drawn

Eight pictures: four ways to show the same twelve squares (four across, three deep), each for the farm and the smithy, no interface. The same content in all four: three pairs or so of the same good, one empty square, one not yet bought, four workers each in a square. `compose.py` writes the prompts, `draw3.sh` draws them (Codex subscription, no reference picture, art.md section 3).
1. **Set in the floor:** stone-edged beds or work bays in the room's floor, seen from high at the front.
2. **Little models on steps:** each square a chunky box with a small scene, standing on three stone steps.
3. **Framed on the wall:** a carved lattice seen straight on, each opening a window into its scene.
4. **Open cells:** three terraces or galleries, cut away like a doll house, a worker in each cell.

**Drawn** (2 min 35 s for the eight, four at a time). Haiku on 2x crops: all eight hold the twelve squares with the prompt's contents in order, same goods alike, the empty and the wild square clear, four workers each in their own square, no lettering. Way by way: 1 the room shows clearly around the grid, the front row a little larger; 2 each square a model of its own, the steps cover most of the room and the smithy's boxes are dark; 3 the clearest grid, the room only at the margins, "reads more as a picture gallery"; 4 the most room-like, but its cells are arched, not square, and the stairs and waterfalls clutter. In `1-floor-farm` the elf woman could read young, so she was drawn again as a grown woman (`1-floor-farm-b`).

**The designer on round 3** (points 2180, 2181): "framed on the wall is terrible. hmm actually i think probably best if you can make it into something where we can put the work sprite in it? (1) is definitely not great because it DOESNT look like a farm." Then: "after looking more, (1) might be ok. 3 and 4 are bad and not suitable for our purpose."

## Round 4: tiles as stages for the work sprites

`compose4.py`: three ways, farm and smithy, drawn with nobody in them. Every tile has its good along the back and clear ground in front, seen from the front and a little above, like the Hold's rooms; the farm is open country with a barn and a windmill. The page then stands v5's own work sprites (two frames, moving) in the tiles; a click puts one in or takes it out. 5 fields or bays in rows on the ground (look 1's idea, on a real farm); 6 three terraces or stepped floors; 7 thick blocks of land or floor.

**Any number of plots (point 2182: "also this can be like 50 tiles right?").** v5 has no cap on tiles, so a painting of twelve is no answer. `compose-kit.py` asks for an empty backdrop and a sheet of eight cut-out plots per building (transparent background), `mock/build-kit.py` cuts them, and the page lays them out by code at 12, 24 and 50 tiles with 4, 6 and 6 or 7 workers; a click on a plot changes its good. At 50 a plot is 122 px (smithy 119) on the 1600 px screen and a worker 178 px, taller than its plot. The farm's plots fade into the grass at their edges; the smithy's keep their iron rim. The steel furnace was drawn again in white brick and blue flame, too close to the iron one at 50.

**Checked.** Page clicks and counts by `mock/look-shot.cjs`, no errors. Found on the way: a dark box behind every worker, a class name (`fb`) already used by an old button; Haiku saw it twice before the pixels were measured. Three farm sprites that could read young were taken out (easterner woman thrall, easterner man thrall and elf man, all Nature); they are v5's own, for the designer to judge.

**The designer on round 4** (point 2185): "ok i think i "set in the floor" style, but with "any number of plots". the merc should shrink appopriately. draw it so that the merc is working on the BOTTOM LEFT of it -- making it like fields in row where the entire bottom part is nothing is really werid".

## Round 5: beds set in the ground, any number, the worker in the bottom left corner

`compose-kit2.py`, drawn with look 1's picture attached for its finish: a garden floor and a smithy floor with nothing on them, and eight beds (platforms) a building, each with its good filling all of it but a clear corner at the bottom left. `mock/build-kit.py` cuts each bed by its own outline (the farm sheet's beds stand unevenly, with a white haze between them, trimmed by code). The page lays out 1 to 60 of them, picks the columns that make a bed largest, and sizes each worker to the bed: half its height, feet inside the kerb.

**The designer on round 5** (point 2188): "looks pretty good. please try like in buildings where we have LAYER, so a layer in front, then worker behind it, then more stuff behind the worker. and incraese the quality of the image pls".

## Round 6: each bed in layers, drawn large

- **Layers:** the bed with its good; the worker; a low piece of the same good in front of the feet (`kit3-front-*`: cabbages and carrots, a wheat sheaf, an apple basket, iron bars, a toolbox), at most 11.5% of the bed high, so it hides feet and shins only (round 6's first try hid some to the thigh). In a farm bed with nobody, a second row of it fills the corner.
- **Quality:** every bed drawn alone at 1254 px from its round 5 cut-out as the reference (`compose-kit3.py`, `draw-sq.sh`), against about 360 px before. The backdrops were drawn again too, but the tool gives 1672 x 941 at most, so they are enlarged to 1920 by code. The page holds each piece in two sizes, shrunk and sharpened by code, since the browser shrinks them badly. Edge strength on the same crop, round 5 to round 6: farm at 50 beds 43.7 to 57.5, at 12 36.2 to 50.9; smithy 35.8 to 43.2 and 26.6 to 34.6.

**The designer on round 6** (point 2192): "anyways i think overall this seems to work. but the proportion is whack. i think you should enlarge the worker by a lot, OR, make the workplaces scale better? they look like ants now. especialy the smithy ones" / "remove the foreground thing, doesnt work".

## Round 7: workers near a bed's height, no layer in front

The front pieces are gone. Every worker is drawn at one scale (before, each was fitted into the corner, so wide sprites shrank most); a standing worker is 0.9 of a bed, from about 0.4. Buttons try 0.7, 0.9 and 1.1. Haiku by eye at 24 beds: at 0.9 a worker is about 1.2 furnaces and the wheat 1.1 workers, anvil at 40% of a worker, the cabbages still too large (a third of a worker); at 1.1 workers reach over the next bed. At 0.7 the smithy looks most natural to it, the farm at 0.9.

**The designer on round 7** (point 2194): "oka fter trying all these, i think im in favor of just your first draft, the one where we are hsown closeup of the farm, then just decorative tile ICONS on the right. none of these looks good".

## Round 8: the first draft again, with its own art

- The page opens on layout 1, "In the room", with round 2's features. The other layouts and the dropped tiles (rounds 3 to 7) are in the page's last row.
- **Rooms:** farm and smithy drawn in close-up with the crew of the mock at work (`compose-room.py`, `prompts/r8-room-*.txt`; references: an accepted room for the finish, the crew's work sprites for the people). People stand clear of the panels: nobody in the right third, the bottom fifth bare.
- **Tile icons:** one bold object per square, each with its own ground colour (`prompts/r8-icons-*.txt`), cut by `mock/build-img.py`; no worker's sprite on a tile (the first draft's small face badges of who works it stay) and no separate good badge.
- Haiku on the first drawing: both rooms attractive and right for their people, no face behind a panel (the smithy's crew bar covers two workers' legs). The farm's Ama could read as a child, so she is drawn again as a woman of about 45 (`r8-room-farm-b`); the chains icon looked like the cage at 69 px, so it is drawn again on plum (`r8-icon-chains`). Second look: Ama reads 40 to 45, all eight people are adults, chains and cage told apart. The redraw also changed small things on the shed wall (a sickle, the onions).

**The designer on round 8** (point 2195): "yup good, but instead of icons on the right, can you try asking them to make it like a workable tile, like in v5. its cuter. for example, for farm, theyre fields. for smithy, theyre workstations".

## Round 9: each tile a little place of work

v5's tile recipe (E-0597: a patch of the building's own ground seen from above, one field or station filling it) drawn for v6 with v5's own tiles attached for the look: `compose-tiles.py`, four to a sheet, 600 px a tile against v5's 325. v5's badge of the good is back in the corner. Haiku: fields and stations read as such, nothing cut off or broken, no people; the farm's are denser and a little less toy-like than v5's; the smithy mixes straight-down benches with slightly tilted furnaces and the armour stand, as v5's does.

**The designer on round 9** (point 2196): "theyre cut. i think the efaces on the farm isnt necessary, isnce the mercs working are now in the background yea?" / "instead should just have indicator like in v5 on how much / which tiles are being worked / at rest". Done in the mock: no faces; v5's fill bar, the unworked part shaded with its percentage, a "Zz" badge on a tile at rest, the rim green, gold, grey or red by state (Haiku: every state read right at 128 and 69 px).

## Round 10: the final drawing

`compose-final.py` (`prompts/r10-*.txt`): the mock's screenshot as the first reference, the accepted fort screen as the second for the finish.
- Farm drawn twice, both right in every number; `r10-farm-2` kept the goods' tier numbers and is the one shown. The smithy's first drawing matched too, but Dagny looked younger than the mockup's, her boots touched the tray, Zorai's horns were cut on his card, two goods icons and the 15% tile's bar were wrong: `r10-smithy-b` edits those only, all right on the check except the boots, still at the tray's edge.
- Shown under "Drawn" on the page (`mock/build-final.py r10-farm-2 r10-smithy-b`). Waits for the designer.

**The designer on round 10** (point 2198): "looks fine except each workplace can only have at most 5 workesr. for the drawn, do give it the other concept arts so the ui style etc fits." / "also should have concept art for when the upgrades are clicked".

## Round 11: five workers, the finished screens' interface style, the upgrades open

- The mock stops at five places; the smithy lost Kesh in the crew and in its room (`r11-room-smithy`, the others moved up clear of the tray).
- `compose-final2.py`: the mock's screenshot decides what stands where; the fort, assignment, end-of-week and quest board pictures are attached for the interface style, which the prompt names part by part (from a side-by-side reading: round 10's lit tab was a gold fill, theirs glows round a dark plate; its rims thinner; its smithy names in capitals).
- `r11-farm`, `r11-farm-ups`, `r11-smithy`, one drawing each. Haiku: every number and name right; the three match each other and pass as the same game; all adults; the smithy's feet well clear of the tray. Off: one more empty tile place in the smithy than in the mock (the prompt's miscount), and the "T4" mark beside the farm's five gold plates is missing in the upgrades picture.
- Shown under "Drawn" and "Drawn, upgrades open". Waits for the designer.

**Round 11 accepted** (point 2201): `screens/building-1-farm.jpg`, `building-2-farm-upgrades.jpg`, `building-3-smithy.jpg`. "looks good. pls add one sample of buildings from each category. in particular: prestige building, morale building, no worker building like warehouse, broker hall, war room, torture chamber, dormitory, prison, embassy, training pit, gate" / "i think you should pick like 3-4 first" / "whose ui is represenative of the rest, e.g,. no tiles, etc".

## Round 12: the buildings without tiles, mocked first

Four stand for the rest (*Claude's* pick): the Tavern (one worker and switches: museum, torture chamber), the Warehouse (no worker: war room, gate), the Broker's Hall (a queue of people: training pit), the Dormitory (a grid of rooms: prison); the Embassy works like the farm, a tile a faction. `mock/rooms.js`, in layout 1, with v5's contents: the Warehouse's decay rates and combinator; the Hall's training queue in its order with weeks worked out from the Handlers' work, marks, two side quests; the Dormitory's rooms with morale, level-up mark and relic, its furnishings on a second tab. Rooms are the accepted Hold ones.

**The designer on round 12** (point 2202): "dormitory is a morale building, so just make it mimic tavern. the rooms should be a third tab, the main purpose is the comforts not rooms. for rooms, pls design / propose what the card background should be, i..,e as you have here or unique images? museum having it shows the toggles is not good because its incosistent with how other place their toggles on the top left. just put the prestige amount or something there."

## Round 13: the Dormitory like the Tavern, the Museum's Prestige, room cards proposed

- Dormitory: Comforts (the Tavern's grid), Upgrades, Rooms. Museum: toggles at the top left as everywhere; at the right its Prestige in big, the work behind it, each part of its effectiveness as a bar, the relics it shows.
- Room cards, three to switch between on the page: the same picture for all; six rooms a tier, each room keeping its own (`r13-beds-tier`); the merc's own room by best skill (`r13-beds-skill`); each with the merc standing in it (the leisure sprite) or as a face. *Claude's proposal:* six a tier, the merc standing: varied, the tier shows, 24 pictures in all; by skill needs 21 and hides the tier, and its walls get busy behind the figure. A picture for each merc would need a drawing at every hire.

**The designer on round 13** (point 2203): "ok actually the prestige building should also detail its unique bonus there and how much its value is".

Round 14: the unique bonus has its own gold-framed box: what it counts with a gauge to its full (41 of 200 relic stars), what it adds now (+6.1% Effectiveness, of +30% at the most) and what that is worth in Prestige; the relics counted stand under it. The other parts show their Prestige too, so the list adds up to the total. The mock's old curve was invented; it now uses v5's rule (`base/bonus.ts`). The other nine Prestige buildings take the same box with their own count.

**The designer** (point 2204): "lets just have mercs with their own rooms, the room is per combination of (race, gender). same for thrall cells." / "go ahead and demo the prison".

## Round 15: a room and a cell for every race and gender, and the Prison

- `compose-own.py` writes six sheets of six: 18 rooms (`r14-room-a..c`) and 18 cells (`r14-cell-a..c`), each in the dress culture of its people (unit-art.md section 9), man and woman of one people sharing walls and differing in their things. The page's "All rooms and cells" shows the 36 on one sheet. The room does not change with the Dormitory's tier (*Claude's* reading: one picture a race and gender).
- The Prison as in v5: no worker, nothing used up. Cells on the first tab, a thrall standing in each with level, Terror bar and relic; under them the pens, the captives with stars and their training so far, the same six the Broker's Hall trains; upgrades are the tiers, five more cells each.

**The designer on round 15** (point 2205): "ok these concept arts seems fine. finish with the rest of the rooms. BUT, that [T2] word is really werid, pls suggest several options".

## Round 16: the last five buildings, and the tier's mark

- Torture Chamber: Control against the thralls' Defiance, what makes the Control, each thrall's share (v5's `defiance` by level, Control = work × 4). Training Pit: two lessons (a skill taught; a captive made a thrall or a merc) and who could be next. Embassy: nine factions, each a card with its people's room, favour to its next step, tiles assigned, the week's change (v5's `decayCurve`). War Room: difficulties open, each reward's odds with ▲ one / ▼ one (×6, ×0.2 as at T3; the base odds are sample numbers). Gate: its four steps with their Prestige (10, 20, 70, 230), no Upgrades tab.
- `r16-room-warroom` drawn, as the Hold had no accepted War Room.
- "T2" broke ui-language.md's own rule (never "Tier N" or "T1"). Five marks to switch between: a numeral on a banner, dots (the rule's Pips), chevrons, a growing house, a metal shield. Haiku reads the banner best at a glance, the shield second (colour only), chevrons and dots last. *Claude's proposal:* the banner. The three accepted drawings carry "T3"/"T4" and are redrawn with the mark picked.

**The designer on round 16** (point 2207): "all good ecept consulate and war room. consulate: pls propose several tile options, bedroom looks weird. war room: pls check v5 about its functionality, yours is completely made up".

## Round 17: the War Room as v5 has it, the Embassy's tiles

- **War Room.** Round 16's screen was wrong: the reward odds were invented, only one lean could be set, and the quests dealt could not be picked. v5 (`quest/board.ts`, `quest/index.ts`, `web/screens/Building.tsx`) has three controls, now on the mock: *Quests dealt*, one of seven mixes (EEEE, EEEM, EEMM, EEMH, EMMH, EMMH + nightmare, EMHH + nightmare; points 1244, 1839), locked ones naming their upgrade; *Hunt for*, any of gold, recruits, captives, relics, goods (×6 at T3); *Do not drop*, one kind, never gold (80% less likely). v5 shows no odds, so none are shown.
- **Embassy.** v5's is a tile grid like the farm's, a tile lobbying one faction (points 351, 1103, 1127); round 16's cards had dropped it. Back on the farm's layout, with a favour row a faction and the picked faction's steps. Four ideas for the tile (`compose-embassy.py`, `r17-emb-*`): a meeting table with the people's gifts, a little house in their style, an envoy's writing desk, a wagon of gifts.
- Lesson: read the building's own screen file in v5 before mocking it, not only its ledger row and params.

**The designer on round 17** (point 2208): "banner looks best. rmb to color code it though by its tier. consulate: meeting table is not good because its annoying to tell at a glance. wagon of gifts seems to be the best idea, basically assormemnt of things you send to them. lets do this concept, i think ditch the table".

## Round 18: every building drawn

The banner numeral takes the star tiers' colours (I bronze, II green, III blue, IV purple), and stands in ui-language.md; the Embassy's tiles are the wagons. `compose-final3.py`, `draw18.sh`: twelve new drawings from the mock's screenshots with the accepted farm as the sister screen, and the three accepted ones edited so only the tier's mark changes.

**Drawn and checked** (Haiku against the mockups, doubtful claims looked at twice). The three edits had changed more than the mark (the smithy lost its skill requirements), so only the marks were pasted onto the accepted pictures (`merge-marks.py`, boxes measured from where the two differ). First draws turned people into others: Fenn a human, Rakh and Jaro wolves, Kell another man, Nahir missing from his room. Redrawn with the people's real portraits as the last reference and each one's kind named (`compose-fix18.py`): all right. The War Room's crossed-out goods pasted from an edit. Left: Bjarn's stars are 5 for 4 in the Broker's Hall and Prison, Tarek's 3 for 4 in the Hall; Bjarn looks like a woman among the Prison's pens.

Lesson: a screen with named people needs their portraits attached and their kind said in words; a mockup's 60-pixel face is not enough.

**Accepted** (point 2210): "looks good. save and record, they are going to be the acepted concept arts". The fifteen screens and the six sheets of rooms and cells are in `docs/img/concept-art/screens/`; what they settle and their small slips stand in [concept-art.md](../../docs/design/concept-art.md) section 5.
