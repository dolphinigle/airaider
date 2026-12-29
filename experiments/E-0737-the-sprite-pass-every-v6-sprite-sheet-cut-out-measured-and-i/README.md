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

## Paused

**The read is paused (29 December 2026, 16:33)** until the designer rules on the full list of what it asks ([effect-points.md](../../docs/design/effect-points.md); through folder 4's session: "ok tell the other session to pause until we rule on this i think"). Read so far: 130 sheets, and the 922 of E-0658. The cutting alone goes on. Whatever was read before stands on the old cut: read all of it again. *Claude's* gaps in the question, sent to that session: where the tool meets the work; a box round a second figure; held thing and hands in front of or behind the body; a thing that changes hands in the attack pair. After the ruling: change the question in `fxlib.py`, read what is read already again for the new part, then `SLOTS=12 ./go.sh`.

The whole procedure, for v6's live pictures: [live-pictures.md](../../docs/design/live-pictures.md).

## Next

1. The bulk read; then the 922 pair calls; `read.py build`; `pairs.py` over all; read once more what failed (E-0658 `mend.py`).
2. The enemies: their own layout (four over three), no pair but wind-up and attack.
3. The set: the cut sheets as WebP with one data file each; then the magenta PNGs to Drive (`docs/archive.md`).
