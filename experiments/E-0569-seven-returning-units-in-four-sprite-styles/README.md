---
id: E-0569
title: Seven returning units in four sprite styles
date: 2026-12-19
status: done
type: lab
question: Which sprite treatment carries the seven C designs into small readable poses?
verdict: All 56 poses separated. A balances build and readability, C has the boldest faces. Awaiting the designer’s choice.
decisions: [D-1103]
commit: daddf577e
---

## Question

Compare the flat cel baseline with alternatives on the same seven adults in E-0565. Look at silhouette, recognisable faces and clothing at small size and how the poses read before choosing the v6 direction.

## Setup

Each entry of `prompts.json` is one built-in subscription image generation call. Attach E-0567’s `u-splash.webp` in order (01–04 for suffix 1, 05–07 for suffix 2, see `sources.sha256`). Use opaque output. Save as `raw/pics/<key>.png`. These are two-pose concept studies, with A based on the current MINI instructions. No game assets change.

The designer (D-1103 point 1789), verbatim: "for sprites: lets demo it first. can you demo several styles now." Then "on the same 7 mercs as before".

Use `sha256sum -c sources.sha256` and `sha256sum -c sheets.sha256` to check the exact drawings. Run `BROWSER_PATH=/usr/bin/google-chrome node boards.mjs` here. The viewer removes the magenta for display, sorts connected figures into rows and columns, then fits each into the same box. It uses the existing tier 3 smithy as a backdrop. The two lineups allow up to 151 pixels per figure before the Page scales the board. These are static comparisons. The in-game cutter and animation are outside this test.

## Result

All eight sheets came back at 1536 × 1024. All 56 figures separated, with seven ready and seven active per style. The [art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) shows both lineups and all seven close-ups.

- A uses the current flat cel direction. The wolf’s face, harness and medical bag all read at the smaller size.
- B uses taller figures and finer ink. The build stays close to the splash but the face gets small.
- C enlarges heads and hands. The expressions stand out most. The generator also added black contact shadows under several figures.
- D imitates pixel art. The texture is easiest to see up close. The pixels do not follow a fixed grid.

## Verdict

My pick is A for its balance of adult builds and readable faces. Compare C for the broadest expressions. The letters here refer only to sprites. Illustration C stays fixed.

## Next

Designer review. No sprite change approved from this trial.
