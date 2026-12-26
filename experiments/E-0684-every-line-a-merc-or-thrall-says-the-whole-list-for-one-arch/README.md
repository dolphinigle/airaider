---
id: E-0684
title: Every line a merc or thrall says: the whole list for one archetype
date: 2026-12-26
status: running
type: research
question: At which moments does a merc or thrall speak, and how many lines does one archetype need?
verdict: proposed, 301 moments and the curios; the moments answered, the curios wait for the designer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 2778: the entire list of lines to write for each archetype, before anything is written.

## Setup

Read in v5: `quest/dialogue.ts` (every stock table), `week/notes.ts`, `events/post.ts`, `text/remarks.ts`, `relations`, the chronicle's ties, the prompts, the pools; the v6 rulings and concept art; E-0676's 360 finished curio tables; the reward rows of events.md. `lines.txt` is the source: moment, when, flags, a sample in three voices (hand-written by Claude). `python3 page.py` counts and makes the page (`page.html`) and `counts.json`.

## Result

- The page: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ (slug `4c7fbf79-dc30-450e-a974-4802bd14c8c1`).
- Round 2 (point 2781): 301 moments, the designer's cuts and additions in. Round 1 had 271. Curios: 4,680 with 9,398 skills: 56 pairs of kind and skill, 523 with what is at stake.
- Speed: 100 kept lines take 28.3 s and about 3,100 tokens written, four calls at once (E-0680's trials): about 51,000 lines an hour, if the subscription's limit allows.
- Point 2769's list missed: relationships by name (15), needs by name, the enemies, the lands, answers to hiring, sending away, lessons and loans, and that thralls comment too.

## Next

**START HERE.** Every line is split by gender (point 2801), so the trial is being written again into `raw/t2` (started 2026-12-26 21:22): `./run.sh t2` resumes it. Then `python3 checks.py`, `hear.py`, `show.py t2 --book > trial.txt`, and the designer looks. The bulk is NOT started. The first trial, not split: `raw/t1`, and `trial.txt` until the new one replaces it.

The first trial (`BRIEF.md` steps 1, 2 and 5) is done on 2026-12-26 and waits for the designer's look; the bulk is NOT started. All its lines, to read: [trial.txt](trial.txt) (16,925: eleven voices, every moment, own lines for Cooking, Roguery, Intimidation, Unorthodox and Blood). After the designer's word: change what they ask in `moments.txt`, `skills.txt` or the prompt in `write.py`, then the bulk, one group after another: `VOICES=all SKILLS=all ./run.sh bulk opus prestige`, then own, "week,paper", out, lands, foes, boss, after, home. Still to write for the bulk: `final.py` (raw to `final/<archetype>.json`, the curio line marked `placeholder`) and the one shared set of muffles for the two gagged thralls.

**The scripts.** `lines.py` keys, texts and counts (746,190 lines, equal to `counts.json`); `moments.txt` and `skills.txt` what is true and what is not known at each moment and for each skill; `write.py` the writer; `rules.py` the code checks of one line and the near-copy index; `read.py` the cold reader with planted wrong lines; `checks.py` the checks over a whole run; `run.sh` all of it until nothing fails (resumes); `show.py` random lines, or a whole group. Raw in `raw/t1`.

**The trial's numbers.**
- Writer: Opus, low. Against Sonnet on the same 1,615 lines the cold reader failed 0.8% of Opus's and 2.4% of Sonnet's, and in a blind side-by-side of 32 sets Claude picked Opus 20 times, Sonnet 8 (4 ties). Opus takes 1.4 times as long.
- 18,708 lines came back; the code checks dropped 4.3% (2.6% too like another line); the reader then failed 0.7% (a fact the moment does not give, mostly at bosses). All were written again until nothing failed.
- Planted wrong lines seen by the reader: made-up wrong ones 335 of 335, lines from another moment 117 of 155, another voice's lines 105 of 173 (a sample of the missed ones, read by hand, mostly fits where it was put).
- Speed at four calls: about 41,600 lines an hour written, 190,000 read. The bulk: 13.5 hours of writing at the trial's speed of each group, about 15 with the near-copies that 194 voices will add (an estimate), 2.6 of reading, if the subscription's limit allows; about 16 million tokens written.
