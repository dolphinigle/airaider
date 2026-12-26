---
id: E-0687
title: "Jobs for v6, the Jobs layer over the fort and the Jobs screen (concept art)"
date: 2026-12-26
status: done
type: lab
question: What do handing out jobs over the fort and on a screen of its own look like in the v6 interface?
verdict: "Accepted: the Jobs screen (point 2854) and the Jobs layer over the fort (points 2861, 2864), playable and painted; the Toggles layer over the fort too (point 2870); nine pictures saved"
decisions: [D-1103]
commit:
---

## Question

The designer: "Next is jobs, which covers two places: job layer in fort, and the dedicated job screen. pls start with initial concept arts." and "do check v5 for features needed".

## Method

A playable mock from pictures that exist; nothing is drawn for it. `mock/fort.mjs` puts the fort together (E-0674's pieces, E-0648's rooms, 25 of them, people at work), `mock/people.py` makes the two companies (36 people in the middle of the game; a late one with all 42 workplaces), `mock/assets.py` gathers the pictures, `mock/shots.mjs [tabs]` takes them and lists what overlaps or is cut off, `mock/pack.py OUT` makes the page. Open `mock/play/index.html`.

**v5's features (`v5/src/web/jobs/`, Hold.tsx, tray/) and where they are here:**

| v5 | Here |
|---|---|
| A card on each room: name, tier, the skill, one number, goods, faces with their level | The same card in both places; on the fort without tier and goods (the goods column stands beside it) |
| Gold level = the most their stars allow; away crossed out; open places; Patient beds; Auto; "+ Tile" | All there |
| Picked up: green where it fits, gold on the best, the rest dim with the reason; the gain; the number after | The same |
| The right panel "Where X fits" | The rooms say it themselves |
| The right panel's unit detail; To the bench | A bar over the cards: skills, levels, stars, "No job" |
| The right panel "Who fits" | The row of cards: press a workplace and it shows only who can work there, the best first, with what each adds |
| Groups; 5 to 8 across and scrolling | v6's families; one sheet, never scrolled, late game included |
| A press or a drag; Esc; a swap when full; a press elsewhere puts down | All there |

## Result

**Round 1.** (point 2843). Page: https://claude.ai/artifact/KG5KvPoC6u8szojuhDZZyZ (slug `93df518c-dbdc-486c-b202-5efe4aa48a10`, files in `/mnt/work/airaider/airaider-splash/pages/jobs`). Seven tabs: the layer at rest, somebody picked up, a room pressed; the screen in the same three states, and in the late game (42 workplaces). Waiting for the designer.

The layer is dark and see-through (point 2722), the screen is on paper. Work is v5's sum (1 + a half per level past 1, x the tier's effectiveness); Morale, Prestige and Control on the cards are examples. Gains follow those numbers. Haiku's first look led to: green only where he adds something, "No job" written on the cards of those without one, a red edge on a need nobody serves, a gold edge on the row while it answers for a room, the carved strips on paper. The rooms are tier 1 pictures, the faces v5's.

**Rejected (point 2846).** Its code is in `mock/round1/`. For the layer when its turn comes: no "End week", the fort's own filters (`screens/fort-4-one-row.jpg`: two columns of gold-ringed round icons, the sort button and the count over the cards), a new look.

**Round 2, the Jobs screen alone, two layouts** (point 2846; same page). About 170 places, 133 people, six without a job; the building icons of E-0675, 0678, 0673 and 0688 (14 of 42 buildings; a tool icon on a pale spot stands in for the others). The people are the accepted unit selector on a sheet at the right in both.

- **A, every workplace at once** (`all`): 42 small islands by family, a dot a place (orange ring free, grey away, blue-grey a thrall); the pressed one opens in the middle with its people; with somebody in hand the islands they help show the gain and the middle shows them and their best places. The relic page's pattern.
- **B, one family at a time** (`fam`): a banner a family, big cards with everybody's face; the first banner gathers what needs a hand anywhere, or the best places of the one in hand.

`node mock/playtest.mjs [url]` plays both; `node mock/shots.mjs` finds nothing out of place in the six tabs. Haiku: B is easier to read, A is closer to the accepted building tree. Waiting for the designer's pick.

**Round 3 (point 2847): plain icons** in place of the islands, on the sheet, in the open workplace and on the people's cards; the faces in the open workplace larger. Layout A is taken as the one to go on with (*Claude's reading*, told to the designer).

**Round 4 (point 2853): the building's own page.** The designer's three aims: which buildings need workers at a glance, nearly everything the production building's page does, quick dragging. Nothing pressed: all workplaces left, the people right (the accepted unit selector), those without a job below. A building pressed: the right sheet is its accepted page (E-0675, E-0678: their CSS, taken by `assets.py` into `mock/frame.css` and laid into `play/style.css`), its workers along the bottom, its carved strip between. A free place opens the people for it, those without a job first, then the most added. Tiles, painting, buying, toggles, Auto, what is served all work and move the numbers.

*Claude's, to be judged:* under each icon one number, the week's net of all its goods, red ground when negative (Control: when under Defiance; Morale and the rest show their own total and are never red); the dots of the places moved beside the icon; what somebody in hand would add is in goods too, so it can be 0 when the tiles are full; the best place is a short building first; one good can run out while the total is not red (asked). *In the mock only:* the goods' stocks and other uses are made up, a material is 0.2 of the good; upgrades cannot be bought; the Obedience Classroom, Training Pit, Training Hall and Embassy are pictures of their accepted pages. Layout B is gone (round 3's code: `mock/round3/`).

`shots.mjs`: nothing out of place in nine tabs; `playtest.mjs`: every building opens, press, choose, drag, take off, sort, filter, paint and toggle work. Haiku found the four red buildings and the best place at a look; the bottom row's numbers touched the divider, mended.

**Round 5 (point 2853): the fort's row of cards.** The row "No job" was useless and is gone. Nothing pressed: the buildings over the whole width, the number and the dots beside the icon, and below them the merc row of the fort's screen (`screens/fort-4-one-row.jpg`): dark, round gold-ringed filters in two columns, sort and count over the cards, the wheel or an arrow runs along it, a button hides it. A building pressed: as in round 4. *Claude's:* the row stays dark on this paper screen, as the fort's own does, so it is the same row in both places; its filters are the five of the unit selector; Take off stands beside the count while somebody with a job is in hand (or drag them down to the row).

**Round 6 (point 2853): the list of workplaces.** Nothing pressed: the buildings at the left (the same size and place as when one is pressed, so nothing jumps), at the right a scrolling list of all 42 workplaces with their workers' cards and free places, the fort's row of cards below. *Claude's:* the list is by family in the map's order and does not re-sort (rows would move while dragging); each row has the map's number and colours; a free place there opens the people to choose from, then comes back to the list at the same spot; a drag may end on a row, on one worker (who gives up the place) or on the row of cards (no job). Every direction between the row, the list and the buildings is played by `playtest.mjs`; the list runs on by itself while a card is held near its top or bottom edge; a worker dropped on another swaps jobs with them when the other can do the job left, else the other has none.

**Round 7 (point 2853): the list opens, the cards fold; the painting.** An arrow on the list opens it over the whole screen in three columns, each family's name at the left; the cards go from hidden to one row to two (the fort's own two states and its fold), the sheets above fill what is left, so nothing is covered. Tabs 2 to 5. *Claude's:* two rows use smaller cards; the list's heading stays at its top while it scrolls. "pls concept art all of these" is read as: the artist paints them. `prompts/page-jobs-1.txt` + `draw.sh page-jobs-1` (mock tab 1 as `raw/plan/p1.png`, `build-2-building-tree.jpg` for the paper, `fort-4-one-row.jpg` for the cards; Codex, 1672 x 941, no money): the main screen first, shown, then the others (list opened, cards hidden, two rows, a building pressed, a free place pressed).

**Round 8 (point 2854): accepted, and the main screen's painting saved.** `page-jobs-1` (Codex, 147 s). The designer saw "checkboxes" on some icons: tier III's banner and the toggle plate shared the class `.t3`, so sixteen banners were empty teal squares in the mock since round 4 and in the painting. The plate is `.tgl` now, `shots.mjs` checks every banner. `page-jobs-1b` is the repaint; `mock/banners.py` lays only its sixteen banners into the accepted painting -> `page-jobs-1c` -> `docs/img/concept-art/screens/jobs-1-main.jpg`. The other states (`page-jobs-2, 3, 4, 6, 7, 8` = the mock's tabs) take 1c for the finish.

**The other six paintings** (`page-jobs-2, 3, 4, 6, 7, 8`, about 150 s each, Codex): on the page as painted tabs, waiting for the designer. Haiku against the plans: they match; painting 4 misspells three names on the cards (Ulla, Tariq, Osric), which the game writes itself.

**Round 9 (point 2859): the Jobs layer over the fort, new** (tabs "Layer: ..." of the same page; round 1's is in `mock/round1/`). `mock/fort.mjs` renders the fort with nobody in it, near and far. *All Claude's, to be judged:*

- **On each room one plate** at its top left (icon, name, the Jobs screen's number, red when short) and **its workers as small cards standing on the floor**, the accepted cards in small with their level; a dashed gold card = a free place. The people themselves are hidden, their cards stand in for them.
- **Round it the fort's own:** the twelve menus at the left, the layer switch, the goods column at the right (it moves as people move), the row of cards with its filters (none, one or two rows; with two the fort steps back so no room is covered). No End week.
- **Somebody in hand:** green rooms with what they would add, gold the best, the rest dark. Drags go room to room, onto another worker (they swap when both can), to the row (no job), from the row.
- **A room or a free place pressed:** the goods column gives way to that room (picture, work, big cards, its goods); the row below shows only who could work there, those without a job first, then the most added; a press puts them to work and the room stays open.
- **Left out on purpose** ("less efficient is fine"): tiles, toggles and upgrades, one press away under Look inside (the accepted page); buildings outside the view need the fort moved. "View all jobs" opens the Jobs screen.

`node mock/playlayer.mjs [url]` plays it (17 checks); `shots.mjs 14,15,16,17,18` finds nothing out of place (it lists cards cut by the row's edge, which are not seen). *In the mock only:* the menus and the other layers do nothing; the fort cannot be moved.

**Accepted (point 2861):** "yeah that works well. got it in one surprisingly." The main view is painted first (`prompts/page-layer-1.txt`, Codex, `raw/plan/l1.png` = tab 14), shown, then the other states.

**The layer's painting** (`page-layer-1`, Codex, 154 s): on the page as "Painted: the layer over the fort", waiting for the designer. Haiku against the plan: all 25 rooms, names, numbers, levels and the 30 goods match. Lost: the red edge round the five rooms that fall short (their plates are red) and the Infirmary's free bed.

**The tier on each plate (point 2865):** the same small banner as on the Jobs screen, first on the plate; long names wrap sooner. Painted again as `page-layer-2` (from `raw/plan/l2.png`, with `page-layer-1` for the finish), which also gets back the red edges and the free bed. Haiku against the plan: all 22 banners, names, numbers, levels and goods right.

**Accepted and saved (points 2864, 2865):** the layer's painting as `jobs-layer-1.jpg`, the screen's other six as `jobs-2` to `jobs-7` in `docs/img/concept-art/screens/`. Open: should a building turn red when one single good runs out while its total is fine?

**Round 10 (point 2869): the Toggles layer over the fort, new** (tabs "Toggles: ..." 27-30 of the same page; waiting for the designer). The Jobs layer's fort, menus, plates, goods column and row of cards; v5's rulings (points 952, 1014, 1028):
- **Each room:** its plate ends with its Effectiveness (x1.8). On its floor its three toggles as small paper plates: green on, grey off, red stripes = on but none left, Zz = nobody works there so it takes nothing, dashed with a gold price = not bought, dashed with a padlock and the tier = later. Press the plate to switch, press the % for the next strength. A red edge round a room with one that has run out. Rooms without toggles are dark: Morale buildings too, as food and drinks are needs, not toggles (point 1014).
- **The goods column** lists only what the bought toggles take, the shortest-lived first; a good pressed lights the rooms that use it.
- **A room pressed:** its toggles large, with every strength, what each takes a week and what is left; one for sale is bought there; Look inside.
- **The row of cards stays** as on the fort, so an empty room gets its worker without leaving the layer. The Jobs and Toggles buttons switch between the two layers.

`node mock/playtog.mjs [url]` plays it (all right). *In the mock only:* the rooms' tiers are raised so that every state shows.

**Accepted, painted and saved (point 2870):** "yes it should remain dark. ok these look good. pls save the concept and record." `page-toggles-1` (Codex, 152 s, from `raw/plan/t1.png` with `page-layer-2` for the finish) had every plate, number and name right but lit the nine rooms without toggles; `page-toggles-2` names the nine and has them dark (brightness 26 to 36 against 90 and more). Haiku against the plan: names, numbers, states and all goods right; two small icons differ (the good for sale in the Museum, the Guild Hall's sign), which the game draws itself. Saved as `docs/img/concept-art/screens/toggles-layer-1.jpg`; tab 31 of the page.
