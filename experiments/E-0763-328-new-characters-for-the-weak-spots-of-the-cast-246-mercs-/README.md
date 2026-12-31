---
id: E-0763
title: 328 new characters for the weak spots of the cast: 246 mercs and 82 thralls
date: 2026-12-30
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can new characters, one a group, fill the 328 weakest groups of the cast without lowering its quality or its mix?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0762 found groups where many personalities have no picture that suits them. D-1103 point 3994: 246 new mercs and 82 new combat thralls, one for each of the worst groups, "make sure quality isnt lowered at all, includinv variety check, body type check, etc." It fails if the new ones do not suit whom they are made for, repeat somebody, or move the shares.

## Setup

Add only (point 3802): nobody finished changes. The instructions: unit-art.md (quoted whole to the writer, without the bulge lines: those men are listed for the designer), tables.md, body-types.md. The writer is Opus at medium, the readers Opus at low, code only counts.

1. `plan.py`: the places (E-0762 `weak.json`, worst first) and how many of each body and clothing family a table brings. Bodies: the locked shares for each gender as a whole, shared out by each race's own lean; clothes: the mix the finished cast has.
2. `new.py draft TABLE`: one line a person. The writer sees everybody in the table, the same job in the other eight races, and for whom the person is made.
3. `new.py review TABLE`: a side by side read against the whole table. `new.py cross man|woman`, then once more with `2`: all nine races, by job, by archetype, and all new ones together.
4. `new.py grade`: the grader of E-0762, who sees only nature, face and clothes: does the new one read as the personality it is for, and is the group better off? Under 3 of 4 is written again (`weak`).
5. `new.py check`: every count, over all tables. Then the page, then the designer. Only after the yes: the rows in full, then the art concepts, then the pictures.

## The pilot splashes (point 4000)

Four of the 328, drawn before the table is approved, on the designer's word: `pilot/lines.json` (their lines, locked: `new.py` never rewrites them). `python3 -B draw_pilot.py rows | splash | prompts`, then `./draw.sh ID` (Codex subscription). It writes the full rows, the moment and the prompt the way E-0758 `new10.py` and E-0707 did. Pictures: `raw/pics`; shown on the tab "Pilot splashes" of the page of E-0762 (`newtab.py`, `pilot()`). Haiku: no broken limb, no text, nobody childlike; the slender wolfkin woman came out fuller than slender and looks past the viewer. The designer: "looks fine" (point 4005); all four stay.

The wolfkin wood splitter was mended after it (point 4026): a loose flap of her trousers beside the thigh read as a third leg. Haiku, asked for legs, counted two boots and passed it three times; asked "is there any shape in the colour of her trousers that could be mistaken for a leg?" it has something to find, so ask it that way. Mended by one edit of the picture (`prompts/wolfkin-woman~athletics-6-fix.txt`), the rest unchanged; the first one is `raw/pics/...-threelegs.png`, a fresh drawing `...-new.png`.

## Result

The table is whole (30 December 2026), on the tab "New characters" of https://claude.ai/artifact/EEmRMet3cKyGhQWk6X99aH, approved (point 4023) on condition that mix and variety hold; the checks after that yes are in here.

- **Bodies:** exactly the plan. Men (187): hunk 65, bara 59, beefy 14, burly 14, lean 14, slender 9, mature 8, chubby 4. Women (141): curvy 52, slender 38, voluptuous 32, toned 13, thick 2, plump 2, muscular 1, mature 1.
- **Variety:** reads across the nine races named 111 lines, then 34, 19 and 12, all rewritten; 12 more pairs were picked by hand from the full list of the fourth read, because the rule passes over pairs in which nobody has just changed. The fifth read, over everybody, named 11: three real ones mended by name, eight loose likenesses left (two proud ladies, two tired guards). Reads do not end at none: each new person can resemble somebody among some 3,200. No weapon or tool twice, no colour scheme too near.
- **The mix against the finished cast (`mix.py`):** clothes within a few points everywhere; heritage, skin, dress, beards, hair of the furry men and marks near their targets; restraints none 19, very light 14, light 14, middle 18, heavy 17 of 82 (very light was 2 before it was mended). Families lean to what the cast lacked, but the whole merc cast hardly moves (ojou-sama 3.6% to 4.0%). Women with black hair 11% against 23% in the finished cast; no target says how many, and the whole cast stays at about 22%.
- **Whom they suit:** personalities that nobody in the group suits: 41% to 26% in the 246 merc groups, 65% to 41% in the 82 thrall groups.
- **Does each show its own personality?** The grader gave all 328 its top mark, which proves little: it is told a thrall's disposition ("Drawn as ..."), and the question suggests its answer. So `new.py blind`: a reader without the label picks from the whole list. With the sentence: first guess right for 327 of 328, but the sentences were written from that list's own words. With face and clothes only, as in a picture (`blind look`): 75 of 82 new thralls and 190 of 246 new mercs; finished thralls 52 of 82. In the first round all 16 whose personality was not among the three guesses were read as one that also suits them; three lines changed after the last round. One reading each; finished mercs have no single archetype to compare with.
- **A trap:** `likes.py grade` says `from llm import ask`; loaded beside the unit table it gets E-0553's `llm.py`. `new.py` hands it its own.

- **All 325 are drawn (31 December):** 293 here, 32 by E-0769 (five of its picks were drawn twice: its own count, ours lie in `raw/pics/out`; five men it gave back are drawn here, `raw/draw-swapped.txt`). Haiku named 80 of 284 pictures; most are small differences from the text and stay. A second, pointed look found the real faults, 22 pictures (`fix.py`): a Christian cross that came of itself 11, a child or somebody too young 2, too little cloth 2, race not to be seen 5, the thing itself 2. All drawn again and looked at again; four needed a third try. **A cross is kept away by saying what stands there instead** (sun discs, clay urns, grassy mounds), and an Eastern face is only seen as one with dark hair and eyes: two women lost their brown and auburn hair for it. The designer saw 20 by chance: "these iamges are fine" (point 4047).
- **In the cast (point 4047, 31 December):** `join.py install` (246 rows in E-0564, 79 in E-0707, their splash lines beside them; what `fix.py` and E-0769 changed in a picture is changed in its row first; the 32 say `bulge: large`), `join.py pictures` and `webp` (final splash folder, faces cut out; the PNGs stay in `raw/pics` for the sheets and are in Drive), `bg.py` (264 of 325 backgrounds right at once, 61 pass), `likes.py update --go` (325 groups). **What it did:** personalities nobody in the group suits: 41% to 30% in the 246 merc groups, 64% to 37% in the thrall groups (guessed: 26% and 41%); in the whole cast mercs 31% to 28%, thralls 43% to 40%.
- **Their sprite poses are written and joined (31 December):** `sprites.sh` (briefs and readers of E-0646 and E-0707). Of the 7,293 ideas and lines the readers named 1,732 in the first round (mostly "too like somebody else's") and 872 after the mending (E-0707 ended at 1,444 by the same readers); `sprites.py final` checks the rules by code, sixteen lines mended by hand (`sprites/mend.json`: young animals, a child, two riders). `sprites.py install`: 246 into E-0646 `table/`, 79 into E-0707 `sprites/`, all 325 sounds into E-0758 `sounds/people.json`. Now every one of the 6,511 has a splash, cut-out faces, a background and sounds.
- **The sheets are ready to draw:** `sprites.py sheets` wrote the 325 prompts (not in git, five minutes to make again) and inputs; `./sheets.sh` draws them, 8 at once, and stops itself at 98% of the Codex week (tried: it stopped).
- **Broken will is out of the game (point 4044, 31 December):** `broken_out.py rows` took 36 finished thralls out of the cast and three of the new ones out of this list (325 left: 246 mercs, 79 thralls), all kept in `broken-out.json`; `broken_out.py files` moves the 36 pictures out of the final folder once the change to WebP is over.
- **The rows and the picture ideas (31 December):** all 328 written in full (`rows.py`; `rows.py final` is the last reader: about 30 faults mended, two men too young to the eye made plainly grown). The art concepts by the accepted briefs (`concepts.py TABLE`): 47% big movement, 42% attitude, 12% quiet, 26% low, 91% at the viewer, no shape over 14%. Read against their whole table and against their job in all nine races (`concepts.py read`): 193 people named (149 only for a set of faces like another one's), then 33, 7 and 1, all written again; churches, young animals and ridden animals taken out by hand, as in E-0710 `nowords.py`. Two pilots, already drawn, are close to a picture of another race (the elf medic, the orc cook) and stay. The second face read still found 60 sets like a finished one's; left, as people of one temperament may share a kind of face.

## Verdict

## Next

**Everything is done but the 325 sprite sheets and what is made from them.** Accepted (points 4039, 4047), in the cast, with splash, faces, background, who gets them, pose lines and sounds. To resume, on or after **Wednesday 6 January 2027, 11:09 WIB** (the Codex week begins again; nothing starts by itself), in this folder:

- [ ] **1. Is there allowance?** `python3 -B ../E-0553-*/codexleft.py`. Folder 2's events draw on the same week (`docs/now/2.md`). Everybody stops at 98% (point 4036).
- [ ] **2. Eight first:** `./sheets.sh 8`. It draws in the order of `raw/sheets.txt`, skips what is there, stops itself at 98% and can simply be started again; `touch raw/STOP` ends it. If the prompts or `raw/in` are gone: `python3 -B sprites.py sheets` (5 minutes; needs the PNG splashes in `raw/pics` and E-0769 `raw/pics`, else from Drive, `docs/archive.md`).
- [ ] **3. Haiku looks at the eight** (never Claude): copy E-0707 `sheetlook.py` here; it reads the lines from `sprites.py art()` and the sheets in `raw/pics/sheet-TABLE~ID.png`. Show the designer the eight.
- [ ] **4. The rest:** `./sheets.sh`, in the background; Haiku looks at all; a faulty one: delete its PNG and start again. The 32 men of E-0769 are drawn from their own splash and their sheet prompt says nothing about the bulge, on purpose.
- [ ] **5. Into the sprite pass's list:** E-0737 `raw/people.json`, one entry each, as the step `people` of E-0758 `new10.py` does it (name, kit and heightCm from the row; the lines from `sprites.py art()`, which has mercs and thralls; `sheet` = the real path of the PNG). Only add ours: other runs read the file.
- [ ] **6. Cut and effects:** first read `docs/now/1.md` and `docs/now/4.md`: on 31 December folder 1 kept E-0737's `cut2` and `data2` untouched until folder 4's runs ended. Then in E-0738 `bash add.sh race-gender--job-7 ..` (it cuts too; about 2 minutes for one person alone; give it groups). See unit-art.md section 8.
- [ ] **7. Close:** the sheets' PNGs and the splash PNGs left in `raw/pics` go the way of the others (`/to-webp`, Drive, a row in `docs/archive.md`); tell the designer the count for folder 1's packing; B50 leaves `docs/v6-todo.md`, the line leaves `docs/now/5.md`; verdict and status here, a lesson citing E-0763 in `docs/findings.md`.

Not answered by the designer: the tab "20 groups by chance" (who gets which picture, E-0762) was never accepted in words.
