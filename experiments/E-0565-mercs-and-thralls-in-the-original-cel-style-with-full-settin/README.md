---
id: E-0565
title: Mercs and thralls in the original cel style with full settings
date: 2026-12-19
status: done
type: lab
question: Which rendering brings back the early merc faces and still works in full scenes?
verdict: All four treatments compared on seven units and five events. C restores the early hand-inked look. Designer choice open.
decisions: [D-1103]
commit: 4133c8a9a
---

## Question

Can one illustration style recover expressive kemono portraits and keep the new full backgrounds and event readability? Compare the same seven units and five events, including restraint, in each treatment. A treatment that flattens the light of a scene or makes faces hard to distinguish loses.

## Setup

D-0311, D-0319 and E-0041 run 11C supply the original target. Keep E-0564 framing and E-0553 event clarity. E-0551 warns that global saturation flattens scenes. Vary the rendering words alone, with the place still setting the light.

The designer, verbatim:

> The new artstyle is really cool, but it doesnt fit the game. In particular, the portraits looks really weird, especially the furries.

> for the illustration test, also test for events too. pick like 4-5 events

> include at least one event with restraints etc

> for the test, you can use blidger rowanpelt's art/prompt -- its from my current playthrogh, his latest prompt

> dont make them all furries. vary them

> add dragonkin too. so 7

### Source and controls

- D-0311 (1 November) sets the Live A Hero-like target. E-0035 C is the early splash reference. The first unit set in E-0041 kept the clean cel line, then added run 11C's hand inking. Its exact pair survives as STYLE and RENDER in v5/src/unitart/prompts.ts. The current live redraw uses LIVE_SPLASH_STYLE instead.
- A uses the current style. B keeps clean cel shading. C restores the approved run 11C rendering over the cel shadows. D keeps tapered outlines but reserves fine strokes for folds and worn materials. B–D keep scene lighting and omit the old global saturation and flat-block commands (E-0551). This is a test of the old drawing style with new scene quality, not a repeat of the old sheet.
- 01A is the actual original splash.png from Blidger Rowanpelt's latest completed look at selection, m1-mxt89tvs, 18 December at 23:54 Jakarta time. Only the four picture lines from its prompts.txt are in blidger.txt. The live save, sprites, generated art and game code are untouched.
- 02–07 use lean adaptations of the first rows of E-0564 catkin-man/bow, elf-woman/fae, northerner-man/smithing, dragonkin-man/faith, wolfkin-man/thrall-smithing and easterner-woman/thrall-tailoring. E-0553's A Stool by the Door, N1577-2 and N1432-1 and E-0559's e2 and e4 supply the five event concepts. The pillory is torchlit to fit the dark staging. The reader flagged tension between the old ink and clean cel instructions. Their combination is deliberate in C, as approved in E-0041. Scene depth is for the splash panel, the explicit magenta key for the portraits.
- Run `node prepare.mjs` here for the verbatim prompts. A check reverses each rendering substitution against its control. For each file except 01A, use the built-in subscription image generator once, opaque, no attached references or fixed seed. Keep the original PNG in raw/pics under the prompt's stem. This compares independent draws, so variations in composition, expression and costume cannot all be attributed to the wording.
- Run `node boards.mjs 01 02 03 04 05 06 07 08 09 10 11 12` with the v5 Playwright installation (BROWSER_PATH can select an installed Chromium). The display boards in raw/boards use actual cyan rule positions, a neutral backing for the keyed faces and equal display areas. Never rescale the source files. The old bottom row on the [review Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) comes directly from E-0041 samples/run11-splash-compare.jpg.

## Result

The Page has all 48 comparison slots. One is the actual Blidger redraw, the other 47 are new subscription images. The batch stopped with 11D and 12D missing. The two unchanged prompts were run separately. The 12 controls match the two source style lines exactly, and the text outside the style line is identical across each group of four.

All 28 unit sheets have a detectable splash divider and three horizontal portrait separators, giving 112 expressions. The original Blidger sheet is 1024 square and the 27 fresh unit sheets came back 1254 square despite the 1024 request. All 20 events are 1536 × 1024. The original Blidger divider is at about 70% of the width, so blindly using the requested 75% would have clipped his face column. The comparison uses the actual lines and preserves aspect ratios. The default faces are also grouped in a single seven-row lineup.

## Verdict

C is the closest match to the approved hand-inked prompt. In Blidger's quarry scene, the ink describes the fur and arm shadows while the ledges, crane and dust still give the place depth. D is the useful comparison for the face, with broad, clean shapes around his eyes and muzzle. Judge the same choice against the lute, pillory, mandrake, whip and watchtower. The designer picks one illustration treatment. No production prompt or art changed.
