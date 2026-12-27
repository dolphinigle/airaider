# Drawing the quest locations: how to go on

> **The full art concept table is written, read and accepted (D-1103, "ypu do that"), so the first set is drawn: `set1.py` (its first lines say how).** After a run: `watch` until 0 are waiting, `report`, then `mend` the real faults; it also names sheets without a clear background. An open gate loses a post or comes twice in the "after": `final.py` DOOR, sent only when the after names a gate or door. It takes the place of `first.py`'s `show`, `check`, `put`, `draw` and `look` and of the `words/` drafts; `first.json` still says which rows are the first set. For everything else: the same way, ids by `artprompt.py`, only on the designer's word.


For whoever draws the rooms and curios of the 360 quest locations. Everything here has been done at least once; the settled looks are in [README.md](README.md) (rounds 10 to 13), the general art rules in [art.md](../../docs/design/art.md) and [place-art.md](../../docs/design/place-art.md).

**The order the designer gave (2026-12-26):** first two rooms (one of them the boss's) and three curios for each location, on the Codex subscription; "write instructions for when we later have tokens to do everything". So there are two jobs: **A, the first set** (running), and **B, everything** (later, on the designer's word).

## What there is

| | In all | The first set | Everything else |
|---|---|---|---|
| Rooms | 4,320 | 2 a location | 10 a location |
| Curios | 4,680 | 3 a location: the loot box, one other prize, the barrier | 10 a location |
| Pictures | about 7,300 | about 1,400 | about 5,900 |

`python3 first.py left` counts what is still to draw in the first set. A curio is always drawn before and after, on one sheet. Small curios go two to a square sheet, a wide one, a barrier or a trap has a wide sheet of its own.

- **The tables are final:** `final/<location>.yaml`, 12 rooms and 13 curios each, locked and read twice. Do not change a name, a concept or an `after` to make drawing easier; ask the designer if a row cannot be drawn.
- **What a row still lacks:** `picture` (its id), `words` and, for a room, `light`: the picture words. They are written just before a place is drawn.
- **Ids:** `q017-r5` is room 5 (its place in the table) of location 17 (its place in `locations.json`); `q017-c1` a square sheet with two curios, `q017-c1-1` its upper one; `q017-w1` a wide sheet. A few places were drawn before with other ids (`caves-`, `fest-`, `p10-`, `t16-`, `doc-`): they stay.
- **The first set is dealt** in `first.json`: a normal room where the curios can stand, the last boss room, the loot box, a prize (gold, valuable item, material, goods, recruit and captive come equally often) and the barrier that ends the quest. In 103 places all three curios may stand in the drawn room by the table's own lists; in the others a game that has only this set must let the barrier or the prize stand there too.

## A location, step by step

Work in a scratch checkout with `raw` linked to `/mnt/work/airaider/airaider-data/experiments/E-0676-…/raw`, never in the play folder.

1. **Read the rows:** `python3 first.py show q017 q018 ..`
2. **Write the art concepts** (the second of the three tables, [tables.md](../../docs/design/tables.md) "The chain"; called "picture words" on this page) into `words/<name>.json` (the form is in `first.py`'s first lines; `words/00-first-five.json` is the example). Rules below.
3. **Check and put them in:** `python3 first.py check words/<name>.json` must say 0 faults, then `python3 first.py put words/<name>.json`, then `python3 final.py final/<location>.yaml ..`: it must say `WRONG []`. The prompts are now in `prompts/`.
   **Then a fresh reader reads them** against their concepts and side by side, and the designer sees them as a table, before anything is drawn.
4. **Draw:** `python3 first.py draw 10 q017 q018 ..`, in the background. Ten at once, about a minute each. It skips what is drawn and stops by itself when three in a row bring nothing, which is how a limit shows: wait for the reset and start the same line again.
5. **Look:** `python3 watch.py 90` (seconds) cuts and checks whatever is drawn and not checked yet, beside its row, and the rooms' floors; `python3 watch.py report` lists the faults. It asks only for faults a player would notice, twice before it calls one; tried on five planted faults and three good pictures (2026-12-26), all eight right. (`first.py look` is the older, far stricter question: it calls half of all good pictures wrong.) Pictures are only ever looked at by Haiku, never by a bigger model.
   **Then `python3 points.py <curio ids>`** (once the picture is accepted): in one look Haiku gives the particle sources, the points where the skills land, and the middle, width and depth of the ground it touches, before and after. The shadow is drawn from that (the designer: "many of the shadow placement is wrong, like the cat"; "they can do it in the same haiku check that does particles etc"), and the middle of that ground stands on the mercs' line. `python3 shade.py <curio ids>` measures that a shadow is there, about 0.65 like the mercs' own; Haiku cannot judge faint shadows.
   **Then `python3 floor.py <every new room>`:** does the floor reach the bottom edge, or does it end in a gap, a rim or the front of a ledge, so that the mercs seem to fall over? The designer saw it on the great clock's pendulum room (2026-12-26): "the clocktower one has gap in front so its like the merc almost aflal over". Every FAIL is drawn again. `python3 corners.py <rooms>` tells whether something stands in the squad's way.
6. **Judge its remarks, do not obey them.** Not faults: no shadow, "floats" on a cut-out, the blue stand-in sky, "no path drawn", more detail than was asked for. Faults: the wrong thing, a thing that is not recognised, before and after that are not the same, somebody who is not clearly an adult, letters, a cut-off edge, an after that does not show that it is done.
7. **Draw a faulty one again:** say it better in the words, move the old PNG to `raw/pics/first/`, `put` and `draw` again. Once or twice; then show it to the designer.
8. **In the game's scene:** `python3 stills.py people <ids of persons>` (their size, by the head), then `python3 stills.py <curio ids>` puts each curio in its room with three mercs; `python3 across_look.py <barriers and traps>` and `python3 look_stills.py <ids>`.
9. **Save:** `raw/play/tools/save.sh "message"`. The PNGs stay in airaider-data, not in git.

## How to write the art concepts

By [tables.md](../../docs/design/tables.md) "Writing an art concept", into `art/<location>.py` (`art/the-pirate-cove.py` is the example); `python3 art_check.py art/<location>.py` must find 0 faults. The old rules that stood here made overspecified rows (they are in git before 2026-12-26, point 2836), and so are the drafts in `words/`: not to be used.

**What the shared lines in code (`final.py`) must see to, never a row** (learned from the pilots; `final.py` still has to be fitted to `art/`):
- The ground comes from the location's table, fills the bottom and runs on out of the picture: no edge, step or gap in front (a bridge or balcony shows only its floor). "Flat stone" in a wild place is painted as paving: natural rock.
- Outdoors soft, even daylight without sunbeams or sunset, for the game shows the room by night too; the sky is left clear, except where the place has a sky of its own (a red moon, a night of stars).
- A barrier or trap lies boldly slantwise from the back left to the front right; a living one stands upright and natural, never skewed, and afterwards is in front, against the near end. What throws something stands behind.
- "After" is the same thing in the same place and size, or the same person.
- The people's looks: wolfkin and catfolk MEN "a furry wolfman, fur all over", with a snout, never "a wolf's head" (it comes out as a mask, art.md); dragonkin men scaled dragonmen with snouts; their WOMEN human faces and skin with ears and a tail, or dragon horns and a tail. Everyone a grown adult.
- A curio's height beside a grown person is a number in its row, for the game.

## Job A, the first set

1. Five places first (`q001 q030 q202 q211 q236`): drawn and shown 2026-12-26, "i think its fine" (point 2827). The forest was shown in three other art styles (`style_forest.py`); the designer: "ok i think game own illustration style is fine", "so i think its fine". Nothing changes.
2. Then the picture words of all the others: done 2026-12-26, all 360, in `words/*.json` (six Opus writers, about 12 minutes). **Not yet read by a fresh reader, nor shown as a table (point 2831):** the drawing was stopped at 124 pictures for that.
3. Draw ten at once, look, mend, save after every hundred or so.
4. Show the designer the places on a page, a location a row.

## Job B, everything else: IN WORK since 2026-12-27 (point 2880), by `rest.py` and `SET=2 python3 set1.py`; what follows is the older plan

Only on the designer's word, when there are tokens.
- **Size and price, to propose again first:** Codex takes no size and gives 1672 x 941 for rooms, 1254 x 1254 for square sheets; no charge. On the paid API (GPT Image 2.6 Sunburst, High; measured in E-0666 and E-0670) a room or wide sheet at the event pictures' size is about $0.043, a square sheet $0.054 at 1024 and $0.077 at 1536: about $260 to $300 for what the first set leaves, plus what is drawn again. The paid API only on the designer's word.
- **Time:** about 460 pictures an hour at ten at once (measured on the relics, E-0660, 562 sheets without meeting a limit). About 5,900 pictures are 13 hours of drawing if no limit stops them.
- **Order:** whole locations, one enemy after the other, so that a stop always leaves finished places. Ask the designer which enemies first.
- **What the tools still need:** `first.py` deals with the five things in `first.json`. For a whole location every room and curio without a `picture` gets the next free id: rooms `q017-r<place in the table>`, wide ones, barriers and traps `q017-w2`, `-w3` .., the rest in pairs `q017-c2`, `-c3` ... Two curios on one sheet must not look alike, and a crowd or a long thing never shares. Extend `rows()`; everything after it works by ids.
- The curios' effect points (`points.py`) are made last, when the pictures are accepted.
