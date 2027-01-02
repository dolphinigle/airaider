---
id: E-0802
title: The people who party behind Quest Complete: one drawing for each race, gender and fighting style or work skill
date: 2027-01-02
status: running
type: lab
question: Can every race, gender and style have its own partying person behind Quest Complete, in the accepted woodcut look?
verdict:
decisions: []
commit:
---

## Question

The designer's order: D-1103 point 4487. Today 36 people party there, two for each race and gender (E-0791). If six new people a sheet don't come out as clean and alike in style as those, the sheets get fewer people.

## Setup

- `write.py`: one Opus writer in one conversation, a race a turn, writes `party.json`: 810 rows, one for each (race, gender, style) that exists in `v6/content/units/looks.jsonl`. It sees the races' art rules, the kit of the styles, every archetype's "Who" and the liked samples of E-0791. Code only checks (length, archetype's gender, no pink or violet, no young ones).
- Then a fresh reader, then 135 sheets of six on Codex (about 135 calls), on flat magenta as E-0800's treasures, cut, looked at by Haiku.
- Runs only while nobody measures lag: unit `airaider-party-write` (CPUWeight 10).

## Result

2 January: the table is written, 810 rows, all 165 archetypes used, none more than 7 times, about $4. A fresh reader read it all: 83 rows with a fault, written again (`read.json`, put in). Patterns the reader named and that stay: food or drink on the weapon in about 60 of 252 weapon rows, about 73 people hug something, about 40 have something sitting on the head. The crop stays at the thighs as in the accepted E-0791, as the paper strip hides the legs.

**All drawn, 2 January (4513, 4519).** 135 sheets; the first 74 had earrings on 62 because the reference sheet had them, so the reference was redrawn without and the sheets drawn again. After that 12 people still had one (`rings.py` asks about the sheet, `rings2.py` about each suspected person). 48 people were drawn a second time (`fix.json`, sheets F01 to F08: earrings, five sheets whose style had drifted, cut-off or doubtful ones), 6 a third (F09); F10 is F09 with only the earrings taken off. Style against the accepted sheet (`style.py`): lowest sheet in use 6, mean 7.7. `final.py` takes each person's last drawing into the assets: `v6/quest-ui/party/` (810 pictures, 66 MB, `party.json`), assets commit 68e196fa5. Page with 20 by chance: https://claude.ai/artifact/Mep3sMfhDawJxcHNnqu9E3.

Lesson: a model copies what the reference picture wears, whatever the words say; clean the reference first.

## Next

Folder 1 puts them in after the large build. Who the designer names is drawn again: add the place to `fix.json` as a new sheet, `draw.py --sheets`, `cut.py`, `rings.py`, `final.py`.

One person drawn alone: `bash draw.sh <id> raw/ref.png` with a prompt like `prompts/gallant-heavy.txt`, `one.py`, scaled to 520 high, a line in `final.py`. Done so: the wolfkin woman with the bow (points 4739, 4749), the big brown wolfkin man with the greatsword (4771).
