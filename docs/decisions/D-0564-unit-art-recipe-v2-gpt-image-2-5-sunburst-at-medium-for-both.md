---
id: D-0564
title: Unit art recipe v2: gpt-image-2.5 Sunburst at medium for both a 1024x1024 splash and a 1280x1024 5x3 sprite sheet with that splash supplied; no row mixes one narrow box with two wide ones; supersedes D-0563
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0563]      # e.g. [D-0003]
superseded-by: D-0565     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0563 (accepted the same day) set the recipe: gpt-image-2.5 Sunburst, a low splash, then a medium 1024x1024 sprite sheet in a 4x3 grid. The designer then asked for a wider sheet with five boxes a row, two rest frames and work in wide boxes, and for medium on the splash too. E-0206 round 8 tested that on the wolfkin and the alchemist. It also tested two trades in narrow boxes, and two trades in wide boxes on a fourth row; the designer dropped both.

Measured (E-0206 round 8):
- **Splash:** medium 1024x1024, 439 image tokens, $0.0155.
- **Sprite sheet:** medium 1280x1024 with the splash supplied, 378 image tokens, $0.0264-0.0267. The wider sheet gets slightly fewer tokens than the 1024x1024 square (439).
- **Per merc:** $0.042, about $16 for 384.
- **Frames:** the walk (mid-stride + passing) still differs clearly; the two rest frames read as breathing.

## Decision

The designer's rulings, verbatim:
- "pls try making the image slightly wider so we can fit FIVE images per row (by slightly i mean enough so 5x3 is the same box size for each as before). try with: base1, base2, walk1, walk2, victory | rest1, rest2, wind up, attacking (two size) | damaged, work1, work2, work3, work4"
- "(alternatively make the work two cells wide each)", then "no for two wide dont want fourth row" and "just remove the 'second ojb'"
- "actually just use medium for both splash and sprite"
- then "why is the third row misaligned?", "maybe having a weird two-wide in second row is causing ai to get confused", and "try this too: keep 5x3 grid. top one is base base walk walk victory. second is damaged work1 work2 work3 work4 (two kidns of work, each one cell). thrid is: rest1, rest2, wind up, attack (2 wide)."

D-0563 stays in force except for the following changes:

1. **Splash:** `gpt-image-2.5-sunburst`, `images/generations`, 1024x1024, quality **`medium`**. E-0041's splash prompt, unchanged.
2. **Sprite sheet:** `gpt-image-2.5-sunburst`, `images/edits`, **1280x1024**, quality `medium`, with the splash from step 1 as the only input image. Generator: E-0206 `gen8.mjs` with `LAYOUT=wide3 SPLASHQ=medium`.
3. **Layout:** 5 columns x 3 rows of 256x341 boxes, cyan-outlined, filling the image. **No row may hold one narrow box followed by two wide ones.** That row came out 25-105 px off the columns in 9 of 10 sheets; every other row shape lands within 3-20 px.
   - **Current layout (the designer's latest, aligned 4 of 4 on plain box wording):**
     - Top row: idle A, idle B (breathing in), walk A (mid-stride), walk B (passing), victory.
     - Middle row: hurt, then trade 1 frames A and B and trade 2 frames A and B, one cell each. The trades are the merc's top two non-battle skills; each frame shows only the tool in hand and at most one small object.
     - Bottom row: rest A (sitting), rest B (the same pose breathing out, head tilted, eyes half closed), attack wind-up, the attack (a wide box).
   - **The alternative, one trade in two wide boxes:** the bottom row is hurt, work A (wide), work B (wide). It needs the merged-cells wording to stay aligned: a grid of 5 equal columns where each wide box fills two merged cells (4 of 4 aligned, against 1 of 10 with plain wording).
   - The designer picks between the two; the current layout is the default until then.
   - Generator: E-0206 `gen8.mjs` with `LAYOUT=swap SPLASHQ=medium`; the alternative uses `LAYOUT=wide3 GRID=merge`.
   - `grid-check.py` measures each sheet's box lines against the grid; a sheet more than about 20 px off should be re-rolled.
4. **Animation:**
   - idle loops A and B;
   - the walk alternates A and B;
   - victory alternates with idle A;
   - rest loops A and B;
   - attack plays idle, wind-up, then the attack;
   - hurt plays idle, then hurt;
   - each trade loops its A and B on its building tile.
5. **Where it is used** (unchanged from D-0563, the designer's words): "these images we just reuse for the prototype and theo ffline version. in the online ai version its created on demand". The online version calls the same two steps per merc.

## Consequences

- **Cost:** about $0.042 a merc ($0.0155 + $0.0265), about $16 for 384. On demand it costs the same per merc. Batch processing halves the image output price where latency allows.
- **Moderation:** a medium wolf splash was once refused for "violence" and passed unchanged on a retry. The generator should retry a moderation refusal once or twice before flagging the spec (E-0041 did the same).
- **Before a full run** (unchanged from D-0563):
  - every spec's work pose gets the minimal-props rewrite;
  - foe sheets are untested with this recipe;
  - the wolf's greatsword still reaches the left box edge in most frames, even with a general line asking a long weapon at rest to be angled to fit;
  - the engine loads a splash and a 5x3 sheet per merc.
- **Design page ui-ai.md (Images):** carries the recipe. D-0563 is superseded.

## Options considered

- **Two trades in narrow boxes with the wide attack in the middle row:** read fine and aligned; the designer's later order moves the attack to the bottom row.
- **Two trades in wide boxes on a fourth row (1280x1360, $0.031):** dropped by the designer.
- **Low splash ($0.0083):** replaced by medium at the designer's word. The medium splash is richer, for $0.007 more.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
