---
id: E-0208
title: Unit art table v3: 45 rows per race and gender for the new fight styles
date: 2026-11-13
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the E-0041 table be rebuilt for the D-0576 style list (45 keys per race and gender, 540 in all) against the E-0048 mix scaled to 45, with military clothing at 5%, reusing the old rows?
verdict: Yes; 540 rows (12 x 45) pass the code check and a pairwise within-gender audit; the code check alone missed most sameness (one idea per key, recolored outfits, the same hook in new words)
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

**Audit (2026-11-13).**
- **The designer's ask:** "pls check that across ALL RACES but on the same gender, there are no two characters with the same persona right? even among say bad boy there are differences?", then "same as clothing", then "armor can vary, like full armor white, full armor black, chain armor, sleeveless armor", then "you can 'combine' personas / clothings ... for example, bad boy tsundere".
- **How it ran:** one fresh Opus auditor per gender compared every pair inside each persona family, and every same-key and same-subtype outfit pair, and fixed the tables in place (`audit-brief.md`, `audit-man.json`, `audit-woman.json`).
  - **Men:** 142 rows changed. Examples: five apologisers, five nappers, three white chef's coats, about nine aprons over bare chests, six thieves in the same black leathers.
  - **Women:** 112 rows changed. Examples: six pit-fighters, four debt collectors, three drill-mistresses, five black corset gowns on Dark magic.
- **Adults:** the youth-word check covers novice, apprentice, schoolgirl, pleated skirt, cute, giggle and pout. Shy and blushing stay: the designer: "faint blushes -- whats wrong with that?", "same with shy women, whats wrong with that?".
- **Lusty (designer: "yea add a lusty one", "one of the women should be a lusty sadist. its staple in gacha", "her face should be like blushing or the like all the way"):**
  - one lusty woman per race (`lusty.py`); the dragonkin Leadership commandant is the lusty sadist with an always-flushed face;
  - three of the seven lecher men are openly thirsty.
- **End state:** `table-check.mjs` prints ok on all 12 tables. `dup-scan.py`'s remaining pairs were read by the auditors and judged different characters or looks. No third reader has re-checked the audited tables.

**Colors (2026-11-14).**
- **The designer's ask:** "also for color shceme, its varied?", "in particular there should be only few characters with similar color schemes", "color scheme combination*", "its fine for some to be more common than others individually", "but the color SCHEMES should be varied", "do also check if any color is completely unused".
- **Before:** the tables passed the code check, but its color test checked only the format. 45 schemes were near-identical inside a table, 242 men's and 269 women's pairs were similar across the gender, main colors leaned red, orange, brown and grey, and pastels other than cream, magenta, lime, olive and yellow were rare or missing.
- **The new check, `color-check.mjs`:** it judges only the three-color combination. Two schemes are compared as the mean RGB distance after the best matching of their colors. Within a table nothing may be under 35; across races within a gender, nothing under 30. Single colors may repeat freely.
- **The pass:** an Opus agent (with a fork) recolored 177 rows and rewrote their color words (`recolor.py`, `recolor-*.json`, `colortool.py`), bringing in the scarce colors and pastels.
- **Result:** both checks pass. The women's navy and lavender stayed few: the white and silver region is crowded.

## Verdict

The table is ready for pose writing: 540 rows, counts on the E-0048 mix scaled to 45, military 5%, no two characters or outfits alike within a gender, and no two similar color combinations (color-check.mjs). The code check catches counts, rules and word-for-word repeats. A fresh reader, comparing pairs, catches the rest: one idea per key, recolored outfits, and the same hook in different words. Run both before trusting a generated table.

**Sheet fix pass for D-0586 (2026-11-14).** The designer moved what is in the picture onto the sheet. Two Opus agents (men, women) added `work` (the camp trade, a work skill; at most 3 fight-style rows per trade per table) and `transform` (Beast form only, split out of `gear`) to all 540 rows. They shrank companions and spirits bigger than a tiger (men 18 rows, women 9; e.g. the wolfkin beastmaster's bear → a wolverine, the elf's stag → a deerhound), removed shoulder carries (11), and reworded worn outfits to whole (22). They kept one deliberately ragged outfit per table (`clothing_subtype` "ragged"; the designer: "its a 'clothing choice' ... add a little like 1 per combination") and one tongue-out (the wolfkin knife-thrower's tease). `table-check.mjs` checks all of it, and both checks exit 0. Logs: `fix-d0586-men.md`, `fix-d0586-women.md`. Open for the pose writer: horses named in a few twists or trades (stablemasters, drovers) stay out of the cell.
