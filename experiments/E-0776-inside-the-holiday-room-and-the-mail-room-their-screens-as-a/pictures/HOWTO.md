# The pictures of the Holiday Room and the Mail Room: what, and how to draw them

**Start on 6 January with [E-0779 RESUME.md](../../E-0779-the-homes-of-the-retired-a-picture-behind-each-in-the-fort-r/RESUME.md); this page is the detail.** Planned, not drawn (the designer, D-1103 point 4191; v6-todo B61); accepted (4196, 4201, 4203). *All rows are Claude's.* The designer's page of the names and pictures is linked in the [README](../README.md). **Every picture joins a finished set and is drawn by that set's own words, pictures to go by, cutter and checks,** so that it looks like the rest.

**27 drawings on Codex, no money,** about 95 seconds each, six at a time: some 15 minutes with the looks. From 6 January 2027, 11:09.

| What | How many | Drawings | Rows | The set it joins | Size |
|---|---|---|---|---|---|
| Rooms, tiers 1 to 4, above and under the ground | 16 | 16 | `layouts.txt`, `layouts-below.txt`, `rooms.txt` | E-0691 | 1774 x 887 |
| The same rooms as open boxes for the upgrade screen | 8 | 2 | made from the rooms' rows | E-0709 | 1254 x 1254, four on it |
| Icons: Mail Room, Retire, Rehire, Cut contact | 4 | 1 | `small.txt` | E-0670 | 1024 x 1024, see-through |
| Carved strips | 2 | 1 | `small.txt` | E-0678 | 1536 x 1024 |
| Faint woodcuts behind the facts, two corners each | 4 | 4 | `small.txt` | E-0692 | 1536 x 1024 |
| Goal drawings: The first vacation, Old friends | 2 | 1 | `small.txt` | E-0701 | 1536 x 1024 |
| Decorations: Potted Palm, White Pigeon House | 2 | 1, nine tries | `small.txt` | E-0740 | 1024 x 1024, see-through |
| Restful Holiday Room in winter (its terrace) | 1 | 1 | a row in E-0739 `rows.txt` once the room is drawn | E-0739 | 1774 x 887 |

**No drawing needed:** the vacation icon and the Holiday Room's sign (the finished hammock, E-0670 `standin-holiday-room`), Thralls Welcome's icon, the mood "Came back from retirement" (the Retire icon), tiers 5 and 6 (tier 4 stands in, point 2444).

**Drawn elsewhere:** the letters' own pieces (paper, stamps, wax heart, tape, clip, postmark, counter, the sleeping pigeon) by v6's implementor, properly and never cut out of the painting (concept-art.md "For every screen"); the 43 homes of the retired, E-0779 (point 4197); the events' pictures, folder 2.

## Before drawing

1. The designer said yes to the names and rows (`art-table.json`, `approved`; 4203): done.
2. **After a change to a row:** `python3 pictures/make.py` (prompts and the measure pictures again), then `python3 pictures/page.py` (the designer's page).
3. **Before cutting (drawing does not need it), the rows go into the home tables,** each from the file of the same kind here (`names.txt` into `tiers.txt`, the others by the same name), behind the Common Room's: E-0648 `tiers.txt`, `upgrades.txt`, `slots.tsv`, `cast.txt` (both rows empty) and `rooms.txt`; E-0691 `layouts.txt`, `layouts-below.txt`. Then `sheet.py` and `build.py` in E-0648, which write place-art.md and place-rooms.md; they and `carvings.py`, `export_icons.py`, `rest.py` count 53 buildings: make it 55. Tell folder 2: its 12 tier-up events wait for this.

## Drawing

1. `bash pictures/go.sh first`: one room, the Holiday Room at tier 1. Haiku looks, then the designer.
2. `bash pictures/go.sh all`: the rest.
3. **Haiku looks at every picture,** never Claude's own eye: the questions stand in each set's README. For these rooms also: is any writing on the letters; does anything stand on the lowest fifth of the floor; is the room known at a glance (a place to rest; a place for letters).

## Cutting and filing

| What | Cut and check | Goes to |
|---|---|---|
| Rooms | E-0691 `export_rooms.py "Holiday Room" "Mail Room"`, `exportcheck.py` (needs step 3 above) | assets `v6/fort/rooms`, `rooms.json` |
| Winter | E-0739 `make.py`, `cut.py`, `export.py` | the same |
| Boxes | E-0709 `page.py OUT`, `export_icons.py OUT` | assets `v6/fort/increase-tier` |
| Icons | E-0670: the four into `table.txt`, `where.json` through `rest.py`; the Mail Room's plain icon onto the blue shield with `signs.py` `lay` | E-0670 `raw/cut` |
| Strips | E-0678: the two lines as a new list at the end of `SHEETS`, the names into `carvings.py`, then `cut.py 11`, `looks.py 11` | `docs/img/concept-art/building-strips/` |
| Woodcuts | E-0692: both rows into `buildings/table.txt`, keys into `KEYS`, then `make.py check`, `ink` | assets `v6/building-woodcuts` |
| Goals | E-0701 `goal-cut.py` with `goals-9` and two halves; names from E-0696 `paths.py` | `docs/img/concept-art/goals/` |
| Decorations | E-0740: rows into `list.txt`, `game.txt`, `tabs.py`; `finish.py cut all19`, the best try of each, `points`, `export.py`; then E-0744 `export.py deco` | assets `v6/decorations` |

Then: the counts in the guides (rooms 420, buildings 55, decorations 163), the stand-ins out of `mock/build.py`, B61 out of v6-todo.
