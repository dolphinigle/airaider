---
id: D-0565
title: Unit art FINAL design: a splash-and-four-faces image, then a 5x3 sprite sheet drawn from it; supersedes D-0564
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0564]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0564 set the unit art recipe: a medium splash, then a 1280x1024 5x3 sprite sheet with that splash supplied. Its two trades (four work frames) felt redundant to the designer. E-0206 rounds 9-12 then tested three things:
- face portraits drawn in the splash call, for talking;
- new poses in place of the second trade;
- three row orders, since the alchemist's bottom row kept coming out short and her figures there about 20% smaller.

Measured (E-0206 rounds 9-12):
- **Splash and faces in one call:** a 768x1024 splash panel plus four 256x256 faces fit one 1024x1024 medium call. It costs the same as the splash alone (439 image tokens, $0.017). The box lines land within 3 px, and the faces match the splash.
- **Faces in three-quarter view:** the snout reads properly at a 30-degree turn (the designer: "angled is very very good, much better").
- **Row order:** with rest or wind-up on the bottom row, the alchemist's bottom row came out 295-336 px tall instead of 341, and her figures there shrank. With walk, wind-up and attack on the bottom row, the rows came out even on 5 of 5 sheets (337-344 px) and the figures kept one scale.
- **Bottom-row columns still drift** (42-81 px) because the wide attack box grows. The cutter reads each box from its own lines, so the cut frames don't change.
- **Reference supplied:** splash + faces costs $0.027 a sheet against $0.025 for the splash alone, and shows no difference at sprite size.

## Decision

**This is the FINAL design of the unit art: the two images, their layouts, the poses and their uses. The prompt wording is not final. It can be trimmed and improved as needed (next: Fable refines it) as long as the design below holds.**

The designer's rulings, verbatim:
- "for the 1024 x 1024 splash image generation, ask ai to generate the splash image on the left, then the 256 / 1024 on the right should be for FOUR boxes of expressions ... they are used for talking instead", then "we probably can do face cards / splash together, since they are the same art style".
- "ok expressions do this: base, happy/confident, serious/hurt, shocked/flustered (can be comical shocked too). use cases: base: base card. happy/confident: quest success, level ups. serious/angry: facing boss, losing morale. shocked/flustered: skill check failures, messed up in jobs"; "the happy one should be things like confident grin"; on the angle, "angled is very very good, much better"; on draw c, "yup last one is very very good".
- "lets do leisure and serious/angry (eg crossing arms) instead" (in place of the second trade).
- "ok try this: base1, base2, leisure, rest, rest | serious, damaged, victory, work, work | walk, wwalk, wind up, attack (wide)"; "yea as long as cutter works its fine".
- "ok lets just supply splash + face then. ok this is a good one. pls save and record, in particular, do take care to mark that this is the FINAL design but the prompt itself can be improved as needed."

**Model:** `gpt-image-2.5-sunburst`, both calls at `medium`.

1. **Splash and faces:** `images/generations`, 1024x1024. E-0206 `gen9.mjs` with `FACES=c`.
   - **Left:** the splash in a 768x1024 panel. E-0041's splash text, plus a line keeping the whole body and weapon inside the panel and the clothes whole.
   - **Right:** four 256x256 face portraits stacked top to bottom. Each is chest up, three-quarter view (the head turned about 30 degrees to the right, the eyes on the viewer), with the same angle on all four.
   - **The four faces and where they show:**

     | Face | Shows for |
     |---|---|
     | Neutral | The base card |
     | Happy / confident (a confident grin) | Quest success, level-ups |
     | Serious / angry | Facing a boss, losing Morale |
     | Shocked / flustered (comical allowed) | A failed skill check, a botched job |

   - Each part is outlined in cyan on magenta.
2. **Sprite sheet:** `images/edits`, 1280x1024, with the whole splash-and-faces image from step 1 as the only input image. E-0206 `gen10.mjs` with `LAYOUT=r12`.
   - **Grid:** mini anime style, cyan-outlined boxes in 5 columns x 3 rows of 256x341 cells.
   - **Top row:** idle A, idle B (breathing in), leisure (off duty, a persona pose with one small thing in hand), rest A (sitting), rest B (the same pose breathing out).
   - **Middle row:** serious (arms crossed, a hard stare), hurt (the only pose with torn clothes), victory, work A, work B. There is one trade, the merc's top non-battle skill, with minimal props: the tool and at most one small object.
   - **Bottom row:** walk A (mid-stride), walk B (passing), attack wind-up, the attack (a wide box).
3. **Animation:**
   - idle loops A and B;
   - the walk alternates A and B;
   - attack plays idle, wind-up, then the attack;
   - hurt plays idle, then hurt;
   - victory and serious play idle, then the pose, held;
   - leisure is held (a breathing bob in code, not alternated with the standing idle);
   - rest loops A and B;
   - work loops A and B on its building tile.
4. **Cutting (code, E-0206 `cut8.py`):**
   - **Splash:** cut from the panel.
   - **Faces:** cut from the right column.
   - **Frames:** each box comes from its own cyan lines, so the bottom row's column drift doesn't matter. The magenta is keyed out, the line fringe cleared, and every frame lined up on its feet and chest band.
   - **Checks:** `grid-check.py` measures the column lines and the row heights. A sheet whose row heights miss by more than about 20 px is re-rolled, because uneven rows mean uneven figure scale.
5. **Where it is used** (unchanged from D-0563): a fixed set made once for the prototype and the offline game; the online AI game makes the same two calls per merc on demand (the designer: "these images we just reuse for the prototype and theo ffline version. in the online ai version its created on demand").

## Consequences

- **Cost:** about $0.044 a merc ($0.017 + $0.027), about $17 for 384. Batch processing halves the image output price where latency allows.
- **Talking uses the faces.** The speech-bubble screens (quest stage, Reward, Base report) show a face picked by the moment: the AI or the event picks one of the four. Talking is not a sprite.
- **The prompt is open to improvement.** Next, Fable trims and improves both prompts (`gen9.mjs` FACES=c, `gen10.mjs` LAYOUT=r12) without changing the design above. The refined prompts are then saved and a small confirm round run before the full set.
- **Before the full run:**
  - every spec gets one trade's minimal-props work pose and a leisure pose;
  - the wolf's greatsword still reaches box edges (a framing fix);
  - foes are untested with this recipe;
  - the engine loads a splash, four faces and a 5x3 sheet per merc.
- **Design page:** ui-ai.md (Images) carries this recipe. D-0564 is superseded. D-0319's sheets stay in use until the set is regenerated, and D-0327 still holds for v5.

## Options considered

- **Talking as a sprite:** dropped for the faces.
- **Two trades (D-0564):** the four work frames felt redundant. The second trade's cells went to serious and leisure.
- **Rest or wind-up on the bottom row:** the alchemist's bottom row and figures shrank there.
- **Sad as the fourth face:** replaced by shocked/flustered.
- **Faces straight on:** the snout read badly.
- **Splash only as the sprite reference:** $0.002 cheaper with no visible difference. The designer chose splash + faces.
- **A guide-grid image to keep the columns straight:** not needed while the cutter reads each box.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
