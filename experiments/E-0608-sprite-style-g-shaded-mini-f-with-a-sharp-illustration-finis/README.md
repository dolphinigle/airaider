---
id: E-0608
title: Sprite style G: Shaded Mini F with a sharp illustration finish, toward the round 1 quest orc
date: 2026-12-22
status: done
type: lab
question: Does swapping only Shaded Mini F's finish line for the illustration finish bring the sprite sheets close to the round 1 quest orc (clean, sharp, a big enough head)?
verdict: Shaded Mini G (F's finish swapped for a sharp one) is the sprite style (D-1103 pts 1921-1924).
decisions: [D-1103]
commit:
---

## Question

Pt 1921: the designer likes the round 1 quest orc (E-0607 `raw/pics/Q1.png`, `Q2.png`) as a sprite look: "clean, sharp, but with big enough head". Is it possible at sprite resolution? The orc was drawn about 440 px tall; an approved F sheet's figure is about 330 px in the sheet (290-450 px after the cutter), and both show smaller in play, so resolution is no limit. The orc's figure line was F's own, but the scene's illustration finish sat over it; F's finish asks for "rounded forms, rich cel shading with layered shadows, warm midtones".

## Setup

Art.md's style comparison (one change, same subjects): three of E-0586's approved sheets (03F elf pixie-caller, 04F Nordic axe smith, 07F wedding-dress maker) redrawn with the same template and splashes (`raw/inputs/`, hashes equal to E-0586's sources) and the same prompt, only the finish line swapped:
- F: "Bold dark outlines, rounded forms, rich cel shading with layered shadows, warm midtones and bright highlights. Vibrant colors."
- G: "Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors."
One zero-context reader before drawing (it found "glossy highlights" against the prompt's "no painted light": made "small hard-edged"; "smooth" made "clean"). `draw-sheet.sh` (E-0606's draw.sh at 1280 × 1008), `cut.sh` (E-0586's, the game cutter), `page.py`.

## Result

Page: [Sprite style trial](https://claude.ai/artifact/1wmV2rqZ4LEhVNnpGCQBq7): the target orc, each unit's F and G sheets side by side, and play-size strips (idle, walk, wind-up, attack at 200 px).

- **Draws:** 72-77 s each, 1413 × 1113 like F's; the game cutter passes 14 of 14 frames on all three (the outer cyan border flag as on some F sheets; 03G work frames 85-89% of the idle's size, 04G idle B 111%).
- **Haiku sheet read:** same character, outfit and size across frames; adults (the smith and dressmaker clearly; the elf adult in most frames, a few seated, smiling ones could read younger, as the chibi head allows); thick clean even outlines, two-three flat cel tones, glossy highlights on hair, cloth and metal. Faults: small red specks by the elf's raised arm (row 2), a small pink glow and a gold coin in the air on the smith's top row, an odd seat mound; the dressmaker's attack arm stretched long, an awkward hand in row 2.

- **Haiku blind pair read** (idle frames, unlabelled pairs, against the orc; key in `raw/cmp/key.txt`, which the reader saw listed but says it did not use): F was judged closer in all three, narrowly: elf F 6 vs G 5, smith F 6 vs G 4 (G's smith has a pink-purple smudge behind the belt), dressmaker F 6 vs G 5; head size the same in each pair. The reader describes the orc's shading as layered, with soft mid-tone gradients and hard cel edges on the metal, so G's flatter, cleaner finish moved partly away from it. Elf: adult-coded, but the tiny proportions and open grin push young in both F and G.

### An orc merc in G (pt 1922)

The designer: G is better; try an orc merc. The orc pirate captain (E-0564 orc men, `dual-wield-2`, the demo20 splash cut at its cyan line to `raw/inputs/splash-orc.png`), `prompts/orcG.txt`: 04G's prompt with his identity line and his own 14 poses (work: his Salon job, pouring and toasting wine at a knee-high table). One reader before drawing: the prompt's "no furniture" against the work table (now named as the only furniture), "sleeves streaming" against no motion lines, crossed-blade risks (both cutlasses held parallel or tucked through the belt in every frame). Drawn in 344 s; the game cutter passes 14 of 14 with no flags at all. Haiku: the splash's character in every frame (tusks and beard faint at sprite size), an adult in every frame, no X of the blades, no effects, text or fringe; style 6/10 against the target orc (the target's outline finer, its shading more painted); it scored the sheet 5/10 for the seated and wide attack frames' sizes, which are by design (the cutter's size check passed). Page section "An orc merc in style G".

### G accepted; an orc made like the target (pt 1923)

The designer: "ok G looks good. pls save and record, then try to make an orc similar to the target orc", "compare the SPRITE not splash". **Saved:** Shaded Mini G is the sprite style (commit d3cee854f, made in a code checkout: `v5/src/unitart/sprite-prompt.json`'s rendering, art.md's sprite block and the pages that named F, `test/unitart/parity.test.ts` updated: its guard against "glossy highlight", from the Chunky Mini era, narrowed to "3.5 heads tall"; tsc clean, 40 of 40 unitart tests).

**The orc:** `prompts/orcT.txt`, the orc pirate's prompt with the target orc himself as input 2 (`raw/inputs/target-orc.png`, the crop from E-0607 Q1) and his own poses (a two-handed axe with a one-sided blade, held at a slant wherever it stands up, so no cross; work: splitting logs at a chopping stump). One reader before drawing. Drawn in 88 s; the cutter passes 14 of 14 (flags: the outer cyan border, celebrate 111% and work 117% of the idle's size). Haiku with exact paths only: the same character as the target (skin, hair, tusks, fur mantle, ring mail, red sash, the axe); an adult in every frame; no cross, text or fringe; style 6/10 against the target: the sprite's head bigger, its outline heavier, its cel shading hard where the target's is softer and more painted; the crouched rest frames read swollen. Page section "An orc made like the target", [samples/orcT-vs-target.jpg](samples/orcT-vs-target.jpg).

## Verdict

**Shaded Mini G is the sprite style** (pts 1923, 1924): the designer preferred G on the three trial units and the orc pirate, and was "pretty sure G is the way". The orc drawn with the target orc as its character input only copies its reference, so it is no test of the style (the designer: "if you give the orc as reference doesnt it defeat the purpose?"); the fair version (an orc written in words like the target, his own Clean Cel B splash, then his G sheet: `prompts/orcS-splash.txt`, `prompts/orcS.txt`, `draw-splash.sh`) was written and not drawn.

## Next

The designer's read. If G is taken, art.md's sprite block and `v5/src/unitart/sprite-prompt.json` change, then the quest concepts (E-0607) are redrawn with it.
