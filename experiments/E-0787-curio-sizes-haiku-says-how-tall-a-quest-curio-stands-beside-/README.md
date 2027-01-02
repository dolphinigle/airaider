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

Nothing here. The whole table is done ("Finished", at the end); folder 3 puts it into the game with `v6/tools/media/curio_sizes.py`.

## The bulk (1 January 2027)

The designer, on the page: "in the video all the curio sizes are misaligned". `bulk.py` (can be stopped and started again), `run.sh` starts a part as a user unit, `people.py` looks whether persons gain. Output: `sizes.json`.

**Persons, the first trial (15, `bulk.py run trial15`, `people.py trial15`): NOT better.** Who plainly stands and fills the picture stays at 178; the others by `B` (pose, head, span, "times an ordinary person"), their seen height held to what their pose allows. Side by side, four looks each: 14 of 48 for the measured size, 34 for today's. The nine who sit, kneel, crouch or are half hidden got 7 of 36; the noblewoman under her flag (4 of 4) and the orc on a pedestal (3 of 4) win; the golem loses (0 of 4).

**The second trial, written down before it ran:** that those with something around, above or under them gain was seen afterwards, in two or three persons, so it proves nothing. 60 other persons by chance (`trial60`), in groups by the first answer: *around* (standing, half hidden or hanging, but the person spans less than 595 of the picture's 700), *low* (sits, kneels, crouches), *lying*, *monster or tiny*. A group is measured in the bulk only if at least 70% of its looks choose the measured size and at least twice as many of its persons gain as lose; every other group stays as today.

**Result of the second trial:** of the 60, 18 plainly stand. *Around*: 25 of 32 looks for the measured size, 6 persons gain, none loses: **measured**. *Low*: 30 of 104, 5 gain, 19 lose: stays. *Monster or tiny*: 7 of 16, 2 and 2: stays. *Lying*: one person, 2 of 4: no proof, stays. The look can tell a wrong size (1.35 times off) in 181 of 240. So `bulk.py person()` asks once about everybody, and again only about the *around* ones; one of them who would come out lower than today stays as well (all that gained had grown). (`people.py` ran on the heights of the rule before this one; its answers are in `raw/people.jsonl`.)

**Lying in a coffin, half hidden in one** (two necromancers, a knight; measured 110 to 112, lower than today): six looks each, 17 of 18 for 178. They stay.

**Slantwise barriers (650 with a tilted ground), `slanted.py`.** Folder 3 puts the middle of the ground on the floor line. That is not enough: the road is only 282 points deep (203 above the floor line, 79 below, then the strip with the cards), and the foot of a steep one rises up to 460. Of 30 by chance, Haiku's look and the outline of the cut-out mostly agree about the far end:

| | near end cut off | far end before the wall | stands: yes or nearly yes | no | pushed out of shape |
|---|---|---|---|---|---|
| ground's middle on the line | 18 | 17 | 11 | 13 | 6 |
| `stand`: by the outline, skewed flatter where needed | 0 | 10 | 21 | 6 | 2 |

By the outline all 30 have both ends on the road with `stand`. Two things between (the slope from the ground's tilt, which code had held at 42 degrees; E-0676's layout as it was) were hardly better than the first row. The two that look pushed are skewed by 39 and 41 degrees (a perfume bottle, a statue with jelly arms). Living figures are only placed, never skewed.

## The designer's verdict on the trial page (1 January 2027)

"for curio: the ones that are enlarged are all good. the ones that are made smaller sometimes good sometimes too small. for example, blue star salt better make big. so i think what they should do isnt realism its whether it looks FINE. we generally want big but if it looks really bad it shouldnt. like table one its ifne to be big, chest one sdeifnitly too big but thats just too small. the cart was fine and now slightly too small"; on shrinking: "dont have this rule. just make them at most half."

So: larger than the guess = as measured. Smaller: what looks fine at today's size stays; what looks bad shrinks until it looks fine, never below half of today's size. `bulk.py shown()` does it where sizes.json is written; **until the size is chosen, everything that measured smaller stays at today's size**, but for the four the designer named (`WORD`; the cart's 1.1 is Claude's reading).

**Haiku cannot choose it (`silly.py`, the designer's four as the test).**
- Told that things are drawn large on purpose, it excuses everything: fine, pass, "no giant's thing", 4 of 4 for each of the four, the chest too.
- On a ladder of five steps from today's size to half it picks the second largest 28 times of 40 ("the first is too large, the next fits"), for salt, table, chest and cart alike. The same ladder begun at one and a half times today's size: again the second largest, now 1.3 times today's, 12 of 16. It chooses a place in the row, not a size.
- One size alone, one of five grades: the table looks worse to it than the chest, and the cart and the salt no better than the chest; single looks swing from "a little too small" to "much too large".
- No limit by the measured size tells them apart either: salt .39 of today's, table .48, chest .50, cart .66, and only the chest was too big.

**Chosen (1 January 2027, evening): large stays the default, plain treasure chests in the open stand at .7 of a man (125 cm), and the designer names what looks bad.** `CHESTS` in `bulk.py`: the twelve of the curios' chests with nothing on, under or around them that makes the picture larger than the chest (Claude's pick by name and description; the crypt's *Trapped chest* is one). Chests in webs, in snow, with wings, on wheels, upside down stay as today until the answer.

**The page "Which of these should be smaller?"** (`bulk.py ask FOLDER`, `page-ask.html`; lies in `airaider-data/curio-size-page`, the trial page in `curio-size-page-trial`): the designer's four as they stand now, then 24 (`ASKED`) at today's size, three quarters and half, by kind so that the answer may give a rule: 1, 2 coffins; 3 to 7 dangers; 8 to 13 food, drink and rest; 14 to 17 loot boxes; 18 to 21 prizes; 22 to 24 animals. All measured well below today's size. A click chooses, the line at the bottom gives the answer as text. Opened from the disk in Chrome: pictures, clicks and Copy work.

**The designer's answer (1 January 2027; D-1103 point 4344):** "1: three quarters, 2: as now, 3: as now, 4: as now, 5: as now, 6: three quarters, 7: as now, 8: three quarters, 9: three quarters, 10: three quarters, 11: three quarters, 12: three quarters, 13: as now, 14: three quarters, 15: three quarters, 16: as now, 17: as now, 18: as now, 19: as now, 20: as now, 21: as now, 22: as now, 23: as now, 24: three quarters". Nothing at half.

- Those ten stand at three quarters of today's size (`THREE` in `bulk.py`): the opening stone coffin, the bear trap, the five foods and vessels, the box in an anchor chain, the travel trunk, the hound with a slipper. The other fourteen stay.
- **The rule from it: food, drink and their vessels go to three quarters as a kind**, but none below its measured size (a giant's pudding, a cupboard of hams). Which they are, Opus told from name and description among the 1,732 prizes and helps (`kinds.py food`, $0.46): 234, `food.json`. Baths, springs, medicine and living plants are not in it, nor are dangers, barriers and loot boxes.
- Coffins, dangers, loot boxes, prizes and animals were mixed: no rule, they stay as now.
- **"Small in life, drawn as if seen from near" is not that rule** (`kinds.py near`, one blind try on the 24): without the food it agrees with the designer on 11 of 19, and saying "as now" to everything gets 14 of 19. The winged shoes, the pack, the spider, the cat on its box and the shield are as small as the trap, and stayed. The measured size does not tell them apart either (.33 to .62 of today's for the smaller ones, .31 to .78 for those that stay). Not applied.

**Mended the same evening: a large one's near foot under the cards.** Haiku saw it on a sample (the chained elephant): 46 of 1,525, straight but standing on a deep ground, reached more than 79 points below the floor line. They now have a `stand` too, with `skew` 0, a little further back; none is left. The game needs no change for it: it reads `stand` already.

## The walls (1 January 2027, D-1103 point 4349)

The designer accepted the sizes ("the rest are good") but not two walls: the clock spring's far end hangs over the back wall, and the mask gate faces us. `stand` had been made only for the 554 walls (-w) whose ground E-0676 had given a tilt of 12 degrees or more; nobody had asked about the other 556. `walls.py`.

- **Where are the ends?** Haiku on the cut-out, laid on a net of tenths. "Across or one spot?" was too strict (5 of 10 plainly slanted walls: "spot"). "Which part that touches the ground is farthest left, which farthest right, and where?" finds both ends in 9 of the 9 answered of the same ten, with the slope of an accepted wall. With a person or an animal their own feet come first, so there it asks for the gate or wall about them. The named point is then held to the outline of the cut-out (nearest lower edge within 12% of the height).
- **How it stands (`lay`).** The first rule, flatter until the two feet are near enough, failed: Haiku saw the far foot before the wall in 10 of 12. What has depth (a stove, a cabinet, the spring's loose end in front) reaches lower in its middle the more it is skewed, and was then moved up again. Now the whole foot counts: the smallest skew that brings both feet and the lowest point between 76 points under the floor line and 160 above it; the most is 36 degrees for a thing (39 and 41 had looked pushed out of shape) and **12 with a person or an animal in it** (Claude's); then it gets smaller, never under half.
- **The pilot, twelve (the spring, eleven by chance of the first 165 looked at):** the far foot stands on the road in 10 of 12, before it was 1 of 12; after the deed, with the same numbers, in 10 of 12 as well. The two left before the deed are hammers whose handle rises into the air. Once (the snow-loaded shelter) the near foot looks cut off at the lower edge. Price: eleven of the twelve get smaller, to .55 (the spring) and .63 to .90.
- **The mask gate** is E-0676 `q037-w13o` (Codex subscription; both prompts in `gate/`, for E-0676's are not in git): the gate slanted like the accepted ones, the guard at about three quarters of its height, turned to the left. The first try (`q037-w13n`) was steeper, its open gate at another slant. The old files stay.

They are on the page of the sizes as its first tab (`walls.py page`, folder `airaider-data/curio-size-page-bulk`). **Nothing of it is in `sizes.json` yet; it waits for the designer.**

**All 556 looked at (same evening; `walls.json`):** 342 stand on one spot, 209 have two ends, 5 could not be matched with their outline and stay. (How many change under the new rule: below, when it runs.) **32 gates and walls held by a person or an animal face us like the old mask gate** (the two ends of the wall less than .25 apart in height for its width), the mask gate among them; whether they are drawn again is the designer's word.

**The designer turned skewing down (same evening):** "some of them are distortd"; "i think what you want to di nstea d"; "is push them very FORWARD"; "so clip the bottom screen"; "do NOT distort them"; "only thing you should do is just resize and offsets". Everything above about skewing, `stand`'s `skew` and the 36 and 12 degrees is over; it stands here as what was tried. On the mask gate: "the new guard mask gate is good but distoreted": the drawing (`q037-w13o`) is accepted, without the tilt.

**The rule now (`walls.py lay`, `best`), for every wall and any curio:**
- Only size (the same in both directions) and offset. The picture goes down until its far foot stands 110 points above the floor line (the road's far edge is at 203; at 140 Haiku still saw two of thirteen before the wall). What comes under the strip (from y 905, 90 under the line; `v6-midquest-measures.md`) is cut off, and that is wanted. Before and after the deed get the same numbers.
- Full size; smaller, a tenth at a time and never under half, only when Haiku can't tell what it is or a face is cut. Asked "is it plain?" Haiku says yes to nearly everything, so it also names the thing without being told. That showed that at full size the bomb lay under the strip and only its cables were left.
- **The thirteen:** far foot on the road for all but the open mask gate (Haiku: closed on the road, open before the wall; both have the same offset). Eight of the twelve walls at full size, and the gate; smaller: the clock spring .7, the stove .8, the bomb and the judge's hammer .9. Of the twelve, 35 to 59 hundredths of the picture's height are cut off, of the gate 14. The stove is taken for a cannon or a pipe at every size once its front is cut; whole it is seen as a stove.
- **For the game:** where the place a skill lands on comes to lie under the strip (8 of the 12), the blow has to be shown at the strip's edge (y about 870) instead.
- The mask gate's particle and touch points are made (`raw/cuts/q037-w13o-1a`, `b`; the two touch points set by Claude at the guard, for at the gate the one who tries would stand in front of the guard). It goes into the game together with the walls.

**How a wall stands, for good (D-1103 point 4355; `place.py`; the sample `one_wall.py`).** The thirteen above were "too much": half of each was cut off. Now each stands in its own room, laid as the game lays it.
- **The back edge of the floor** is read from the room without a curio (Haiku, heights at the side, three times): 32 rooms, the three readings at most 4 hundredths of the strip apart. It differs a lot from room to room: y 532 to 667 on the stage. So the game needs it room by room, no one number will do.
- **The sum:** the far foot 8 points below that edge; 27% of the height under the strip; the height that gives both is (905 - foot) / (how far the foot is above the picture's lower edge - .27), at most the accepted size, at least half of it. Large ones that reach their full size first are cut less (well pole 22%, shelter 21%, stove 24%, mask gate 6%).
- **What proves it:** the foot is a point of the outline and the edge is read beside it once more (two readings): all thirteen feet are on the floor. Haiku's look at the finished scene is weak for that: four scenes raised 90 points on purpose were all called "on the floor"; side by side it took the right one 22 of 26 times. Its word is used only where it says "floats": hammer, dart trap, judge's hammer and stove stand 20 to 30 points farther down for it.
- Soft shadows lie under both feet, along the body and under the merc. The merc stands left of it, so that the far foot is seen.
- **Seen on the way:** the game draws the 16:9 rooms (1672 x 941) into a 2:1 frame (`BattleStage.cs` lines 63, 65), 12% too wide. The pictures here do the same, to show what the game shows.
- The six settings in `TRY` are by hand.

**Accepted (the designer, 1 January, late): "the walls are good now." All walls by the same rule (`place.py all`, `table`).**
- **Nothing is skewed any more, in all of `sizes.json`:** neither the 556 walls nor the 554 that had a tilt, nor the other curios with one.
- **`floors.json`: the back edge of the floor of every room a wall may stand in (2,179),** in y on the stage of 1920 x 1080. Four rooms a look: of 32 rooms already read three times, 30 came within 20 points, and the two that did not lay outside 525 to 690; so every room outside that was read three times alone (125). Checked afterwards: 24 other rooms read once more alone, all within 10 points. Where the floor runs on farther back than y 530 (a beach, a square) a wall still stands at 530.
- **`walls-stand.json`: every wall in each of its rooms:** `height` (centimetres, 2.45 points each), `y` (this height of the picture lies on the people's line, y 815), `x` (this share of its width lies at .74 of the stage's width: the picture's middle, unless it would leave the stage at the right), `feet` (where its two ends touch the ground, in shares of the picture, for the shadow between them; null: it stands on one spot), `full` (its accepted height), `first` (the room whose numbers `sizes.json` has in `height` and `stand`; all rooms are under `rooms`).
- **On one spot, or with level feet:** on the people's line as before, its near foot at most 76 under it. The far foot of all others stands 24 below the edge, not 8 (`DOWN`): on the very edge Haiku saw 6 of the first 39 "on the wall"; at 24 three of those six are on the floor for it; the other three (jelly statue, acid barrel, weathercock: both edge and foot read right) stand 30 farther down by hand.
- **Unsure** (a foot not found, under .7 of its size, more than 30% cut) is looked at once, in the room where it is smallest; none is cut more than 30%.
- The mask gate's new drawing has taken the old one's place (`raw/cuts/q037-w13-1`; the old files: `raw/cuts-old` of E-0676).
- **The sizes come first:** how a wall stands follows from its accepted height, so each waits until the sizes' run has come to it (the walls are at its front now). Then `place.py table`, `bulk.py`'s `write()`.
- **Looks:** 1,689 (545 sheets of four rooms, 400 single readings of an edge, 560 of feet, the rest at finished scenes). That is over the 1,500 that were to be announced first: the 125 rooms read three times alone had not been reckoned with.
- **Done (2 January, 02:45): all 1,110 walls are laid.** 705 have two feet, 405 stand on one spot. In their first room 905 walls have their full size, 29 are at .7 or less, the smallest at .52; 322 are cut by 20 to 30%, 184 by less, 604 not at all.
- **Unsure: 60, each looked at once.** A barrel, a boat, an oyster, falling stones and a pit whose ends are round are laid by Haiku's own points, for their outline has no corner there. Seven walls that Haiku saw "on the wall" though edge and foot read right stand 30 points farther down by hand (`TRY`, 46); they were not looked at again. What floats on purpose (a cloud, a flying key, a stone on a whirling staff) stands on the people's line.
- **Six without a size of their own** (five doors that Haiku took for persons and found nobody, an ant as big as a door): 261 cm, as most gates have (`NO_SIZE`).
- **Two cut-outs seem to have a grey piece of their background left** (Haiku, in passing, not checked): `q161-w12-1` Pit under leaves, `q297-w10-1` Carpet-beating golem.
- **The page's twenty by chance** are from the first 497 (`place.py more`). Before the foot went to 24 Haiku saw the far foot of 16 of them on the floor; three of the other four were moved by hand, the fourth (a wheelbarrow) has its tray in the air.

## Finished (2 January 2027)

**All 5,401 curios are in `sizes.json`:** 1,110 walls and 4,291 others. Of the others 2,935 stay as high as the game guessed, 1,145 are higher, 179 (food and drink) lower; the rest are the designer's own: 12 chests at .7 of a merc, nine others at three quarters (the tenth, `q341-w12-1`, is a wall), three named sizes; and eight without an answer.
- **The eight without a usable answer** (`KIN` in `bulk.py`): two kept what the other way of reading said (the ant's shell 173, the bee with the flower 189); the silver dam, measured smaller, stays at 160; the other five have the size of their like: a cupboard 202, a haystack 222, a winged wheel 222, a front door 261, two masks on a stand 178. No new looks.
- **Counted through, not looked at:** nothing skewed, every height from 5 to 261 cm, every ground and stand inside its picture, nothing but food, chests and the named ones under today's guess, no near foot of an uncut one under the cards, every wall as in `walls-stand.json`, in no room under half its size or cut by more than a third, every room's floor edge known. No fault in any of these.
- **921 of the 4,291 are unsure:** their readings disagreed, and the middle one counts.
- **Twenty by chance** of the 1,241 that changed by 10 cm or more, are no walls and were on no page before: `bulk.py things`, one file with its pictures inside, `airaider-data/curio-size-page-bulk/things.html`. Haiku looked once at each pair: all twenty whole and on the floor; the new size "fine" 7 times, "a bit large" 12 times, "absurd" once (the giant frog, which it also called absurd at its old size).
