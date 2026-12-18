---
id: E-0553
title: "About 1,900 new events, each with four tellings dealt by place, tone, people and cause"
date: 2026-12-17
status: running
type: lab
question: Do about 1,900 new events, four tellings each, stay varied when each telling's place, tone, people, kind of moment and trigger are dealt before anyone writes it?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "just draft the list of alle vents from scratch again, and make them vary by tone, location, everything that was already varied" (D-1103 point 1651), after "WAY TOO MANY have samey vibes, either locations, expressions, etc." (point 1645). The first list (E-0516) left place and tone to its writers: 80% of its pictures stood at the fort and 90% showed exactly two people. If the checker or a reader still finds sameness in the pilot, the deal changes before the rest is written.

## The steps (the designer's, D-1103 points 1652, 1653)

1. [done] The old pictures stay as placeholders; the old 2,107 events stay.
2. [done] The frames: `places.jsonl` (260), `deal.py` (1,893), `deal_gifts.py` (280), `deal_factions.py` (225).
3. [done 2026-12-17, point 1675] The pilot: 36 pictures with stories, claude.ai/artifact/X8BeTLCxn7dNhqPNHFLSQ2 (`page.py`). What it taught: `BRIEF.md` rules 6-10 (points 1658, 1663, 1666, 1668, 1674), `docs/design/scene-art.md`.
4. [running since 2026-12-17] The one writing phase (points 1660, 1677, 1679, 1683): the 2,107 live old events too (39 about held captives dropped), new stories and picture concepts; trigger, effect, star and cast roles kept.
   - Frames: `deal_old.py` (run once, done) -> `deals-old.jsonl`, and the thrall tones and faceless frames of `deals.jsonl` mended; `places.jsonl` holds 551 places (`places_more.py`).
   - **STOPPED 2026-12-17 for the fixes of points 1688-1690, the designer OK'd the five samples ("ok i think thast fine").** Done: 42 of 340 main batches (`written/b*`, written BEFORE the fixes) and all 87 Hall events (`written/h*`, before too). The fixes: `BRIEF.md` rules 11 (fits any company with the trigger) and 12 (makes sense from the card alone); `check.py` `allowed` (a building only when the trigger names it); `fix_places.py` moved 7,676 tellings (`raw/moved.json`); `reader.py`, a zero-context Opus reader (effort high) whose flags go back to the writer, inside `write.py`. Tone pilots: `raw/tone/t1.jsonl` (40 before), `raw/tone2/t2.jsonl` (after).
   - **Pilot 2 (2026-12-17, after the fixes):** ten events of ten kinds (`pilot.py`, `page3.py`), written with the reader (0 faults left), all 40 tellings drawn on Codex; page claude.ai/artifact/94EuEjC5hg9CLBRWk63Csj. The designer's read: point 1696.
   - **Pilot 3 (2026-12-17, after point 1696):** thrall restraints, blood, newcomers general, the wolfkin event redrawn with the beastfolk line; one event a writer call, all at once, pictures started as each is written (about 10 minutes); page claude.ai/artifact/EpPRzg8M2dzP6JRLzsM8Ts. A mend answer's null now keeps the telling written before (it had dropped tellings). The designer: "looks good now" (point 1702).
   - **The mend (2026-12-17, `mend.py`):** for written/b001-b042 and h01-h09 (written before the fixes), the reader reads the old tellings, and every telling that moved place (`raw/moved.json`: 1,047 of them, in 529 of the 622 events), that the reader flags or that `check.faults` now faults is written again through `write.job`; the event's other tellings stand as KEEP lines. `python3 mend.py N [BATCH..]`: the answer goes to `raw/mend/`, the old file to `raw/before-mend/`, and the batch in written/ is replaced. The main run restarted alongside it (`write.py run 7`).
   - **The writer pilot (2026-12-17, point 1706):** the 15 events of pilots 2 and 3 written again by Opus medium, Opus low and Sonnet medium, one event a call (`pilot.py write m3|m4|o3|o4|s3|s4`, `compare.py`; page claude.ai/artifact/7d1yMSqV9X7mt58c6DBEej). Opus low: 59 s and 5,240 output tokens a call against 90 s and 8,684 for medium, stories as good; Sonnet slower, longer, weaker. The designer chose low, then took it back: "put opus medium" (point 1706). Both runs restarted at medium, 20:55.
   - **PAUSED 2026-12-17 22:15 by the designer** (until the tokens reset): main 80 of 340 batches, mend 29 of 51. Resume both, they skip what is done: `nohup python3 write.py run 7 >> raw/write.log 2>&1 &` and `nohup python3 mend.py 3 >> raw/mend.log 2>&1 &`. About 15 min a batch at 10 calls at once. Left for the final pass: events with faults left or missing (about 2%).
   - **Slice of life (2026-12-18, point 1723):** `slice.py` dealt the new kind `a slice of life` (the old 1★ events all, 60% of the new 1★ events' gentle tellings); the briefs say what it is. **On resume, after the mend has finished:** `nohup python3 reslice.py 3 >> raw/reslice.log 2>&1 &` writes the 393 1★ events already written again (180 old, 213 new; every 1★ is low stakes, point 1724) (`raw/reslice.json`); never run it beside `mend.py` (both rewrite written/b001-b042).
   - **A people and the world (2026-12-18, point 1725):** `deal_peoples.py` -> `deals-peoples.jsonl` (81 events, P001-P081: nine peoples x four seasons, three biomes, two shared buildings; mostly 1★ slices of life) and batches p01-p07 in `raw/plan.json`; `check.py` reads the file. The main run writes them with the rest.
   - **A need item or a toggle (2026-12-18, point 1727):** `deal_upkeep.py` -> `deals-upkeep.jsonl` (199 1★ events, 60% of the tellings slices of life and the rest any kind, U001-U199: the mercs' 67 need items, the thralls' 42, the 90 building toggles, read from the ledger; the first tellings at the building that serves or runs it) and batches u01-u17 in `raw/plan.json`; `check.py` reads the file. The main run writes them with the rest.
   - **Sensible, plain triggers; tags ditched (2026-12-18, points 1729, 1730, 1732):** the brief opens with "sensible and easy to read first" (model: Loaf for Loaf at the Ovens) and has the trigger named in the text; `reader.py` fails a card whose trigger is not plainly why it happened. The tags were tried and ditched (`tag.py` removed). The batches written before go through the reader again (a second mend round). `samples.py` (pick, `write`, `prompts`, `page`): two of every category in two tones, written fresh into `raw/samples/written/`, a picture each; first page claude.ai/artifact/4Ed7LQyhyaP1NMzNvjHbj7 (the old samples in `raw/samples/v1/`).
   - **No thralls forced in; no variety for its own sake; Prestige = the fame growing (2026-12-18, point 1733):** in `BRIEF-WRITE.md` (the cast line and "different, but never for its own sake") and the tier brief in `write_more.py`, which now runs `reader.py` and a second call too.
   - **Pictures read at a glance (2026-12-18, point 1734):** the scene is one action of 40-80 words (`BRIEF.md` rule 7), the event style line asks for a clear composition on a simple background (`prompts.py`). The scenes written before are long: written again short before drawing.
   - **Interesting = who they are (2026-12-18, point 1735):** the brief's first rule; a dealt place, tone or kind that bends the story is traded; the reader fails interest from an odd place, prop or twist.
   - **Samples round 2: the standard (2026-12-18, point 1737):** the 56 samples written with every fix (`raw/samples/written/`, the faction, tier and opening sets in `written/more-*`), the designer: "way, way WAY better", "EXCELLENT"; page claude.ai/artifact/4Ed7LQyhyaP1NMzNvjHbj7 (round 1 in `raw/samples/r1/`, the first in `raw/samples/v1/`). The lessons are in the core prompt document, docs/design/prompts.md. No urine or droppings in pictures.
   - **Pictures (2026-12-18, point 1738):** one telling an event first, picked at random per event (seeded); **the other three tellings later**, once the designer is satisfied with the first pass.
   - **THE FULL REWRITE (started 2026-12-18 14:35, point 1739):** `FRESH=1 nohup python3 write.py run 7 >> raw/write.log 2>&1 &` (373 batches) and `nohup python3 write_more.py 3 >> raw/more.log 2>&1 &` (19 sets); both skip what is written, so the same lines resume them. The old output: `raw/before-rewrite/`. `mend.py` and `reslice.py` are retired. Then a final pass, a sample page, the pictures (one telling an event first).
   - **Point 1742, places (2026-12-18 16:00):** stopped at 116 of 373 batches: dealt places and kinds of story bent the stories (artifact "Event rewrite check: places"). The writer now picks the place after the story from the full place list (`write.py` system(), `write_more.py` BASE); only "a slice of life" is dealt as a kind; hour and view are the picture's only; `check.py` fails a telling with no place id. Old output moved to `raw/before-places/`. A pilot first (b003, b005, more-tier-west, more-fe-kingdom), then the same two commands again.
   - **Points 1750-1755 (2026-12-18 evening): stopped; the list is written again from scratch as an EVENT TABLE first** (events.md Part 2, "The pipeline from point 1750 on"). The places pilot's output (b003, b005, more-tier-west, more-fe-kingdom, 8 pictures `p-*`) is superseded; the code edits for mood (prompts.py, check.py MOODS) were never run in bulk. Next: the event table's writer and checks, a ~100-row pilot.
   - **Picture prompt pilot (2026-12-18), three ways on two hand-written samples (`art_pilot.py`, pictures `raw/pics/ap-*`; artifact "Event pictures: three ways to prompt").**
     - **The ways:**
       - A: the art director row (moment, place, people, mood, hour, view).
       - B: the card text alone.
       - C: the card text plus the row's people, mood, hour and view.
     - **Haiku's story scores:** A 7 and 6; B 8 and 7; C 7 and 3.
     - **B ignores the version.** It picks its own crowd: 5 men and 2 women where all men were wanted, and nearly all plain humans.
     - **C's words pull in props.** "Meals" drew a feast.
     - **A alone controls the people and the place.** Its misses are in the moment's wording: the pot was drawn beside him, and the onlookers were given food.
     - **Then 8 more events, 10 in all, 30 pictures** (a thrall at the Laundry, dice, a hunt, lovers at the hot springs, desert thirst, hail with no people, a cruel merc and a defiant thrall, silver from home).
       - **Haiku's average story score:** A 6.6, B 7.0, C 7.2.
       - **B drew the wrong people in 4 of 10, and nearly everyone plain human.** The wrong four: women in all-men pictures, people in the no-people hail picture, and no rider.
       - **A's place descriptions pulled in things the story doesn't have:** the springs' snow monkeys made a winter night, and the canyon got a falling boulder.
       - **C drew a thrall in a revealing tunic.** The people line needs a "thralls are never sexual" clause.
       - **The Haiku reads must run outside the repo:** the project's stop hook ate the answer.
     - **The designer picked C** ("yup C is excellent"; D-1103 point 1759). Place descriptions are generic, not specific.
     - **Round 2: C against D, where D is C plus one generic place line** ("a big castle kitchen", `GENERIC` in `art_pilot.py`).
       - **Haiku's average:** C 7.0, D 7.4.
       - **The place fixed C's feast miss** (Skipping Meals: 4 to 6) and put each scene where its story is.
       - **The art director's place choice keeps the variety;** with C, the model picks the obvious place every time.
       - The designer: "C with location is best"; a plain place for every picture (point 1762).
   - **Phase 1, the event table (points 1750, 1754, 1755; the designer: "pilot a few from each cateogyr first"):** `table.py` (`write`, `check`, `read`, `brief CAT`; `TABLE_RUN=pilot2` picks the folder), brief `BRIEF-TABLE.md` (it pulls events.md Part 1's rewards and triggers and prompts.md's writing rules at run time), 13 categories (`CATS`) of 3 slots, star and side given, the rest the writer's. Output `table/<run>/<cat>.jsonl`, `stats.json`, `reads.json`. Page: claude.ai/artifact/ApCn8mp7cxn4pdXstEozEV.
     - **Pilot 1 (39 events, 156 variations):** sensible and plain on the whole, the triggers said in words. Code: 4 faults. Reader (Opus low): 27 cards failed (17%), 11 events whose four were one incident with other props (bread, blanket, boots). Also: "the women"/"the men" forced into the text to fit the versions ("women" in 15% of texts); repeats across categories (two "Last Man in the Steam", two reckless loot losses); refugee children; the thralls' category drifting to a merc's act; effects too big for their cause (a roll in the snow, a week of hard work).
     - **Fixed for pilot 2:** others named by what they are, never by gender, all adults; an `incident` field per variation, the four different in what is done; the effect's size follows from the story; keep to the category's trigger kind; code checks a title used twice in the table and children. For the bulk: each call sees the general lines already written; a mend pass with the reader's reasons.
     - **Pilot 2 (the fixed brief, same slots):** reader 21 cards failed (13%), code 2 faults; no gender words in the texts; effects fit their causes better; the thralls' category stays on thralls. The reader still calls 10 events "one incident", most of them four acts of one cause (a defiant thrall's four sabotages), which I read as fine; real repeats: two hidden-treasure finds, one bargain twice. Left: missing reasons (the squad ate the fish they knew was bad), which the mend pass is for. The designer: "ok i think its fine".
     - **Five pictures from pilot 2** (`table_pics.py`, art rows by hand, way D; the designer: "pick a few and generate images for me to read, like 5"; "i cant read all of those too many": the page shows the five on top, the pilots folded). Haiku's story scores 8, 7, 8, 6, 7. The thrall clause is in the people line ("A thrall is a captive worker and is never shown in a sexual way"). Haiku flags the woman smith's low-cut top; the weakest is the bandit chief (6), whose disguise and road barely show. The designer: "all excellent!" (point 1765). New artifacts went white for the designer (both a page with the pictures embedded and one with files); the five show on top of the older pictures page, claude.ai/artifact/Cy1XtnQxunktAVwFRFFpA3.
     - **Pilot 3, 104 events** (`TABLE_RUN=pilot3 TABLE_PLAN=8`: eight slots a category, good side ~62% of the value by plan; the designer: "next is 100 ish fill in then pilot again right before the mass fill in?"). Written four slots a call, each call seeing its category's events so far (triggers | general line). Then `mend`: every event with a code fault, a failed card or "not four incidents" went back to the writer once with the reasons (text only; the first texts and reads in `table/pilot3/first/`, before and after in `mends.json`). Before the mend: code faults in 16 events, the reader failed 52 of 416 cards (12.5%), 12 events not four incidents. After: code faults in 4 (a text a few words over 40, a long general line), 30 cards failed (7%, 24 of them in mended events), 12 not distinct (mostly other events than before: partly the reader's noise). Stars 35/34/22/8/5 (1★ to 5★), good share of value 61%. My read of 10 at random: four real incidents each, effects fit, plain words. Shown on top of the pictures page (round 4).
     - **The full run's first 106** (the designer: "for the 7% just do 2nd pass, 3 passes at most. if after 3 pass no go just take the best among the three"; then "yea do the 100 first to see the final qualities. pick like 5-6 random ones generate image put in artifact"). `run_full.sh` with `TABLE_SHARE=0.025` (each category's first 2.5% of the shuffled full plan, 4,000 in all: 2,000 / 1,000 / 500 / 300 / 200 at 1-5★, each cell 60% good). One call at a time per category (two calls side by side in a category repeated each other: 3 of 4 in a test, which `dupes` caught), then `dupes`, check, read, `fix`. First read: 48 of 424 cards failed (11%), 25 events with code faults, 11 not four incidents, no repeats. After three passes: 5 cards (1.2%), 0, 1; 6 events kept their best version. Stars 46/27/18/10/5, good share 57%. Six random cards drawn (`table_pics.py tq`, art rows by hand, way D, no Haiku): round 5 on the pictures page. The rest resumes from these (`./run_full.sh`).
   - **Main run:** `nohup python3 write.py run 7 > raw/write.log 2>&1 &` (340 batches of `raw/plan.json`, about 12 events each, -> `written/b*.jsonl`; about 5 hours, a little more with the reader). Safe to stop and start: a finished batch is skipped, the brief is read afresh for every batch, the pilot's drawn tellings are kept. A usage limit: it retries for about 2 hours, then skips the batch; run it again for what is missing. After a subscription switch: kill it by PID and start it again (its waits grow to 32 minutes).
   - **Then:** `python3 write_more.py 3` -> `written/more-*.jsonl`: the factions' 225 firsts, the Prestige tiers' 342, the openings and winter (24). The 25 raids stay as they are (approved, point 1601), unless the designer says otherwise.
   - **Then mend:** events missing or with a non-empty `bad` field, titles used twice; read a sample from many batches (b001, b002 were read: strong).
   - **The Hall and extra quests (points 1685, 1686):** 87 events, `deal_hall.py` (run once, done) -> `deals-hall.jsonl`; `python3 write.py run 4 h01 h02 h03 h04 h05 h06 h07 h08` -> `written/h*.jsonl` (the main run writes what is missing too). Check with `python3 check.py written/[bh]*.jsonl`.
5. Variety checks (`python3 check.py written/b*.jsonl`; races even, orc women at half, point 1655), then a table page (an artifact: every event, its tellings, places and tones, filters; samples) for the designer.
6. The pictures, Codex only.

**One of each (point 1656):** 280 more events (`deals-gifts.jsonl` by `deal_gifts.py`, `BRIEF-GIFTS.md`), one telling each, on top of the 1,893; six are in the pilot (`frames/p3`).

**Not done yet:** in the engine, a star's one-of-each events sharing 10% of its good weeks, and row 20 fixing the race and gender or the relic subtype; also the "last week's quest went to a place of kind X" trigger is not in the engine (D-1103 point 1643).

**When it goes into the game (after step 5's OK):** `events-list.json` takes the new `ai`, `texts` (title and text), `takes` in the one order (men, women, mixed man first, mixed woman first) and `free`; the shown text is the shown take's own (fire.ts newsLine reads event-news.json by its own hash today: drop that pool); the new events' `effects` (row, what, sign) become engine rows sized by the star; factions -> `faction-events.json`; tiers, openings -> their files. Old pictures will not match the new stories until redrawn: choose then whether a story goes in with its picture.

## Setup

1. `places.jsonl`: 260 places with their own look, from the 50 buildings' stages and the 360 quest locations (an Opus writer).
2. `deal.py`: 1,893 frames (`deals.jsonl`), four tellings each, seeded; `names.json` is the game's own names (E-0516 `names.mts`).
3. `BRIEF.md`: the writers' brief; Opus writers, two at a time. A pilot first, shown to the designer, then the rest.
4. `check.py`: the variety checker. Text only: no pictures are drawn (D-1103 point 1650).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
