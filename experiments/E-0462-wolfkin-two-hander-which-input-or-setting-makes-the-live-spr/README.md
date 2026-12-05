---
id: E-0462
title: Wolfkin two-hander: which input or setting makes the live sprite faces soft (prompt, template, splash, output background)
date: 2026-12-05
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which input or setting (the prompt, the layout template, the splash reference's background, the output background mode) makes the live wolfkin two-hander sprite faces soft, against the crisp in-game set art?
verdict: The output background mode: transparent output draws the faces ~2.3x softer whatever the prompt, template or splash (those three move nothing past noise); the exact old E-0213 request now returns real alpha and is soft too, because in November the API returned these sheets opaque on magenta; and the in-game wolfkin two-hander is a quality-HIGH one-off (E-0213 wolf4), so medium opaque reaches 0.7-1.0 of it
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 5c28153a3         # folder 4; prompts.ts, unitart.ts, images.ts as in the play folder
---

## Question

The designer (2026-12-05), after E-0461: "definitely not magenta the issue. take a look at the faces, even on magenta its not very sharp. this is 2.5 sunburst medium right? ... even the magenta one is not in the same quality as say the two hander wolfkin one"; "lets just focus on wolfkin"; "try various aspects: is it because the splash was not transparent? non transparent \"template\"? try every combination and se which one reproduces or causes the blur".

The reference is the in-game shared art `v5/public/img/units/wolfkin-man/two-handed-heavy-*.webp`. A 2x2x2x2 factorial on that one character: prompt (old exact vs today's), template (old magenta vs t-v76 transparent), splash reference (opaque magenta vs the same keyed to alpha), output background mode (transparent vs opaque). A factor that moves head sharpness well past the ~15% run-to-run noise in every slice is a cause; if no cell reaches the reference, the cause is outside the four.

## Setup

**Which run the in-game art came from (no calls).**
- `git log` of `v5/public/img/units/wolfkin-man/two-handed-heavy-*.webp`: the frames last changed in e514fdf62 "E-0213 wolf greatsword at high quality (run wolf4, direct, $0.13)"; the splash and faces were recut in 46f5874aa (same source, new crop lines). `v6/tools/merc-looks/installed.json` names the row `E-0354:wolfkin-man/two-handed-heavy` (the set's spec file), not the drawing.
- `match.py`: each candidate's figure (keyed, bbox-normalised, 96 px grey) against the webp's. wolf4 matches: idle r 0.998, attack r 0.996, splash r 0.874; every other run (full, wolf1-3, E-0354 bulge2) r <= 0.53. The hurt webp matches no cell well (best wolf4's hurt cell, r 0.33): it was likely touched up after the cut.
- E-0213 `cost.json`: wolf4's splash and sheet ran at **quality `high`** (sheet 1510 output tokens, $0.070); wolf1-3 and the full set at medium (378 tokens, $0.036). The designer's reference is the one high-quality sheet of the set.

**The factorial (`e0462.mts`, `runall.sh`).** One images/edits call per output through `v5/src/ai/images.ts` `editImage` (gpt-image-2.5-sunburst, quality medium, png), the form's `background` and `size` set per cell. Inputs in `raw/inputs/`.
- P prompt: `prompt-old.txt` = wolf4's exact input-prompt.txt (says magenta, boxes, 1280x1024); `prompt-live.txt` = today's `sheetPrompt` on `setLook('img/units/wolfkin-man/two-handed-heavy')` (`liveprompt.mts`; the spec's own wolf4 poses, no pose writer).
- T template: wolf4's `input-1-template.png` (640x512 RGB, magenta, stand-ins and yellow head lines), size 1280x1024; or `v5/server/unitart/t-v76.png` (640x504 RGBA, transparent), size 1280x1008.
- S splash: wolf4's `splash.png` (1024 RGB on magenta, a cyan frame and divider); or the same keyed to alpha by `keysplash.py` (magenta regions of 60+ px, soft band, edges un-mixed from magenta; solid px unchanged).
- B output: `background: 'transparent'` or `'opaque'`.
- 16 cells x 2 samples, a third sample of the 4 extreme cells (the old request and the live recipe, each with B transparent and opaque): 36 calls.

**Measures (`measure.py`, `table.py` -> `measures.json`, `table.md`; code only).**
- Cells from each sheet's own cyan lines (`lines.py`; models move them up to 20 px), else thirds. Idle (row 1 cell 1), hurt (row 2 cell 2), attack (row 3, the wide cell).
- The figure: real alpha when the cell is mostly clear; else magenta keyed by `keysplash.key`; a drawn grey-and-white "transparency" checkerboard keyed by a flood of its neutral tones from the cell border (hard key); cyan and the old template's yellow head line cleared; specks dropped.
- At the sheet's own resolution: head sharpness = variance of the Laplacian of the luminance over the solid figure (alpha >= 250, eroded 2 px) in the head band (top 22% of the alpha box), the mean of idle, hurt and attack; hard edge = in that band, the share of edge px (Sobel step >= 8 grey levels) that are hard (step >= 48).
- Head ratio: E-0461's `headread.py` (Haiku reads skull top and chin on a ruler; feet the alpha bottom), the idle only; 2 of 43 reads past 0.45 dropped. The code neck-notch ratio failed on this figure (the hilt over the shoulder) and is not used.
- References without calls: the in-game webps (their cut is 1.63x the sheet, so their sharpness reads lower by resampling: not comparable), wolf4's raw sheet (the in-game source, high), wolf1-3 and the full set's raw sheets (same recipe at medium, Nov 14), and a live run (`m1-mxa8nxg9`, another wolfkin greatsworder, today's pipeline).

**Haiku blind (`blind.py`, `key.json`, `haiku-verdicts.json`; images in `raw/blind/`).** Face crops (`art.py`: the idle head, 96x96 sheet px placed by the Haiku skull read, at 4x nearest-neighbour, on grey), letters shuffled, R = wolf4's face.
- 18 pairs, B transparent vs B opaque of the same P, T, S and sample: sharper, cleaner lines, closer to R.
- Two rankings of sample 1's eight cells: all B transparent (`rank-a`), all B opaque (`rank-b`).
- Round 0 (`raw/*-round0-badcuts.json`) is void: the live prompt's opaque sheets draw a checkerboard that the first cut left in the crops ("checkerboard noise", "white speckle spray"). The checkerboard key and the skull-placed crop were added and every Haiku read redone.

**Cost:** 36 image calls, **$1.320** (`cost.jsonl`; $0.0360-0.0373 each). Haiku calls free (subscription).

## Result

**The output background mode is the only factor that matters.** Head sharpness, the mean of idle, hurt and attack (samples pooled; `table.md` has every sample):

| factor | level | head sharp | hard edge | level | head sharp | hard edge | ratio |
|---|---|---|---|---|---|---|---|
| P prompt | old | 4919 | 0.410 | live | 4698 | 0.399 | 0.95 |
| T template | magenta | 4438 | 0.386 | t-v76 | 5179 | 0.423 | 1.17 |
| S splash | magenta | 4606 | 0.401 | transparent | 5012 | 0.408 | 1.09 |
| **B output** | **transparent** | **2950** | **0.350** | **opaque** | **6667** | **0.459** | **2.26** |

| cell (P, T, S) | B transparent | B opaque | opaque / transparent |
|---|---|---|---|
| old, magenta, magenta (the exact E-0213 request when B is transparent) | 3058 | 6027 | 1.97 |
| old, magenta, transparent | 3045 | 6423 | 2.11 |
| old, t-v76, magenta | 2797 | 7214 | 2.58 |
| old, t-v76, transparent | 2777 | 8392 | 3.02 |
| live, magenta, magenta | 2687 | 5267 | 1.96 |
| live, magenta, transparent | 2720 | 6174 | 2.27 |
| live, t-v76, magenta | 2924 | 6937 | 2.37 |
| live, t-v76, transparent (today's live call) | 3343 | 7040 | 2.11 |

- With transparent output, all 8 P/T/S combinations sit at 2687-3343 (every output 2215-3928): prompt, template and splash change nothing past the ~15% sample noise.
- With opaque output, every combination is 2-3x sharper (every output 4779-8929). The biggest interaction is T x B (+0.18 log): the t-v76 template helps a little, only when opaque.
- **The old request no longer reproduces the old look.** P old, T magenta, S magenta, B transparent is byte for byte what E-0213 sent. Today it comes back RGBA, about half the pixels clear, head 3058. On 2026-11-14 to 16 the same request came back RGB on magenta, no alpha: every E-0213 and E-0354 sheet checked (60 of 60 each, and wolf1-4) is RGB. The API then ignored `transparent` for these sheets; it honours it now, and its transparent mode draws soft.
- **The live prompt drawn opaque paints a fake transparency checkerboard** (grey and white squares) in all 9 of its opaque outputs. The old prompt drawn opaque gives flat magenta. The opaque mode would need the live prompt's Background line to name a flat key colour (as E-0461's D did).
- **The quality gap to the in-game art.** wolf4 (quality high) heads 8576, hard edge 0.507. The same recipe at medium in November (wolf1, wolf2, wolf3, full): 4553, 6768, 4643, 5711. Today's medium opaque with the old prompt: 6027 (old template) to 8392 (t-v76). Medium opaque reaches 0.7-1.0 of the high sheet; medium transparent reaches 0.35.
- Head ratio (Haiku ruler, idle): 0.21-0.23 for every factor level; wolf4 0.223, the in-game cut 0.235. No factor changes the head size; the model draws about 4.5 heads tall throughout.
- Hard edge follows sharpness: B transparent 0.350, opaque 0.459, wolf4 0.507. The live run m1-mxa8nxg9 (transparent): heads 1821, hard edge 0.313.

**Haiku blind (round 2, 18 pairs, opaque vs transparent of the same cell):**
- With the old prompt (opaque on clean magenta): opaque sharper in 8 of 9 pairs, cleaner lines 8 of 9, closer to R 7 of 9 ("crisp purple-edged outline like R; X is soft with halo edge", "blurry and painterly").
- With the live prompt (opaque on the drawn checkerboard): opaque in only 3 of 9. Its checkerboard key cuts holes in the white muzzle ("blocky with holes and a broken face", "a cut-out hole in the muzzle"). Those crops are not a fair read of the drawing.
- All 18: opaque sharper 11, lines 11, closer 10. Haiku picked the first letter (X) as sharper in 11 of 18.
- `rank-b` (all opaque): the four old-prompt cells take places 1-4 on sharp, lines and closer to R; the checker-keyed live ones 5-8. `rank-a` (all transparent): no pattern by P, T or S.

**Files for the artifact:** `art/manifest.json` (43 records: 7 references, then the 36 outputs, transparent first), `art/face-<id>.png` (384x384), `art/strip-<id>.png` (idle | hurt | attack at 1:1).

## Verdict

- **The softness comes from the image API's transparent output mode, not from any input.**
  - A transparent template, a transparent splash and today's prompt each change nothing.
  - The same call with `background: 'opaque'` draws heads 2-3x sharper, with harder lines, and Haiku agrees wherever the background keys cleanly.
- The magenta era was crisp because the API returned its sheets opaque, though transparency was requested. It no longer does: the identical request is now real alpha and soft. That is why "even on magenta" the current redraws are soft.
- **The two-hander wolfkin the designer holds up as the bar is the one sheet of the set drawn at quality high** (E-0213 wolf4, on the designer's ask, 2026-11-14). The rest of the set is medium. Medium opaque gets 70-100% of its head sharpness; medium transparent about 35%.
- **For crisp live sprites, two levers, both the designer's call:**
  1. Draw the sheet opaque on a flat key colour and key it in `cut.py` (E-0461's Next). The live prompt's Background line must then name that colour, or the model paints a checkerboard. Keying needs despill: this trial's key leaves a thin purple rim, and Haiku saw it.
  2. Quality high for the sheet call: about 2x the price ($0.07 vs $0.036); memory rule: only with the designer's explicit OK.
  Neither prompt wording nor template changes will do it.
- Lesson for docs/findings.md: gpt-image's transparent output mode, not the prompt, template or splash, makes the live sprites soft (2-3x less head detail than the same call opaque); the magenta-era sheets were crisp because the API then returned them opaque despite `background: transparent`, and the in-game wolfkin two-hander bar is a quality-high one-off (E-0462).

## Next

If the designer picks opaque: one small trial of the live prompt with its Background line naming a flat key colour, B opaque, keyed in `cut.py` with despill, on the three E-0461 mercs plus this wolfkin. If the designer picks quality high: 2-3 live sheets at high, transparent and opaque, to see whether high also lifts the transparent mode.

**Artifact for the designer:** https://claude.ai/artifact/1rQw2qMKZG5eoLmPHWqqXM#wolfkin (the references and all 36 faces and strips).

## Follow-up: very sharp templates

The designer (2026-12-05), after the result above: "for transparent: can you try giving them a VERY SHARP template? is the template lburry? can you check?" Today's live call (live prompt, transparent splash `s-tr.png`, `background: 'transparent'`, gpt-image-2.5-sunburst medium, png, 1280x1008), only the template (the first input image) varied, two samples each (`sharp.mts`, cost in `cost-sharp.jsonl`):
- **K** control: `t-v76.png` (640x504) as live, `prompt-live.txt`.
- **L** clean line art: 1280x1008, t-v76's cyan lines scaled 2x nearest (exact); each stand-in redrawn by `sharptpl.py`: posterised to t-v76's own 7 tones (the near-black texture specks folded into the nearest fill), each tone map and the silhouette upscaled 8x (Lanczos, a small Gaussian, argmax / threshold), a near-black outline by distance (3.5 px outer, 1.5 px between tones), box-downsampled 4x. Flat fills, 1 px anti-aliased hard edges, no texture or jaggies.
- **M** sharp exemplar: the same lines; each stand-in replaced by the matching in-game frame (`two-handed-heavy-<frame>.webp`, the prompt's cell order), Lanczos-scaled at one scale for all (0.555, the idle stand-in's height over the idle frame's; the stand-ins' own heights differ by pose, and a per-cell fit would shrink the rest cells 20%), feet on the stand-in's bottom, centred on it.
- L and M use `prompt-full.txt`: the first line's "at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it" became "at full size, a rough layout guide: draw the sprites into it at the same size"; nothing else changed.

**The templates are not blurry** (`raw/sharp/templates.json`, over the 14 stand-ins at each template's own scale; Haiku: all three "crisp", 8/10, `raw/sharp/tplcheck.json`):

| template | Laplacian var | hard edge | partial-alpha px per edge px | note |
|---|---|---|---|---|
| K t-v76 (640x504) | 18778 | 0.452 | 0.88 | hard 1 px edges; the high variance is its jaggy texture specks |
| L line art (1280x1008) | 6357 | **0.544** | 0.86 | the hardest: flat fills, only clean ink lines vary |
| M in-game frames (1280x1008) | 6012 | 0.373 | 2.01 | the softest edges: the in-game cut's ~2 px feathered alpha |
| (K scaled 2x bicubic, not sent) | 1485 | 0.353 | 2.80 | what t-v76 becomes if the API upscales it smoothly |

**Outputs** (`raw/sharp/measures.json`; measure.py as above; head ratio by `headread.py`):

| template | head sharp #1 / #2 | mean | hard edge | head ratio | cost |
|---|---|---|---|---|---|
| K t-v76 (control) | 3339 / 3296 | 3318 | 0.355 | 0.21 / 0.22 | $0.0372 each |
| L clean line art | 3295 / 3140 | 3218 | 0.361 | 0.21 / 0.21 | $0.0408 each |
| M in-game exemplar | 4143 / 4266 | **4205** | **0.429** | 0.24 / 0.23 | $0.0408 each |
| earlier, transparent output (18) | 2215-3928 | 2950 | 0.350 | | |
| earlier, opaque output (18) | 4779-8929 | 6667 | 0.459 | | |
| wolf4 (in-game source, quality high) | | 8576 | 0.507 | 0.22 | |

- K reproduces the earlier live cell (3343). **L changes nothing** (-3%, inside the ~15% noise).
- **M lifts the heads 27% and hard edges 0.355 -> 0.43**: both samples above every earlier transparent output, but below every opaque one; it closes about a quarter of the gap to the opaque mean (and about 70% of the hard-edge gap). Not a size effect: M's figures are 8% smaller (255-259 px vs 272-286), worth about +4% by the earlier transparent outputs' size slope.
- M redraws rather than copies: its idle alpha overlaps the exemplar's at IoU 0.89-0.91, luminance r 0.6 (K and L outputs vs M's frames: IoU 0.73-0.76, r 0.2); the far cells follow it less (rest, walk, windup r 0.1-0.2). The model traces the exemplar's drawing and some of its detail survives; the template's edge sharpness itself does not carry over (M's edges were the softest input).
- 4 calls at full-size templates cost $0.0408 (4520 input tokens vs 4076).

**Haiku blind** (`sharpblind.py`, `sharprank.py`; `raw/sharp/blind-key.json`, `blind-verdicts.json`, `rank-places.json`; R = wolf4's face):
- Pairs, each shown in both orders: L vs K: K sharper, cleaner lines and closer to R in 4 of 4 (both orders, both samples). M vs K: M in 1 of 4 (M-1 split by order; K-2 beat M-2 both ways). M vs the sharpest opaque cell: 2 of 4, every pair split by order. Haiku picked Y in 9 of 12: mostly position bias.
- Six shuffled rankings of the 8 faces (mean place of 8, sharp): M-2 2.7, K-2 3.0, M-1 4.0, earlier live #1 4.7, K-1 5.0, the opaque anchor 5.3, L-1 5.5, L-2 5.8. Haiku did not place the opaque anchor (2.4x the code sharpness) above the transparent faces, so at this zoom it does not resolve these steps; its one consistent read is L slightly softer than K.

**Verdict.**
- The template was not blurry: t-v76 has hard 1 px edges (its jaggies are texture, not blur), and a perfectly clean, hard-edged line-art template (L) changes nothing.
- Only a template that already shows the finished character (M) lifts transparent output, by about a quarter of the way to opaque: the model copies some detail of a detailed drawing, not the sharpness of a sharp one. The live pipeline has no such drawing for a new character; and it stays well under opaque.
- The cause stays the transparent output mode (above). The levers remain opaque on a key colour plus `cut.py` keying, or quality high.
- Lesson for docs/findings.md: a sharper template does not sharpen gpt-image's transparent output (clean line art: +0%); only a template holding the finished character's own art helps (+27%, still under opaque), so the softness is the transparent mode, not the template (E-0462 follow-up).

**Cost:** 6 calls, **$0.238** (`cost-sharp.jsonl`). Haiku free. **Files:** `art/sharp/manifest.json` (14 records: the three templates, wolf4, two earlier transparent and two opaque anchors, then the six outputs), `art/sharp/face-*.png` (384x384), `strip-*.png`, `template-<T>.png` (each template on grey), `tface-<T>.png` (its idle stand-in head at 4x); scripts `standins.py`, `sharptpl.py`, `tplcheck.py`, `sharp.mts`, `sharpmeasure.py`, `sharpart.py`, `sharpblind.py`, `sharprank.py`, `sharpmanifest.py`; inputs in `raw/sharp/inputs/`, outputs in `raw/sharp/<T>-<n>/`.

## Follow-up: no background words in the prompt

The designer (2026-12-05): "so basically i think you shouldnt say alpha channel, and instead add a flag as parameter". Hypothesis: the prompt's own words about transparency and the background make transparent output soft; the API flag alone should carry it.

**Setup** (`nobg.mts`, cost in `cost-nobg.jsonl`). Today's live call as in cell K (`raw/inputs/t-v76.png`, splash `raw/inputs/s-tr.png`, gpt-image-2.5-sunburst medium, png, 1280x1008), the prompt `prompt-nobg.txt`: `prompt-live.txt` with these phrases removed (every other word unchanged; the cyan separator lines instruction stays, in the first line and in Layout):
1. First line: "keeping its thin cyan separator lines exactly where they are ~~and the cells' backgrounds transparent~~."
2. Ink and paint: ", drawn exactly as on a cel over a plain flat backdrop:" became ":".
3. Ink and paint: "flat, fully opaque color fills" became "flat color fills".
4. Ink and paint: "; the figure ends at that outline in a hard, clean cut-out edge." removed (the sentence ends after "a glossy highlight.").
5. The whole last line: "Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects."

Kept: "Outside the hurt cell, every layer the outfit names is drawn in full and opaque." (the clothes-coverage rule, not the image's transparency). No word "transparent", "alpha", "backdrop", "background" or "cut-out" is left.
- **N**: flag `background: 'transparent'`, 2 samples. **N-op**: flag `'opaque'`, 1 sample.
- Measures as above (`nobgmeasure.py` -> `raw/nobg/measures.json`, cut figures in `raw/nobg/cut/`; head ratio `headread.py` -> `raw/nobg/headreads.jsonl`, N-1 read three times, two reads past 0.45 dropped). N-op came back RGB on black, which `measure.py`'s checker and flat keys flood into the near-black ink; `nobgkey.py` keys it first (every channel <= 6, connected to the border or a cyan line; hard key; 45% of the sheet) and `measure.py` reads the result's alpha. The threshold barely moves it: <= 12 gives 8235, <= 6 gives 8564 (<= 2 misses the backdrop's dark fringe).

**Outputs** (head sharp = the mean of idle, hurt and attack):

| run | flag | alpha | head sharp #1 / #2 | mean | hard edge | head ratio | cost |
|---|---|---|---|---|---|---|---|
| **N** no background words | transparent | real: RGBA, 30-35% px fully clear, same alpha histogram as the earlier transparent sheets | 3349 / 3270 | **3310** | 0.351 | 0.23 / 0.20 | $0.0369 each |
| **N-op** no background words | opaque | none: RGB, a plain black (0,0,0) backdrop in every cell, no checkerboard | 8564 | **8564** | **0.558** | 0.24 | $0.0369 |
| earlier: live prompt, same inputs (3 samples) | transparent | real | 3928 / 2899 / 3202 | 3343 | 0.371 | 0.22-0.26 | |
| earlier: sharp follow-up control K (2) | transparent | real | 3339 / 3296 | 3318 | 0.355 | 0.21 / 0.22 | |
| earlier: all transparent outputs (18) | transparent | | 2215-3928 | 2950 | 0.350 | | |
| earlier: live prompt, same inputs, opaque (3) | opaque | drawn checkerboard | | 7040 | | | |
| earlier: all opaque outputs (18) | opaque | | 4779-8929 | 6667 | 0.459 | | |
| wolf4 (in-game source, quality high) | | | | 8576 | 0.507 | 0.22 | |

- **N changes nothing**: 3310 vs 3333 for the five earlier transparent samples of the same call (-1%, inside the ~15% noise); hard edge 0.351 vs 0.36. The alpha is real and the figures the same size (262-290 px) and head ratio.
- **N-op paints a plain black backdrop**, not the checkerboard the live prompt drew opaque in all its outputs: with no background words the model picks black. Its heads are among the sharpest outputs of the experiment (8564, the earlier opaque range's top; the hardest edges of any output, 0.558, above wolf4's 0.507), one sample. Black is a poor key colour for this art: the near-black ink outline meets it with no colour step, so a live key would need a coloured backdrop named in the prompt (E-0461's D) or a dark-tolerant key.

**Haiku blind** (`nobgblind.py`; `raw/nobg/blind-key.json`, `blind-verdicts.json`, `rank-places.json`; R = wolf4's face; faces `art/nobg/face-*.png`):
- Pairs, each shown in both orders: N vs K: K sharper, cleaner lines, closer to R in 4 of 4. N vs the opaque anchor: the anchor in 4 of 4. N vs the earlier live transparent call: split 1-1 in each pair, both times the second-shown (Y) face won: position bias. Haiku picked Y in 8 of 12.
- Six shuffled rankings of eight faces (mean place, sharp): the opaque anchor 3.2; N-2, N-op, K-2 4.0; N-1 4.2; K-1 4.3; the earlier live #1 and #2 6.2. N sits with K; as in the sharp follow-up, Haiku at this zoom does not separate the 2.5x steps reliably (N-op, 2.6x N's code sharpness, ties N), so the code measure carries the verdict.

**Verdict.**
- **Removing the background words does not lift transparent output** (3310 vs 3333). The flag alone gives the same real alpha and the same soft heads: the softness is the transparent mode, not the prompt's wording. The designer's cleanup is still worth making (shorter prompt, same result, and the flag carries transparency on its own), but it is not the sharpness fix.
- With no background words, the opaque flag paints flat black instead of a fake checkerboard, and draws at full opaque sharpness (8564). So the prompt's "transparent" words were what made opaque sheets paint a checkerboard; for the opaque-and-key route the prompt should name a key colour (black is unkeyable against the ink).
- Lesson for docs/findings.md: the prompt's background / transparency words do not cause gpt-image's soft transparent output (removed, heads -1%); the `background: transparent` flag alone gives the same real alpha and the same softness; with no such words the opaque flag paints plain black, not a checkerboard (E-0462 follow-up).

**Cost:** 3 calls, **$0.111** (`cost-nobg.jsonl`; $0.0369 each, 4015 input tokens). Haiku free. **Files:** `art/nobg/manifest.json` (10 records: wolf4, the earlier live transparent call #1-2, K-1, K-2, the opaque anchor #1-2, then N-1, N-2, N-op), `art/nobg/face-*.png` (384x384), `strip-*.png`; scripts `nobg.mts`, `nobgkey.py`, `nobgmeasure.py`, `nobgart.py`, `nobgblind.py`, `nobgmanifest.py`; prompt `prompt-nobg.txt`; outputs `raw/nobg/<N|Nop>-<n>/sheet.png` (N-op also `sheet-keyed.png`).

## Follow-up: the subscription's image tool and API gpt-image-2

The designer (2026-12-05): "ok can you figure out what model is being used by the free included image generator in my codex sub? the pro one? then test with that generator instead? because afaik that tends to generate sharper image for some reason?" and "we want quality medium at most. remember this is for the LIVE image generation mid game".

**Which model the subscription's tool uses.**
- Certain (from the client's own request, `RUST_LOG=trace` on codex-cli 0.173.0, `raw/model/sub-{2,3}/trace-images.log`): the built-in `image_gen.imagegen` tool POSTs to `https://chatgpt.com/backend-api/codex/images/edits` with `{"images": [template, splash], "prompt": <the prompt verbatim>, "background": "transparent", "model": "gpt-image-2", "quality": "auto", "size": "auto"}`. The tool's arguments (prompt, `transparent_background`, `referenced_image_paths`, `num_last_images_to_include`, GIF options) have no quality, size or model setting; the client fixes quality and size at `auto`. The reply returns only the image and an `output_hint`; response headers name the limit bucket `imagegen_premium` (plan `prolite`, a 1440-minute window, 0% used after three draws).
- Certain (C2PA content credentials in each PNG, `caBX` chunk): the subscription's images are signed "ChatGPT", generator version `gpt-image`. API gpt-image-2 images are signed "API", version `gpt-image-2` (today's Gop-1, and all 162 E-0206 round-3 gpt-image-2 files); API gpt-image-2.5 and 2.6 (Sunburst and Flare, E-0206 round 6, and every earlier E-0462 output) are signed "API", version `gpt-image`.
- Certain: API gpt-image-2 refuses transparency (`400 invalid_value, param background: "Transparent background is not supported for this model."`, `raw/model/G-1/error.json`), while the subscription's `model: gpt-image-2` request returns real alpha.
- Inferred: the ChatGPT backend does not draw with the API's gpt-image-2, despite the requested id. Its output carries the credential string of the 2.5/2.6 family, not gpt-image-2's, and it does what API gpt-image-2 refuses. Which model it is exactly (2.5, 2.6, or a ChatGPT-only build) and what `quality: auto` resolves to are not visible from the client. The output sizes, 1414x1113 and 1402x1122 (about 1.57 MP, the 1536x1024 pixel count at the input's shape, not multiples of 16), are the backend's own `auto` pick.
- `/v1/models` on our key lists gpt-image-2, gpt-image-2-2026-04-21, gpt-image-2.5-flare, gpt-image-2.5-sunburst, gpt-image-2.6-flare, gpt-image-2.6-sunburst.

**Setup.**
- **sub** (`draw-sub.sh <n>`): E-0450 `draw-pair.sh`'s exact codex call (codex exec, gpt-6.2-sol at low effort, ChatGPT login, `--enable code_mode --enable image_generation`, no API key in the env; the worker reads the prompt verbatim, `transparent_background` true, template then splash as `referenced_image_paths`), plus `--json` events and a trace. Inputs are today's live call: `prompt-live.txt` (the 'live, t-v76, transparent splash' cells' text), `raw/inputs/t-v76.png`, `raw/inputs/s-tr.png`. The trace confirms the prompt was sent byte-for-byte. Three samples (the third was drawn to capture the request fields; the second's trace line was cut short), 72-80 s each, $0.
- **G** (`model.mts G 1`): `editImage` with the model set to `gpt-image-2`, quality medium, 1280x1008, png, background transparent, the same prompt and inputs. Refused, $0. **Gop** (`model.mts Gop 1`): the same, background opaque, 1 sample. The reply echoes `quality: medium, size: 1280x1008, background: opaque`. It painted a near-white drawn checkerboard (tones ~242 and ~254), which `modelkey.py` keys (within 14 of the border median, connected to the border or a cyan line; hard key; no holes in the figures).
- Measures: `modelmeasure.py` (measure.py unchanged) -> `raw/model/measures.json`. The sub sheets are 1.10x the API width, and Laplacian variance falls with upscaling, so they are measured at their own size and again Lanczos-scaled to 1280 wide (`sheet-1280.png`, the `@1280` rows). Head ratio: `headread.py` on the 1280-wide idle (Gop-1 read three times, two reads past 0.45 dropped, `raw/model/headreads-dropped.jsonl`). Faces and strips: `modelart.py` (sharpart.py's method; sub from the 1280-wide cut).

**Outputs** (head sharp = the mean of idle, hurt and attack):

| run | alpha | head sharp (own size) | at 1280 wide | hard edge | head ratio | cost |
|---|---|---|---|---|---|---|
| **sub-1** subscription, transparent | real: RGBA 1414x1113, 21% clear | 5564 | 6211 | 0.458 | 0.24 | $0 |
| **sub-2** | real: RGBA 1402x1122, 33% clear | 6263 | 6841 | 0.465 | 0.21 | $0 |
| **sub-3** | real: RGBA 1414x1113, 24% clear | 6049 | 6742 | 0.452 | 0.24 | $0 |
| sub mean | | **5959** | **6598** | **0.458** | | |
| G-1 API gpt-image-2, transparent | refused (400) | | | | | $0 |
| **Gop-1** API gpt-image-2 medium, opaque | none: RGB on a drawn checkerboard, keyed | **10751** | | **0.546** | 0.16 | $0.0709 |
| earlier: sunburst medium live call, transparent (#1-3, K-1/2, 5 samples) | real | 2899-3928, mean 3333 | | 0.36 | 0.22-0.26 | $0.037 each |
| earlier: all sunburst transparent outputs (18) | | 2950 | | 0.350 | | |
| earlier: all sunburst opaque outputs (18) | | 6667 | | 0.459 | | |
| earlier: N-op, sunburst opaque, no background words | black backdrop | 8564 | | 0.558 | 0.24 | |
| wolf4 (in-game source, sunburst quality high) | | 8576 | | 0.507 | 0.22 | |

- **The subscription's transparent sheets are about twice as sharp as the API's transparent sheets**: 5564-6263 vs 2899-3928 for the same call through API sunburst (x1.8; x2.0 at the same width). Their hard edges (0.458) match the sunburst opaque mean (0.459). Every sub sample sits above every one of the 18 sunburst transparent outputs, in the sunburst opaque range, at 0.65-0.8 of wolf4. The alpha is real: the same histogram shape as the API's transparent sheets, no wash. The figures are the same size at 1280 wide (259-287 px), with the same head ratio.
- **API gpt-image-2 cannot draw transparent at all.** Drawn opaque at medium, it gives the sharpest heads of the whole experiment (10751, hard edge 0.546, 1.25x wolf4). But it paints a near-white checkerboard that has to be keyed against white fur, and it costs $0.071, 1.9x sunburst medium (1501 output tokens vs 378-439).

**Haiku blind** (`modelblind.py`; `raw/model/blind-key.json`, `blind-verdicts.json`, `rank-places.json`; R = wolf4's face; faces `art/model/face-*.png`):
- Pairs, each shown in both orders (16 calls; Haiku picked X 7 of 16, so no position bias this round):
  - sub vs the sunburst live transparent call of the same sample number: sub sharper 6 of 6, cleaner lines 6 of 6, closer to R 5 of 6 ("crisp, hard black outlines and fine detail, while Y is softer and blurrier").
  - sub vs the sunburst opaque anchor: sub sharper 4 of 4, lines 4 of 4, closer to R 2 of 4 (the anchor's purple key rim "shares R's outline color").
  - Gop-1 lost every pair against sub-1 and the live transparent call (0 of 2 each). Against the opaque anchor it was sharper in 1 of 2 and lost lines and closer 2 of 2: "more edge contrast and interior detail, but its outlines are jagged and noisy".
- Six shuffled rankings of eight faces (mean place, sharp / lines / closer): sub-2 1.5 / 1.7 / 2.2, sub-3 2.7 / 2.5 / 3.0, sub-1 3.0 / 3.2 / 4.2, opaque anchor #1 4.5, #2 5.5, live transparent #1 5.8, #2 6.3, Gop-1 6.7 / 6.3 / 5.3. A subscription face ranked first in all 6 rankings; all three took places 1-3 in 3 of 6.
- Gop-1: code and Haiku disagree. Its hard-keyed checkerboard edge reads "jagged" on grey, as the checker-keyed opaque crops did in the main round, so its face crop is not a fair read. Its code measure is the more reliable read; the hardest edges of any output.

**Verdict.**
- **What is certain about the model:** the subscription tool asks the ChatGPT backend for `gpt-image-2`, quality `auto`, size `auto`, background transparent. It has no quality, size or model setting.
- **What is inferred:** it is not the API's gpt-image-2. API gpt-image-2 refuses transparency and signs its images `gpt-image-2`; the subscription returns real alpha and signs `gpt-image`, as the API's 2.5/2.6 models do. The exact model and the quality `auto` resolves to cannot be seen from the client.
- **Yes, the subscription draws sharper with transparency**: about 2x the API sunburst medium transparent heads, as sharp as API opaque, with real alpha. The designer's impression holds.
- **It cannot be the live fix as it stands.**
  - Its quality is `auto` (unknown, possibly above medium).
  - It is not an API call the game can make per player.
  - Its size is the backend's choice.
- **API gpt-image-2 transparent at medium is not a usable live fix either:** the API refuses `background: transparent` for gpt-image-2. Opaque, it is very sharp but paints a checkerboard to key and costs 1.9x.
- The live levers stay as before: sunburst medium opaque on a named key colour plus keying in `cut.py`. A cheap next probe is API gpt-image-2.6-sunburst at medium, transparent: it is the other `gpt-image`-signed model, and it may be what the backend uses (2.6's transparency support is unknown; a refused call costs nothing).
- Lesson for docs/findings.md: the Codex subscription's image tool sends model `gpt-image-2` at quality `auto`, but its images carry the 2.5/2.6 family's credential and come back transparent, which API gpt-image-2 refuses (400). Its transparent sheets draw heads about 2x sharper than API sunburst medium transparent, at the opaque level (E-0462 follow-up).

## Next (model)

One API gpt-image-2.6-sunburst medium sheet, background transparent, on today's live call (the same inputs, ~$0.05 if it is not refused), to see whether the model the subscription likely runs gives the subscription's sharpness through the API at medium.

**Cost:** 2 API calls: G-1 refused ($0), Gop-1 $0.0709 (`cost-model.jsonl`), **$0.071 in all**. 3 subscription draws at $0 (the meter stayed at 0%). Haiku free. **Files:** `art/model/manifest.json` (10 records: wolf4, the sunburst live transparent call #1-3, the opaque anchor #1-2, then model-sub-1..3 and model-Gop-1; sub records add `headSharp1280`, `hardEdge1280`), `art/model/face-*.png` (384x384), `strip-*.png`. Scripts: `draw-sub.sh`, `model.mts`, `modelkey.py`, `modelmeasure.py`, `modelart.py`, `modelblind.py`, `modelmanifest.py`. Outputs: `raw/model/sub-<n>/` (sheet.png, sheet-1280.png, worker.txt, events.jsonl, trace-images.log with cookies and ids scrubbed), `raw/model/G-1/error.json`, `raw/model/Gop-1/` (sheet.png, sheet-keyed.png, reply.json).

## Follow-up: the other 2.5/2.6 models

The designer (2026-12-05): "ok 2.5 has several versions right? sunburst, etc. can you try those". Quality stays medium ("we want quality medium at most ... LIVE image generation mid game").

**Setup** (`models2.mts`, cost in `cost-models2.jsonl`). Today's live call exactly, as in the 'live, t-v76, transparent splash, transparent output' cell: images/edits through `editImage`, `prompt-live.txt`, template `raw/inputs/t-v76.png`, splash `raw/inputs/s-tr.png`, 1280x1008, quality medium, `background: 'transparent'`, png; only the model switched. Two samples each of **F25** gpt-image-2.5-flare, **S26** gpt-image-2.6-sunburst, **F26** gpt-image-2.6-flare. None refused transparency (every reply echoes `background: transparent, quality: medium, size: 1280x1008`), so no opaque fallback was drawn.
- Measures: `measure.py` unchanged, through `models2measure.py` -> `raw/models2/measures.json`. Three of the six sheets come back with a **veil**: real alpha, but the backdrop is a semi-opaque pale wash instead of clear, and the figure's alpha peaks below 250. `models2key.py` first scales the alpha so the sheet's 99.5th percentile reads 253 (the clean sheets' peak), then hard-keys every px under alpha 240 that connects to the border (the cyan lines kept, so `lines.py` still finds the cells) -> `sheet-keyed.png`. The table uses the keyed sheets; on the three clean sheets keying moves head sharpness by at most 4%. Head sharpness on the keyed cuts barely moves with the solid threshold (alpha 250 / 240 / 225: within 7%). Two 2.6-sunburst sheets broke the layout: S26-2 drew no cyan lines (grid of thirds), S26-1 dropped the row-3 line at x 768, so its attack cell held two figures (grid of thirds; `models2measure.py`).
- Head ratio: `headread.py` on the keyed idle, one read each (`raw/models2/headreads.jsonl`). C2PA generator: `c2pa.py` (the caBX chunk's claim_generator_info). Faces, strips and whole sheets on grey: `models2art.py` (sharpart.py's head_crop and strip, copied).

**Outputs** (head sharp = the mean of idle, hurt and attack; the control is today's live call on 2.5-sunburst, three samples from the main round):

| model | per call | out tokens | s | alpha | head sharp #1 / #2 | mean | x control | hard edge | head ratio | C2PA |
|---|---|---|---|---|---|---|---|---|---|---|
| control: 2.5-sunburst (live) | $0.0372 | 376 | 26-33 | clear (backdrop median 0) | 3928 / 2899 / 3202 | 3343 | 1.00 | 0.371 | 0.22-0.26 | API, gpt-image |
| **F25** 2.5-flare | **$0.0372** | 376 | 22-24 | clear both (backdrop median 1-2) | 3493 / 3766 | **3630** | 1.09 | 0.381 | 0.18 / 0.18 | API, gpt-image |
| **S26** 2.6-sunburst | **$0.0632** | 1241 | 34-35 | **veil both**: backdrop median alpha 104 and 24, pale cyan (~210, 230, 230); figure peak 251 | 5344 / 4529 | **4937** | **1.48** | 0.456 | 0.20 / 0.21 | API, gpt-image |
| **F26** 2.6-flare | **$0.0632** | 1241 | 15-17 | #1 clear; **#2 veil**: backdrop median alpha 185, figure peak 248 | 3490 / 3776 | **3633** | 1.09 | 0.405 | 0.19 / 0.22 | API, **gpt-image-2.6-flare** |
| subscription (sub-1..3, 1280 wide) | $0 | | 72-80 | clear | 6211 / 6841 / 6742 | 6598 | 1.97 | 0.461 | 0.21-0.24 | ChatGPT, gpt-image |
| sunburst opaque, all 18 | | | | none | 4779-8929 | 6667 | 1.99 | 0.459 | | |
| wolf4 (quality high) | | | | | | 8576 | 2.57 | 0.507 | 0.22 | |

- **2.5-flare is 2.5-sunburst**: the same price and token count, the same soft heads (+9%, inside the ~15% noise), clean alpha, a little faster.
- **2.6-flare is no sharper** (+9%), at 1.7x the price (1241 output tokens at medium against 376); the fastest (15-17 s). One of its two sheets came back veiled at alpha ~185: nearly an opaque pale box behind every figure.
- **2.6-sunburst is the only one above the noise** (+48%, hard edge 0.456, about the sunburst opaque level), but still 0.75 of the subscription and 0.58 of wolf4. Both its sheets carry the veil (the backdrop at alpha ~24 and ~104 instead of 0), and both broke the cyan layout lines. It costs 1.7x and is the slowest (34-35 s). Unkeyed, the veil makes its numbers unstable (S26-1's attack read 0, then 15140, depending on the cut).
- None reaches the subscription's transparent sheets (6598 at the same width) or the opaque mode.
- C2PA: 2.5-flare and 2.6-sunburst sign "API / gpt-image" like 2.5-sunburst; 2.6-flare signs its own id, "API / gpt-image-2.6-flare". So the subscription's "ChatGPT / gpt-image" is 2.5-sunburst, 2.5-flare or 2.6-sunburst, not 2.6-flare. Since none of those reaches its sharpness at medium through the API, its `quality: auto` probably resolves above medium (inferred, not seen).

**Haiku blind** (`models2blind.py`; `raw/models2/blind-key.json`, `blind-verdicts.json`, `rank-places.json`; R = wolf4's face; faces `art/models2/face-*.png`; sharpblind.py's questions):
- Pairs, each shown in both orders (24 calls; Haiku picked X 10 of 24, no position bias):
  - new vs the live sunburst control of the same sample number: the new face sharper in 5 of 12 (F25 2 of 4, F26 2 of 4, S26 1 of 4): a coin flip.
  - new vs the subscription face: sub sharper in 11 of 12, cleaner lines and closer to R in 12 of 12 ("crisp, dark, continuous outlines ... while Y looks softer with blurrier edges"). The one win was S26-1, with "more crisp detail but jagged purple fringing on its edges". S26-2 was called "blockier with jagged, pixelated outlines": the hard veil key's edge, as with the checker-keyed crops in the main round.
- Six shuffled rankings of eight faces (mean place, sharp): sub-1 1.3 (first in 4 of 6); F25-2 4.2, F25-1 4.3, S26-1 4.5, S26-2 4.8, F26-2 4.8, F26-1 6.0, the live control 6.0. No model separates from the others. One ranking's note says Haiku saw "ten images" for nine. Without that ranking the order barely moves (sub 1.2, the rest 4.0-6.2).
- **Style** (blind, the 1:1 strips, R = wolf4's strip, the new sheet vs the live control #n; `rank-places.json` 'style'): no obvious painterly, photoreal or chibi shift for any model.
  - Haiku's one recurring note: the flare sheets have "thinner outlines", "flatter cel shading", "simplified fur" (F25-2, F26-2; "slightly painterly" for F26-1).
  - S26-1 read "rounder, chunkier proportions with a larger head". The code head ratio says otherwise (0.195 vs the control's 0.22-0.26).
  - The rest are effect colours (a pink-purple glow vs the control's yellow-white slash): sample variation, not a model trait.
  - The new sheet's style was judged closer to R's in 4 of 6.

**Verdict.**
- **No 2.5/2.6 model gives sharp transparent output at medium.**
  - 2.5-flare and 2.6-flare draw as soft as the live 2.5-sunburst.
  - 2.6-sunburst draws heads about 1.5x sharper by code. But both its sheets come back with a semi-opaque backdrop veil and broken layout lines, it costs 1.7x, and Haiku does not see it as sharper than the control.
  - The subscription stays about 2x the control, and no API model choice reproduces it at medium.
- 2.6 at medium bills 1241 output tokens per sheet, against 376 for 2.5: $0.063 vs $0.037 a sheet.
- The levers stay as above: opaque on a key colour plus keying in `cut.py`, or quality high (the designer's OK). A probe that would also tell whether the subscription's sharpness is its quality: one 2.5-sunburst sheet at quality high, transparent (about $0.07; needs the designer's OK by the memory rule).
- Lesson for docs/findings.md: switching the API image model at medium does not fix the soft transparent sprites. 2.5-flare and 2.6-flare draw like 2.5-sunburst. 2.6-sunburst is about 1.5x sharper but returns a semi-opaque backdrop veil and breaks the layout lines, at 1.7x the price. The model choice is not what makes the subscription's transparent sheets sharp (E-0462 follow-up).

**Cost:** 6 calls, **$0.327** (`cost-models2.jsonl`): 2.5-flare $0.0372 each (4076 in, 376 out), 2.6-sunburst and 2.6-flare $0.0632 each (4076 in, 1241 out), priced by images.ts `imageUsd` (E-0206: the same rates for 2.5 and 2.6). Haiku free. **Files:** `art/models2/manifest.json` (14 records: wolf4, the sunburst live transparent control #1-3, the opaque anchor #1, the subscription sub-1..3, then models2-F25-1/2, S26-1/2, F26-1/2; the new records add `model`, `seconds`, `usage`, `c2pa`, `alpha` (veil stats), `headSharpUnkeyed`, `haikuStyle` and `sheet`, the returned sheet on grey with no key, where the veil shows), `art/models2/face-*.png` (384x384), `strip-*.png`, `sheet-models2-*.png`. Scripts: `models2.mts`, `models2key.py`, `c2pa.py`, `models2measure.py`, `models2art.py`, `models2blind.py`, `models2manifest.py`. Outputs: `raw/models2/<V>-<n>/` (sheet.png, sheet-keyed.png, prompt.txt, reply.json), `raw/models2/veil.jsonl`, `raw/models2/c2pa.jsonl`, `raw/models2/cut/`, the draw logs `raw/models2/log-*.txt`.

## Follow-up: magenta with black outlines, template M

The designer (2026-12-05): "ok i think in that case, i made up my mind. lets' keep 2.5 with magenta, but instruct so it has clear black borders, so that the magenta is very very sharp contrast. i DONT WANT ANY MAGENTA COLORED borders in my sprites. pls try" / "and the template M seems best"; quality stays medium. Then: "i suggest you create / use a new placeholder charcter for the tmplate" (template P below, run in place of most of the planned X-M cell).

**Setup** (`mag.mts`, cost in `cost-magenta.jsonl`). Every call: images/edits through `editImage`, gpt-image-2.5-sunburst, quality medium, png, 1280x1008, the form's `background` set to `'opaque'`.
- **Prompt** (`magprompt.py` -> `raw/magenta/prompts/`): `prompt-nobg.txt` (the no-background-words live prompt) per character, plus this **added last line** (AGENTS.md: a keyed background line goes last), word for word:
  > Background: every cell's background is one plain, flat, pure magenta (#FF00FF), with nothing else behind the figure; every figure, with everything it holds and every effect, is enclosed by a continuous, bold, solid near-black (#000000 to #1A1A1A) outline that separates it from the magenta all the way round, and no magenta, pink or purple appears anywhere on the character, its clothes, items or effects.
  - With template M or P the first line has the sharp follow-up's "at full size, a rough layout guide: draw the sprites into it at the same size"; with t-v76 it keeps "at half size ... scale it up". Nothing else changed.
  - The southerner woman (`m17-mx6cg20h`, E-0461) gets her own live "== sheet" prompt with `prompt-nobg.txt`'s five removals (checked: the same function reproduces `prompt-nobg.txt` from `prompt-live.txt` exactly), the full-size first line and the same last line.
- **Templates** (`magtpl.py` -> `raw/magenta/inputs/`): every template's clear area made flat #FF00FF: px with alpha >= 128 keep their own colour at full opacity, the rest become magenta (no blend, so the input has no pink rim). `t-K-mag.png` (t-v76, 640x504), `t-M-mag.png` (the sharp follow-up's t-M, 1280x1008), `t-P-mag.png` (below).
- **Splash:** kept transparent, as the live call sends it (`raw/inputs/s-tr.png`; the woman's own RGBA `splash.png`). The factorial found the splash background moves nothing, and a magenta splash shows the model a character edged against magenta, the look to avoid.
- **The placeholder (template P):** `PH-1`, one call on `t-K-mag.png` alone (no splash), prompt `raw/magenta/prompts/PH.txt`: a plain neutral adult in flat light grey shirt and trousers, short dark grey hair, empty hands, no race features, in each stand-in's pose (generic pose words, an empty-handed punch with a short burst for the attack), the live Layout, Size, Writing, Style ("mini", about 3.5 heads), Sharpness and Ink lines, the same last line. Keyed by `key_magenta2.py`, cut into 14 frames (`art/magenta/placeholder/<frame>.png`), placed like M (one scale for all from the idle, 0.867; feet on the stand-in's bottom, centred) -> `art/magenta/t-P.png` (clear, for reuse) and `t-P-mag.png` (as sent). Haiku on the sheet (`raw/magenta/phcheck-PH-1.json`): one figure per cell, the same character in all 14, crisp black outlines, empty hands; it flagged magenta specks in four hands (pockets the first key missed, keyed since) and the attack's burst (asked for). No retry was needed.
- **Cells, 2 samples each:** WK wolfkin on t-v76 magenta (control), WM wolfkin on template M, WP wolfkin on template P, XP the woman on template P, XM the woman on template M (still the wolfkin's frames: the leak test).

**The key (`key_magenta2.py`).**
1. The key colour: the median of px within 60 of #FF00FF (the model paints about 249,3,250).
2. Background: px within 110 of it, connected to the image border or a cyan line; plus enclosed key-coloured pockets of 3+ px whose median distance is under 60 (inside a fist, between an arm and the body); the cyan lines.
3. The 2 px rim is un-mixed: each px is a blend of the outline C (the darkest clean figure px within 3 px) and the key; it takes C's colour at alpha a.
   3b. A soft glow with no outline (the attack's burst) fades into the key over more px: within 8 px, a magenta-tinted px lying on the key-to-clean-colour line is that clean colour at partial alpha (a colour-difference key); tinted px off the line (a pink tongue) are left alone.
4. Despill: rim px still magenta-hued take C's colour, else R and B lose their excess over G; the same on every magenta-hued px within 6 px of the final alpha edge (fur gaps under 3 px wide are all blend and never keyed) and on every px within 3 px of it whose R and B exceed G (pale pink from white fur or a glow).
- Steps 3b and the pale-spill pass were added after the first Haiku read: the task's fringe test (hue 300 +- 25, saturation > 0.35) missed a pale pink rim on the burst that Haiku saw. The `paleFringe` measure (R and B over G by 20+ within 2 px of the edge) was added for it.
- Measures (code only): `rawFringe` (magenta-hued px within 2 px of the cut before un-mix: what the model drew), `fringe` (the same after), `paleFringe`, `outline` (share of the figure's edge px, not at a cyan line or the image edge, with a px of luminance <= 80 within 2 px inside), `interior` (magenta-hued px at alpha 255 more than 2 px inside).
- Sharpness as before (`magmeasure.py` -> `raw/magenta/measures.json`): measure.py on the keyed sheet with the cyan lines put back so it finds the cells (`sheet-keyed-lines.png`); head ratio `headread.py` -> `raw/magenta/headreads.jsonl`. The woman's references (no calls): E-0461 A1, A2 (live prompt, transparent) and D1 (opaque on magenta, the old magenta Background line, keyed with this key), copied to `raw/magenta/ref/`.

**Results** (head sharp = the mean of idle, hurt and attack; the two samples, then the mean):

| cell | head sharp | mean | hard edge | head ratio | rawFringe | fringe / pale | outline all / attack cell | interior px | cost |
|---|---|---|---|---|---|---|---|---|---|
| WK wolfkin, t-v76 magenta | 5266 / 5364 | 5315 | 0.450 | 0.21 / 0.22 | 14.6k / 14.8k | 0 / 0 | 0.95 / 0.63-0.68 | 324 / 322 | $0.0374 each |
| WM wolfkin, template M | 5483 / 4770 | 5127 | 0.460 | 0.25 / 0.23 | 10.3k / 10.9k | 0 / 0 | 0.95-0.96 / 0.71-0.72 | 83 / 119 | $0.0410 each |
| WP wolfkin, template P | 5007 / 5433 | 5220 | 0.463 | 0.23 / 0.21 | 9.6k / 12.1k | 0 / 0 | 0.95-0.98 / 0.70-0.87 | 470 / 290 | $0.0410 each |
| XM woman, template M (wolfkin frames) | 2946 / 3247 | 3097 | 0.318 | 0.22 / 0.22 | 12.1k / 12.3k | 0 / 0 | 0.98 / 0.81-0.83 | 303 / 606 | $0.0396 each |
| XP woman, template P | 3702 / 3653 | 3678 | 0.328 | 0.26 / 0.25 | 11.8k / 12.3k | 0 / 0 | 0.98-0.99 / 0.85-0.90 | 81 / 319 | $0.0396 each |
| PH the placeholder | 5636 | 5636 | 0.439 | 0.31 | 9.8k | 0 / 0 | 0.97 / 0.80 | 42 | $0.0246 |
| woman, E-0461 A1/A2 (transparent live) | 2146 / 2199 | 2173 | 0.248 | 0.25 / 0.27 | | | | | |
| woman, E-0461 D1 (magenta, old line) | 4221 | 4221 | 0.291 | 0.28 | 14.8k | 0 / 0 | 0.98 / 0.83 | 338 | |
| wolfkin, earlier transparent (K control, 5 live samples) | | ~3300 | 0.355 | | | | | | |
| wolfkin, earlier opaque (18) / N-op on black (1) | 4779-8929 / 8564 | 6667 / 8564 | 0.459 / 0.558 | | | | | | |
| wolf4 (in-game source, quality high) | | 8576 | 0.507 | 0.22 | | | | | |

- **Sharpness.** Magenta opaque with the outline line lifts the wolfkin 1.6x over transparent (about 5200 vs about 3300; hard edge 0.45-0.46 vs 0.355), into the lower half of the earlier opaque range, about 0.6x wolf4. The woman gains 1.4-1.7x over her own transparent redraws (3097-3678 vs 2173). Her one older magenta sheet (D1, without the outline line) is 4221: the outline line may cost a little detail, but with one sample that is not shown. N-op on black (8564, one sample) stays the sharpest opaque draw.
- **Template M or P does not sharpen the opaque draw:** the wolfkin K 5315, M 5127, P 5220, all inside the ~15% sample noise. (M lifted only the transparent draw, +27%.) For the woman, P is 19% above M; there is no K control for her in this round.
- **The model draws the black outline all round the figures:** in every figure cell 0.96-1.00 of edge px have near-black ink within 2 px. **The exception is the attack's burst:** the model gives the glow a red or orange rim or none, not the black outline asked for (attack cells 0.63-0.90).
- **What the model draws next to the key is a 1 px anti-aliased blend** of the outline into magenta (rawFringe 10-15k px per sheet, 85-96% of it in the first px). The key takes all of it: fringe 0 and pale 0 in all 11 sheets.
- **Interior magenta** is small (0.02-0.14% of figure px, a few blobs per sheet). It is mostly pink mouths and tongues and pink-tinted light fur, but in XM-2 the model painted a magenta streak in the woman's hair highlight in the attack cell. The prompt's "no magenta, pink or purple" is not always followed.
- **Head ratio** stays 0.21-0.25 on the wolfkin. On the woman, M gives 0.22 against 0.25-0.26 with P and 0.25-0.28 for her own sheets: M may pull her head toward the wolfkin's size (a 0.03 step, at the edge of Haiku's read noise).

**Haiku blind** (Haiku through `cut.py`'s CLI call; `magblind.py`, `magpink.py`; keys and verdicts in `raw/magenta/blind-key.json`, `blind-verdicts.json`, `blind-tally.json`, `pink2-*`, `pink3-*`; images in `raw/magenta/blind*/`). The sharp and identity reads used the first key's faces and strips. The face interiors and strips barely change with the key; the pink read was redone on each key.
- **Sharpness, face pairs in both orders:**
  - Wolfkin magenta vs the earlier transparent control: sharper 6 of 12, cleaner lines 7 of 12.
  - Wolfkin magenta vs wolf4: sharper 7 of 12, lines 9 of 12 ("darker, more defined outlines").
  - The woman, magenta vs her transparent redraw: sharper 7 of 8, lines 8 of 8 ("crisp, high-contrast dark outlines" vs "softer and blurrier").
  - As in the earlier rounds, Haiku at this zoom does not resolve the wolfkin's 1.6x step. It does resolve the woman's.
- **Pink edge** (four 4x edge crops per sheet on grey: the idle's head top and left side, the hurt's right side, the attack's far tip). The positive controls (the same crops hard-keyed, with no un-mix or despill) were called pink on all 4 tiles in all three reads.
  - **Round 1** (first key): pink on the attack tip (tile 4) in all 10 outputs, and on a body tile in 3. The final key fixes the body tiles, not the burst.
  - **Round 3** (final key, `pink3-verdicts.json`):
    - No pink anywhere: PH-1, WP-1, WP-2, XP-1 (tile 4's rim "reads as red/crimson").
    - A faint salmon or pale pink-lavender rim on the burst tip only: WK-1, WM-1, WM-2, XM-1 (Haiku: "faint", or "could be a light hair highlight").
    - Pink inside the figure: XM-2 (the hair streak above), XP-2 ("pink-red streaks in the blade area"), WK-2 ("natural shading").
    - The never-magenta transparent sheets A1 and A2 were also called pink on tile 4 (a lavender blade glow), so part of this is the drawing's own colour.
  - Tiles 1-3, the figure's black-outlined edges, are clean in every output after the final key. The burst is the one place a pink rim survives.
- **Identity** (the output's strip against three references in shuffled order, twice each):
  - The woman's outputs are her in 8 of 8 reads, M and P alike, with no wolfkin or placeholder trait named ("none" in all 8; one read low confidence).
  - The wolfkin outputs are the wolfkin in 11 of 12. WP-2 was read once as the placeholder, with no trait listed.
  - The E-0461 A1 control is the woman in 2 of 2.
  - At strip zoom, neither the wolfkin template nor the placeholder visibly leaks its look.

**Verdict.**
- **Magenta opaque with the black outline line works for the figures.**
  - The model inks every figure all round in near-black.
  - The magenta key with un-mix and despill leaves no magenta, pink or purple on the figure edges, by code (fringe 0, pale 0 in all 11 sheets) and by Haiku (tiles 1-3 clean).
  - The heads come out 1.4-1.7x sharper than today's transparent sprites. That is short of the earlier opaque high end and of wolf4.
- **Not yet clean: the attack's burst.** The model draws the glow with a red or orange rim, or no rim, instead of a black outline. A faint salmon or pale-pink edge survives the key on it in 4 of 10 sheets. The model also sometimes paints magenta on the character (1 of 10: a hair highlight).
- **Template M is no better than t-v76 on magenta** (5127 vs 5315). It is only usable for the wolfkin itself. P (a neutral placeholder drawn once and keyed) works for any merc, shows no leak and gives the same sharpness as t-v76. **The template is not the lever on magenta: the opaque mode is.** M's "best" look in the sharp follow-up was a transparent-mode effect.
- **Ready to port? Partly, behind a designer ruling:**
  - `images.ts` `editImage`: the sheet call needs `background: 'opaque'` (today hard-coded transparent).
  - `prompts.ts` `sheetPrompt`: drop the five transparency phrases and end with the Background line above.
  - `cut.py`: key with `key_magenta2.key` before reading alpha (about 3 s per sheet in numpy).
  - **Conflicts with AGENTS.md:**
    - The global rule (D-1103 points 281-283: every cut-out asks for transparent output, no magenta anywhere).
    - The word-for-word INK line rule (point 924), whose "plain flat backdrop", "fully opaque" and "cut-out edge" words this prompt drops.
    - Both need the designer's decision record before the live port.
  - **Open first:**
    - The burst's rim: an effect-specific outline instruction, or keying the attack cell's glow harder.
    - The prompt now bans magenta, pink and purple on every merc. That is a palette rule for all characters. The despill would also grey a legit pink or purple edge.
    - A zero-context prompt read (D-1214).
    - A K control for a non-wolfkin merc, if the template choice matters.
- Lesson for docs/findings.md: on magenta, gpt-image-2.5 at medium inks every figure in a near-black outline when the last line asks for it, and a magenta key with rim un-mix, glow un-mix and despill leaves no pink on the figures; the heads are 1.4-1.7x sharper than transparent output, the layout template (t-v76, the in-game exemplar M or a neutral placeholder P) changes nothing on magenta, and the attack's glow, which the model does not outline, is where a faint pink rim survives (E-0462 follow-up).

**Cost:** 11 calls, **$0.4215** (`cost-magenta.jsonl`): PH $0.0246 (one input image), WK $0.0374, WM and WP $0.0410 (full-size template), XM and XP $0.0396 each. Haiku free.

**Files:**
- `art/magenta/manifest.json`: 19 records in art/manifest.json's format plus `key` and `edges`; the anchors wolf4, K-1, K-2, an opaque anchor, N-op and the woman's A1, A2, D1, then PH-1 and the ten outputs, Haiku verdicts in `note`.
- `art/magenta/face-mag-*.png`, `strip-mag-*.png`, `edges-mag-*.png` and `edges-hard-*.png` (the positive controls).
- The reusable placeholder: `art/magenta/placeholder/<frame>.png` (14 keyed frames), `t-P.png` (clear, 1280x1008) and `t-P-mag.png` (the magenta template as sent). The frames and t-P.png were recut with the final key; t-P-mag.png is the first key's, as sent: same px at alpha >= 128.
- Scripts: `magprompt.py`, `magtpl.py`, `mag.mts`, `key_magenta2.py`, `magmeasure.py`, `magart.py`, `phcheck.py`, `magblind.py`, `magpink.py`, `magmanifest.py`.
- Outputs: `raw/magenta/<V>-<n>/sheet.png` (+ `sheet-keyed.png`, `prompt.txt`); inputs in `raw/magenta/inputs/`, prompts in `raw/magenta/prompts/`.

## Follow-up: magenta, no effects drawn

The designer (2026-12-05): "(1) try instructing the model to not DRAW any effects (on sprites) (splash still use transparency so its fine) -- effects will be done by particles anyways. go ahead and lets get the prompt decent first. getting there." Last round's one defect was the attack's glow: the model drew it with no black outline, and a faint pink rim survived on it in 4 of 10 sheets.

**Setup** (`nf.mts`, cost in `cost-noeffects.jsonl`): as WK in the magenta follow-up. Every call: images/edits, gpt-image-2.5-sunburst, medium, 1280x1008, `background: 'opaque'`, inputs [`t-K-mag.png` (t-v76 with magenta cells), the merc's transparent splash]. 2 samples each: WN the wolfkin (`s-tr.png`), XN the southerner woman m17 (her own RGBA `splash.png`; last round she ran only on templates M and P).
- **Prompts** (`nfprompt.py` -> `prompt-noeffects-wolfkin.txt`, `prompt-noeffects-woman.txt`, also `raw/noeffects/prompts/`): the wolfkin from last round's `W-half`; the woman from her live "== sheet" prompt with prompt-nobg's five removals and the half-size first line. Every edit is asserted to hit. The changes, word for word:
  1. First line: "in the wide cell, how far the attack's burst reaches: replace it with the character in that cell's pose, and leave no stand-in." -> "in the wide cell, how far the attack reaches (its burst shape only marks that reach): replace it with the character in that cell's pose, and leave no stand-in and no burst."
  2. Pose ideas: wolfkin "laughing, a bright arc ending inside the cell," -> "laughing, the greatsword's tip ending inside the cell,"; woman "at full reach, a brief blade glint, jaw set." -> "at full reach, jaw set."
  3. The A/B line: "The wind-up and the attack show at most a short burst just leaving the hand or weapon, well inside the cell, like the wide cell's stand-in burst; the game adds the big effects later." -> "The wind-up and the attack are shown by the pose and the weapon alone, well inside the cell."
  4. A new line before the Background line: "Effects: every cell shows only the character and what it holds. Draw no spell, magic, glow, aura, burst, slash trail, motion line, impact flash, sparks, smoke, projectile trail or any other effect anywhere; attacks are shown by the pose and the weapon alone, and the game adds every effect later."
  5. The Background line, still last: "every figure, with everything it holds and every effect, is enclosed by ..." loses "and every effect"; its end "and no magenta, pink or purple appears anywhere on the character, its clothes, items or effects." becomes "; the character, its clothes and items use no magenta (#FF00FF) and no near-magenta hot pink."
  - A search of both prompts for burst, spell, effect, glow, magic, flash, spark, trail, aura, arc, glint, bright, shine, smoke, light finds only the new Effects line, the first line's "its burst shape only marks that reach ... no burst", "bright blue eyes", "glossy highlight" (shading) and the wolfkin hurt cell's "any garment over his chest bursts and rips open" (clothes, kept). Neither live prompt had "spell forming" or "small effects" wording.
  - The template's wide-cell stand-in still shows a burst shape (t-v76 unchanged).
- **Measures** (`nfmeasure.py` -> `raw/noeffects/measures.json`): `key_magenta2.py` unchanged (fringe, pale, outline per cell, interior), measure.py's head sharpness and hard edge on the keyed sheet, head ratio `headread.py` -> `raw/noeffects/headreads.jsonl`. Palette: the share of opaque figure px by hue band (saturation > 0.25, value > 0.2; pink 300-345, purple 255-300, blue 200-255, red 345-15) on the outputs, last round's WK/XP/XM, the woman's transparent A1/A2 and both splashes.
- **Haiku blind** (`nfblind.py`, `nfpink2.py`; shuffled ids in `raw/noeffects/blind*/`; `blind-key.json`, `blind-verdicts.json`, `blind-tally.json`, `pink2-*`): (a) the wind-up and attack cells whole on grey, two reads each, "is any visual effect drawn besides the character, its clothes and what it holds?", with last round's WK-1, WK-2, XP-1, XP-2 cells (which asked for a burst) as positive controls; (b) the four 4x edge crops per sheet (magblind.py's ASK_PINK), two reads, with WN-1 and XN-1 hard-keyed (no un-mix or despill) as positive controls.

**Results:**

| sheet | head sharp (idle / hurt / attack) | mean | hard edge | head ratio | rawFringe | fringe / pale | outline all / min / wind-up / attack | interior px | cost |
|---|---|---|---|---|---|---|---|---|---|
| WN-1 wolfkin | 5787 / 5918 / 5512 | 5739 | 0.496 | 0.23 | 11.9k | 0 / 0 | 0.997 / 0.971 / 1.00 / 1.00 | 109 | $0.0377 |
| WN-2 wolfkin | 7885 / 6710 / 6712 | 7102 | 0.471 | 0.21 | 11.4k | 0 / 0 | 1.000 / 0.999 / 1.00 / 0.999 | 282 | $0.0377 |
| XN-1 woman | 5021 / 4557 / 4453 | 4677 | 0.335 | 0.25 | 15.6k | 0 / 0 | 1.000 / 0.999 / 1.00 / 1.00 | 349 | $0.0362 |
| XN-2 woman | 3926 / 4256 / 3584 | 3922 | 0.298 | 0.24 | 14.9k | 0 / 0 | 1.000 / 1.000 / 1.00 / 1.00 | 368 | $0.0362 |
| last round WK-1/2 (wolfkin, t-v76) | | 5266 / 5364 | 0.443 / 0.456 | 0.21 / 0.22 | 14.6k / 14.8k | 0 / 0 | 0.95 / 0.63-0.68 / 0.99-1.00 / 0.63-0.68 | 324 / 322 | |
| last round XP-1/2 (woman, template P) | | 3702 / 3653 | 0.312 / 0.344 | 0.26 / 0.25 | 11.8k / 12.3k | 0 / 0 | 0.98-0.99 / 0.85-0.90 / 0.99-1.00 / 0.85-0.90 | 81 / 319 | |
| woman E-0461 D1 (t-v76 magenta, old line) | | 4221 | 0.291 | 0.28 | 14.8k | 0 / 0 | 0.98 / 0.83 / 1.00 / 0.83 | 338 | |
| woman E-0461 A1/A2 (transparent live) | | 2146 / 2199 | 0.252 / 0.244 | 0.25 / 0.27 | | | | | |
| wolfkin sharp-K-1/2 (transparent live) | | 3339 / 3296 | 0.357 / 0.353 | 0.21 / 0.22 | | | | | |

- **No effects drawn.** Haiku: no effect on any wind-up or attack cell, 16 of 16 reads ("only the character, its clothing, and the sword"). The positive controls: every last-round attack cell called an effect in 8 of 8 reads (glowing burst at the tip, slash arc, sparks; "pink energy sparks" on WK-1); their wind-up cells "no" in 8 of 8.
- **The black outline now goes all round every cell, the attack included:** wind-up and attack 1.00 (last round's attack 0.63-0.90, where the burst had no ink), every cell 0.97-1.00. The defect was the effect, and with no effect there is nothing un-inked.
- **Fringe 0 and pale 0** in all four sheets. Haiku on the edge crops: WN-1, WN-2 clean in both reads. XN-1 one "yes" in two (a "faint reddish-pink band along the hair edge", tile 1). XN-2 "yes, tile 3" in both reads ("a faint lavender tint on the pale cloth", "low confidence"). By code those tiles' edge px are the black outline (median 1,0,0; the alpha-blended px are 1-5 grey), with no magenta-hued px; the only rose or mauve px are 6 inside XN-2's tile 3 (239,140,169-style: drawn rose shading on skin) and 2 in XN-1's (178,150,161: greyish mauve). The positive controls were called pink on all 4 tiles in both reads.
- **Sharpness held or rose.** Wolfkin 5739 / 7102 (mean 6421) against last round's 5266 / 5364, hard edge 0.47-0.50 against 0.44-0.46. The woman 4677 / 3922 (mean 4300) against 3653-3702 on template P and her older t-v76 magenta D1's 4221; hard edge 0.30-0.34 (P 0.31-0.34). Against today's transparent: the wolfkin 1.9x (3300), the woman 2.0x (2173). With two samples and ~15% noise only WN-2 is clearly above last round. Head ratio unchanged (wolfkin 0.21-0.23, woman 0.24-0.25).
- **Interior magenta** 109-368 px a sheet (0.02-0.08% of figure px), the same order as last round (81-606). It is mostly dark plum (median about 90-140, 15, 75-105): ink-and-magenta blend in tiny enclosed gaps (between strands, fingers, a hand and its tool) that the key's pocket rule (median distance under 60) leaves; one light pocket (218,89,205) in XN-1's work-b cell. No large magenta streak like last round's XM-2 hair.
- **Palette unchanged.** Pink / purple / blue / red shares: WN 0.3-0.5% / 0.01% / 0.4-0.8% / 17-19% vs WK 0.4-0.6% / 0.01% / 0.2-0.4% / 20-22%; XN 0.6-1.0% / 0.07-0.09% / 1.2-1.3% / 21-23% vs XP 0.6-0.8% / 0.04-0.06% / 1.4-1.7% / 19-22%. Neither merc's look has pink or purple clothes (the splashes: wolfkin pink 1.3% (nose, tongue, inner ears), purple 0.2%; the woman pink 0.2%, purple 0.02%; her indigo waistcoat is too dark to count), so the narrowed ban ("pinks and purples allowed") is not yet tested on a pink or purple outfit.

**Verdict.**
- **The no-effects lines work:** no effect in any wind-up or attack cell (16 of 16 reads, controls 8 of 8 caught), the outline now closes round every cell (1.00 on the attack, was 0.63-0.90), fringe 0 and pale 0 by code, and the figure edges are pure near-black ink. The one defect of last round is gone with the effect that caused it.
- Sharpness is at least last round's: wolfkin 5739-7102, woman 3922-4677, about 2x today's transparent.
- **Still open in the prompt:**
  - A merc whose outfit is pink or purple, to show the narrowed ban keeps it (and that the key's pale-spill despill, which greys R-and-B-over-G px within 3 px of the edge, does not eat a pink garment's edge; the outline should shield it).
  - A ranged or magic merc (a staff or bow whose attack the pose ideas describe as a spell or a shot): "Draw no spell ... projectile trail" has been tested only on two melee weapons.
  - The template's wide-cell stand-in still has a burst shape; it caused no burst here, but a burst-free stand-in would remove the mixed signal.
  - Interior: the dark plum pockets are a key matter, not a prompt one. With magenta itself now banned on the character, the key could despill every magenta-hued px sheet-wide (not tested).
  - The AGENTS.md conflicts and the zero-context prompt read (D-1214) from the last follow-up stand.
- Lesson for docs/findings.md: telling gpt-image-2.5 to draw no effects (a standalone Effects line, the attack "shown by the pose and the weapon alone", effect words cut from the pose ideas and the stand-in's burst called a reach marker) leaves no effect on the attack cells, and the near-black outline then closes round every cell, so the magenta key leaves no pink rim anywhere (E-0462 follow-up).

**Cost:** 4 calls, **$0.1478** (`cost-noeffects.jsonl`): WN $0.0377 each, XN $0.0362 each. Haiku free.

**Files:**
- `art/noeffects/manifest.json`: 13 records in art/manifest.json's format plus `key`, `keyCells`, `edges`, `fx`, `palette`; anchors wolf4, sharp-K-1/2, the woman's A1/A2, last round's WK-1/2 and XP-1/2, then the four outputs, Haiku verdicts in `note`.
- `art/noeffects/face-nf-*.png`, `strip-nf-*.png`, `edges-nf-*.png`, `edges-hard-nf-*.png` (positive controls), `fx-*-windup.png`, `fx-*-attack.png` (incl. last round's controls `fx-mag-*`).
- Prompts: `prompt-noeffects-wolfkin.txt`, `prompt-noeffects-woman.txt`.
- Scripts: `nfprompt.py`, `nf.mts`, `nfmeasure.py`, `nfart.py`, `nfblind.py`, `nfpink2.py`, `nfmanifest.py`.
- Outputs: `raw/noeffects/<V>-<n>/sheet.png` (+ `sheet-keyed.png`, `prompt.txt`), cut figures `raw/noeffects/cut/`.

## Follow-up: enclosed magenta pockets

The designer (2026-12-05): "the 2nd wolfkin wone has a smudge of magenta in the center. is that removable?" / "actually yea even the girl has it." Cause, by code: `key_magenta2` clears only magenta connected to the cell border (plus bright pockets whose median distance from the key is under 60). Small background pockets walled in by the figure (between an arm and the body, inside a grip, between the legs) are drawn darker or blended with the outline and keep their magenta (WN-2: 84 px at x674-679 y277-300, mean 170,13,147; 50 px at x701-705 y491-506, 180,7,99; 36 px at x1218-1223 y536-543). No image calls in this follow-up.

**The key (`key_magenta3.py`, `key(rgb) -> (rgba, info, masks)`, the same signature as key_magenta2).** It runs key_magenta2 first and keeps its result, px for px, everywhere except within 8 px of a cleared pocket. Added step 2c, before the rim un-mix:
- **Magenta hue:** min(R, B) >= 30 (any brightness above ink), hue 285-330 deg. Strict: G < 0.3 min(R, B). Loose: G < 0.6 min(R, B) (a pocket drawn lighter, such as XN-1's orchid pocket at 229,86,227). Purple below 285 deg and rose above 330 deg stay figure colours.
- **Pockets:** the 8-connected regions of loose px on the figure, outside key_magenta2's 2 px outer rim, that hold at least one strict px (hysteresis).
- **Cleared core:** the strict px that are at least half key (t = P.K/|K|^2 >= 0.5), plus every pocket px 2+ px from any clean figure px.
- **Rim:** the pocket's other px and the 2 px round the core get key_magenta2's un-mix, glow un-mix and despills. One guard applies near pockets only: a rim px is un-mixed only if it lies on the key-to-outline line (residual within |C-K|/4). A light fur or skin px next to a pocket keeps its alpha, and the despill greys any tint.
- **Not keyed:** a region over 400 px (a painted patch) and any region within 12 px of one (a fragment of the same patch). Both are listed in `info['skipped']`.
- **Copying it:** key_magenta3 imports `key_magenta2` (key, is_mag, cyan_of, measure_mask; cells_of uses `lines.py`'s lines_arr). Copy all three, or inline key_magenta2.key. `key()` itself needs only numpy and scipy.
- Two versions were dropped on the way:
  - The first had no hysteresis: it left the light orchid pocket, and clearing every px with t >= 0.5 ate light plum.
  - The second restricted the despills near pockets: fringe rose to 2-25 and pale to 32-293.

**Results** (`k3measure.py` -> `raw/pockets/measures.json`). Magenta-ish: alpha > 0, G < 0.3 min(R,B), |R-B| < 0.5 max(R,B); bright: min(R,B) > 70, dark: 30-70. Px within 4 px of a cyan line are left out.

| sheet | pockets keyed (px cleared) | magenta-ish k2 -> k3 (bright / dark) | on idle+hurt+attack k3 (bright / dark) | fringe / pale k3 | interior k2 -> k3 | opaque px removed vs k2 (in magenta regions / beyond) | flagged |
|---|---|---|---|---|---|---|---|
| WN-1 | 14 (123) | 71 / 70 -> 0 / 0 | 0 / 0 | 0 / 0 | 109 -> 12 | 124 (123 / 1) | 5 |
| WN-2 | 21 (273) | 186 / 181 -> 0 / 2 | 0 / 2 | 0 / 0 | 282 -> 13 | 277 (266 / 11) | 7 |
| XN-1 | 77 (477) | 128 / 203 -> 2 / 13 | 0 / 0 | 0 / 0 | 349 -> 99 | 382 (374 / 8) | 1 |
| XN-2 | 90 (579) | 183 / 283 -> 0 / 28 | 0 / 6 | 0 / 0 | 368 -> 144 | 423 (396 / 27) | 4 |
| WK-1 | 36 (353) | 164 / 82 -> 0 / 7 | 0 / 4 | 0 / 0 | 324 -> 0 | 307 (303 / 4) | 18 |
| WK-2 | 20 (196) | 124 / 75 -> 3 / 2 | 0 / 1 | 0 / 0 | 322 -> 16 | 250 (238 / 12) | 8 |
| WM-1 | 14 (58) | 51 / 58 -> 0 / 1 | 0 / 1 | 0 / 0 | 83 -> 3 | 65 (62 / 3) | 4 |
| WM-2 | 8 (55) | 54 / 52 -> 2 / 5 | 1 / 3 | 0 / 0 | 119 -> 15 | 64 (63 / 1) | 3 |
| WP-1 | 33 (395) | 244 / 169 -> 0 / 5 | 0 / 3 | 0 / 0 | 470 -> 21 | 385 (364 / 21) | 6 |
| WP-2 | 37 (383) | 176 / 90 -> 2 / 7 | 2 / 3 | 0 / 0 | 290 -> 12 | 276 (272 / 4) | 10 |
| XM-1 | 73 (605) | 189 / 259 -> 4 / 13 | 0 / 0 | 0 / 0 | 303 -> 11 | 516 (506 / 10) | 2 |
| XM-2 | 69 (606) | 311 / 254 -> 1 / 11 | 1 / 2 | 0 / 0 | 606 -> 38 | 575 (547 / 28) | 5 |
| XP-1 | 32 (107) | 16 / 64 -> 1 / 10 | 0 / 1 | 0 / 0 | 81 -> 55 | 90 (85 / 5) | 0 |
| XP-2 | 50 (369) | 161 / 189 -> 2 / 11 | 0 / 4 | 0 / 0 | 319 -> 48 | 305 (296 / 9) | 1 |
| PH-1 | 9 (49) | 30 / 17 -> 0 / 0 | 0 / 0 | 0 / 0 | 42 -> 1 | 42 (39 / 3) | 1 |

- **The three named WN-2 pockets:** magenta-ish px 119 / 66 / 34 -> 0 / 0 / 0. Each is now a hole (71 / 37 / 22 px at alpha 0) with a soft ink rim (104 / 71 / 40 px at partial alpha).
- **Bright magenta-ish px left:** 0 on all four no-effects sheets except XN-1 (2), and 0-4 on the magenta round. Every one is hue 330-333 (raspberry, e.g. 230,32,124 or 187,17,96) or 282-283 (purple). Both lie just outside the key's band on purpose: rose and purple are kept. On the cut frames that the game uses: 0-2.
- **Dark left (min(R,B) 30-70):** 0-28. In XN-2 they are deep wine shading, 67,5,34 style, hue 330-335, 4-23 px inside the figure: the woman's own dark red cloth.
- **Fringe 0 and pale 0** in all 15 sheets. Outline unchanged (0.94-1.00).
- **Interior** (is_mag at alpha 255) drops 81-606 to 0-144. What is left is mostly desaturated mauve shading (median about 93,49,78; G too high to be a blend).
- **Opaque px removed beyond the magenta regions:** 1-28 per sheet, against 42-575 removed inside them. These are rim px un-mixed to the outline at alpha under 128.
- **Head sharpness of the re-cut frames:** unchanged (WN-2 idle 7884, k2 7885).
- **Regions over 150 px:** one, WP-1 at x312 y582 (173 px). There are 75 regions with ringDark < 0.5, mostly in the magenta round's attack bursts (WK-1 18, WP-2 10).

**Legit colours** (`k3legit.py` -> `raw/pockets/legit.json`; no merc so far wears pink or purple). Every red figure px of XN-1 and WN-2 (hue 345-15, saturation > 0.45) was hue-rotated. Lost = px opaque under key_magenta2 and not under key_magenta3. Greyed = px kept whose colour key_magenta3 moves by more than 40 beyond key_magenta2.

| recolour | lost XN-1 / WN-2 | greyed XN-1 / WN-2 | key_magenta2's own greying at the outer edge (vs the drawn colour) |
|---|---|---|---|
| as drawn (red) | 0 / 0 | 7 / 25 | 1062 / 701 |
| crimson 348 | 0 / 0 | 65 / 83 | |
| rose 335 | 0 / 1 | 131 / 184 | 9265 / 5194 |
| purple 280 | 1 / 5 | 228 / 356 | 13250 / 7757 |
| violet 270 | 0 / 1 | 153 / 130 | |
| plum (300, sat x0.45) | 0 / 19 | 125 / 234 | 6531 / 5411 |
| pastel pink (340, sat x0.45) | 0 / 0 | 9 / 38 | |
| light hot pink (330, sat x0.6) | 0 / 0 | 135 / 158 | 4458 / 3615 |
| hot pink 330, full sat | 1482 / 868 | 7977 / 6598 | |
| deep pink 320 | 2928 / 4892 | 6043 / 5121 | |
| magenta 300 | 3887 / 6215 | 5981 / 6200 | |

- **What the pocket rule keeps:** crimson, rose, purple, violet, plum, pastel and light hot pink cloth keep their pixels (at most 19 lost). Fully saturated pink and magenta at 300-330 deg (the colours the prompt bans) lose 0.9-6.2k px of about 70k.
- **Greying round the pockets:** 65-356 px per sheet. This is key_magenta2's own despill reaching the new holes, unchanged.
- **The bigger finding is key_magenta2's outer edge:** its 6 px is_mag despill and 3 px pale despill grey a rose, purple, plum or pink garment's edge band, 3.6k-13k px of about 70k. That cost exists before this follow-up. It matters for the first pink or purple merc and is not fixed here.

**Haiku blind** (`k3blind.py`; 635 tiles in 159 images of 4: key_magenta2 and key_magenta3 crops at 4x round every pocket with 4+ cleared px, shuffled, plus 29 punched-hole positive controls; and the flagged regions on the raw sheet, background or character). Results go to `raw/pockets/blind-verdicts.json`, `blind-tally.json` and `flag-verdicts.json`.
- **Pocket tiles, read once.** The tallies below count tiles Haiku called "smudge" (any magenta, pink or purple smudge or ring) and tiles it called "punched" (something looks cut away), out of n.
  - No-effects sheets (98 locations): key_magenta2 smudge 54, punched 27; key_magenta3 smudge 20, punched 14.
  - Magenta round (205 locations): key_magenta2 smudge 139, punched 89; key_magenta3 smudge 38, punched 49.
  - The punched-hole controls were called punched in 27 of 29.
- **Pairs (303 locations):**
  - Haiku called a key_magenta3 tile smudged where its key_magenta2 tile was not in 21. By code those tiles hold 0 bright magenta-ish px. Several notes name pink on red cloth or a lavender glow line from the magenta round's effects.
  - It called a key_magenta3 tile punched where key_magenta2 was not in 25 ("grey hole inside dark mass", "notch in dark outline"). That is the pocket now showing grey through, which is the intended gap. A few of these notes name a straight cut edge.
  - Haiku reads key_magenta2's pockets as a smudge at 55-68% and key_magenta3's at 19-20%. Its "punched" read halves with key_magenta3 (no-effects 28% -> 14%), so the cleared pockets mostly read as natural gaps.
- **Flagged regions** (75: the WP-1 region over 150 px and every region whose clean ring is under half dark ink; raw crop plus the region painted green, "background or character?", `raw/pockets/flag-verdicts.json`): background 51, character 24.
  - The "character" ones are all small, 1-67 px ("pink inner ear or mouth-edge shading", "pink-red skin on the finger", "dark outline edge").
  - 8 of them are on the no-effects sheets.
  - They are candidates for a few px of drawn pink shading lost. Only their cores (strict magenta px at least half key) were cleared.

**Verdict.**
- **key_magenta3 removes the enclosed pockets:** bright magenta-ish px on the figure go from 16-311 to 0-4 per sheet (0 on the cut frames of three of the four no-effects runs). Fringe and pale stay 0. Away from the pockets the output is key_magenta2's, px for px.
- **Legit cloth:** crimson, rose, purple, violet, plum and pastel pink keep their pixels. Saturated 300-330 deg pink and magenta, which the prompt bans, do not.
- **Ready for cut.py as the magenta key, with one open point:** key_magenta2's own outer-edge despill, which greys pink and purple garment edges.
- Lesson for docs/findings.md: a magenta key must also clear background walled in by the figure, and the model draws those pockets darker or lighter than the key, so they are found by hue (with hysteresis from a strict seed), not by distance from the key colour (E-0462 follow-up).

**Files:**
- Scripts: `key_magenta3.py`, `k3measure.py`, `k3legit.py`, `k3blind.py`, `k3art.py`, `k3manifest.py`.
- Keyed sheets: `raw/<noeffects|magenta>/<id>/sheet-keyed-k3.png` (+ `-lines`). Cut frames: `raw/<set>/cut-k3/<id>/`.
- Measures and reads: `raw/pockets/` (measures, legit recolours, Haiku images and verdicts).
- `art/noeffects/face-nf-<id>-k3.png`, `strip-nf-<id>-k3.png`; records `nf-<id>-k3` (key "magenta3") in `art/noeffects/manifest.json`.

## Live port (D-1245, 2026-12-05)

The no-effects prompt, the opaque sheet call on `t-K-mag.png` (live `server/unitart/t-v76-mag.png`) and the key (`key_magenta2` + `key_magenta3` as `server/unitart/magenta_key.py`, `key_sheet`) went into the live redraw. The live key equals `sheet-keyed-k3.png` pixel for pixel on WN-1, WN-2, XN-1, XN-2 off the cyan lines (5-6 s a sheet).

**One real redraw** (`live-redraw.mts Magic <dir>`, seed 2's first Magic merc, Morvexa Azurevein, a dragonkin woman with a dark orb; look seed 7; output `raw/live/m1-mxanchoo/`): the writer, the splash (transparent), the sheet (opaque), cut.py with its Haiku reads, 169 s, about $0.07.
- No effect on the wind-up or the attack (Haiku on the keyed sheet on grey and a 2x crop); no pink fringe seen; outlines all round, the hair and tail edges thinner.
- By code: 7 magenta-ish px on the keyed sheet (none within 2 px of an edge), 17 over every cut frame.
- Head sharpness 3095 (hardEdge 0.225) against four transparent live sheets in the play folder, 1295 / 2126 / 1821 / 3715 (different characters, one sample: E-0462's own rounds are the evidence).
- **Found and fixed:** the key turned each cyan line's soft edge into faint (alpha ~40) figure-coloured px beside it, which cut.py's line mask no longer saw: 2 px ghost strips on the frames that touch a line, and three "touch their edge" flags. `key_sheet` now clears every px under alpha 200 within 3 px of a line; the re-cut kept one such flag (idle-b).
- **Found, older than the port:** every pose line fell back to the dealt ideas, as the writer named the gear "the dark orb" and the spec check wants "the black-water orb"; and one dealt attack idea still said "a small gleam at its tip" (removed, with a "gleaming" work frame). The check's gear-name rule goes to the v6 prompt pass (point 1058).
- The image checks flagged the bottom row smaller and floating; older live sheets carry the same kinds of flags (44 reports in the play folder: 16 standing-size, 11 edge, 10 inside-cell, 5 one-size), so one sample does not tell.

