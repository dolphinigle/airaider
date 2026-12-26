# The 810 paper drawings: all drawn (2026-12-26). How to draw one again

**DONE:** every race, gender and job has its drawing (point 2630): masters `v6/paper-drawings/RACE-GENDER/JOB.webp` (assets repo), all of them on https://claude.ai/artifact/H8gN1vrrQ4EKr59HAFV8ef.

**When the designer points at one:** say what it should show in plainer words in `table/RACE-GENDER.json` (`reword.py` `ch()`), then `python3 rest.py redo codex pd-RACE-GENDER--JOB`, read `raw/look/report.txt`, `python3 rest.py save pd-RACE-GENDER--JOB`, `python3 gallery.py /mnt/work/airaider/airaider-splash/pages/paper-all`, and send the changed files to the page. The steps below are the ones the bulk run used (`bulk.py` draws all that is missing, `triage.py JOB ..` picks the reports worth reading).

## Settled, do not reopen

- **One drawing for each race, gender and skill or fighting style:** 9 x 2 x 45 = 810. Merc, thrall and captive share it; only the strip beside the portrait tells them apart (point 2515). No laurel, chain, bars or collar in a drawing.
- **Always a woodcut,** one black ink on pure white, on every screen (points 2510, 2516). `prompts.py` holds the words; change none of them.
- **The 18 drawn are accepted** ("looks good. go as planned", point 2542, said of the first five; the other 13 were shown after). Don't redraw one unless the designer points at it.
- **Until a unit's own drawing exists,** everybody of that race and gender uses their `two-handed-heavy.webp`.

## Before you start

1. **Ask the designer: the API or the Codex subscription, and how many now.** The paid API only on their word, with the estimate first: $0.108 a drawing, about $1.95 for one job in all 18 races and genders, **$86 for all 792**. On 2026-12-25 about $42 of their $80 was left (a rough count; ask). The Codex subscription costs nothing extra and resets on 30 December 2026, 4:20 PM.
2. Look what is left: `python3 rest.py left` (run everything from this folder). If it says the masters are not linked: `node tools/rec.mjs links` from the repo's root.
3. Which jobs first is the designer's to say. *Claude's suggestion:* the fighting styles before the work skills, since most mercs show one.

## A batch: about five jobs, 90 drawings

1. `python3 rest.py draw api bow crossbow fire frost holy` (or `codex` in place of `api`; `--dry` first shows the number and the price). It makes the prompts from `table/`, draws, then checks. On the API ten are drawn at once, 45 to 60 s each. Run it detached and wait for it; do not poll. A second run draws and pays for only what is missing, then checks the whole batch again.
2. **Codex was tried on 2026-12-26 with Bow, all 18:** 50 to 80 s each, four at once, no refusals; blind, Haiku took them for the same artist as the accepted ones (slightly fewer and thicker strokes: 29 a row against 35). The designer: "looks good. i think you can go ahead and generate verything" (point 2630).

   **The bulk run (since 2026-12-26 10:13): `setsid nohup nice -n 5 python3 bulk.py > raw/bulk.err 2>&1 &`,** five at a time, about four a minute, each checked as it lands; the same command goes on after a stop. `raw/bulk/log.txt` says how far it is, `raw/bulk/JOB.txt` is a finished job's report, `raw/bulk/STOPPED` why it stopped. Then: read the reports, `redo`, `save` all, commit both repos, show the designer. **Size: 1254 x 1254** (the page prints it at 1100; the first 17 were drawn at 2048 on the paid API, larger than needed). On the API give the agreed size: `SQUARE=1280x1280` (points 2671, 2673: the lowest that works, proposed first). Check that the lines are as many and as thick as in `docs/img/concept-art/paper/woodcut-the-measure.jpg`; show the designer two or three.
3. **Read `raw/look/report.txt`.** Each drawing has what was asked, what the code found (size, ink, edges) and what Haiku saw. Redraw only where the picture fails:
   - the thing of the job is missing or reads as something else,
   - the animal is the wrong one, or its body is clearly wrong,
   - letters, a person, a filled black area, an animal cut off at the edge.
   Small things stay; the drawing is printed faintly. Haiku sometimes calls a good drawing odd because the file name says "man" or "woman": ignore that.
4. **To redraw:** if the sentence misled the painter, say it in plainer words in `table/RACE-GENDER.json`; else keep it. Then `python3 rest.py redo api ID ..` (an id is `pd-RACE-GENDER--JOB`), and `save` those ids: that replaces a saved one too. One redraw each, then list what is still weak for the designer.
5. **Not drawn or refused** (the run lists them): run the same command once more, the words unchanged. Refused twice: list it for the designer, never reword it around the filter.
6. **Save:** `python3 rest.py save` puts the masters of the last batch in `v6/paper-drawings/RACE-GENDER/JOB.webp`; give the ids of an older batch or of redrawn ones after `save`. Commit and push them in `/mnt/work/airaider/assets` (only that folder), then this experiment in the repo.
7. **Show the designer** the batch with big pictures: `python3 rest.py page` makes it from the last batch; put that folder's files on a new artifact with `publish_files`. (The first 18, the table and the animals are on [Paper drawings plan](https://claude.ai/artifact/KhvYTXzwHRmJWvWSKHgdaJ).) Say in the message which are weak, how many are drawn and left (`rest.py left`), and what it cost (`raw/cost.json`, redraws added in).

Pictures are read by Haiku only, never by the session itself.

## Learned from the other 792

- **A leg, foot or hoof that holds, kicks upright or pushes something becomes a hand.** Let the animal stand on all its legs and use its horns, head, beak or tail.
- **A spirit of a tree or a ghost beside an animal became a woman:** say the thing itself has a face ("a birch with a sleepy face in its bark").
- **Giant pandas come out with solid black patches:** "The dark patches of its fur are drawn only with fine open lines."
- **A slender sword held in the middle became a spear:** plant it upright, name its grip.
- **Mammoths' tusks float:** "two big tusks grow from beside its mouth".
- **The Codex image tool has no size field;** asked for one it fails. A square prompt gives 1254 x 1254.

## Learned while drawing the first 18

- **Say it in plain words.** "As if greeting a giant cousin" was drawn as a second animal, and the weapon was lost. The comparisons in the table that named another creature or thing are reworded (27 rows); a few harmless ones are left.
- **A weapon must look like one at a glance.** "A giant standing stone hammer" became a pillar, "an upright axe" a staff. If a weapon stands on end, name its handle and its head.
- **A horn or muzzle on a handle melts into it** (the orc man, the northern man, the eastern man). A gap or a clear touching point helps.
- **Say how a string, rope or chain runs from end to end** ("pulled down into a V from the bow's two tips"): the monkey's bowstring was first tied to a branch.
- Good ones have 8.5 to 13.1% ink and reach all four edges.

## Open

- **The orc woman's hammer: drawn again 2026-12-26** (the old one: `raw/pics/pd-orc-woman--two-handed-heavy-old-1.png`). Before: it read as a pillar, offered to the designer as a redraw ($0.11), not answered yet. The words for it, *Claude's*: "In side view, a bison butts the iron head of a giant war hammer lying on the ground, its long wooden handle pointing away, cracks racing through the earth."  To draw it: change the row, then `rest.py redo api pd-orc-woman--two-handed-heavy`, then `save` it.
- **Which drawing a unit gets when it has several skills** is not settled: *Claude's reading* is the fighting style for a fighter, else the best work skill.

## In the game

The master is one ink. The unit's three colours are dealt over the strokes and printed at strength 2: [art-on-paper.md](../../docs/design/art-on-paper.md), "Colouring it" and "Printing it". `colour.py ID` does the colouring for a test, `page-pd.cjs ID=Name` puts it on a real page of the mock.
