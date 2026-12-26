# Drawing the quest locations: how to go on

> **STOPPED (point 2832). NOTHING IS DRAWN until the full art concept table is there.** It needs an art concept for all 4,320 rooms and 4,680 curios; about 1,750 were written, for the first set only, and they are drafts. Then a fresh reader, then the designer's yes, then the prompts, then the drawing. All pictures made before are thrown away. `draw.sh` refuses until `art-table.json` is complete (`tools/art-gate.mjs`). Where this page says otherwise, this box counts.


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

## How to write the picture words

**A room** (`words`, 40 to 80 words, and `light`, one phrase):
- What the painter should see, from the concept: the one big thing first, then three or four things around it. Real materials and colours.
- Everything stands **behind** the ground. The ground itself comes from the row; do not put anything on it, and never let it end at a gap in front.
- A bridge the squad stands on is never seen as a bridge: show the gorge BEHIND a broad floor. Never write that the view is "from a ledge": the ledge's front gets painted, with a gap under the mercs' feet. Balconies, decks, piers, roofs and platforms need the same care: only their floor is seen, running out of the picture at the bottom.
- "Flat stone" in a wild place gets painted as paving: say natural rock.
- **Outdoors the light is soft, even daylight without sunbeams, sunset or moon:** the game shows the same room by night too (the designer on glowing light, 2026-12-26: "but it doesnt make sense for ngiht"; the style and the light stay as they are). Indoors the lamps, fires and glows of the place may light it.
- The light of the place, never "bright": "warm light from the candles, the corners in soft shade". An outdoor sky is left clear, the game paints it, so a moon or a red sky that belongs to the place must be said, with the words "painted solid": then the prompt asks for a whole painted sky.
- No people, animals, letters. Statues of people: say that they are stone.
- `indoors` has no sky. Under water counts as indoors: say that it is under water.

**A curio** (`title`, `before`, `after`, for things and barriers also `height`):
- `title`: what it is and how high beside a grown person. `height`: the same as a number (1 = as high as a grown person), for the WHOLE left picture. It sets the size in the game. A standing or sitting person needs none.
- `before`: it must be plain in the picture **why something must be done** (the designer: "it should be visible why it must be done").
- `after`: "the same ... in the same place", then only what has changed. The prize is gone, the way is free, the prisoner is tied. Say where every loose piece has gone.
- Say what holds it up when it would hang in the air otherwise, and name every part that must join: a chain from post to post, a pole on its foot.
- People: grown adults, with hair, clothes and mood named, and in the after "the same man with the same face and clothes". The kind of people comes from the row. **Kin:** wolfkin and catfolk MEN are furry, with an animal's head and fur all over; dragonkin men have a horned dragon's head and scales all over; their WOMEN have human faces and skin with ears and a tail, or horns ([art.md](../../docs/design/art.md), point 1509). Restraints are iron, rope, hide, wood or cloth.
- `people: "1"` when a thing's or animal's picture has people in it.
- **A barrier or a trap lies boldly slantwise across the road, from the back left to the front right**; the prompt says so by itself (`SLANT` and `TRAP` in `final.py`). Write it with "one at its far end and one at its near end", never left and right, and never write "road" or "path": it gets painted.
- **A living barrier** (a person or animal) is drawn upright and natural, with a gentle slant (`LIVE` in `final.py`), and is never skewed in the scene ("the staff fighter on log looks very weird and distorted"). In the after it sits or lies on the ground IN FRONT, against the near end; beside the far end it floats.
- What throws or drops something stands BEHIND the road and only what it throws crosses it: write that as `slant` (see "Wild potter's wheel" in `trial16.json`).
- A shape that could be something else needs its telling part said first (a giant clock hand came out as a dagger).

Places with a catch, from the readers: the red moon ballroom and the swan lake (the moon must be painted), the town turned to stone and the statue garden (stone people are allowed), the upside-down rooms (say what hangs overhead and what the squad stands on), the sunken city and the sea floor (under water). The wall of web in the spider caves was drawn before the slant rule and still stands straight on; the designer has not said whether to draw it again.

## Job A, the first set

1. Five places first (`q001 q030 q202 q211 q236`): drawn and shown 2026-12-26, "i think its fine" (point 2827). The forest was shown in three other art styles (`style_forest.py`); the designer: "ok i think game own illustration style is fine", "so i think its fine". Nothing changes.
2. Then the picture words of all the others: done 2026-12-26, all 360, in `words/*.json` (six Opus writers, about 12 minutes). **Not yet read by a fresh reader, nor shown as a table (point 2831):** the drawing was stopped at 124 pictures for that.
3. Draw ten at once, look, mend, save after every hundred or so.
4. Show the designer the places on a page, a location a row.

## Job B, everything else

Only on the designer's word, when there are tokens.
- **Size and price, to propose again first:** Codex takes no size and gives 1672 x 941 for rooms, 1254 x 1254 for square sheets; no charge. On the paid API (GPT Image 2.6 Sunburst, High; measured in E-0666 and E-0670) a room or wide sheet at the event pictures' size is about $0.043, a square sheet $0.054 at 1024 and $0.077 at 1536: about $260 to $300 for what the first set leaves, plus what is drawn again. The paid API only on the designer's word.
- **Time:** about 460 pictures an hour at ten at once (measured on the relics, E-0660, 562 sheets without meeting a limit). About 5,900 pictures are 13 hours of drawing if no limit stops them.
- **Order:** whole locations, one enemy after the other, so that a stop always leaves finished places. Ask the designer which enemies first.
- **What the tools still need:** `first.py` deals with the five things in `first.json`. For a whole location every room and curio without a `picture` gets the next free id: rooms `q017-r<place in the table>`, wide ones, barriers and traps `q017-w2`, `-w3` .., the rest in pairs `q017-c2`, `-c3` ... Two curios on one sheet must not look alike, and a crowd or a long thing never shares. Extend `rows()`; everything after it works by ids.
- The curios' effect points (`points.py`) are made last, when the pictures are accepted.
