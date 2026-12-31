---
id: E-0744
title: Effect marks on everything but the mercs: 20 of each set, shown moving, before any bulk
date: 2026-12-29
status: done
type: lab
question: Does one method (the table says what, one look says where, code and a second look check) mark every other set of pictures well enough for a bulk run?
verdict: Yes. Texts say what, one look says where, code and a second look check; every set is marked and in the game's form, and 7,298 of 10,902 people and enemies have something that sways
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 3804): "oversee particle work. specifically, marking everything else like curios etc. do that, then for each demo 20 first". The words are final ([particles.md](../../docs/design/particles.md)); here every set but the mercs is tried on 20 pictures by chance and shown moving before its bulk run.

## Setup

- `mark.py quest|fort|season|curio|back [N] [SEED]` (seed 17): the words from the texts, ten a call (`words`); one look at the picture under a grid of percents (`ask`, up to 14 places as a box and a starting spot, up to 4 things that sway); then code (`check`): only kinds of the list, nothing that merely bursts, nothing on empty ground, a light must be bright, nothing twice. Answers stay in `raw/a/`.
- Curios are marked already (E-0676): what is plainly painted (`SURE`: flame, embers, smoke, steam, drips, water) stays, everything else only when the table names it; a new look only for a picture that lacks what the table names. New for them: what comes off when each skill is used.
- `verify.py <sets>`: every mark cut out close up, twelve a call: yes, near or no. `apply.py` drops the no.
- `units.py enemy|envoy`: the mercs' own question and columns (E-0738), with the enemies' seven pictures; the sheets cut by E-0725's cutter. Nothing in E-0738 is changed.
- `page.py` with `play.js`, `units.js`, `unitjs.py`: [Effects on our pictures](https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn), nothing put right by hand. Haiku did all looking.

## Result

| Set | Pictures | Marks | Right / near / wrong on the close-up |
|---|---|---|---|
| Quest rooms | 20 | 142, and 62 that sway | 128 / 9 / 5; sway 58 / 4 / 0 |
| Fort rooms | 20 and 5 of a season | 136, and 75 that sway | 127 / 3 / 6; sway 75 / 0 / 0 |
| Curios | 60, before and after | 78 | 60 / 10 / 8 |
| Reveal hall | 6 | 49, and 22 that sway | 46 / 1 / 2; sway 21 / 1 / 0 |

- The look finds far more than the text says: lamps, braziers and windows no concept mentions.
- **Half of the curios have nothing that moves** (30 of 60), as it should be; v5's marks had "breath" on nearly all. On 48 of 60 something comes off at some skill.

- **Nothing sways in a painted room** (point 3806): the wall behind bends too. Taken out of the question and the page; the counts above are from before.

- **Enemies and envoys: the mercs' question works as it is** (`units.py`); only the list of pictures differs. All 40 were read, no picture failed.

| Set | Effects | Right / near / wrong spot | What the wrong ones are |
|---|---|---|---|
| Enemies, 20 | 84 | 55 / 12 / 17 | 15 of the 17 sit on two mages and a monk: one glow or flame, put wrong in every picture of that enemy |
| Envoys, 20 | 55 | 37 / 11 / 7 | "glint" on things that merely shine; two drips of a handed-over job |

- **The second look must ask the right thing.** On rooms and curios: is it painted there? On people most effects are not painted, the game adds them (sleep, sweat, dust, a curse): the same question threw out 67 of 139, good ones too. `unitcheck.py` asks for the right *spot* instead.
- The attack plays on the accepted fight stage. Haiku on the stills: 18 of 20 enemies and 18 of 20 envoys fine (a sweep that crosses the fighter, a blow that falls short).
- Enemies have no height in their table; 180 cm is used for all here.

## Second round (point 3811)

- **A glow lives.** Lamps flicker, daylight stands, everything alive or magic swells and dims, each at its own beat (point 3814; first all at one speed, which looked patterned). A dark and a bright cloud laid over it made smudges on the wall beside; now only the painted bright pixels in the box dim and shine.
- **Curios: why they were forced.** The AI was asked what *could* move, and guessed ("snapping steel jaws": sparks); old marks were kept whenever a light was painted. `curio2.py`: the text must say it, with the words quoted (code looks them up, and that they name the fire, water, light); an unnamed old mark stays only for fire, smoke, steam, embers, lava, glow, and only if a strict look calls it natural. **17 of 60 have something now** (30 before), 26 of 60 a burst at some skill (48 before).
- **The reveal hall, by hand** (`hall/`): asked on the whole picture, Haiku gave one box a chandelier; asked on pieces enlarged five times, it found every flame twice at the same spot, 45 flames. `flames2.py` checks each in close-up; `data.py` sizes and groups; `hall.js` plays it (6 to 22 ms a frame at full size without a graphics card).
- **The ghost with three arms:** Haiku said "two arms" for all eight pictures on the small cut-outs; enlarged and told that a third had been seen, it found the hand behind the staff in "weakened". So an arm count needs an enlarged picture. Drawn again (E-0654 `again4.py`), the old sheet is `raw/ghost-old.png`.

## Mercs, world map (29 December, evening)

- **Fort rooms and seasons are finished** (404 and 85). 20 new rooms and 5 in other seasons, by chance from the finished run, are on the page. Fault found by reading the names of all 1,300 glows: "lantern by window" was taken for daylight, "lantern by flower vase" for magic; a lamp's word now goes first (`page.py` `light()`).
- **12 mercs and thralls (accepted, point 3825)** from the first 388 of folder 1's read (`mercs.py`, read only; the enemies' second look: 46 yes, 11 near, 9 out of 66).
- **World map and title: tried and refused** (`worldmap.py`, `title.py`, kept as a record only): paper-style art never gets effects (point 3822). Lesson: ask whether a picture's STYLE wants effects before marking it.

## The lands (29 December, night)

- `lands.py`: every layer in summer and the deep ground in 437 pieces, 369 marks, 14 put out by the strict look. Pieces of 1,150 pixels are enough; 700 would have cost twice the looks.
- `landpage.py` lays each land together at rest and turns the marks into the page's data: a mark on the sheet of cut-outs goes where that cut-out stands; what a nearer layer hides is left out; a river becomes glints on its own bluish pixels, never the stand-in for falling water.
- `landplay.js`, day, night, deep underground: at night the painting is dimmed and blue, and what glows keeps its own light. By rule, not by mark (land-and-sky.md "Polish for v6"): fireflies (Marsh, Forest, Jungle), blowing sand (Desert, Savanna), northern lights (Tundra), ash and the glow pictures (Volcanic), drifting lights and 30 lit windows (Wasteland; Haiku named 48 windows).
- **Point 3829:** two marks in 355 made no sense to the designer though the strict look had passed them: stains that "drip" and embers on a statue. `landpage.py` `wrong()` now reads the words: only water and ice drip; what is "in the air" is no spot. The Forest got falling leaves.

- **The other seasons** (`landseasons.py`; the lands accepted, point 3831): each mark looked at again in the same place, 636 times. In winter 114 stay, 71 are frozen, 27 gone; the Tundra's falls all stand still. 107 places with trees in blossom added for spring. In the game's form: `v6/land/effects.json`.

## Swaying (30 December, a demo; liked, the rest to be planned)

The designer asked for the flag of the Terrace of broken weapons to sway, and for the mercs' tails (point 3887). Page tab "Swaying".

- **The flag** (`swayflag.py`): five cloths cut out by colour inside an outline **drawn by hand by Claude**, the place behind filled in from around it (only a thin rim is ever seen), then waved by a shader. Only the cloth moves, so the fault of point 3806 (the wall bent too) is gone. 102 of 4,320 quest rooms name a flag, banner or pennant in their text, 80 a curtain or tapestry; the outlines there would have to come from Haiku, not tried yet.
- **The old marks of loose things are not enough** (E-0737's read: root and end): on 160 people by chance 14% have an end more than 6 px off the figure, and there is no curve. Code's guess of the curve between the two points was mostly wrong.
- **A look of its own** (`swaylook.py`): the standing picture alone, then a close-up of each thing: a curve of seven points and an outline of 10 to 16. The painted outline then decides the edge (`swaycut.py`). Ponytails, tails and capes come whole; small tassels often do not and are left still.
- **Liked** (point 3896), with two faults, both mended: the sword hilt before the flag moved along (it is now a still piece drawn over the cloth), and black outlines stayed behind while the colour moved. The outline is now cut out with the thing (every thin rest beside the cut), and a piece stays with the body where it touches it: it may move at most a bit over half its distance from there, so nothing tears. Inventing a black line for the hidden side was tried and made stray lines.
- **With no hand work** (point 3898): 20 people by chance (`swaypilot.py`), 18 with something loose, 38 things: 20 clean, 17 with a flaw seen only close up, 1 broken (a sash end that took a strip of a boot). On the page.
- **Everybody** (point 3898: the finished ones are asked only what sways): `bulk_sway.py`, unit `airaider-sway-look`, all mercs, thralls, enemies, envoys whose marks are done; starts by itself when `airaider-sprite-read` and `airaider-unit-marks` have ended; log `raw/sway-look.log`, stop `raw/STOP-sway`. Answers: `raw/a/loose2-<id>.json`.
- **20 more by chance** (point 3901; 14 mercs and thralls, 6 enemies; seed 91), the short look: 39 things, 19 clean, 14 with a small flaw, 6 bad (small sash ends and tassels). So `swaycheck.py`: after the cut every thing is bent and looked at once more; what is bad stays still (`raw/a/still-<id>.json`). It runs inside `bulk_sway.py`; the finished pieces go to `raw/swaycut`.
- **In the one question** (point 3901): E-0738 `question.py` now asks three more lines of each loose thing in the cell idle: side, curve (7 points), outline (10 to 16). Tried with `onelook.py` on the same 20: 25 things to the short look's 39; 17 clean, 6 small, 2 bad. The first wording found 12 and called tails "front"; a filled example in the answer and a list of what to look for mended it. The other pictures of a sheet (work, talk, walk) are not asked.
- **Fewer things** (point 3906: "less trigger happy"): both questions name the only six kinds that count, at least a seventh of the figure's height, up to three; `swaycut.py HEAVY` drops the rest by name. The same 20: the short look now 22 things on 15 people (10 clean, 8 small, 3 bad and set still, a second ribbon not told apart), so 14 of 20 sway; the one question 13. The lamplighter's inner coat, the berserker's mane and the chains are gone, the orc's loincloth stays.
- **Pictures the game drew itself** (point 3906: "workable with generated ones yea?"): the last 12 of v5, with the one question: 13 things on 11 people, 4 clean, 4 small, 5 bad and set still, so 8 of 12 people sway. `raw/sway-gen.txt`.
- **A rule, not a list** (point 3909, "whitelisting for ai sounds pretty bad?"): both questions now say what makes a thing sway; `HEAVY` is gone. The same 20, short look: 24 things on 15 people (10 clean, 10 small, 4 set still), the coat lining, the mane and the chains stay out by themselves, and new kinds come in (a cloth in the hand, a wolf pelt, a tassel). The one question first became too shy (9 of 26 people); with "go over the standing figure from head to feet" it is about right, but it still misses loincloths and capes: on the 12 pictures of the game itself it finds 9 things on 8 people, a short look of its own 17 on 11.
- **Night lights** (point 3901): Plains 11 windows of the village, Riverlands 9 of the city, Wasteland 2 very faint and no drifting lights (`landpage.py` LIT).
- **Rooms:** E-0755 (Codex paints the room again without the cloth).
- **Checked** by Haiku on close-ups of three moments, the untouched sprite as control (24 of 24 good): 18 of 24 things good; left: the cellist's cloak and hair, two sash ends, a speck by one ponytail and one tail.
- `swayplay.js` is the shader (bend for what hangs, wave for a flag); the same can be written in Godot.

## The full run

- **Rooms:** `bulk.py fort season quest`, user unit `airaider-effect-marks`, 9 slots since 23:46 (5 before), log `raw/bulk.log`, answers `raw/bulk/<set>/<n>.json` (60 pictures a file, wrong marks out). About 5 minutes a file, 81 files.
- **Envoys, then enemies when the rooms are done:** `bulk_units.py`, user unit `airaider-unit-marks`, log `raw/units.log`, 24 a file, 195 files. Whoever has a wrong mark is read a second time.
- **The enemies' cut** is folder 1's mended cutter (E-0737 `cutter.py`, called by `units.py` with four over three): 48 sheets by chance, checked by code (`cutcheck.py`): no line left, no ground left, no pose missing; E-0725's own cutter left ground in 1 of the 48. The 23 enemies and 72 envoys cut before it are clean.
- **Quest rooms and curios are all marked** (30 December): 4,320 rooms, 32,252 marks, 46 rooms with nothing; 4,680 curios, 29% with something that moves. 20 new ones of each on the page. The last file of curios hung on one answer with a list where a word belongs: `curio2.py` now skips such an answer. The enemies run on 9 slots since 11:06.
- **Who does what** (30 December; the designer: "up to u. u are responsible for particles"): the enemies and envoys are read here, folder 1 (E-0737) reads the mercs and thralls and does not read the enemies again; it packs the enemies' sheets from these cuts (`raw/units/cut/`, kept, about 7 GB) and points.
- Both go on after a stop; `raw/STOP-bulk` ends them; `--count` tells what is done. **Curios** (accepted, point 3814): user unit `airaider-curio-marks`, 5 slots, starts when the rooms are done, log `raw/curio.log`.
- **Columns by Opus** (point 3927): the enemies' and envoys' columns are written again by E-0738 `opus.py`; `units.py` then asks a picture again only where a held weapon or a struck thing had not been looked for. Haiku's columns and marks are kept (`raw/units/columns-haiku`, `raw/units/raw-haiku-columns`, `raw/bulk-haiku-columns`). New ones: `SET=enemy bash add.sh ID` in E-0738.
- **The 721 new curios (the other sex, point 3966): marked, 30 December, 12 minutes** (`bulk.py other`, answers in `raw/bulk/other`, log `raw/curio-other.log`): 17% have something that moves, against 29% of all curios, for these are all people. Their texts were read by Opus (`curio2.py` `say()`, points 3925, 3927); the first 4,680 had been read by Haiku, before the ruling, and stay as accepted. The redrawn "Woman buried under books" (point 3968) is marked again in `raw/bulk/curio/002.json`: nothing moves. In the game's file each sex stands under its own sheet's name.
- **In the game's form, 31 December** (`export.py quest deco`): 4,320 quest rooms, 5,401 curios (35,646 marks), 157 decorations (718). Checked as they are written: every kind known, every picture there, no curio missing.
- **Sprites in the game's form, 31 December** (`unitgame.py cast|enemy|envoy` -> `raw/game/<set>/<sheet>.json`): 6,222 mercs and thralls, 72 envoys (their work pairs: `envoywork.py`); 4,608 enemies (their run ended 31 December, 11:14, nobody missing; 21,918 effects). About 2,000 effects with names the game does not know ("other: windblown hair") are left out.
- **The mercs lacked the second look the enemies had:** 70 by chance, 605 effects: 13% in the wrong spot, more than half of these glows. `merclook.py` asks it of all 6,222 (user unit `airaider-merc-look`, log `raw/merc-look.log`); `unitgame.py cast` then leaves out what is wrong. **Ended 31 December, 13:24:** 50,746 looked at, 7,009 (14%) in the wrong spot and left out; 43,791 stay. It counts by order in E-0737 `raw/data2`: whoever is built anew there needs a new look (delete their file's number in `raw/bulk/cast-seen`).
- **What sways on people, in the game's files:** `swaygame.py` -> `raw/game/sway` (the standing picture without it, each piece, how each point moves), tried on the 22 pilots: laid together at rest they give the painted picture back (at most 2.7% of a figure's pixels off, mostly under .3%). Run it when `airaider-sway-look` has ended (`done 0 left` in `raw/sway-look.log`). It ends early when three groups of 200 in a row fail, for instance while no Claude account is signed in: then `systemd-run --user --unit=airaider-sway-look2 --setenv=PATH="$PATH" --setenv=SLOTS=12 --working-directory="$PWD" bash -c 'exec nice -n 10 python3 -u -B bulk_sway.py bulk >> raw/sway-look.log 2>&1'`; it goes on where it stopped. About 10 people whose answer had a broken line (`raw/sway-check.err`) stay still. The envoys' standing pictures lie in `raw/units/cut` too, for this run only.
- **The sway run ended, 31 December:** all 10,902 mercs, thralls, enemies and envoys asked. 7,298 have something that sways (4,143, 3,094 and 61), 8,695 pieces; 2,978 have nothing loose, 606 had only pieces that looked wrong when bent, 20 had an answer that could not be read: these stand still. Checked by code: no file missing; 60 by chance laid together at rest: 0.4% of a figure's pixels off in the middle case, 1.7% at worst. A copy lies in `/mnt/work/airaider/airaider-sprites-v6/sway`.

## Next

Nothing here. New characters: E-0738 `add.sh`, then `unitgame.py cast ID`, `bulk_sway.py`, `swaygame.py ID`, and copy the new files of `raw/game/sway` to `airaider-sprites-v6/sway`. The effects themselves, moving, are v6-todo C42.
