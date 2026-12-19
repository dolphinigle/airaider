---
id: E-0579
title: Enemy sprite styles in a staged battle with Chunky Mini mercs
date: 2026-12-19
status: running
type: lab
question: Which enemy treatment reads best against Chunky Mini mercs in a battle at game scale?
verdict: The original pilot paused after the Woodcut Bell-Wrecker. Revised prompts ready with Shaded Mini and the approved idle.
decisions: [D-1103]
commit: 64ac4d185
---

## Question

The designer, verbatim, "can you mock what a battle looks like now? and can you generate other arstyles samples for the enemy sprites? the splashes looks good." Keep E-0578's approved splash inputs. For the same encounters, compare the current Chunky Mini with a taller Flat Cel and a high-contrast woodcut treatment. E-0570 to E-0572 and E-0578 showed why to compare movement as well as standing poses.

## Setup

Two matched groups, the three Bandit Heavyweights and three Insect Rogues. One opaque ten-pose sheet per enemy per alternative, built-in Codex subscription only. Keep the template, splash, pose text, ink and background fixed. No new draw for Chunky Mini. No vision checks or changes to installed art.

The [original pilot prompts](prompts/) are frozen. E-0560's enemy template and the matching E-0578 splash are the two inputs in that order. The pilot stopped when the designer moved the merc comparison first (pt 1796). Only `raw/woodcut/sheets/2.png` was saved in this experiment. Do not assume other in-flight requests completed.

## Result

The current-style battle and merc alternatives use the actual stage in [E-0580](../E-0580-merc-muscle-definition-in-four-full-sprite-styles-at-combat-/README.md).

## Verdict

No enemy sprite comparison verdict yet.

## Next

Run `python3 build.py` for the pt 1797 comparison in `raw/pt1797/prompts/`. It uses the shared Idle B on every sheet. The new control is Shaded Mini. Keep the same approved splashes, template and pose list for Flat Cel and Woodcut. The original pilot with a different idle stays separate. Reuse the stage with fixed Shaded Mini mercs.
