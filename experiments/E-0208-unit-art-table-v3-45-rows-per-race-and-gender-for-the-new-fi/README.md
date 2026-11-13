---
id: E-0208
title: Unit art table v3: 45 rows per race and gender for the new fight styles
date: 2026-11-13
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the E-0041 table be rebuilt for the D-0576 style list (45 keys per race and gender, 540 in all) against the E-0048 mix scaled to 45, with military clothing at 5%, reusing the old rows?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The fight styles replaced the old battle skills (D-0576, D-0578), so the unit art set grows from 32 to 45 images per race and gender (540). The designer's plan (2026-11-13): "(1) get the table readfy for persona/color-scheme/archetype one, then (2) get the posing done, then (3) use batch to generate". This is step 1.

The counts (`quotas-v3.json`) are E-0041's redo-v2 quotas scaled by 45/32, race leanings kept, and a new military clothing family at 5% of the set. The designer: "add military clothing on men too. its a famous archetype (see sadayoshi from Live a hero). same for women", then "put at 5% each". On the page claude.ai/artifact/Xu2KaR1HK1KxgUnsjvCwEs: "distribution looks ok. next, spawn agent to re-create the table. do check the previous versions. do note that clothing can have subtype, e.g., a revealing clothes (subtype military) etc".

The run works if all 12 tables pass `table-check.mjs`, reuse the old characters where counts allow, and pass a reader's check for setting fit and persona spread.

## Setup

`quotas-v3.json` (counts and the 45 keys per table; D-0580's natural-weapons / beast-form split by race), `brief.md` (the writers' rules), `table-check.mjs` (the code check: keys, fields, counts ±1, fur, no mature kemono, youthful words, persona cap 6, twists unique, one key's family in at most 2 races of a gender). Two Opus writers (men, women), each over its six tables; their generators are in `writer-men/` and `writer-women/`. Then one fresh Opus critic per gender (`critic-men.json`, 99 findings; `critic-women.json`, 117), and the writers applied them. `page.py` builds the review page.

## Result

**Draft 2 (2026-11-13), waiting on the designer:** all 12 tables pass the check, 540 rows. Review page: claude.ai/artifact/5QZxedoXwV5zCT3rWi5xei.
- **Designer, mid-run:** "you dont have to keep the old characters, all the images will be redone btw. also good catch on that 'almost all of x are y'". The reuse rule was relaxed, and the spread rule (one key's family in at most 2 of 6 races) was added to the check.
- **What the critics caught that the code didn't:**
  - each new key got one idea in every race (6 identical military crossbowmen, 6 scale-cuirass Draconic rows, 6 relic-and-beads Faith rows);
  - the military quota all landed on Crossbow and Firearm;
  - the "brat" family read young; it is renamed "smug tease" and rewritten as grown women;
  - modern clothes and words (zippers, latex, lab coats, denim, tank tops, "bulldozer");
  - near-repeat twists across races;
  - style errors (a Holy row that reads as Faith, a Dark row that reads as Blood).

  Lesson: a spread rule on the persona family doesn't spread the look; give each race its own take on a key.
- **Left open:** single hex codes repeat across tables (one gold on 14 rows); no table repeats a whole scheme.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
