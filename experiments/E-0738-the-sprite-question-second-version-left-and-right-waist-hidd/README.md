---
id: E-0738
title: "The sprite question, second version: left and right, waist, hidden points, work contact, throw and spell starts, others, eyes"
date: 2026-12-29
status: running
type: lab
question: Can one Haiku call a row still read a merc's or thrall's sheet when it is also asked for what the designer added in D-1103 point 3758, and is anything else worth asking?
verdict:
decisions: [D-1103]
commit:
---

## Question

Every sheet gets one look, so the question must be complete before the bulk read (E-0737, paused). D-1103 point 3758: left and right as seen in the picture, waist, "hidden" as an answer, where the work happens and what flies off, in front or behind, a weapon changing hands, others in the picture, the eyes, where a throw or a spell leaves.

## Setup

- `question.py`: the words, a different set for each of the three rows; the plain names are turned into tools/fx-read.py's old ones and back in this one file.
- `fxlib.py`, `cuts.py`, `read.py`, `pairs.py`: E-0737's, changed only where the question needs it. Hidden points stay out of `points` (a guess for the breathing is kept apart in `guess`). Trails are made for the main and the off thing apart: two alike swords used to share one start.
- `pilot.json`: E-0737's 20 people and 10 more who throw, cast, spit, fight with two weapons or tend somebody. `python3 -B read.py pilot`, then `build`, `overlay`.
- **The pose texts read for more points** (the designer's idea): one reader takes every 12th person (518 of 6,212, `raw/pose-sample.txt`) and counts each find over all (`raw/pose-all.txt`); its report is `raw/pose-read-report.md`.

## Result

- **Three people through the new question:** 9 calls, all answered; a work spot with sparks for the smith, a throw spot for both throwers. Not judged for place yet.
- **The pose texts, read (29 December 2026):** [the report](pose-read-report.md): eight additions, nine wordings that go wrong, four things to drop. The additions are proposed to the designer; the wordings and drops are Claude's to apply.

- **Twelve people through the question with the additions** (`ex.py`, 36 calls, all answered): a sword's end on the floor, a jug's mouth, shut eyes, stone chips where an axe butt hits, suds under a brush, all marked. Weak: the foot of the thing worked at was not the same spot in both pictures on 1 of 7 (the melon, then the block), and it slid by 2% of the height or less on 5 of 7 already. The three before are in `raw/v2` (first wording).
- Shown to the designer as moving pictures: the first tab of [One pass over all art](https://claude.ai/artifact/Yc45oLY33J6fromo2o8tMC) (source `docs/design/effect-points-page/`).

- **After point 3776** (`question.py` as it stands): the end on the floor is code (`planted()`), one optional contact point, a stream's three points, a box for each thing in the air. The answers before it: `raw/v3`.
- **The trial: the 30 of `pilot.json` read twice** (`trial.py`, 180 calls, none failed, 7 to 10 s apart in pairs of 8; the wording just before "attack" and "what flies" were added). Between the two reads the body points differ by 1 to 4% of the height (median); by over a tenth on 1 to 6% of the pictures, the hands 9 to 10%. The held thing's end: median 2%, but over a tenth on 22%, and a second item comes in only one read on 32 of 75. The contact point is in only one of the two reads on 45% (33 pictures).
- **Weapons** (`weapons.py`, 19 fighters, one for each way of attacking, answers `-w`): the way of attacking right on all 19, both weapons found on both who use two and on the one with two whips. A thrower's hand was marked behind her: the drawing shows it there, the stars already in front; the boxes of "air" gave all four to within a few pixels of code's loose pieces. Shown moving on the page's first tab.

- **The designer accepted the weapon effects** (point 3779) and asked what can come from the pose table.
- **Code searching the pose sentences** (`facts.py`, against the pictures of the 30 and the 19): the kind of weapon right on 86 of 95 fight pictures, the way of attacking on 14 of 19, shut eyes on 85 of 109, others on 48 of 60. So the facts need columns of their own, and the eyes stay with Haiku.
- **The table's columns, tried** (`table.py`: a text call fills them from the pose texts, `raw/table`; the question is then told them; 15 people read twice, tags `-t`, `-tb`; `agree.py` compares with the same 15 on sentences only). In only one of the two reads: a held thing 10 of 186 (was 33 of 180), a contact point 5 of 27 (was 5 of 15). The same kind on 174 of 176 (was 138 of 147). The far end off by over a tenth of the height: 17% (was 20%); bows and guns 7 of 16, whips 4 of 16, all else 19 of 144. Hands 14% (was 11%), no better. Agreement between reads, not proof that a point is right.

- **Accepted (point 3782), and "what burns or smokes" made general.** Code searched the 74,544 pose texts: 37% name something that calls for an effect, most of it neither fire nor smoke (music, light, sleep, water, tears, dust, magic, ice, coins and paper, insects, petals). `KINDS` in `question.py` has 37; `effects` replaces `sources`. Clearer words for the end of a bow, a crossbow, a gun and a whip went in with it; not measured yet.
- **The demo** (`demo16.py`, tag `-d`, 48 calls): 14 of the cast on E-0737's new cut-outs (`raw/cut2`; the first cutter made holes in plum clothes) and two characters v5 drew in the game, with the table's columns filled from the texts (`raw/table2`). All 16 complete, nothing put right by hand. Haiku left out one way of attacking; the table had it. Shown moving on the page's first tab.

- **Sound (point 3783).** `sounds.py`: one text call a person gives a word for each picture (16 people, `raw/sounds`). Its work word is the one E-0729 had given on 10 of the 14 cast; the demo plays E-0729's. The demo plays the real v6 files with the three ways (each blow, there and back, all the while).

- **Accepted (point 3787).** The 16 read twice with the last wording (tags `-d`, `-db`; `agree.py 16`): body points 2.5% of the height apart (median), over a tenth on 3%; weapon ends over a tenth on 14% (was 17 to 22%); a held thing in one read only 10%; contact in one read only 11 of 43.
- **The columns, final** (`columns.md` the rules an AI gets, `columns.py` the lists and checks; rules page `docs/design/sprite-columns.md`): three rounds on 32 people taken by chance (`raw/columns-trial1`, `-trial2`, `raw/columns`). Round 1 gave "work-b" as the thing struck, round 2 "work" as a sound on 8; round 3: all complete, 4 names of held things off the list.
- **Loose things in front of the attack picture** (360 people by chance, code): 5 of 19 who shoot or throw, 38 of 183 with magic, 4 of 158 others. Haiku boxes them ("air"), so the game need not send a second one.
- **`final.py`**, the whole read as one command, tried on 4: 14 pictures each. Answers in E-0737 `raw/raw2`, data in `raw/data2`.

## Next

The fill runs (systemd user unit `airaider-sprite-columns`, log `raw/columns.log`, `raw/STOP-columns` ends it); then `columns.py export`. The read is folder 1's: `SLOTS=8 python3 -u -B final.py bulk`.

**Later (2026-12-30, D-1103 point 3901):** row 0 also asks what sways in the standing picture: side, curve and outline of each loose thing (`question.py` SWAY; tried in E-0744 `onelook.py`). Runs started before keep the old words; their people get E-0744 `bulk_sway.py`.

## The columns by Opus, and one command for new units (point 3927, 30 December 2026)

The columns had been filled by Haiku, against point 3925 (reading is Opus's). `opus.py` reads them again: 12 people a call, without the sounds (E-0758 reads those). Tried on 24 people at low and at medium, then 24 more and 12 enemies: every answer complete. Haiku against Opus: held things differ in 23% of the pictures, effects in 30%, the attack in 2 of 24; low against medium: 5%, 13%, none. Medium, for low adds effects the text does not plainly mean. All 6,212 mercs and thralls, 4,608 enemies and 72 envoys are read again; Haiku's are kept in `raw/columns-haiku`.

**What is looked at again because of it:** the effects of everybody (question 2, by `again.py`, was still to come anyway), and the body question only in rows where Opus names a held weapon or a struck thing that nobody had been asked to find (`columns.lacks()`: 16 of 141 rows in the trial).

`add.sh` runs every step for people who are new or drawn again; tried on a thrall group's member (1 minute) and an enemy.
