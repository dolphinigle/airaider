---
id: E-0646
title: v6 sprite concepts and art lines for the whole unit table
date: 2026-12-24
status: done
type: lab
question: Can both passes of E-0644 be written for all 5,482 characters so that every idea fits its person and few repeat?
verdict: 'Yes: all 5,482 characters have eleven concepts and the lines of one numbered sheet (table/*.json), read at random every thousand; repeats fell from 33 to 12 in a hundred in one repair round, a second followed. One sheet a combination is drawn, all 1,189 (pt 2218).'
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-24, before going to bed: "go ahead and pilot it" and "write the concept table, and once done the art table. if they ened to be redone we can since lots of tokens ... just rmb, no overspeccing, variety checks, and remember the result of your research on the gacha game poses etc". A pilot whose pictures do not show their ideas, or a table full of the same ideas, would send us back to the briefs.

## Setup

- `table.py`: the two passes for every row of E-0564 (18 race and gender tables, mercenaries and thralls apart). Opus low, ten people of two different jobs side by side for the concepts, five for the art lines. `concept.md` and `art.md` are the briefs, E-0644's with small changes. `RUN=1 python3 -B table.py concept|art N`, resumable; `STOP` in this folder ends a run cleanly.
- **Work:** a fighter works at the building of their skill (pt 2183). **Combat thralls: Claude's reading, not yet confirmed by the designer:** Mage Tower, Shrine, Colosseum (Gladiator, Melee), Tournament Grounds (Marksman, Ranged). It is `PLACE` in `table.py`; only the thralls' `work` lines would be redone.
- **Idea pools** (`grow.py`, `pool/`): E-0639's 60 ideas a pose from the gacha and chat sticker readings, grown from the same readings; the trades, six fighters' buildings and blows too. Each batch is dealt a few.
- **Checks on text only** (`check.py`, `motif.py`): near-doubles over the whole game by shared words; an Opus reader for each pose of a table ("I have seen this one"); a reader for sense (not visible in one picture, three hands, a child, blood, wrong mood). The named ones are written again.
- **Pilot:** 18 characters, one of each race and gender, 16 mercenaries and 2 thralls, drawn once each on the Codex subscription (`pilot/`, `prompts/`; pictures in `/mnt/work/airaider-splash/pages/pose6`).

## Result

**The pilot.** Page: artifact "Sprite poses" (AtwfpcjwkNTqdPjmhq4p8A), first tab. The designer's look is awaited.

- All 18 sheets came on the first try, 61 to 83 seconds each. Haiku against the concepts: 16 of 252 pictures do not show their idea (five of them the moon-fairy priestess), and the walk changes legs on 18 of 18. The bear at the zoo was too big for its cell: the art brief now says to show only the part of a big thing they work on.
- **A smaller placeholder does not make the figure smaller:** three characters got a layout with the figure at 88%; the painter drew them as tall as the others.
- **The designer:** "the chinese cliff herb picker has 6 columns at first row", "wolfkin one also has 6 on row 1", "a lto of the props are cut off for the work", "the concepts seems to be excellent except for that one thing", "majority is good though", "all good otherwise. make ajdustment then go ahead and write the tables".
  - **Six pictures in a row:** both have an idle that is an action (tucks a sprig, raises the hammer), and the painter drew a plain standing figure first. With the old wording 10 of these two characters' 12 sheets came out wrong, and neither "exactly one in each cell" nor a wide placeholder in the rest cell helped. **Numbering the fourteen pictures ("1. Idle.", "pictures 1 to 5, one in each cell") gave 8 right of 8.** `page/count.py` counts figures and lines, so most wrong sheets are found by code (it missed 1 of 10, two figures that touch; Haiku saw it) and drawn again.
  - **Cut props:** the art brief now asks for whole things narrower than the person (a boulder instead of a cliff, a cub instead of a bear), and the fixed text says that what they work on is seen whole with magenta on both sides. The herb picker's cliff ran along 332 pixels of the cell's side, now none. With the numbers the figures as a whole keep inside their cells better (0 to 5 small touches a sheet).
  - One sheet with the final text (the ore breaker) was refused as "violence" and is held; the page shows his test sheet with the same sentences.

**The concepts, first 125 batches.** Few words come back often, yet the readers found the same picture in about a fifth of the ideas of a table (paper cranes, soaking feet, pocket chess, counting on fingers): the people copied the dealt lines. So the pool was made about three times bigger, each batch is dealt 8 lines a pose instead of 12, and the brief says that a line taken as it stands is a repeat.

**The repair round works** (tried on the wolfkin men, 306 people): readers named 24% of the ideas in round 1 and 14% after the rewrite, most of those only loosely alike. Every table gets two rounds, then the art lines (`night.sh`).

**Sanity checks** (the designer: "do sanity check every thousand or something"), nine at random each time, read in full:

- First thousand concepts: nearly every idea belongs to its person; about a third of the rests are asleep.
- At 2,144, 3,139, 4,240 and 5,474 concepts, eight or nine read each time: as good as the first; no idea takes over a pose (asleep is the commonest, a quarter of the rests).
- **All 5,482 have their concepts (2026-12-24 04:13).** Readers, round 1, over the whole game: about 33 ideas in a hundred share something with another (half of them near the same words somewhere in the 5,482, half only the same idea in one race and gender), 0.6% make no sense. Two repair rounds follow.
- **After one repair round over all 18 tables, readers named 12 to 13 ideas in a hundred** (33 before), four in five of them only loosely alike. Those were rewritten too (round 2, one batch of 405 failed and keeps its old lines). The art lines started 04:51.

## The finished table (2026-12-24 06:18)

- **`table/<race-gender>.json`: 5,482 people, each {id, concept (11 ideas), art (12 sentences, who, torn, other, carry, swing, grip)}.** `table.py`'s `text()` makes the finished prompt of one sheet from `art`: 622 to 711 words, 664 on average, most of it the fixed text.
- **Not overspecified:** about 15 words and one body part a sentence, the same as the pilot's.
- Art lines read at random at 194, 1,912, 3,662 and 5,467 people: as good as the pilot's.
- **Mended by `final.py fix` (146 people, `mend.json`):** silhouettes of the wrong gender, "like a baby" and "grinning like a boy" comparisons, one "small child". None left.
- The pilot's eighteen keep the lines they were drawn with.
- Repeats were not counted again after the second repair round.
- **On the page** (https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A, "The whole table"): one random character of each race and gender.

## Next, on the designer's word

Draw the sheets: `text()` of each row with the character's splash as input, `page/count.py` after each, a wrong count drawn again. Fighting thralls' workplaces are *Claude's* reading; a change means new `work` concepts and `a`, `b`, `other` lines for those people only.

## Seventy random sheets and what they changed (2026-12-24, D-1103 point 2211)

`sheets.py pick SEED N` / `draw` (SET=pose7): two mercs and two thralls a race and gender, 70 of 72 drawn, southerner-man/thrall-smithing-5 (violence) and wolfkin-woman/thrall-animal-handling-2 (sexual) refused and held. Haiku counted 5, 5, 4 figures on all 70. Pictures that touch their cell's side: surprised 32 of 70, celebrate 32, idle 18, work A 17, leisure 16; rest, walk and talk hardly ever.

- **Human skin under torn clothes** on 5 of the 12 beast men; with `under()` in `table.py` 0 of 12.
- **The silhouette missing in one work picture:** 293 of 2,508 lines did not name the person in both (mended by `final.py fix`); drawn, 2 of 30 sheets lacked one.
- **Too many silhouettes, A and B not joined:** 2,508 of 5,482 had a second person (225 priests, 277 overseers, 60 tailors ...). Cause: the first briefs asked for poses "far enough apart" and "the start and the finished action", so the writers took two steps of a job. `work.md` and `work.py` write every work picture again as one movement -> `work/<nn>.json`, applied by `table.py merge`.
- **Layout 2** (SET=pose8, the ten worst): surprised touched on 6 of 10 sheets before, 0 after; celebrate 8 and 7. Celebrate could take more from the work cells, now that most people work alone.
- **Demo of twelve with everything** (SET=pose9, `page/set.py`, `page/flip.py` flips A and B): Haiku reads 11 of 12 work pairs as one movement (the twelfth: a tool called hammer once and axe once, it is an adze); silhouettes only where wanted and in both. easterner-woman/spirit-nature-4 still fills her cells to the edge.
- The page: https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A, tabs "Demo: 12 with the fixes" and "70 samples" (these are the old prompts).

**All 5,482 work lines rewritten** the same day (`work/`, merged into `table/`); `final.py` lists only one harmless "kid glove".

## One sheet a combination (2026-12-24, D-1103 point 2218)

`bulk.py pick` (kind, race, gender, skill style: 1,188 sheets, eleven of them taken from the demo), `bulk.py draw 6`, `bulk.py state`; pictures in `/mnt/work/airaider-splash/pages/pose10/out`, log `draw.log`. A stopped run goes on with `python3 -B bulk.py draw 6` (it skips what is there); a file `STOP` in the folder ends it; a usage limit ends it with "LIMIT" in the log. catkin-man/artistry-5 keeps his clothes whole (an empty `torn` in `mend.json`).

**Done 2026-12-24, 15:12:** all 1,189 drawn, about 275 an hour at six at once. `count.py` flagged 18 sheets; Haiku counted all 18 right (loose props, animals). Ten were refused in the first round (0.8%), eight came through with the same prompt; the designer then asked for up to three more tries of the last two: northerner-woman/melee-unorthodox-4 came through on the first, wolfkin-woman/thrall-animal-handling-2 did not (refused three times more, "sexual", at the finished picture and not at the prompt; also refused in the 70 samples). The designer had the milk lines put in plainer, less sexual words with the concept kept (no "milk spurting", no "sucking at its mouth"; `mend.json`, `work/0000.json`): refused again, and once more with her top left whole in the shocked picture (put back, it did not help). **The designer's fix worked: the original words put back, her splash drawn again from the exact same prompt, and the sheet from the new splash came through on the first try.** The first splash is in `/mnt/work/airaider-splash/replaced/`. So for a sheet that keeps being refused: a new splash from the same prompt, then the sheet again. Beast men: 29 random ones read by Haiku, all fur or scales but wolfkin-man/mining-4 (smooth dark skin), drawn again and right. The rest of the table: [HOWTO.md](HOWTO.md), only on the designer's word.

The page "Finished sprites": https://claude.ai/artifact/V5bZWcvGhrsQd8ZLoT2dAH (slug e36427ff-807e-493d-8c50-dfd3079b9d72). `SET=pose10 python3 -B page/gallery.py` rebuilds `pub/index.html` (men), `pub/women.html` (sent as the index.html of the women's page, https://claude.ai/artifact/5UEbGhAETmLp8c3KKR3xh1, slug 24320319-21bb-4ef1-8a73-0c6601a4015c; one artifact holds 256 MB at most) and 36 packs `pub/d/<race>-<gender>-<merc|thrall>.json`; send each page its own packs (at most 64 MB a call: three merc packs and one thrall pack). First 80 checked: 78 with the right count by `count.py`, the other two only by loose props or companions; of 13 beast men none with human skin after a second look at three; one refusal (catkin-woman/bow-2, violence).

`wolfkin-man/two-handed-heavy-5` (the greatsword smith who flexes, Brec's own picture) is in by the designer's wish ("make sure the flexing wolfkin two handed sword guy is included"), on top of the picks: 1,189 sheets. `bulk.py add ID..` does this for anybody else asked for by name.

## Picture check of all merc and thrall art (2026-12-25)

The designer: "can you use that to ask a subagent to basically haiku vision check all the generated merc splashes and sprites and note egregious mistakes. ignore small ones. egregious are things like extra limbs, cut off things, etc." and "merc and thralls*". Haiku read all 6,671 pictures (5,482 splashes, 1,189 sheets). **`check/faults.json`: 72 pictures, 42 "redraw" (25 splashes, 17 sheets) and 30 "maybe",** each with its fault, its votes and the place. Every answer: `/mnt/work/airaider-splash/pages/check1/answers.jsonl`.

- **Redrawn 2026-12-25 (D-1103 point 2352), all but the 7 bare nipples: 65 pictures (41 splashes, 24 sheets), same prompts.** 63 on the Codex subscription, then its limit (back 30 December 16:20); the last two sheets on the API, 2.6 Sunburst High, $0.139. **36 fixed, 16 still wrong, 10 no visible change, 3 unsure** (`check/redrawn.json`). The page, old beside new: https://claude.ai/artifact/YBcypSME6vT5W4GcgVG84T.
  - **In the finished sets: 31** (22 splashes, 9 sheets; `check/take.json`, `takeover.py`). Old splashes in `/mnt/work/airaider-bulge/fixes/old`, old sheets in `pages/pose10/replaced`. Their heights and points are read again (`check/heights.py`, old answers in `fx/old-redraw1`). The pages "Finished sprites" still show the old nine.
  - **The designer looked (2026-12-25): the new pictures are "fine and good" but for five.** `check/redrawn.json` has their word for each. The other 30 went in too (`check/take-2.json`; heights by `heights.py take-2.json`, log `redraw1/heights2.log`), so 60 of the 65 are the new ones; the men of E-0627 among them are drawn without the bulge line. southerner-man/thrall-animal-handling-3 has its old picture back.
  - **Four splashes drawn from new wording, in the set with their new prompts** (the designer: "yup sure", then "theyre fine"; API, $0.223, 2026-12-25; `check/fix4.py`, `check/api_splash.py`): northerner-man/two-handed-heavy-4 and easterner-woman/roguery-4 (three arms before), catkin-woman/bow-4 (three legs), catkin-man/spirit-unorthodox-3 (human). The northerner's sheet still matches. **The redraws are finished;** API in all $0.36. Seen on the way: easterner-woman/bow-4's sheet seems to have shorts and stockings in the attack picture, not her long hose (Haiku, 2 of 2).
  - **Why they failed twice:** the pose gave two hands three things to do (kiss, flail, an armoured arm; cup, card, leaning on a table), or never said where the legs go; "barely visible" stripes on white fur were painted as pale skin.
  - **A human face on a beast man is not chance:** 8 of the 10 clear ones came out human again from the same prompt. Extra limbs mostly are: 17 of 21 came out right, 2 wrong, 2 unsure.
  - **A question that repeats the old complaint makes Haiku agree with it;** asked neutrally (`check/neutral.py`, old picture as a control) it took back several, but it also missed two old faults, so those stay unsure.
  - Scripts: `redraw.py`, `api.py`, `recheck.py`, `neutral.py`, `pairs.py`; pictures in `/mnt/work/airaider-splash/pages/redraw1`.
- **It misses some.** The designer found about 3 bad ones in 50 by eye; confirmed extra limbs are 0.4% of the splashes. A second read of 500 splashes and 120 sheets found nothing new, so more reads do not help. Missing ears and other small missing parts are mostly not caught.
- `check/page.py` and `template.html` build a page for ticking the pictures; it is only on disk (`/mnt/work/airaider-splash/pages/check1/p`), it was not put online.
- **Executioner** (the designer asked for a muscular sleeveless one like a picture from the concept art): he is in the table already, `westerner-man/intimidation-2`, with splash and sheet. Offered, not answered: a second one who fights with a two-handed axe.
- **Heights and particle points** of the 1,189 sheets: done, E-0658.
- **The executioner without bells** (westerner-man/intimidation-2, point 2733, 2026-12-26, `check/wraps.py`, Codex subscription): "plain black wrist wraps" in his row, splash line, `mend.json` and `fix/2-westerner-man-070.json`; new ideas for idle, leisure and celebrate. Splash: an edit of the two wrists laid on the old pixels. Sheet drawn again from it, one try; Haiku: 14 figures, no bells, no broken hands; his work pair turns the axe over between A and B, as it did before (kept). Old sheet in `pose10/old`, old points in `fx/old-wraps`. The page "Finished sprites" still shows the old one.

## Three crocodiles (2026-12-25, D-1103 point 2367)

Rows in E-0564 `tables/dragonkin-man/rows`, splash lines in E-0620 `dragonkin-man-{merc,thrall}/batches/crocodiles.json`, tails in E-0632 `cast.json`. Splashes drawn with `check/api_splash.py` ($0.169, GPT Image 2.6 Sunburst High) in `/mnt/work/airaider-splash/pages/redraw2/{pics,keyed}/dragonkin-man/`; page https://claude.ai/artifact/9RKTyRos3VsAKhFqTmdHqK. Haiku, three reads each: a crocodile's head without horns or ears, two arms, two legs, one ridged tail, no teeth over a closed mouth, four portraits of the same man. The champion was asked for with a ship's anchor and drawn with an axe (6 of 6 reads); the designer: "theyre good", so his row and splash line now say axe. **Accepted and in the finished splashes (E-0627 `merge.py`); no sprite sheets yet.**

**Fifteen more (point 2371):** ten mercs, five thralls, lines in E-0620 `batches/crocodiles-2.json`; drawn by direct calls (`LANES=8 check/api_splash.py`, 15 in about two minutes, $0.842), on the same page. Haiku: a crocodile's head, two arms, two legs, one tail on all fifteen; no teeth over a closed mouth. The designer accepted twelve (in the finished set) and had three drawn again ($0.169; the old ones in `redraw2/replaced`): the barbarian (thicker neck, more feral), the pirate (no nose ring), the river sorcerer (alone: the furries behind him had human bodies). Accepted and in the set. Then a bull neck like the barbarian's for `intimidation-9`, `thrall-melee-6` and `thrall-intimidation-6` ($0.169; the words: "an enormous bull neck, thicker than his head, sloping straight into huge shoulders"): accepted ("looks good"), in the set. `cost.json` keeps only a picture's last price; the 18 splashes cost $1.35 in all.

**Their sprite sheets:** lines by `table.py new` (`concept/new`, `art/new`), read side by side and mended where two men shared an idea; `check/ready.py` puts prompt and inputs into `pose10`, `SHEETS=.. LANES=6 check/api.py` draws ($1.191, 18 sheets, 1,207 in the set). An unarmed man's prompt leaves out the "both hands on the weapon" sentence. `check/newsheets.py look` (Haiku, two reads): 14 figures on every sheet, no extra limb, hips covered in the torn picture. Haiku also called the chests of `single-weapon-5`, `survival-6` and `thrall-leadership-6` smooth and human-looking; the designer looked and sees no such thing ("they look fine to me"): **all 18 sheets accepted, no redraws; Haiku's "human-like chest" on a scaled man is a false alarm.** Heights and points read (`newsheets.py points`): 18 of 18, none failed, 1,207 sheets in `fx/points.json`, the 1,189 older answers unchanged. They stand 1.09 to 1.38 px a cm in their cells (other dragonkin men: median 1.49), so the game scales them up a little more; the hunched barbarian is measured from a standing picture.

## Faelan Dawnpetal, from the designer's playthrough (2026-12-27, D-1103 point 2862)

`elf-man/throwing-5`. The sheet the game drew (run `m1623-my4oh61y`, 1280 x 1008, the same prompt and layout) is in `pose10/out` as it is; his lines are the game's (`look.spec.sprites`), in `concept/new` and `art/new`, only `who` reworded ("pointed ears", never long). Haiku, two reads: 14 figures, one a cell, no wrong limb, the same head. Height and points are in `fx/points.json` (1.50 px a cm, none failed). The way, for the next one: the row (E-0564), the splash line (E-0620 `batches/from-play.json`), `table.py merge`, splash, faces and prompt into the finished set (E-0627), `check/ready.py`, copy the sheet, `check/newsheets.py points`.

## The rest of the sheets (counted 2026-12-28; draw after the Codex reset, 3 January 2027, 10:34)

The designer: "for enemy sprites and merc sprites how many are left to draw", then "save and record".

| | All | Drawn | Left |
|---|---|---|---|
| Mercs | 3,606 | 861 | 2,745 |
| Thralls | 1,920 | 408 | 1,512 |
| Enemies (E-0654) | 4,608 | 2,146 | 2,462 |

- **Left** = every row of the unit table (E-0564 `tables/*/rows/*.json`) without `airaider-splash/pages/pose10/out/<table>--<id>.png`. All their splashes and pose lines exist; the 73 shapeshifters are drawn (E-0705).
- **How:** `bulk.py pick 2`, `pick 3` .. `pick 6` (one more merc or thrall of each group a round), then `bulk.py draw 6` (on Codex, $0; 9 to 18 at once also worked in E-0654 and E-0705). Compare `bulk.py state` with the count above before drawing: a round skips people whose sheet exists. `python3 -B pause_at.py` (E-0654) shows how to pause without losing a picture.
- **Room:** about 90 to 100 pictures a percent of the weekly limit, so about 70% for everything. *Claude's order, not ruled on:* mercs, enemies, thralls.
- **On top:** the new combat thralls (E-0707), splash and sheet each, once the designer has seen the table.

## What repeats (2026-12-28, D-1103 point 3238)

Counted over all 6,164 people. Pillory in 90% of the melee mercs' work, a wooden charm in 39% of the spirit people's, the same wall in 43% of the ranged mercs'; bells on 331 people (5.4%, only 27 by trade); 46% rest curled up. The cause: `BUILD` in `grow.py` gave each building one narrow line, and no check looked over the whole cast.

The new instructions: `work2.md` (the brief) and `work2.py` (`grow` makes the idea books `pool/work2.json`, about 120 a place and as many for practice; `pilot` wrote `work2-pilot.json`, 52 people). Each batch says how many are at the station and how many are out: half for fighters, three quarters for everybody else. In a sparse checkout set `OLD` to a full one. **Next, on the designer's word:** all people without a sheet, about 120 drawn pillory sheets, then the trades (six down to 10 each), the held bells, the rests, the new RPG jobs.

**The missing RPG jobs (Claude's proposal, waiting for the designer):** `repeats/rpg-missing.json`, 51 jobs, 110 people. From 269 jobs of about 60 games (from memory, `repeats/rpg-jobs.json`), each looked for by a reader in all 6,164 people (`repeats/rpg.py`); a word search alone had missed the ninja, the spellblades and the battle priests. The counting scripts are in `repeats/`.
