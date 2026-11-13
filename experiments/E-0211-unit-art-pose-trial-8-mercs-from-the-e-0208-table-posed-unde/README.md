---
id: E-0211
title: unit art pose trial: 8 mercs from the E-0208 table posed under D-0586 and drawn via the Batch API
date: 2026-11-14
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do poses written to the D-0586 pose rules draw as written, in one cell each, the same outfit in every box, for 8 varied mercs through the Batch API?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Step 2 of the unit-art plan (NOW.md): before posing all 540 E-0208 rows, pose 8 trial mercs picked to stress the rules and draw them. The designer picked the 8 ("those 8 sounds good"): the dragonkin lusty sadist commandant (flushed in every box), the catkin feral raider (natural weapons, furry, the ragged outfit), the human beastblood brawler (Beast form: two-in-one splash, change in the wind-up and attack), the elf naginata noble (long weapon in narrow cells), the wolfkin eclipse sorceress (chuunibyou taste flag, wolf girl), the human crossbow sniper (shy on an adult), the wolfkin beastmaster (companion in every cell, a kept row), the orc weaponsmith (compact work, props).

A pose fails if its box crops it, if the outfit drifts between boxes, if a long weapon or the companion breaks the cell, if anyone reads young, or if the beast form shows where it shouldn't. Most pass → write the 540 the same way; a class of failure → fix the rule or template first.

## Setup

- `trial-specs.json`: the 8 specs, written by Claude (Opus 5.5) from the E-0208 rows under E-0206 `pose-writer-rules.md` (D-0586). Face lines reuse the E-0041 specs where the row kept its character.
- `prompts/`: the 16 rendered prompts (E-0206 `prompt-final.mjs`, with D-0586's `transform`, `windup` slot and same-outfit line).
- `batch-run.mjs`: `splash <run>`, then `sheets <run>` after the splashes land, `poll <run>`. gpt-image-2.5-sunburst, medium, Batch API.

## Result

**Run t1 (2026-11-14, direct calls per D-0587; the batch submitted first was cancelled before any line ran).** 8 splashes and 7 sheets in about 4 minutes, $0.34 (splash ~$0.0175, sheet ~$0.027). Gallery: https://claude.ai/artifact/4VqpHb1cEZzyW48Lsfb88Z; samples `samples/t1-*.jpg`.

- **Worked:** one cell per pose held on all 7 sheets (long weapons upright in narrow boxes, level only in wind-up and attack); same outfit in every box; every carried item placed; the per-merc wind-ups match their attacks; the wolverine sits in every box at a fitting size; Beast form two-in-one splash and the change in wind-up/attack/victory drew as written (brawler); the commandant's flush held in every box and portrait; the sniper's shy look reads adult in the splash.
- **Missed:** the raider's sheet was refused by the safety filter (`sexual`); his splash drew the bulge under the ragged breechclout very pronounced, likely the cause with the hurt tears. Bottom rows short on 4 sheets (commandant 393/362/269 px, naginata 311, eclipse 316, beastmaster 325; asked 341), shrinking walk/wind-up/attack figures; the brawler, sniper and smith are even. The eclipse cape hem drew tattered. The commandant's splash stands instead of striding. In the mini sprites the sniper's round face reads younger than the rest.

**Heights (designer: "Not all of them should be as tall as the cell. i think youd want to try assigning HEIGHTS"; commandant 168 cm, brawler 185 cm, a 2.2 m cell).** `measure-heights.py` finds each box and the figure in it. On t1 every standing figure fills 91-98% of its box though the template asks 75%. Run h1 put the height in the prompt (2 draws each, `height_cm`, "reaches only 76% ... about 260 of the 341 pixels"): commandant 96% and 93% (asked 76%), brawler 94% and 92% (asked 84%), no change. Scaling in code works: `height-mock.py` scales each figure by its own box height (rows come out uneven) and then once per merc so idle A stands at its height; idle, serious, victory and walk stay in proportion and she reads clearly shorter (`samples/height-mock-code-scaled.png`). So `height_cm` stays out of the prompt and goes to the game.

**Measuring tape (designer: "put a measurement tape from 0 to 2.2m at the left of each row"; run tp1, `TAPE=1`, 2 draws each).** The model draws the tape (a 40 px column, 0 to 2 m marks) in every row but still sizes figures to the box: commandant standing boxes 95-98% (her head near the 2.1 m mark, asked 1.68 m), brawler 87-98% (asked 1.85 m). Row evenness maybe better: commandant bottom row 299 and 333 px with the tape against 263-290 px in three draws without; brawler unchanged (306-322 vs 318-336). Samples `samples/tape-*.jpg`. Moving the height into the tape paragraph in the designer's words ("Use this tape as the guideline ... WHEN STANDING ... 168 cm, so about 76%"; run tp2) changed nothing: commandant 96-97%, brawler 91-96%.

**Drawn template (run tm1, works).** `make-template.py` draws the empty sheet (tapes, cyan boxes, magenta, a yellow dashed head line at height_cm in every narrow cell); the edit call gets it as the first image and the splash as the second, and the prompt says to draw into it with standing heads touching the line. Heads land on the line and rows come out even (commandant 333-341 px). Standing boxes, measured with the line ignored: commandant 84-90% including horns and ponytail (head line at 76%; before 96-98%), brawler 83-89% (asked 84%; before 92-96%). Sheet cost rises to $0.039 (a second input image). The line and tape are removed in code. Samples `samples/tmpl-*.jpg`, `samples/template-168.png`.

**Template without the tape (run tm2; designer: "now remove the 'height meter' on the left").** Boxes back to full width, only the head line guides height. Standing boxes: commandant 87-91% with horns and ponytail (head on the line), brawler 85-86% (asked 84%); rows even. Same cost as with the tape ($0.038 a sheet; the template image is the same size either way, +$0.011 against no template).

**Tiny template (runs ts5, ts25; designer: "what if for the template file you give a tiny version of it instead?").** `make-template.py --scale`: the same sheet drawn with thicker lines and shrunk nearest-neighbour. Input image tokens per sheet: no template 1024, full 1280x1024 template 2304, half (640x512) 1856, quarter (320x256) 1344. Sheet cost $0.027 / $0.038 / $0.035 / $0.031. Heights still hold (one draw each): half commandant 82-85%, brawler 85-92%; quarter commandant 89-92% with horns (head on the line), brawler 83-91%. The model scales the template's line width up with it (designer: "the blue line got way bigger though?"). Drawn box-line width in the sheet: no template 5 px, full template 4-5, half with 2 px lines 7-8, quarter with 2 px lines 11-15, quarter with 1 px lines 7-8, **half with 1 px lines 4-5** (run ts5b; heights commandant 86-92%, brawler 84-90%; $0.035 a sheet). Sample `samples/tmpl-quarter-commandant.jpg`.

**Mannequin template (runs mq1a/b; designer: "first you make the ai create a 'sample image' of just someone standing ... scale it appropriately according to the character height ... put on the template ... keep the head sizes similar").** `make-mannequin.mjs` drew one grey mannequin in the mini style (direct, medium, $0.013); `make-template.py --mannequin` cuts it out, scales it to height_cm and stands it in every box of the half-size template. The model replaced every mannequin (none left), rows even on these four sheets. Standing boxes: commandant 83-89% with horns and ponytail, brawler 85-91%, about the head line's result; head sizes come out alike, but the commandant reads nearly as tall as the brawler in idle A (`samples/idle-compare.png`). $0.035 a sheet. Samples `samples/mq-*.jpg`, `samples/mtemplate-168-s0.5.png`.

**Stand-in plus head line (runs sd1a/b, best so far; designer: "try with both mannequin and the line. and instead of mannequin should be a character like a 'normal' character. and instruct to have the same head size ahnd height").** `make-mannequin.mjs standin` drew a plain ordinary person in the mini style; `make-template.py --mannequin raw/standin.png --line` stands it at height_cm in every box of the half-size template with the yellow head line. The prompt asks for the same height and the same head size as the stand-in. Standing boxes: commandant 77-81% including horns (line 76%), brawler 82-88% (line 84%); she reads clearly shorter than him; rows even; no stand-in left. $0.035 a sheet. Samples `samples/sd-*.jpg`, `samples/stemplate-168-s0.5.png`, `samples/idle-compare.png`.

**Style-matched stand-in (runs sd2a/b; designer: "i thikn you want the stand in to have the same artstyle though?").** `make-standin.mjs`: an edit with the smith and sniper sheets as style references draws the plain person in the sprites' own style (`raw/standin2.png`). Standing boxes: commandant 75-81% (line 76%), brawler 82-88% (line 84%).

**Stand-in in stock poses (runs ps1a/b; designer: "best if the mannequin is doing poses too corresponding to each ... but very standard poses so the ai dont just copy it").** `make-standin-poses.mjs` draws the style-matched stand-in in 7 plain poses at one scale (stand, step, pass, sit, kneel, crouch, lunge; `samples/standin-poses.jpg`); `make-pose-template.py` picks one per box from its pose text and scales them all by one factor to height_cm. The prompt says the stand-in shows only size and how low the pose sits. The model drew every pose from its own text (no copied stand-in pose, none left over). Standing boxes: commandant 77-80% with horns, brawler 82-90%; sitting, kneeling and lunging boxes at the same scale. $0.035 a sheet. Small miss: the commandant's walk B drew torn breeches. Samples `samples/ps-*.jpg`, `samples/ptemplate-*-s0.5.png`.

**Calibrated stand-in template (runs ps2-ps4; designer: the stand-in "art style is still wrong? dont we want slightly bigger head"; "i want 14 different images for the standin too"; "the walking one in particular we want it to be absolutely correct"; "the attacking one is slightly too big"; "you want to calibrate it properly since this will be the 'template'"; "should draw him with a sword"; "remember the tallest character we have is like 2m"; "you want him to hold the sword horzontally then"; "not like a child at 1.5m ... make him stockier when short"; "you can use high if needed").**
- The stand-in goes through the merc pipeline (`standin-specs.json`: splash, then sheet A with one pose and expression per box, sheet B with other postures), so it has the mercs' head size and finish; redrawn with a plain sword (`raw/lib/`; the first version is in `raw/lib-v1/`).
- Fixed in the merc template too: the old PASSING line ("the near knee lifted and bent") drew a high marching knee and the stand-in passed it on; the passing frame is now "the other foot lifted only a little off the ground and swinging forward past the standing leg at about mid-shin height" (`prompt-final.mjs`).
- Single figures redrawn at high where the library failed: the walk pair (`make-standin-walk.mjs`, the sword low with its tip at head height), the victory (`make-standin-one.mjs`, the sword held level just above the head; the overhead sword reached 45% of the body above the head and could not fit a 2.2 m box), the idle (the tip at head height).
- Calibration by eye (`calib.json`, `calib-strip.py`, head crops of the 185 cm template): full height is the straight-standing figure (idle A stands with bent knees, 12% shorter); per-figure head-size factors (idle x0.82, victory x0.97, kneeling work x0.9, walk x0.94). Shorter mercs get a stockier stand-in: height exact, width x(185/cm)^0.5.
- `make-pose-template2.py` picks each box from sheet A or a sheet B posture by its pose text. Result (ps4, 2 draws, the same two mercs at test heights): standing boxes 150 cm 70-76% (line 68%), 168 cm 74-78% (76%), 185 cm 79-80% (84%), 200 cm 84-86% (91%): order and gaps hold, the tallest a little under their line; the 150 cm commandant reads as a petite adult; victory fists cross the line; nothing clips at 200 cm. Samples `samples/heights-4.png`, `samples/ps4-*.jpg`, `samples/ptemplate4-*.png`.

**Final template (runs ps5-ps6).** The designer, on the sword library: "having sword is bad. lets use the non sword version of the guy because the sword appears on the girl"; then "the line should be the HEIGHT of the character. 2m = 2m tall character"; "change the victory pose so his fingers form a V therefore its exceeding the yellow line, to give the ai example that exceeding yellow line is fine for non head"; "the original wak is better imo where his legs is lifted"; "sheet A in general is better".
- The unarmed library `raw/lib-v1` sheet A for every box; the victory replaced by a V sign above the head (`make-standin-fig.mjs victoryv`, high).
- The height rule: every standing pose is scaled so the hair top touches the line exactly; the other poses take the straight-standing serious figure's scale; wind-up and attack x0.93 (`calib.json`). The head-size-only calibration had left standing heads 20-50 px under the line, and the model split the difference.
- The template's passing line is back to the original lifted knee (the mid-shin version was undone).
- Result (ps6, one draw each, standing boxes): 150 cm 73-74% (line 68%, horns included), 168 cm 78-80% (76%), 185 cm 84-87% (84%), 200 cm 88-91% (91%). Samples `samples/template-final-185.png`, `samples/ps6-*.jpg`, `samples/heights-final.png`.

**Correction on rows:** the template does not reliably even the rows. The bottom row came out short with templates too: tm2a commandant 367/367/278, ts5 brawler 393/367/242, ts5b commandant 384/367/262 (tm2b and others even). Uneven rows stay a re-roll or code-normalisation case (normalise each figure by its own box height, as `height-mock.py` does).

**Percent line in words (run pc1; designer: "draw a LINE at 70% of the cell -- this is the character height when standing still, the head should barely touch this line").** No template: "a thin yellow dashed line at 76% of the box height, measured up from the bottom (about 82 pixels below the top)". The model draws the line near the top of the box (about 90%) and the head touches it: commandant 94-96%, brawler 90-91% (asked 84%); rows uneven again. Sample `samples/pct-commandant.jpg`.

**Guide strip in the reference (run st1; designer: "combine the splash art, face, with the line suggsetion? ... on its right, put the example where the lines / separators must be vertically").** `make-refstrip.py` appends a 128 px strip right of the faces (the three row bands, a yellow head line in each); one input image, $0.029 a sheet. The model ignores it: no lines drawn, standing boxes commandant 94-96%, brawler 88-96%. Samples `samples/strip-*.jpg`.

**Model-drawn line (run ln1, the designer's "ASK them to draw a yellow line ... BEHIND the character", no template): fails.** It drew a "1.85 m" line near its own 2 m mark, figures still 93-98%, and it numbered the boxes. Sample `samples/line-brawler.jpg`.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.

Each run folder in `raw/` (gitignored) holds what the model got beside what it drew (designer: "put the images you send to the ai in the same folder"): `input-<id>-1-template.png` (when a template was sent), `input-<id>-<n>-reference.png` (the splash, or the splash with the guide strip), `input-<id>-prompt.txt`. `batch-run.mjs direct` writes them from now on; for earlier runs they were rebuilt from the scripts (prompts only for tm2, ts5b, ts25b, mq1, st1, whose prompt code is unchanged).
