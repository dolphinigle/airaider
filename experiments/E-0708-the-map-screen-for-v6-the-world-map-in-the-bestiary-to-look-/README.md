---
id: E-0708
title: The map screen for v6: the world map in the Bestiary, to look around
date: 2026-12-28
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the page with the world map and all collections look like?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The map itself is accepted ([world-map.md](../../docs/design/world-map.md)). Its screen is only to look around, and is one chapter of the page with all collections (points 3215, 3224; FT-149, FT-152). What does that page look like?

## Setup

A clickable mock of the whole page, 1920 x 1080, nothing drawn anew. `mock/play/`: `book.js` (bookmarks, ten chapters, right page), `map.js` (the map's camera and names), `style.css`. Data and pictures: `python3 mock/assets.py` (the page's pieces), `python3 mock/packs.py [chapter ...]` (one pack of real pictures and texts a chapter, `raw/page/p-*.js`; its head names the sources), then `python3 mock/pack.py` -> `raw/out/`. Checks through the heavy lock: `node look.mjs [map-empire enemies-1 places-303 ...]` (pictures in `raw/look/`; what sticks out, is cut or does not load), `node play.mjs` (presses, filters, page turns, links). Page: https://claude.ai/artifact/KYVw9NSgvai5SxcS8qM4qX (slug `962a6237-f937-48b0-aaab-3a16b77e9caa`; 81 MB, so two calls: the six big packs, then the rest). Round 1's mock: `mock/round1/`.

**The paintings (round 3):** `art.py` writes the attached boards (`raw/ref/`: four accepted screens for the feel, our own enemies, relics, the map) and `prompts/*.txt`; `./draw.sh <a line of jobs.txt>` draws on the Codex subscription, 1672 x 941, about two minutes each, three at once, $0. They stand on the same page under "Painted" (`mock/play/art.js`).

## Result

**Round 3, four paintings (point 3227), waiting for the designer.** The artist designed all of it: only the content, the idea "an open medieval journal, handmade, well travelled" and the feel of our screens were given. `enemies-1`, `map-1`, `relics-1` are the journal; `enemies-2` is a second idea, an illuminated manuscript with cheeky beasts in its borders (*Claude's*). The book's name is not on them: still open. The mock's layout was not shown to the artist.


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

The designer's word on the four paintings and on the book's name; then the look is settled on one chapter and the others follow it.
