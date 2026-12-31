---
id: E-0737
title: "The sprite pass: every v6 sprite sheet cut out, measured and its picture pairs lined up"
date: 2026-12-29
status: running
type: lab
question: Can one Haiku read a sheet and code give all 6,212 merc and thrall sheets (then the 4,608 enemy sheets) their cut, height, effect points and the shift that keeps a person in place between two pictures?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 29 December 2026, asked whether to start a trial of 20: "do all" (D-1103 point 3735). The pass: magenta out, height, effect and bending points, and FT-171's jump check for the work pair and wind-up/attack.

## Setup

E-0658's tested reader (its prompt, one Haiku call a row of the sheet, answers kept in `raw/raw`, data made by code only), for the whole cast:

- `people.py` (with `ROUND=x`): `raw/people.json`, each id's name, gear, height, art lines and sheet (E-0710, E-0707, or pose10). 922 sheets have not changed since E-0658: their answers are copied (`old`), and they still need a small call for the pairs ("stay").
- **`cutter.py 3`: the cut, `raw/cut2/`** (systemd user unit `airaider-sprite-cut`, log `raw/cut2.log`; goes on after a stop). The first one, E-0658's, took holes out of plum and violet clothes (up to 10,568 pixels a sheet; now 191 on the same one) and is gone: `raw/cut/` and everything read on it is only for the pilot. Checks, to run over all when the cutting ends: `lines.py`, `lost.py`, `gaps.py` (first 136 sheets: no line left; one gap left standing, mended in `cutter.py`).
- `read.py bulk`: the read. **`SLOTS=12 ./go.sh` runs it and goes on after a stop** (systemd user unit `airaider-sprite-read`; `raw/STOP` ends it; log `raw/bulk.log`).
- New in the question: "stay", the one part of the body that does not move between the two pictures of a pair, marked in both.
- `pairs.py`: from "stay" to a shift. A patch round the first mark is searched for in the second picture; when that is weak, each sole on the outline too; a match counts only when the ground stays level (5% of the height) and the hips slide less than 42%; else Haiku's own mark across with the ground down (`read`), else the belts (`belt`).

## Result

**The pilot, 20 units (`pilot.json`: 10 mercs, 8 thralls, 2 shapeshifters):** 60 calls, no error, 14 pictures each; height from the idle on 15, from talk and the walk on 5. Of the 40 pairs 35 were found in the pixels (28 at Haiku's mark, 7 by the soles), 4 `read`, 1 `belt`. The ground came out level within 1 to 3% though the search is not told to. Laid on the body's middle instead, the planted foot slid 20 to 60% of the height in most attacks. Page: https://claude.ai/artifact/L2tAWzweApKSLLFnY6rnCZ (`page/demo.py`). **Accepted** (29 December 2026, the designer: "they look great, good job.").

## The read of everybody

**Running since 21:23 on 29 December 2026 on the final list of effects** ([particles.md](../../docs/design/particles.md), accepted that evening through folder 4's session: "ok looks great!"). It had run from 18:46 to 18:56 with the older words and was paused for the list; those 52 people are read again, their old answers are in `raw/raw2-old-words`, `raw/data2-old-words`. `raw/STOP-read` stops it; wait until the unit has ended before taking that file away.

**The place of an effect is asked as a box and a starting spot** (Claude's mending, the same evening): "at where it starts" with a width and height was answered as the box's corner for most large effects and as its middle for many small ones, which no code can tell apart. On ten people Haiku found 30 of 43 boxes right before and 45 of 48 after (six of those it marked wrong for not knowing the staff sputters flowers; Claude's count). Answers with the old form: `raw/raw2-corner-boxes`.

The question, the table's columns and the reader are [E-0738](../E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/README.md)'s (`final.py`), on this folder's cut-outs: `SLOTS=8 ./go.sh`; answers `raw/raw2/`, data `raw/data2/`, log `raw/read2.log`. Everybody is read anew: the 130 of the first question (`raw/raw`) and the 922 of E-0658 no longer count. This folder's `fxlib.py`, `read.py` and `pairs.py` are the pilot's; for the final answers use E-0738's (`import final, pairs`: the paths are then right).

**20 by chance from the first 27 read:** every picture answered, no call failed; 33 of the 40 pairs lined up by the picture, 7 by Haiku's mark. Haiku on the points drawn over them: 14 good, 4 small slips, 2 called bad and both right when looked up (spoons are a "vessel" in the list; the fork's line was there). Shown on [the pilot's page](https://claude.ai/artifact/L2tAWzweApKSLLFnY6rnCZ), first tab (`page/round2.py`).

The whole procedure, for v6's live pictures: [live-pictures.md](../../docs/design/live-pictures.md).

## Next

1. *Done, 30 December 2026:* all 6,212 cut, 14 poses each; `lines.py`, `lost.py`, `gaps.py` over all. 39 sheets kept a thin line at a picture's edge and 2 a small gap of ground: wiped by `tidy.py` (sizes and places unchanged; run it again after any new cut). Nobody has a hole: the most taken from one spot of a figure is 121 pixels, specks of magenta-like cloth. 14 sheets have a thin piece that is drawn, left as it is.
1b. *Done, 30 December 2026:* the first pass is whole (6,212 people, no answer missing), and `pairs_all.py` lined up both pairs of everybody from it: `raw/pairs/<u>.json`. Work: 5,737 found to the pixel, 475 by the reader's mark or the body; attack: 5,219 and 993. 20 by chance (`page/round3.py`), 40 pairs looked at by Haiku: 37 stay on their spot, 3 are leaps and lunges in their texts. Accepted (point 3941).
2. *Done, 31 December 2026:* the second pass ended at 04:50 (6,211 read, no failed call in `raw/again.log`); `final.py build` laid it over the first answers for all 6,222 (28 minutes, nothing missing) into `raw/data2`, and every pair is in `raw/pairs` (6,222). Flags in the data are the checks' notes (a glow circle on a flexible handle, a swing point outside the tips, a haft of odd length), not failures. *Before:* (The first pass ended on 30 December, 15:27.) Folder 4's second pass starts by itself after its columns run `airaider-columns-cast` (unit `airaider-sprite-again`, E-0738 `again.py`, point 3924): the effects once more and a close-up of each weapon, into `raw/moves` and `raw/closeup`, log `raw/again.log`. **Only when that has ended too:** `final.py build`, which lays them over the first answers; the pairs over all; read once more what failed.
3. The enemies and envoys are read by folder 4 (E-0744 `bulk_units.py`, 30 December 2026): not here. When that session says its run has ended, this one packs the enemies' sheets as WebP with one data file each, **from its cut-outs** (E-0744 `raw/units/cut`, 8 clear pixels added on every side), never cut again, or the points do not fit. The envoys' cuts are E-0725 `raw/sprites/<id>-<pose>.png` (work-a/b, walk-a/b), the same 8 pixels added; enemies that touch the sheet's edge: E-0744 `raw/units/cut-notes.txt`. **Until that run ends, do not change `cutter.py` here, nor E-0738's `question.py`, `columns.py`, `read.py`, without telling folder 4 first: its run loads them and stops when they differ.**
4. **The set: done, 31 December 2026, 16:07.** `pack.py all` wrote `/mnt/work/airaider/airaider-sprites-v6/<cast|enemy|envoy>/<sheet>.webp` and `.json` beside it: 6,222, 4,608 and 72 (2.76, 1.71 and 0.03 GB); none failed, `pack.py check`: nothing missing, nothing left over. The data are folder 4's final files (E-0744 `raw/game`), with `box` added for enemies and envoys and `px`, the sheet's size. **Now** the originals go to Drive (unit `airaider-archive-cast`): E-0710 `raw/pics`, here `raw/cut` and `raw/cut2`; the enemies' sheets are there already (`v6-enemies-png`, `-mended`). The first two are stored and off the disk (31 December, 17:40); `raw/cut2` (its `.json` stay) and `airaider-enemies-v6/sheet` with its second names went the same evening, once folder 4 had released them. E-0744 `raw/units/cut` (set `v6-enemy-cut-png-2026-12`) went the same night. `raw/raw2` and everything that is no PNG stay. **To pack or look at a sheet again,** fetch its poses from Drive first (`cold.py restore`, [archive.md](../../docs/archive.md)): `pack.py`, and E-0744's `onelook.py`, `bulk_sway.py`, `swaytail.py` read them. Never rebuild `raw/data2` of the people already packed; E-0763's new people: cut, `final.py build` for them only, `pack.py cast <sheets>` once folder 4 has made their data.
