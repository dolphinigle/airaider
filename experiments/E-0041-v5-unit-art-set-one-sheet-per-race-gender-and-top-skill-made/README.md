---
id: E-0041
title: v5 unit art set: one sheet per race, gender and top skill, made hot
date: 2026-11-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can a fixed set of hot unit sheets, one per race, gender and top skill (372 at about $0.006), replace per-hire generation for the v5 prototype?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0316 generates a merc's sheet on hire or keep (Luna only), so offline and Claude-stand-in games have no unit art. The designer asked (2026-11-02) what a fixed set costs, one D-0319 sheet per (race, gender, skill), assigned by the merc's highest-star skill ("good enough for prototype"), and for four samples first: "they should be hot. So a wolfkin muscular guy, a human hunky guy, a sexy elf, and one more". If the samples land, the full set replaces per-hire generation (a designer decision).

## Setup

`node gen.mjs <wolfkin|human|elf|catfolk>`: E-0037 run 5's D-0319 prompt (gpt-image-2, low, 2048x1024, splash plus six poses on magenta), with hot subject lines; the sixth pose works a non-battle skill. n=1 each.

## Result

**Run 1 (four samples, $0.024):** wolfkin bara greatsword (mining), human hunk sword and shield (smithing), elf frost sorceress (alchemy), catfolk rogue twin daggers (cooking). $0.0060–0.0062 each, all clean on the first try: one character across seven drawings, the work pose reads. `samples/four-samples.jpg`. 
**Run 2 ($0.025; designer: "pls ensure the splash arts are not all same pose-y ... For catkin, pls make catkins basically just humans but with cat ears, not furries"):** a splash pose per sheet (leap from above, kneel with shield, over-the-shoulder glance, low pounce crouch), catkin as a human woman with cat ears, and a style line Claude rewrote in its own words. The splash poses varied as asked, but the style drifted from the accepted one: the designer: "make sure you use the corerct one. we did MANY experiments". `samples/run2-four-samples.jpg`, discarded.

**Run 3 ($0.025):** D-0319's prompt verbatim (E-0037 `gen2.mjs` GRIDW, generalized in `gen3.mjs`); only the subject, the work line and the per-sheet splash pose change. All four clean on the first try, poses varied, catkin human with cat ears. `samples/run3-four-samples.jpg`. Lesson: the style line is a fixed asset; copy it from the decision's named prompt, never rewrite it.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
