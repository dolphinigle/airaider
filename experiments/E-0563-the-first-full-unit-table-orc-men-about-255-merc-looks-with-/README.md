---
id: E-0563
title: The whole unit table: every race and gender, mercs and thralls (6,489 looks), with the real builder and the section 9 checker
date: 2026-12-18
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the ruled table rules (unit-art.md sections 2, 5, 9, 12), run as one builder over all 18 race and gender tables, give 6,489 merc and thrall looks that pass every section 9 target at group, table, gender and whole-table level?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0562 piloted the rules on four groups (36 looks); the designer: "ok looks good now" (D-1103 point 1719). The plan was one table first (Orc men); the designer (point 1728): "why dont you just build everything? instead of just orc? since we already pilot etc", then "because the variety checking cannot be done withotu building everything no? the variety is ACROSS all races/genders?". So the whole table in one run: section 9's gender and whole-table targets need every table. A run where the targets hold only by hand edits, or where the readers find "the same picture" across tables, changes the rules before anything is drawn.

## Setup

- **Groups** (unit-art.md section 2 "Groups and counts"): per race and gender, 17 work skills x 5 merc looks (Intimidation 2 or 3 more, D-1265), 28 fighting styles x 6 (natural weapons for the kin, beast form for the rest), 21 thrall groups (17 work + 4 combat classes) x 5. 18 tables, 1,188 groups, 6,489 looks; the Wolfkin tollmaster of E-0562 kept in his group (pt 1718).
- **`build.py deal`** (code, seeded): every look's inputs for all 18 tables at once, from the game's own lists (`art-deal.json` bodies, heights and fur shares; `archetypes.json`; `content.ts` skills and styles; `places.json`; RESTRAINT_SHARES): body, moment, clothing family or rags cut, place kind then place (never twice in a table, different families and at least 3 kinds in a group, the least used across tables), hour, weather, height, lead archetypes (each 2 to 5 times a table, no temperament twice in a group, a job's lead in at most 3 races of a gender) or dispositions (all 30 seven times a table), restraints (section 5's table), heritage, skin, dress, body hair, fur and hair, bulge, lusty, ragged, a fighter's camp trade. A table-level quota is dealt into groups under each group cap (`spread`), with a repair when a group rule fails.
- **`build.py write`**: one Opus call per group, medium (pt 1707), through E-0553 `llm.py` (the `claude` CLI on the subscription); the system prompt is unit-art.md sections 2 to 7 and 9 and places.md's picture rules word for word. Lanes by job, six at a time, each lane through the 18 tables (men and women alternating), so each call sees the same job already written in the other tables, plus its own table's looks and pose-shape tally.
- **`build.py check`**: section 9's count targets at group, table, gender and whole-table level, and the word rules of sections 3 to 5.
- **Next steps in the run:** the two readers (Opus low) across tables, the rendered prompts and the zero-context read (Opus low, pt 1720), fixes applied, then the designer's read. The sheet poses, the mapping and the drawing come after that read (section 2 rule 11).

## Result

**Sample gallery (2026-12-18, the designer: "can you create an artifact of samples of 10 from the generated ones? do create the images too with codex sub").** At 270 of 1,188 groups written, `build.py sample` picked ten merc looks (ten tables, ten pose shapes; no thralls written yet) and rendered their prompts (`prompts/`); `draw.sh` drew each once on the Codex subscription, three at a time, nothing attached, no zero-context read first. 10 of 10 on the first call, no refusal, 80 to 193 s each. `check_pics.py pics`: all 1254 square, the separator full height at 72.6 to 74.7%, magenta 39 to 53% of the face strip and 0.0% of the painted panel. No vision read. Page: claude.ai/artifact/X4LK3tVzR2oVSgAQCVQFzE, waiting on the designer's read.

**Short settings (D-1103 point 1736).** The designer on the samples: the Hook-Smith "is futuristic? rmg we are aiming for rpgey", the settings "over written", "it LOWERS the quality". The 40-90 word setting with a light clause was this builder's brief (from E-0562), not a ruled rule; the 1,686 looks written averaged 67 words, and the skintight family drew 102 bodysuits. The run was stopped at 302 groups (kept in `rows-v1/`, prompts in `prompts-v1/`, pictures in `raw/pics-v1/`); the rule is now at most 30 words, no story, no light clause, everything reads as a fantasy RPG. Then the designer: "ok redraw these 10 samples with simpler background instructions". `settings2.py`: one Opus medium call rewrote only the ten settings short (24 to 29 words, modern place words said the old way), the rest of each row as first written; `P=prompts-s2 O=pics-s2 draw.sh`: 9 of 10 drawn on the first call, the Southern dual-wield captain refused ("safety_violations=[sexual]"; it drew with the long setting) and held, not reworded (D-1259). `check_pics.py pics-s2`: all 1254 square, separator 73.7 to 75.0%, panel 0.0% magenta. The page shows each pair side by side, waiting on the designer's read. The ten sample groups were also written again under the new brief (`rows/`).

**Checker words, rulings on the way (D-1103 point 1731):** only childlike content is out; young adults, novice, apprentice, cute, giggle, pout are fine; petite never.

## Verdict

**Round 2 samples: the sexier ones (2026-12-18).** The designer: "can you demo a few samples again? in particular the sexier ones". Ten of the new-brief looks, chosen by me by ranking revealing cues in clothes and pose (cleavage, bare skin, slits, bulge), six women and four men across nine races. No thralls yet: their groups come later in the lanes. Prompts are in `prompts-s3/` and the ids in `samples-s3.json`. All ten drawn, one Codex call each, with no refusal. The code checks passed: 1254 square, separator at 71.7-75.1%, no magenta in the panel. They are on the samples page as a "Round 2" tab (X4LK3tVzR2oVSgAQCVQFzE).

## Next

**Resume (the designer's go 2026-12-18; the designer: "short is better", "rewrite ALL the ones already written, just the settings though"):**

1. **Done 2026-12-18:** `build.py resettle` rewrote the 1,686 settings of the 302 groups (0 failed, 0 over 32 words; old ones kept as `settingLong`). My `At {hour}` template gave 203 "At afternoon/morning"; `render_one` now writes "In the afternoon" (`hour_fix`). The checker's "tiled" no longer flags tiled roofs.
2. `nohup python3 build.py write --workers 6 > write.out 2>&1 &`: the other 886 groups, with the new brief (settings at most 30 words, everything reads as a fantasy RPG). Lanes skip groups already written.
3. `python3 build.py check`: every section 9 target; then the two readers (Opus low), `render`, the zero-context read (Opus low) and its fixes, then the designer's read. The sheet poses, the mapping and the drawing after that.

**Clothes (D-1103 point 1740):** bodysuits and leggings are fine, few of them; the 302 groups are not reworded for their clothes ("no need to fix retroactively"). The writer was restarted at 542 groups so the rest are written with the amended rule 7. `rows-v2test/` holds the ten sample groups written whole under the new brief (not used).
