---
id: E-0708
title: The map screen for v6: the world map in the Bestiary, to look around
date: 2026-12-28
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the page with the world map and all collections look like?
verdict: Accepted (point 3251). A real journal with bookmarks at the left; Portraits is the painted sample, the clickable mock is the UI guide for every other page.
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The map itself is accepted ([world-map.md](../../docs/design/world-map.md)). Its screen is only to look around, and is one chapter of the page with all collections (points 3215, 3224; FT-149, FT-152). What does that page look like?

## Setup

A clickable mock of the whole page, 1920 x 1080, nothing drawn anew. `mock/play/`: `book.js` (bookmarks, ten chapters, right page), `map.js` (the map's camera and names), `style.css`. Data and pictures: `python3 mock/assets.py` (the page's pieces), `python3 mock/packs.py [chapter ...]` (one pack of real pictures and texts a chapter, `raw/page/p-*.js`; its head names the sources), then `python3 mock/pack.py` -> `raw/out/`. Checks through the heavy lock: `node look.mjs [map-empire enemies-1 places-303 ...]` (pictures in `raw/look/`; what sticks out, is cut or does not load), `node play.mjs` (presses, filters, page turns, links). Page: https://claude.ai/artifact/KYVw9NSgvai5SxcS8qM4qX (slug `962a6237-f937-48b0-aaab-3a16b77e9caa`; 81 MB, so two calls: the six big packs, then the rest). Round 1's mock: `mock/round1/`.

**The paintings (round 3):** `art.py` writes the attached boards (`raw/ref/`: four accepted screens for the feel, our own enemies, relics, the map) and `prompts/*.txt`; `./draw.sh <a line of jobs.txt>` draws on the Codex subscription, 1672 x 941, about two minutes each, three at once, $0. They stand on the same page under "Painted" (`mock/play/art.js`).

**Browsing everything (round 4):** `nice python3 mock/full.py events relics people enemies curios places`, then `covers`, then `python3 mock/merge.py` (sheets of small pictures in `raw/page/m`, texts in `raw/page/f-*.js`; about ten minutes), then `pack.py`. `look.mjs events-1~2~cook` = page, stage (0 new, 1 halfway, 2 almost all), words to find. The page has 230 files and 225 MB: publish from a copy in a short folder (`airaider-data/j`), under 64 MB a call. Round 2's mock: `mock/round2/`.

## Result

**Accepted (point 3251): the painting as the sample, the mock as the UI guide; no other page is painted.** In [concept-art.md](../../docs/design/concept-art.md) "The journal with the map and all collections".

**Round 8 (point 3245): bookmarks at the left; the painting `journal-left` and the mock in the same layout.**

- **The painting:** the back ribbon is an arrow alone; a small seal with a magnifying glass says that the picture opens large.
- **The mock follows the painting:** page marks at the left, a wide left page, the right page as wide as a 3:4 picture at 75% of the height; no title, no resource bar; one heading in place of the path; the old layout is `mock/round7/`.
- **Zoom:** a press on the large picture opens it at the screen's full height; the arrows go to the next one on the page; Escape or a press closes it.
- **The map lies over both pages** (*Claude's*); its list of kingdoms went, their names stand on the map.
- **Enemies have the 16 styles as an index** (*Claude's*), 20 pictures a page in place of 128 tiny ones; elites and bosses carry their mark. Portraits have the 21 skills.
- **Sharp large pictures** for 540 entries only (all Wolfkin men, the first of every section), because the page may hold 256 MB: `pick.mjs`, `mock/big.py`.

**Round 7 (points 3237, 3240): a merc on the page; bookmarks at the right, the top or the left: left chosen (point 3245).** `merc-side-2`, `merc-top-2`, and with the bookmarks at the left (point 3240) `merc-left-2`: Portraits, Wolfkin men, Melee.

- **The picture is a splash's own shape, 3:4** (unit-art.md), at 75% of the screen's height: 530 x 706 at the side, 520 x 694 (74%) at the top. The right page is only as wide as that needs (590 of 1672), the left page is wider.
- **The index is the 21 skills** (*Claude's*), one short column with icons; the fighting styles stand inside Melee, Ranged, Magic and Spirit. The mock's index of 43 styles follows it.
- **The text under a picture** is the concept table's name and its one line about who this is, a stand-in.
- **How:** `art.py` lays the page out at true size, the artist paints it. The artist shrank the splash to 66% and cropped it, so `fit.py` sets the true splash in at its size. Small portraits drawn too young (one at the top, three at the left) have their true pictures back there.

**Round 6 (point 3236): the journal as a real book, two paintings with a relic; the right page too wide (point 3237).** Two equal pages with the spine in the middle; left the section, right the chosen thing alone, very big, with its text under it; the chapters as page marks; no title, no resource bar (*Claude's*); Find and Newest as paper slips.

- `book-3`: page marks down the right side, taller pages; the crown is 57% of the page's height, 69% with its rays. `book-4`: page marks along the top, wider pages; 65% and 68%. A relic is about square, so the page's width is the limit; a tall picture (a portrait) can take the full 75%.
- **How:** words alone gave a crown of 43% (`book-1`, `book-2`). What worked: `art.py` wipes that page, pastes the picture and the text at their true size, and the artist paints over it. Painting straight over the mock's screen (`relics-2`, round 5) lost the book.
- **Back** goes one level up, never to the chapter before (built in the mock; there is no back on a contents page). The mock's layout follows once the picture is settled.

**Round 5 (point 3234): the UI is fine; three changes made; the painting `relics-2` turned down (point 3236).**

- **Relics:** each effect stands with its own icon (E-0670's skill and attribute icons, E-0687's building icons), on the contents page, beside the section's name and on the relic. Five effects have no icon of their own yet and borrow one: Thrifty, All skills, All attributes, Squad leader, Prodigy fighter.
- **Portraits** (*the name is Claude's*) in the place of People: all 5,526 splashes of mercs and thralls. Contents: mercs and thralls, women and men, each of nine peoples (36 tiles); a section's index is the skills and fighting styles with their icons. The titles are the concept table's own names, a stand-in.
- **Traits:** no "seen on".
- **The painting:** `relics-2` = the mock's Relics, Spirit page (attached picture 1) in `enemies-1`'s look (attached picture 2); `art.py`, end.
- The page may hold 256 MB at most: the portraits are packed smaller for it (`merge.py`).

**Round 4, how to browse it (point 3229): the UI is fine (point 3234).** *All Claude's:*

- **The numbers, counted:** 6,286 events told 23,669 ways (E-0553), so a card is an event and its tellings are numbers on the right page. 4,608 enemies = 36 kinds x 128. 4,680 curios = 360 places x 13. 2,112 relics = 66 effects x 32. People have no upper limit.
- **One shape for every big chapter: Contents, Section, then pages of pictures.** Events: 15 sections (Characters, Backgrounds, Thralls, Buildings and work, Factions ...), each with an index of topics (Cook, Proud, Shrine); each event has one home, its most telling subject. Enemies by kind, relics by effect, curios and places by kingdom, people by company, with an index by what a curio holds, or by merc, thrall and people. Any event is three presses away.
- **Always there:** Back, the way here (each step can be pressed), Newest, Find.
- **Newest:** everything in the order it was found, by year; what is not yet looked at says "New", with a count on the bookmark and on the section.
- **Find:** searches names, texts and subjects in the six big chapters at once, met things only, and offers whole sections that fit. The words under an entry (Cook, Proud) start the same search.
- **A long list has a slider to jump** (237 pages of newest events late in the game). What is missing: "?" where a set is closed (enemies, relics, rooms), one tile "39 still to find" where it is not.
- **Goods, buildings, traits and items stay one page each.**
- **From other games:** Hearthstone's collection stands on tabs, search and the words "new" and "missing"; a Diablo IV player: search helps only if you know what you want; a Palworld mod exists only to show unread entries; Football Manager 26 was panned for too many clicks and no steady way back and home.
- **Checked:** 22 pages, 3 stages, all presses. Still thin: topics with over 100 events (Any week 301, Conflicts and alliances 276, Stores and finds 167).


**Round 3, four paintings (point 3227): the mood is right, and only the mood (point 3229).** The artist designed all of it: only the content, the idea "an open medieval journal, handmade, well travelled" and the feel of our screens were given. `enemies-1`, `map-1`, `relics-1` are the journal; `enemies-2` is a second idea, an illuminated manuscript with cheeky beasts in its borders (*Claude's*). The book's name is not on them: still open. The mock's layout was not shown to the artist.


**Round 2, the whole book (point 3224), waiting for the designer.** *All Claude's:*

- **One open book.** Eleven bookmarks on top; the left page is the collection with how much is found; the right page is what was pressed. Built on round 1's layout B. The name can be tried on the page: Encyclopedia (proposed), Codex, Compendium, Collection.
- **What is not found yet is a plain "?" tile.** A chapter whose building is missing has a lock on its bookmark and says what to build ("Four missing" on the page shows it).
- **Long lists turn pages with arrows, none scrolls;** filters are icons or short words.
- **Chapters:** Map (kingdom, land, place; no quests; a visited place shows its picture); Enemies (36 kinds, each opens to its 128); Places (by kingdom; the 12 rooms of each); Curios (before and after, both skills, where it stands; by what it holds); Relics (by stars); Events (picture and story, by kind); Goods (by tier; who makes and uses it); Buildings (the picture and name of each tier built); People; Traits (who had it); Items (every star by itself).
- **Chapters lead to each other:** a curio to its place, a place to the map and back, a good to its buildings, a trait to its people.
- **Made up for the sample:** what is found, people's names, levels and stars, who had which trait. Pictures and texts are the game's; the counts' totals are FT-149's.
- **Checked:** nothing cut or missing on 15 pages, all presses work. Haiku's faults fixed: magenta in rooms and splashes, unknown rooms as broken pictures, labels hidden by the book's edge, raw braces in an event's title.

**Round 1 (only the map).** Three layouts: the map fills the screen; an open book; the Embassy's pennants. The designer picked none: the quests go, "atlas" is the wrong name, and the whole page is to be mocked. Kept: the camera, names that show only where they stand free, the factions' final colours (point 2692).

## Next

Nothing open here. The Inventory is FT-152.
