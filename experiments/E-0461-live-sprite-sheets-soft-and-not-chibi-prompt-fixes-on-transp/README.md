---
id: E-0461
title: Live sprite sheets soft and not chibi: prompt fixes on transparency, and the layout template
date: 2026-12-05
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do prompt fixes (head-size anchor back, no "rough"/"soft" template words, MINI last, SHARP trimmed) and a full-size template make the live transparent sprite sheets sharper and more chibi?
verdict: No: the prompt fixes and a full-size template change nothing measurable (sharpness within sample noise, head size the same, Haiku can't tell them apart); the softness comes from the API's transparent output mode: the same prompt drawn opaque has about 2x the fine detail, the E-0354 set's level
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 215b58d0c         # folder 4; prompts.ts identical to the play folder's
---

## Question

The designer (2026-12-05): the live redraws' sprite faces are "often deformed and not chibied", "soft and blurry", where the older magenta-era set (E-0354) had "very clear hard lines"; "i know gpt can do sharp because the subscription one is sharp"; also check "if the layout thing we give them was the cause (maybe it was blurry?)". Measured before this: idle Laplacian sharpness live median 1034 vs E-0354 1241, faces 1998 vs 2568.

Prompt differences found against the magenta-era prompts (E-0354 raw/full/*-input-prompt.txt): (1) the head-size anchor ("the SAME HEIGHT as the stand-in ... the SAME HEAD SIZE as the stand-in's head") was dropped; (2) the template is called "a rough layout guide" and SHARP ends "the sheet's stand-ins are only soft placeholders"; (3) MINI is no longer the last style line (SHARP's "high-detail ... fine details" and INK follow it); (4) transparent vs magenta (kept: the designer chose transparency).

If B (prompt fixes) beats A (the same prompt redrawn now) on figure and head sharpness and on head-to-body ratio, and Haiku blind agrees, the fixes go into `sheetPrompt`. If C (B plus the template at full size, nearest-neighbour) beats B, the template file changes too. If neither moves, the cause is elsewhere (the model or the cut).

## Setup

- **Mercs (the designer's live runs, `~/airaider/1/v5/public/img/gen/<run>`, each with its splash and exact "== sheet" prompt):** picked among the runs drawn with today's prompt (Sharpness and Ink lines in) whose idle scored low on Laplacian sharpness.
  - `m155-mxac22y2`: Morvaen, dragonkin man (scales). Idle 313.
  - `m225-mxaezb12`: Korrin, wolfkin man (kemono). Idle 252.
  - `m17-mx6cg20h`: Mahnaz, southerner woman. Idle 970; the softest human run that has the current prompt.
- **Call:** `e0461.mts` (run with `v5/node_modules/.bin/tsx`) calls `editImage` from `v5/src/ai/images.ts`: gpt-image-2.5-sunburst, medium, 1280x1008, transparent, the inputs [template, the run's own splash.png]. Each prompt is in `raw/<run>/<v><n>/prompt.txt`.
- **Variants:**
  - **A:** the run's prompt as it was sent.
  - **B:** A with four changes:
    - the head anchor: "standing as tall as the stand-in and with the SAME HEAD SIZE as the stand-in's head" in the first line, and "when standing, the SAME HEIGHT as the stand-in and the SAME HEAD SIZE as the stand-in's head ... keeps that scale and that head size" in the Size line;
    - "a rough layout guide" dropped;
    - SHARP trimmed to "draw every sprite fresh at the full 1280 by 1008 resolution as crisp finished game art: sharp hard-edged lineart and clean flat color fills with sharp edges between tones." (no "high-detail", no fine-details list, no "soft placeholders");
    - MINI moved to the last line before Background.
  - **C:** B with the template at full size (`t-v76-full.png`: t-v76.png upscaled 2x, nearest-neighbour) and the first line "at full size (1280 by 1008 pixels): draw the sprites into it" (no "scale it up").
  - Two samples each of A, B and C for all three mercs (18 calls).
  - **D (diagnostic only, added once A, B and C showed no gap):** A's prompt drawn as E-0437's `mo`. The API's `background: 'opaque'`, the cells and the Background line plain magenta, on E-0437's `t-v76-magenta.png`. Keyed to alpha by `key_magenta.py` (a quick hard key). One sample per merc. This is not a proposal; it answers whether the output mode is the cause.
- **Cut:** `v5/server/unitart/cut.py <dir> <drawnCm> --part sheet --no-ai --no-fx`, as `runCut` does for 'sprites', with no Haiku height read, so every variant gets the same alpha-box scale. The live sheet was re-cut the same way (`L0`); it matches the live webps exactly on 2 of the 3 runs.
- **Measures (`measure.py`, `native_any.py`, `table.py` -> `measures.json`, `table.md`):**
  - **Cut frames** (idle, hurt, attack, at the size the game holds them): the Laplacian variance of the luminance over the solid figure, eroded 2 px so the alpha edge never counts. The same over the head band (the top 22% of the alpha box).
  - **The raw sheet's idle cell** (at the drawn size, no cut scaling):
    - `half_var`: the Laplacian variance after a 2x box downscale (detail that survives halving, so pixel grain counts less);
    - `edge99`: the 99th percentile of |Laplacian|, the strongest edges;
    - `grain`: the median |Laplacian|;
    - `fade`: partly clear px per outline px (E-0437's measure).
  - **Head ratio** (`headread.py`): Haiku reads the skull top and chin on a zoomed ruler of the head and shoulders; the feet are the exact alpha bottom. The ratio is (chin - skull) / (feet - skull), with 3.5 heads tall = 0.286. Four frames per sheet (idle, idle-b, serious, hurt); the median per sheet. 12 of 168 reads put the chin past 45% of the figure (at the belt) and were dropped. Haiku's repeat noise is about +-0.03.
  - **The set:** E-0354's shared sprites (`v5/public/img/units/<race>-<gender>`, medians over 66 rows) and its raw magenta sheets (E-0354 `raw/full`).
- **Vision (Haiku only, blind, shuffled letters; `key.json`, `haiku-verdicts.json`, images in `raw/blind*`):**
  - A, B and C at 1:1: the face crop for sharpness and deformation, the idle for chibi. Six groups (3 mercs x 2 samples), each judged in 3 rounds with the letters rotated so every variant sits in every position once (18 rankings per question).
  - E-0437's `mo` vs `t` idle cells (3 pairs).
  - A vs D (3 mercs x 2 letter orders).
- **Cost:** 21 image calls, **$0.777** (`cost.jsonl`). The Haiku calls were free.

## Result

**The template is not soft.**
- `t-v76.png` is 640x504 RGBA.
- Its cyan lines are 3 px of pure #00FFFF at full alpha, with no partly clear pixels.
- The stand-ins are textured figures (41,844 colours), shrunk to half size nearest-neighbour from the full-size build (E-0429 `make-sep2-template.py`).
- Their edges are hard: 0.86 partly clear px per outline px, a median run of 1 px. The API's own transparent output gives 3.3-5.8.
- Inside, the stand-ins are jaggy rather than blurry (Laplacian variance 18,278).
- The idle stand-in is a chibi: head ratio 0.31, 3.2 heads.
- The magenta-era E-0354 template was half size too (640x512). Half size is not what changed.

**Sharpness, relative to A per merc (the mean of the samples):**

| | idle | idle head | hurt | hurt head | attack | attack head | raw half_var | raw edge99 | head ratio |
|---|---|---|---|---|---|---|---|---|---|
| A today's prompt | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| B prompt fixes | 0.96 | 0.92 | 0.96 | 0.97 | 0.91 | 0.87 | 1.00 | 1.01 | 1.03 |
| C B + full-size template | 0.89 | 0.80 | 0.92 | 0.75 | 0.89 | 0.66 | 1.07 | 1.03 | 1.06 |
| D opaque (diagnostic) | **2.56** | **1.77** | **2.64** | **2.43** | **2.44** | **1.62** | **2.15** | **1.51** | 1.06 |

- A1 vs A2, the same prompt twice, already differ by up to 15%. B and C sit inside that noise. On the cut head, C is if anything softer.
- Raw idle `half_var` (A1/A2, then B, C, D, then the E-0354 set median):
  - dragonkin: 2388/2284, then 2466/2012, 2242/2720, D 4269; set 6807.
  - wolfkin: 1915/1918, then 2105/2052, 2219/2269, D 4999; set 5975.
  - southerner woman: 3100/3569, then 3409/2913, 3140/3363, D 6692; set 10,892.
- The full table per sheet is in `table.md`.
- E-0437's own sheets re-measured the same way (raw `half_var`, opaque `mo` vs transparent `t`, same prompt):
  - bow man: 6716 vs 2227;
  - landsknecht woman: 7088 vs 4292;
  - wolfkin: 5303 vs 2567.
- **The head ratio does not move.** Median per sheet, A / B / C / D:
  - dragonkin: 0.20 / 0.23, 0.20 / 0.18, 0.23 / 0.22;
  - wolfkin: 0.19 / 0.22, 0.17 / 0.23, 0.20 / 0.21;
  - woman: 0.28 / 0.28, 0.26 / 0.27, 0.30 / 0.27.
  - The set: 0.23 / 0.23 / 0.31. The stand-in: 0.31.
  - The model draws about 4-5 heads tall whatever the prompt says. "SAME HEAD SIZE as the stand-in's head" does not make it copy the stand-in's head.

**Haiku blind, A vs B vs C (18 rankings each, mean rank 1-3, lower is better):**
- sharp: A 1.94, B 2.17, C 1.89;
- chibi: A 1.94, B 2.06, C 2.00;
- clean face: A 1.78, B 2.11, C 2.11.
- No variant leads. Haiku favoured the first letter, P: 10 of 18 first places on sharp and on deformed.
- It called the chibi gaps "near tie" and "low confidence" in most groups.

**Haiku blind, opaque vs transparent:**
- E-0437 `mo` vs `t`: the opaque one is sharper 3/3 ("bold, hard outlines", "crisp, defined linework" vs "smoother and more painterly", "smudged fur").
- A vs D, both letter orders:
  - wolfkin: D sharper and cleaner face 2/2;
  - woman: split 1/1 on sharpness, A's face cleaner 2/2;
  - dragonkin: A 2/2, because D's quick magenta key left "a purple tint/blotch" on the horns.
- The quick hard key costs D some of its gain; a proper key (despill) would be needed.

**Contact sheets for the designer:** `contact-m155-mxac22y2.png`, `contact-m225-mxaezb12.png`, `contact-m17-mx6cg20h.png`.
- Columns: LIVE | A | B | C | D. Two bands, one per sample; D is in sample 1 only.
- Each column holds the cut idle, hurt and attack at 1:1, and the idle's face at 2x nearest.

## Verdict

It is not a prompting issue, at least not with the four prompt differences found.
- Restoring the head anchor, dropping "rough" and "soft", putting MINI last and trimming SHARP gives the same sharpness and head size as today's prompt.
- A sharper, full-size template gives the same too.
- The template was never blurry.
- What separates the soft live sheets from the crisp magenta-era set is the image API's **transparent output mode**. The same prompt and splash drawn with `background: 'opaque'` comes back with about 2x the fine detail and 1.5x the edge strength: the E-0354 set's level.
- This revises E-0437's "transparency itself does not make the drawing softer". That verdict rested on rim darkness and one Haiku round; by detail inside the figure, the opaque draw is softer in 0 of 6 mercs.
- None of the prompt changes wins. `b-prompt.diff` (variant B against `v5/src/unitart/prompts.ts`) is a neutral wording cleanup only: it removes "rough" and "soft" and puts MINI last as in the magenta era. It would need a zero-context read (D-1214) and buys nothing measurable.
- The real lever is the background mode, and that is the designer's call:
  - keep real-alpha output, which is soft;
  - or draw opaque on a flat key colour and key it in the cut. That is sharp, but it needs a clean key with despill: this trial's quick key tinted a dragon's horns purple.

**Lesson for docs/findings.md:** gpt-image's transparent background mode itself draws about 2x softer (fine detail inside the figure) than the same prompt drawn opaque; prompt wording (head-size anchor, no "rough/soft", chibi line last, trimmed sharpness line) and a full-size layout template change neither sharpness nor head size (E-0461).

## Next

If the designer wants the crisp look with real alpha in the game: a small trial of opaque output on a flat key colour (magenta or a green the palettes never use), keyed in `cut.py` with despill and the E-0437 alpha hardening, on these 3 mercs. A blind Haiku check against A then confirms or kills it.

**Artifact for the designer:** https://claude.ai/artifact/1rQw2qMKZG5eoLmPHWqqXM (the three contact sheets, LIVE | A | B | C | D, with the numbers).
