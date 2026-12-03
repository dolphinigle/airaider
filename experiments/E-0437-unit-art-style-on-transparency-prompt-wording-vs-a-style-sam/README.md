---
id: E-0437
title: unit art style on transparency: prompt wording vs a style sample to match the magenta set's bold ink look
date: 2026-12-02
status: done
type: sim                 # sim | playtest | lab | judge | research
question: Can the prompt alone (wording, or an old set splash as a style sample) bring back the magenta set's bold dark ink and flat cel look on a transparent background?
verdict: Transparency is not the cause of a softer drawing (magenta and transparent trade places merc to merc); the visible blur is the API's 4-7 px alpha fade (the set's key gave ~2 px), fixed free in the cut by hardening alpha, and one ink-and-paint prompt line gives the boldest outlines of all (blind vision check: above the set)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 709f04cb2
---

## Question

The designer (2026-12-02): "can you try if changing the prompt for the style can fix it? we want the old image \"style\", but we want transparency. i think its just prompting issue then." D-1103 point 919 found the one difference between the in-game set (E-0213, magenta-keyed) and today's redraws (transparent): same model, quality, sizes, Style and Rendering lines, but the transparent redraws come back with soft outlines and painterly shading. If a wording change or a style sample brings the bold ink back on transparency, the redraw keeps real alpha; if neither does, magenta is the remaining lever (the designer's call).


The designer's plan (2026-12-02, verbatim): "first, try reverting to magenta, then try transparent, then try to see if you can make transparent as crisp as magenta with prompt change, all for the same sample mercs (like 3)". So: 3 sample mercs (set rows with a known spec, a man, a woman, a furry), each drawn (splash, then sheet) three ways: (1) magenta as E-0213 (keyed), (2) transparent as today, (3) transparent with the style fix (stronger ink/cel wording, and/or an old set splash as a style sample). Haiku compares each against the set's own art for outline boldness, flat cel colour and crispness; the designer sees the three side by side.

## Setup

- **Code:** commit 709f04cb2, today's v76 prompts (`v5/src/unitart/prompts.ts`, the point 919 Sharpness line included), gpt-image-2.5-sunburst at medium, direct calls. Splash: images/generations 1024x1024. Sheet: images/edits 1280x1008 on `t-v76.png` with the variant's own splash. `e0437.mts` (run from v5 with `npx tsx`), prompts saved per run in `raw/<v>/<id>-prompts.txt`.
- **Mercs (n = 3, one image each, no re-rolls):** three E-0213 set rows by their E-0213 spec: `human-woman/two-handed-heavy` (landsknecht), `human-man/bow` (longbow ranger), `wolfkin-man/dual-wield` (ronin, furry).
- **Variants:**
  - `m`: the two Background lines say plain flat magenta, the sheet's first line says "the cells' plain magenta backgrounds", the template's cells filled magenta (`t-v76-magenta.png`); the API's `background` stays `transparent`, as E-0213's run.mjs sent it.
  - `mo`: as `m` with the API's `background: 'opaque'` (added after `m` came back with real alpha).
  - `t`: today's prompts untouched.
  - `c`: `t` plus one line before Background, in both prompts: "Ink and paint: finished cel-animation ink and paint, drawn exactly as on a cel over a plain flat backdrop: every shape outlined in a bold, solid, near-black ink line, the whole outer silhouette traced by the thickest line; flat, fully opaque color fills with one hard-edged shadow tone and a glossy highlight; the figure ends at that outline in a hard, clean cut-out edge."
  - `th`, `ch`: `t` and `c` with the alpha hardened (`hard.py`: smoothstep over alpha 112..176), no new call.
- **Measures:**
  - `measure.py` on the splash and the idle cell: rim_dark = dark share of the silhouette's 3 px rim; ink = dark share of the figure.
  - `game.py`: each cut idle frame's edge fade, as partly-clear pixels per pixel of outline. The cut is `v5/server/unitart/cut.py --no-ai --no-fx` on t, th, c, ch; the set's own in-game `wolfkin-man/dual-wield-idle.webp` as the reference.
- **Vision (Haiku, blind, shuffled letters, keys in `keys/`):**
  - the raw idle sprite at 2x and its head at 4x (set, mo, m, t, c);
  - the game view: cut idle heads at 3x, smooth (set, t, th, c, ch, wolfkin only).
- **Cost:** 24 image calls, about $1.30.
- **Samples:** `raw/samples/` and the artifact https://claude.ai/artifact/R2CW9cSgfX64SY4T2e7xb4.

## Result

- **`m` was not magenta:** with the API's transparent setting, the model drew all three on real alpha despite the magenta wording (E-0213's set came back on magenta under the same call). Only `mo` (opaque) gives a magenta image.
- **Drawing style, magenta vs transparent: no consistent gap.**
  - Rim darkness on mo vs t: splash 0.53/0.71/0.62 vs 0.53/0.72/0.65; sheet 0.55/0.74/0.69 vs 0.46/0.71/0.64.
  - Haiku's blind raw-pixel ranking put mo first on one merc and t first on another.
  - The set rows came last there, from a pink rim left by the quick key.
- **The ink line (c) darkens the outlines:**
  - Rim darkness on the splash: 0.90/0.94/0.73 against t's 0.53/0.72/0.65.
  - On the sheet: 0.69/0.73/0.81 against 0.46/0.71/0.64.
  - The set's sheets score 0.60/0.80/0.70.
- **The edge fade is the measurable blur:**
  - The API's transparent figures fade over 4-7 px. On the raw sheet idle cell that is 3.6-6.7 partly-clear px per outline px.
  - After the cut (1.5x): t 5.6/5.8/7.0 and c 5.7/5.1/7.0, against the set's 2.1 (wolfkin).
  - The fade's pixels carry the outline's dark colour (mean luminance 57 vs 77 for the solid figure), so hardening keeps a dark edge.
  - Hardened: th 1.8/2.1/2.0, ch 1.8/1.9/2.1, the set's width.
- **Blind game view (wolfkin), crispest to softest:**
  - ch ≈ c: "clean edge, visible dark outline along the arms and shoulders, crisp sword and hand details";
  - then the set: "purple/magenta fringe ... interior lines are crisp";
  - then th ≈ t: "smooth low-contrast interiors and soft hair edges".
  - At 3x the hardened edge alone barely shows to Haiku; the ink line does.

## Verdict

Transparency itself does not make the drawing softer. Two fixes, both on transparency, beat the magenta set:
- the ink-and-paint line in both prompts (the darker outline and the crisper look);
- a hardened alpha in the cut, which removes the 4-7 px edge fade the API adds (the zoom blur at the rim).

Magenta is not needed. The proposal for the designer: adopt both in the redraw pipeline (`prompts.ts`, `cut.py`).

## Next

If the designer approves: add the INK line to `splashPrompt` and `sheetPrompt` (after a zero-context read, D-1214), and harden alpha in `cut.py` before the scale. A redraw in play confirms it.

**Zero-context read of the line (after it shipped, D-1103 point 924):** the reader's top risks:
- "over a plain flat backdrop" could make the model paint a backdrop;
- "cut-out edge" could add a white sticker border;
- "flat ... one hard-edged shadow tone" pulls against the splash's Rendering line, which asks for dense hatching and painted shading.

None showed in the 6 drawn images: the figure share and the empty corners match the unchanged prompt's, and Haiku flagged no border. The third conflict already existed between the Style and Rendering lines. The line stays as drawn; changing its words would make it a different, untested line. Watch the first live redraws for a painted backdrop.
