---
id: E-0211
title: unit art pose trial: 8 mercs from the E-0208 table posed under D-0586 and drawn via the Batch API
date: 2026-11-14
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do poses written to the D-0586 pose rules draw as written, in one cell each, the same outfit in every box, for 8 varied mercs through the Batch API?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Step 2 of the unit-art plan (NOW.md): before posing all 540 E-0208 rows, pose 8 trial mercs picked to stress the rules and draw them. The designer picked the 8 ("those 8 sounds good"): the dragonkin lusty sadist commandant (flushed in every box), the catkin feral raider (natural weapons, furry, the ragged outfit), the human beastblood brawler (Beast form: two-in-one splash, change in the wind-up and attack), the elf naginata noble (long weapon in narrow cells), the wolfkin eclipse sorceress (chuunibyou taste flag, wolf girl), the human crossbow sniper (shy on an adult), the wolfkin beastmaster (companion in every cell, a kept row), the orc weaponsmith (compact work, props).

A pose fails if its box crops it, if the outfit drifts between boxes, if a long weapon or the companion breaks the cell, if anyone reads young, or if the beast form shows where it shouldn't. Most pass → write the 540 the same way; a class of failure → fix the rule or template first.

## Setup

- `trial-specs.json`: the 8 specs, written by Claude (Opus 5.5) from the E-0208 rows under E-0206 `pose-writer-rules.md` (D-0586). Face lines reuse the E-0041 specs where the row kept its character.
- `prompts/`: the 16 rendered prompts (E-0206 `prompt-final.mjs`, with D-0586's `transform`, `windup` slot and same-outfit line).
- `batch-run.mjs`: `splash <run>`, then `sheets <run>` after the splashes land, `poll <run>`. gpt-image-2.5-sunburst, medium, Batch API.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
