# Pictures the AI draws in play (v6): the procedure, step by step

For whoever builds the drawing of a unit inside v6 (the designer, 29 December 2026: "do record and save the procedures you do because it'll be used when v6 implements the ai generated images"). It is how the 6,212 mercs and thralls of v6 were made, from a written look to moving sprites, with what went wrong and what stopped it.

- **The rules of the art** (what a splash, a face or a pose is): [unit-art.md](unit-art.md). **What the player sees and edits:** [concept-art.md](concept-art.md) "Character". **v5's working button,** the code to start from: [unit-redraw.md](unit-redraw.md). This page is the pipeline between them; where it and unit-redraw.md differ about cutting, reading or lining up, this one is newer.
- *Lines marked Claude's are my advice, not the designer's ruling.*

## The steps

| | Step | Who does it | Time and price, measured |
|---|---|---|---|
| 1 | The look is written, then the sprite lines | a writer model, two or three calls | 7 to 10 s; 15 to 17 s (Opus) |
| 2 | The splash with four faces | the image model | about $0.055 (2.6 High) |
| 3 | The player keeps it, or draws again | the player | |
| 4 | The sheet of 14 pictures, from the splash | the image model | about $0.067; 88 s in the middle, one in ten over 114 s (offline, on Codex) |
| 5 | Cut out | code | about 8 s of one processor core in Python |
| 6 | Measured: height, effect points, bending points, picture pairs | a cheap vision model, one call a row of the sheet | 14 to 28 s a call, all three at once; about $0.01 a sheet (Haiku) |
| 7 | Lined up, so nobody jumps | code | under 1 s |
| 8 | Saved as WebP with one data file | code | |

The sheet is only drawn from a splash the player has kept: it copies that splash, faults too.

## 1. The words

- **The body in the final words of [body-types.md](body-types.md),** its last column copied whole. The name of the body alone is not enough, and one stray word undoes it: "a big round belly" made a strong man fat, so it reads "a round belly". Keep the belly out of the clothes, the pose and the sheet's line too.
- **No bulge line in a picture drawn in play** (D-1103 point 1093).
- **Say who anybody in the background is** (grown, bearded, unhurt), or the painter makes them up, children too. No young animals, no riding, no Christian crosses or churches: a "friar's habit" drew a cross three times, a "hooded robe" none.
- **Sprite lines:** 8 to 16 words each, one clear moment. Work A and B, and wind-up and attack, are the two ends of **one** movement: same spot, same tool, same hand. [unit-art.md](unit-art.md) section 8.
- **In the same answer the writer fills in what is in each picture, by the rules of [sprite-columns.md](sprite-columns.md)**, which also say what the drawing leaves out (arrows in flight, trails, sparks) (points 3782, 3787): what is held, how they attack, what flies, what is worked on, what needs a particle effect, who else is there. The table says **what**, the vision model says **where** ([effect-points.md](effect-points.md) "The table or Haiku"). When the player edits a pose, one small text call to the same model that writes the poses fills it in again: it is reading, never the vision model's work (points 3925, 3927).
- **And the sounds** (points 3920, 3934): the attack in layers, the work, the free hour, each a name from the closed lists (nothing for a blow on them: only enemies have that, point 3947). **Step by step, with the files, the check, its test cases and what is saved where: [sound.md](sound.md#made-while-the-game-runs) "Made while the game runs".** In short: The words of the question: E-0758 [`pose-sounds.md`](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/pose-sounds.md), put behind the brief for the lines; the lists, other names and stand-ins that ship with v6: `pose-sounds.json` beside it; the check and the question for a pose changed by hand: `pose_sounds.py`.
- The writers' briefs and idea pools: [E-0646](../../experiments/E-0646-v6-sprite-concepts-and-art-lines-for-the-whole-unit-table/HOWTO.md) (`concept.md`, `art.md`, `pool/`); in code: `v5/src/unitart/write.ts`, `v5/server/unitart/sprites.ts`.

## 2. The splash

- One 1024 × 1024 picture, no input picture: the painted scene on the left three quarters, a cyan line, four faces on magenta on the right. A final prompt, whole: [the Roman perfumer](../../experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/prompts/westerner-woman~alchemy-6.txt).
- **What goes wrong:** of 368 redrawn heavy men a reader found something to draw again on 14 (4 in 100).

## 3. The sheet

- One opaque 1280 × 1008 picture. **Two input pictures, in this order:** the empty layout (cyan lines and stand-in figures: v5's `t-v6-layout2.png`), then the splash's painted panel without the faces. The whole prompt of the same woman: `prompts/sheet-westerner-woman~alchemy-6.txt` of E-0710 (its sheet prompts are not in git); it is the same for everybody but the character line and the fourteen numbered lines.
- Rows: idle, sad, leisure, rest, surprised | angry, talk, celebrate, work A, work B | walk A, walk B, wind-up, attack (the wide cell).
- **The ground is always flat magenta (#FF00FF) and its line is the last of the prompt.** Never another colour, never asked for as transparent (the designer, 29 December: "magenta always work").
- **The size that comes back is not the size asked for** (often 1413 × 1113). Work in shares of the picture, never in fixed pixels.
- **What goes wrong:** in 40 sheets by chance, no extra or missing limb; the same leg in front in both walking pictures on 7; the weapon held differently in wind-up and attack on about 10. The designer accepted both. Fewer than 1 call in 100 brings no picture: try once more by itself.
- **A refusal by the image model's own filter is never argued with or reworded around.** Offline the scene was made truly milder. *In play (Claude's): say plainly that this look cannot be drawn and leave the old picture; the player changes the look.* No check of our own is added (point 3743).

## 4. Cutting out

[`cutter.py`](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/cutter.py) is the one to carry over (with `v5/server/unitart/magenta_key.py`, which it calls). **It runs on our server, as it is** ([v6-ai.md](v6-ai.md) part 3); the game gets the finished cuts, so no C# version is needed. In order:

1. **A border the painter drew round the whole sheet** goes: only rows and columns at the very edge that are foreign colour nearly end to end, so feet on the bottom edge stay.
2. **The key,** once over the whole sheet: the ground's real colour is measured, never assumed; what is joined to the edge goes, then enclosed gaps (between arm and body); the rim is un-mixed toward the dark outline.
3. **Put back what is plainly not ground:** every pixel far from the ground's colour and 3 or more from it stays as drawn. Without this the key eats dark plum and violet cloth: up to 10,500 pixels on one sheet, 191 with it (point 3695).
   Then flat areas of exactly the ground's colour are cleared once more: a gap that touches drawn pink is taken by the key for one drawn thing and kept (1 sheet in 136).
4. **Cyan is removed only where the layout's lines run,** the whole strip between two cells: pale blue eyes are cyan too.
5. **Cells by the lines as drawn,** not where the layout had them. A line that cannot be found: the layout's shares are used and it is noted.
6. **A piece that reaches over a line goes whole to the person it is joined to,** so no axe is cut in two.
7. **The 14 pictures are packed on one clear sheet,** each with its box, and its place on the drawn sheet (`at`), which keeps them all at one scale.

**Three checks by code after it,** all quick: [`lines.py`](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/lines.py) (long thin leftovers of the lines) and [`lost.py`](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/lost.py) (what was taken out of the figures) and [`gaps.py`](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/gaps.py) (ground left in a gap). A vision model does not see these reliably: it called such a gap "drawn art". *For v6 (Claude's): 8 seconds of Python is too slow for a player's machine to feel idle; carry it over to C# on a second thread, and compare with the Python on the sheets of `pilot.json` pixel by pixel.* Then `tidy.py` in the same folder wipes what they find, without moving or resizing a picture: a thin line along a frame's own edge, blue or at most 2 pixels wide, and flat ground left in a gap. On the whole cast (6,212 sheets) 41 needed it; the 14 thin pieces it leaves are drawn ones (bowstrings, puppet strings, blood, rain, ground shadows).

## 5. Measuring: two questions to a cheap vision model, at the same time

**The question is final** (points 3758 to 3787; the effects it may name: [particles.md](particles.md)): [E-0738](../../experiments/E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/README.md) `question.py`, told the columns of [sprite-columns.md](sprite-columns.md); `final.py` runs it and builds the data. **Two prompts on the same picture, sent together** (point 3924; what each asks: [particles.md](particles.md) "What the AI is asked about a sprite's picture"; measured in [E-0759](../../experiments/E-0759-the-question-about-a-new-sprite-in-parts-one-two-three-or-fo/README.md)): body and hands in one, what moves (the effects) in the other. Alone, the effects come out better: 46 right of 61, against 25 of 42 from one long question. Body and hands are the same either way. An enchanted weapon gets a close-up look of its own. The spot of a blow is asked only where the text names something struck.

What holds whatever is asked:

- **One call a row of the sheet** (5, 5 and 4 pictures). Eight pictures a call was clearly worse: 25 pixels off instead of 19 on a figure of 430.
- **One ruler over the whole picture,** numbered in the picture's own pixels, at most 1.15 megapixels so that the model does not shrink it. The answer in pixels, not in shares of a cell.
- **Height:** only the idle, 700 pixels tall, on its own ruler: top of the skull (hair counted; not ears, horns or hat) and soles. Code compares it with the outline, with the crown point of the other call, and with talk and the walk when the idle sits or crouches. Two reads agree within 3 in 100.
- **Tell it who this is and what each picture was meant to show** (name, gear, the sheet's lines, the writer's columns). Where the drawing differs, the drawing wins; what it leaves out and the columns know, the columns fill in.
- **A place with a size is asked as a box** (left, top, right, bottom), never as a point with a width and height: the model gives the corner one time and the middle the next.
- **Left and right as seen in the picture,** and "hidden" is an allowed answer.
- **A point that is missing or makes no sense** gives a plain effect at the middle of the body or weapon.
- **Keep the answer as it came,** and make the data from it by code. Then a better rule needs no new look.
- **Never trust a point blindly:** a point just off the figure is moved onto it, one far off is thrown away; the walk's feet come from the pixels.

## 6. Lining up two pictures, so nobody jumps

The game swaps work A for work B, and wind-up for attack, in one place. Laid on the body's middle, the planted foot slid by 20 to 60 in 100 of the figure's height in most attacks: a weapon or a tail shifts the middle. [`pairs.py`](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/pairs.py):

1. The vision model names the one part that does not move (a planted foot, else the seat or hips) and marks it in both pictures.
2. Code takes a small patch round the first mark and searches for it round the second one: the exact shift.
3. If that is weak, every sole on the outline is tried as well.
4. A match counts only when the ground stays level (5 in 100 of the height) and the hips slide less than 42 in 100. Otherwise: the model's own mark, across only; at last the waists.

35 of the first 40 pairs were found to the pixel. The designer on the 20 moving: "they look great, good job" ([the page](https://claude.ai/artifact/L2tAWzweApKSLLFnY6rnCZ)). How the first picture bends into the second, the walk and the breathing: [unit-art.md](unit-art.md) section 8, "THE TARGET FOR ANIMATIONS", with the maths in E-0634 `page/engine.js` and the walk in Godot in E-0640 `godot/main.gd`.

## 7. What is saved

- **WebP, quality 95, full size, exact transparency** (the designer: "everything should be in webp for the game"). About a fifth of the PNG. A sheet still on magenta stays PNG: WebP smears the key colour.
- For each unit: the splash, the four faces, the cut sheet, and one data file (pixels a centimetre, each picture's box and points, held things, swings, the two shifts).
- *Claude's: keep the drawn sheet and the vision model's answers until the player throws the look away. A better cutter or rule can then be run again without paying for a new picture, as happened with the cutter here.*

## What differs in play from the bulk run

| | Offline, for the shared set | In play |
|---|---|---|
| Image model | Codex subscription | the API: GPT Image 2.6 High by default (point 2455) |
| Writer and vision | Opus and Haiku | the player's plan ([ui-ai.md](ui-ai.md), [ai-credit.md](ai-credit.md)) |
| Variety | planned over the whole table | dealt by the engine, one unit at a time |
| Faults | a reader looks, a person decides | the player looks, and draws again |
| Limit | stops at 90 in 100 of the week | the player's credit |

**Not covered here:** live pictures of events, enemies and rooms. Their offline procedures: [scene-art.md](scene-art.md), [unit-art.md](unit-art.md) section 13, [place-art.md](place-art.md).
