---
id: E-0680
title: What the mercs say when a new Prestige tier is reached: five lines an archetype a tier
date: 2026-12-26
status: running
type: lab
question: What do the mercs say when the company reaches a new Prestige tier, each in their own voice?
verdict: trial of eight reads well; the full run waits for the archetype document
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 2768: five sentences for each archetype and Prestige tier, 15,200 in all, for the offline game and as the AI's samples.

## Setup

The pool `prestige-cheers` in `tools/pools/specs.mts`. From `v5`: `npx tsx ../tools/pools.mts write prestige-cheers [names] --nothink [--tag p1]`, `show`, `dump`, `merge`. All of it: no tag, 152 calls of about 28 s, four at once.

## Result

- **Trial 1** (`p1`, four archetypes): good voices, but the examples in the tier notes came back from everyone ("a guard nodded at me"). The notes now say how known the company is and give no example.
- **Trial 2** (`p2`, eight): five lines for every tier, voices clearly apart. Left: six of eight open tier 2 with "Nobody knows us yet".

## Next

**Now part of E-0684 `BRIEF.md`, which comes first.** Earlier: **Waiting for the designer's word to go on (point 2777: "no save these first ... then compact").** The archetype document is accepted and the writer already reads it (`voiceOf` in `specs.mts`, 164 keys, 16,400 lines) with the two fixes: at most one line a step on how known they are, signature words in about one line in three. Not yet run.

1. Trial 3, the hardest voices: `npx tsx ../tools/pools.mts write prestige-cheers '^(onee-san|outsider|brainwashed|empty one|ancient one|ojou-sama|tsundere|coward)$' --nothink --tag p3`; read it; do the spoken-line filters drop "Ara, ara" or the outsider's English?
2. All: without `--tag`, in the background, 164 calls, four at once, about 20 minutes; `merge`; read; 20 samples to the designer.
3. A row in prompts.md section 6; real lines in E-0662's mock in place of `says.js`.
4. **Thralls too (point 2781):** they stand in the hall and comment. Add the 30 speaking dispositions to the keys (19,400 lines); no pay, no wish to be free in theirs; "hired mercenary" in the prompt becomes "thrall".
