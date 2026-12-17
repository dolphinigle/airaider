---
id: D-0563
title: Unit art recipe: gpt-image-2.5 Sunburst, a 1024x1024 low splash then a 1024x1024 medium boxed sprite sheet with that splash supplied; the shipped set serves the prototype and offline game, the online AI game makes the same per merc on demand
status: superseded         # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0564     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-13: "i think our current sprie arstyle isnt good ... keep the SPLASH artstyle, its excellent. just the sprite. Goal: we want for example, for walking to have two (or three?) sprites so it looks animated. We want sprites of them working too so we can put it on the tiles." Today's sprites (D-0319, E-0041) are the splash shrunk down, one drawing per pose.

E-0206 tested sprite styles, sheet layouts, sizes, qualities and models over seven rounds. What settled the recipe:
- **One sheet per merc blurs at low quality:** gpt-image low gives an image a fixed image-token budget set by its shape, not its area (3072x1024 got 103 tokens, 2048x1024 132), so ten figures on one wide sheet come out blurry.
- **The square splash wins:** a splash drawn alone at 1024x1024 (196 tokens) looks richer than the 683x1024 panel of a shared sheet. The designer: "the square one is EXCELLENT".
- **Supplying the splash keeps the outfit:** with the splash supplied as the reference image, the sprite sheet keeps its outfit, cape, straps and weapon; from text alone they drift. The designer: "splash supplied low looks best".
- **The newer models are cheaper at medium:** gpt-image-2.5 costs the same as gpt-image-2 at low but medium is 4x cheaper (439 tokens, $0.0155 a 1024x1024 image, against 1756 and $0.055). gpt-image-2.6 spends 824 tokens even at low ($0.027). Sunburst and Flare cost the same within a version; Sunburst is the full model for detail and precise edits, Flare is smaller and faster (OpenAI's docs).
- **Walk wording:** "left leg in front" / "right leg in front" gives the same stride twice, and so did near/far wording. A mid-stride frame plus a passing frame (legs together, one knee lifted) comes out clearly different. The designer proposed it: "do only two poses for walk, but one is mid stride, one is the 'passing'".

## Decision

The designer's rulings, verbatim:
- "ok i think we can do gpt 2.5 low for splash and medium for sprites for now."
- "for style, just do mini anime only."
- "total 12 tiles i think: 2 base, 2 walk, 1 victory, 1 damaged, 1 WIDE attacking (remove wind up for now), two WIDE work", then "narrow is a lot better, so we have to extra space ... the extra should go to a new resting sprite (eg sitting down), and, for the one where we still keep two walking sprite, for attack windup."
- "do only two poses for walk, but one is mid stride, one is the 'passing'."
- "rmb these images we just reuse for the prototype and theo ffline version. in the online ai version its created on demand", with "most importantly pls record this fact/findings so that later when we wire image generation on demand to user we know what to use."

**The recipe (one merc, two calls, about $0.036):**
1. **Splash:** `gpt-image-2.5-sunburst`, `images/generations`, 1024x1024, quality `low` (196 image tokens, $0.0083). The prompt is E-0041's splash prompt: `prompt.mjs` sentences, `subject(spec)`, the spec's splash pose, STYLE and RENDER_C. E-0206 keeps it verbatim in `raw/r3-splash-*-1024x1024-a.txt`; the generator is `gen7.mjs`.
2. **Sprite sheet:** `gpt-image-2.5-sunburst`, `images/edits`, 1024x1024, quality `medium` (439 image tokens, about $0.028 with the splash's 1,024 image input tokens). The splash from step 1 is the only input image. The prompt (`gen7.mjs`, mode `sprites`, walk `w2p`):
   - opens "The reference image is this character's splash art: draw the sprites as exactly this character …";
   - uses E-0041's subject, adult and hurt-tear sentences;
   - asks for the mini anime sprite style;
   - ends with a magenta background.
3. **Layout:** cyan-outlined boxes filling the image in 3 rows of 4 units:
   - top row: idle A, idle B (breathing in), walk A (mid-stride), walk B (passing);
   - middle row: attack wind-up, the attack (a wide box), hurt;
   - bottom row: victory, work A, work B (narrow, minimal props: the tool in hand and at most one small object, no furniture or scenery), resting (sitting).
4. **Animation:**
   - idle loops A and B;
   - the walk alternates A and B;
   - attack plays idle, wind-up, then the attack;
   - victory alternates with idle A;
   - work loops A and B on the building tile.
5. **Cutting (code):** find the boxes from the cyan line profiles. Key each box's magenta with E-0041's backdrop measure. Clear the line fringe. Line every frame up on its feet and its chest band so the body holds still.

**Where it is used:**
- **Prototype and offline game:** a fixed set made once with this recipe and shipped, as D-0327's set is today.
- **Online AI game:** each merc's art is generated on demand with the same two calls. This is a later build, not v5; D-0327 still holds for v5.

## Consequences

- **Price:** the shipped set costs about $14 for 384 mercs (two calls each, $0.036). On demand it costs the same per merc. Batch processing halves the image output price where latency allows.
- **Before a full run:** every spec's work pose needs the minimal-props rewrite (E-0206 did the two test mercs, `specs-r5-work.json`). Foe sheets are untested with this recipe. The wolf's greatsword still reaches box edges, a framing fix.
- **Still open:**
  - a bigger idle B and an animated rest (two frames) are optional asks;
  - OpenAI's research leads (a pose-guide image per box, gpt-image-2.6 GIF output) are untested;
  - the pixel cleanup is not needed for mini anime.
- **The game's art shrinks from E-0041's splash-panel sheet to two square images per merc.** The GUI loads the splash from the first and the frames from the second. The engine change comes with the full run, not with this record.
- **The design page ui-ai.md (Images) records the recipe.** D-0319 stays the description of today's shipped set until it is regenerated.

## Options considered

- One call per merc (splash plus sprites on one sheet, 2048x1024 or 3072x1024): cheapest ($0.0095-0.0105 at low), but blurry at low and a mild sprite-style leak into the splash at medium.
- gpt-image-2 at medium: $0.055 a splash, 4x the price of 2.5 medium.
- gpt-image-2.6: about 3x the price at low; its GIF output ($0.026 for 4 frames at 512x512) ignored the magenta background.
- Hi-bit pixel sprites: the designer chose mini anime.
- Sprites from text only, without the splash: $0.008 cheaper per merc, but the outfit drifts from the splash.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
