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
