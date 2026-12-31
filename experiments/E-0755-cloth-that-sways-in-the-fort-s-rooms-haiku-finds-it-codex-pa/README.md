---
id: E-0755
title: Cloth that sways in the fort's rooms: Haiku finds it, Codex paints the room without it, a shader waves it
date: 2026-12-30
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the hanging cloth in a painted fort room wave, with no hand work?
verdict: so far yes, in three rooms of three; 8 of 9 views clean; the designer looks           # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3898: cloth in buildings should sway; the background may be painted again without it, "since theres only so many", "just as long as you record how it is done". It must work without hand work.

## Setup: how it is done

1. `python3 -B find.py ROOM..`: Haiku lists the hanging cloth in the accepted room (`v6/fort/rooms/<room>.webp`): name, box, what is behind it; then a close-up of each for a rough outline and the edge it hangs from. About a minute a room. Kept in `raw/find`. What should not move goes into `skip.json` by number (tablecloths in the Guild Hall).
2. `python3 -B make.py ROOM..`: the prompt from that list ("Paint the very same room with some cloth taken down"), and the row for the art gate.
3. `bash draw.sh ROOM..`: Codex, no money, 1774 x 887, about a minute each, three at once. Attached: the accepted room, outdoors magenta (E-0691 `raw/final`).
4. `python3 -B cut.py ROOM..`: the old and the new painting are laid on each other. Where they differ, near what Haiku drew, is the cloth.
   - The threshold comes from the pair's own noise, for the repainted walls differ a little everywhere.
   - Same wall colour, only darker = a shadow: not cloth.
   - In the last 8 pixels the drawn black line decides the edge.
   - Cloths that touch are ONE piece and a wave passes along the row. So no border between two banners is needed and no gap can open.
   - The new painting is used only behind the cloth and 30 pixels round it; the rest stays the accepted room.
5. `python3 -B look.py ROOM..`: Haiku looks at the empty room and at the edges.
6. The wave: E-0744 `swayplay.js` (WebGL, the same shader fits Godot). Red in the weight picture = how far a point may move (0 at the rail), green = when the wave reaches it.
7. The page: E-0744 `page.py`, tab "Swaying buildings"; checked with `swlook2.mjs`. https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn

## Result

Embassy 4 (nine banners and the drapes between them, one row), Laundry 3 (15 of 16 things; one small shirt stays still), Guild Hall 1 (three pieces).

- **Codex keeps the room in place:** moved 0, 0 and 1 pixel; nothing left of the cloth in any of the three.
- **Moving:** 8 of 9 views clean to Haiku; one faint edge on a sheet in the Laundry.
- **Did not work:** cutting each banner by itself (a banner's own gold trim is a stronger line than its edge, and blue cloth on a blue wall leaves holes); asking Haiku about one banner of a touching row (it called right cuts wrong).

**The designer's word (point 3901):** Laundry good, but magenta splotches; the Embassy with less wind; the Guild Hall must not sway, "its a curtain not a flag"; buildings in detail, a wind setting each.

- **Magenta:** the painted originals have a flat magenta outdoors, and it stood between the sheets. Now the cloth is taken from the finished room, the new painting's openings are cut as the accepted rooms' were (E-0651 `open.py`), and small specks are filled from around them (`cut.py clean()`). Left: 1 pixel.
- **Kinds:** `find.py list` asks every room once and gives each cloth a kind (`raw/list`); `find.py again ROOM..` looks at half a room at a time. 404 rooms read. 23 rooms whose text names banners have none in the picture (looked at twice).
- **`plan.py` -> `plan.json`:** 44 rooms sway, 261 pieces: 27 faint, 10 light, 7 breeze. The rest hangs as curtains, or lies over something.

**All of them (point 3906: "buildings and quest rooms go ahead i think"):**

- **Fort rooms:** 44 have cloth that could sway; 6 are shut in the rock and have no wind, so 38 are done (`todo.txt`): 32 faint, 5 light, 1 breeze. `go.sh` does everything, log `raw/go.log`.
- **Quest rooms:** 89 in `quest.json`, all open to the air: light, or breeze where the text is windy. `go-quest.sh [ids]`; `rooms.py` holds what differs (size, picture; the open sky is laid on magenta before Codex gets it). The first six: q347-r1 q087-r2 q192-r8 q004-r11 q191-r2 q057-r1; look at them before the rest.

**The Gate (point 3908):** its painted flags are gone from the game's pictures, tiers 1 to 3, usual and winter: the paintings without cloth became the rooms. `gateflags.py` writes them and `v6/fort/rooms/flags.json`; the page shows the starting company flag there. The pictures with flags: the assets repo before this commit, and E-0691 `raw/final`.

**The exact shape (`mask.py`, `go-mask.sh`):** the difference of the two paintings alone took bits of repainted wall along, and lost gold trim on a gold wall. So Codex paints the accepted room once more with the cloth flat green; that is the shape, the difference adds only a 6 px rim. Two pictures a room. `quest-all.sh ROOM..` does a quest room from start to end. **The last look is at the moving picture (`sway3.py`):** three moments in the room's own wind, half as hard again; what is BAD hangs still. The look at the edge (`look.py`) was far too strict: indoors the cloth moves 2 to 3 px. **Quest rooms:** only the eight biggest cloths (fourteen when it is washing); strings of little pennants smeared when they were taken down, so they stay as painted.

**The fort rooms: done and ACCEPTED (point 3915: "looks fine on building, save it and record").** 34 rooms sway, 32 of them new: 107 of 127 looks clean, 18 a small flaw, 2 bad, both clean after one more green picture (Laundry 1 underground, Guild Hall 3). Laundry 4 stays still (its ribbon is too thin). The finished cuts: `raw/cut/<room>.json`.

**Quest rooms: stopped (point 3917).** 18 were done; only q137-r12 (the shell ship) and q327-r1 (the fish sail) are kept. The list of 89 was far too wide: sway only where one great sail or flag is what the picture is about.

## Verdict

The method holds and the designer accepted it for the buildings (point 3915): two Codex paintings a room (without the cloth; with the cloth flat green), the cut from their difference, Haiku judging the moving picture.

## Next

- **In the game's media:** 44 pictures: 32 rooms and 12 of them in another season, `v6/fort/cloth` (`cloth.json` says how to draw them), written by `export_cloth.py`. The nine quest rooms: `v6/quests/cloth` (31 December).
- **Season pictures (point 4002): 24 drawn for 12 rooms (`todo-season.txt`), 30 December, ACCEPTED ("looks good") and in the game's files.** `season.py` takes the usual room's list of cloth and has Haiku look at each piece in the season's picture; then `go-season.sh` draws, cuts and has Haiku see them move. None BAD, a dozen or so flaws seen only close up; whole rooms: all 12 good. `laundry-t1-winter` drops out: its washing is frozen stiff. Each has its own entry in `cloth.json` (`<room>-winter` ..); a season picture without one hangs still. The Ports' two are opened to the sky by `portgame.py` as the usual ones.
- Quest rooms: only one named by the designer, or one great sail or flag as the picture's subject.

## The Port's weather, two more rooms with the player's flag, great flags in quest rooms (points 3917, 3926; 30 December 2026)

- **The Port, all four tiers, usual and winter: ACCEPTED (point 3927), in the game's files** (`portgame.py`; the pictures with their painted sky: `raw/port/painted`). Nothing of the room is painted again: Codex colours the accepted picture in (sky magenta, water green, land outside blue), `portview.py` cuts the sky out by it and writes how much of the day falls on each point (`raw/port/<room>-out.png`). The page's `portplay.js` (E-0744) puts the land page's own sky behind, then lights land, sea and cave. What it took: water must lose its painted midday turquoise and take the horizon's colour, or every grey day and night looks pasted in; a lamp may light the cave, never the sea. Only Port 4's rigging was too fine for Codex's guide: there code looks for thin, straight, dark lines, which a cloud's shade never is. **Tier 3 was wrong at first:** Codex's guide took the blue-green cave rock behind the ship for sky, and every check passed it, for each asked only whether the cut was clean. The designer saw it. Ask first where the painting really has sky, and measure the painted colour of every piece that is opened: sky is bright (mean about 190), that rock was not (70 to 150, most about 95). How the game draws it: land-and-sky.md, "The Port".
- **Gate 4 and Guild Hall 2 and 3** (`gateflags.py ROOM..`): in the game's rooms and `flags.json`. The Guild Hall's painted banners are out of `v6/fort/cloth`.
- **Great flags:** `big.py` asked of 24 rooms how big the biggest cloth is and whether it is the picture's subject; eight were drawn, seven are accepted (point 3927; `great.json`). Left out: q324-r10, whose ropes over the sail break when it moves.
- **Mended in `cut.py`:** the pieces in front of a cloth were cut from the picture on its magenta backing, so sky pixels came along as coloured patches (the ghost ship's magenta splotches). `magenta.py` finds any that are left.
