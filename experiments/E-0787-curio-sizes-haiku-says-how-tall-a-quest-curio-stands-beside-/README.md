---
id: E-0787
title: "Curio sizes: Haiku says how tall a quest curio stands beside a merc, a trial of 40"
date: 2027-01-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which way of asking Haiku gives each of the 4,680 curios of v6 a height beside a merc that is better than today's guess by kind?
verdict: "Things and animals: yes, by one known part of the picture on a ruler (much-off sizes in a fresh look: 25 of 54 now, 3 of 54 measured, asked step by step). Persons: not shown to be better than today's guess. About $13 to $15 and 8 hours for all"
decisions: [D-1103]
commit:
---

## Question

The designer, 1 January 2027, verbatim: "theres also haiku work of fixing curio scaling. Some curios are not scaled properly with repsect to merc heights". Earlier (D-1103 point 2677): "the scale is also often wrong", "like sometimes the recruit looks like giants compared to the mercs", "we can just use haiku and ask it to scale them".

Today `v6/apps/game/Playback/CurioPicture.cs` guesses by kind: a person 1 man, an animal .8, a prize .9, all else 1.25, a man being 178 cm. A trial of 40, not the bulk. What would change our minds: if a fresh look finds the measured sizes no better than the guess, or if two readings of one curio lie far apart, this way is not good enough for 4,680.

## Setup

`size.py` in this folder (its head says how to call it). 40 curios by chance (seed 787), so many of each kind: 4 recruits, 4 captives, 5 other persons, 6 animals, 7 prizes, 5 loot boxes, 5 barriers, 2 helps, 2 dangers (`key.json`).

**What the number is:** the height in the game's centimetres of the whole BEFORE picture, from its lowest to its highest visible point (the cut-outs have no empty margin). A kneeling man is therefore lower than 178, and a person under a tall flag higher. The after picture keeps the scale of the before picture, as the game does already.

The merc beside it: `westerner-man--tailoring-1`, idle, 178 cm, drawn at his own pixels a centimetre (E-0658). Haiku is `claude-haiku-5-5`, effort low, one picture inline a call, no tools, no caching; every prompt holds the curio's name and concept and the sentence that everybody has the same size of head.

The ways of asking, each twice or more:
- **N**, a number: man and curio beside each other, the curio only made to fit; "how many times as high as the man?" (E-0676's old way).
- **S**, a number, staged: the curio at today's guess, and the guess is said.
- **L**, a ladder: seven panels, the same man and the curio at seven sizes, "in which has it its natural size?" The second time other sizes, in falling order.
- **H**, persons only: top of the skull and chin on a ruler; the curio is then as large as makes the head as big as the man's.
- Added when N and S had failed: **P**, persons: how high on the ruler if they stood up. **R**: the picture alone on a ruler, "how high in cm, worked out from a part you know". **K**, the same made shorter and with an order: the thing whose size the description tells, else a person, else the main thing at its size in real life; Haiku names the part, from where to where, and its cm; **code does the sum**. **M**, persons: P, H and the height as they sit or kneel in one answer, code takes the middle of the three.

**The measured size** (`settle`): things and animals: the two of three K that lie closest; if those are more than 1.25 apart, or more than 1.5 from the mean of four L, it is *unsure* and the middle of all seven readings counts. Persons: the middle of three M. Shown at most 261 cm high, as high as the largest boss is drawn (640 points); `real` in `heights.json` keeps the true number.

Then a fresh look (**J**, just a feeling; added after J had proved fickle: **Q**, step by step: how high up the man does it reach, how high should it) at the staged result that does not know where the size comes from: today's size, the measured size, and the measured size made wrong on purpose (x 0.6, x 1.65) to see whether the look can tell at all; and both sizes side by side, in an order by chance. Where the writers of the picture words had named a height (14 of the 40), that is a second yardstick that Haiku never saw.

## Result

1,180 calls, $0.65 at API prices (they ran on the subscription). `answers.jsonl` has every answer, `heights.json` every reading, `size.py report` prints all below.

**How to ask.**
- **A number beside a man is worthless (N, S).** Haiku answers with the size it is shown: in S 1.0 times the guess (two readings 1.01 apart, and both are the guess), in N about 226 to 231 cm again and again, the height at which the curio was put to fit. So E-0676's old way is out. That the two readings agree says nothing.
- **The ladder (L)** is right about the order of size, but coarse: the four readings lie 1.6 apart in the middle.
- **One known part on a ruler, the sum by code (K)** is best for things and animals: first two readings 1.09 apart in the middle, 21 of 27 within 1.25; four far off (up to 11.7: a candy cane taken as 20 cm, a parachute as 6 m). The ladder catches these, and one that K says wrongly three times alike (the rose "as high as a person": only its flower was taken).
- **Persons (M):** first two readings 1.03 apart in the middle, at most 2.1. One is wrong and not caught: the golem, whose "natural_cm" was given in numbers of the ruler (530): ask for "times an ordinary person" instead.

**Is it better?** Looks that say what (80 each, two a curio; the wrong ones one each):

| | much too small | a little | right | a little | much too large |
|---|---|---|---|---|---|
| J now | 14 | 24 | 23 | 14 | 5 |
| J measured | 6 | 20 | 35 | 13 | 6 |
| Q now | 15 | 14 | 10 | 22 | 19 |
| Q measured | 4 | 23 | 25 | 25 | 3 |

- The looks can tell: made 0.6 as large, J said too small 36 times of 40, Q 28; made 1.65 as large, too large 28 and 30 of 40. But one single look is fickle (the hare is "much too small" at every size).
- **Things and animals are better, persons are not.** Q "much off" for things and animals: 25 of 54 now, 3 of 54 measured; for persons 9 and 4 of 26, "right" 5 and 6. J "right" for persons: 14 now, 14 measured.
- **Side by side** it is nearly a toss-up: 33 looks for measured, 29 for now; both looks alike for measured 11, for now 9, split 11.
- The writers' own heights (14 curios have one): today's guess is 1.33 off in the middle, measured 1.12.
- 31 of 40 change by a tenth or more, 20 by a quarter, 10 by half. 10 are unsure. 11 would be higher than the largest boss.

Page with 24 of them: `size.py page /mnt/work/airaider/airaider-data/curio-size-page` (not published from here).

**All 4,680** (3,223 things and animals, 1,457 persons). Cheaper than the trial and, worked out from the trial's own answers, within 1.12 of its heights for all 27: K twice, a third only if they differ, L twice, three more only if unsure = 5.2 calls; persons M three times. About 21,000 calls, 56 million tokens, **$13** at API prices on the subscription; at six at once on this busy machine (0.8 calls a second) **about 7 to 8 hours**. The 721 persons of the other sex (E-0676 `other`) have pictures of their own: 2,200 calls, $2, 45 minutes more.

## Verdict

Measure the things and animals with K, guarded by L. Leave persons at today's height unless a better way is found or the designer finds them wrong in play; only those with something large around, above or under them (in a dragon's mouth, under a flag) or low down (kneeling) clearly need another number. *(Claude's reading; the designer has not seen it.)*

**For folder 1, when there are heights:** `v6/tools/content/quests.py` `curio()` writes a new field `height` (cm, the whole before picture) into each curio of `content/quests/places.jsonl`, and one for the person of the other sex (`other` is only a key today). `v6/packages/simulation/Quests/Content/Places.cs:53`: `Curio` gets the field. `v6/apps/game/Playback/CurioPicture.cs`: the constructor (line 19) takes that height; line 22 becomes `Math.Min(height * BattleStage.Centimetre, 640)`; `HighOf` and `Person` go. The after picture already keeps the scale.

## Next

The designer looks at the page; then the bulk on their word, with M's "natural_cm" asked as times an ordinary person, and a way for the quarter that stays unsure (the middle of all readings, or the designer's eye).
