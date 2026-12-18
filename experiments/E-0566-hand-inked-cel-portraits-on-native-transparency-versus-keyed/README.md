---
id: E-0566
title: Hand-inked cel portraits on native transparency versus keyed magenta
date: 2026-12-19
status: done
type: lab
question: Does native transparency preserve C's portraits and a fully opaque scene in the combined request?
verdict: Native alpha cleared all 28 backgrounds but reduced the median portrait detail score by 38%. The designer chose native transparency (pt 1787).
decisions: [D-1103]
commit: 5f44c21df
---

## Question

The designer, verbatim: "ok add another experiment where instead of magenta just use transparent background for the faces. i actually dk why you used magenta here. iirc we use magenta for sprites because in our expeirment without magenta the image becomes blurry. yeah let's go with C. epeirment with C but with tranaspraent background and put it there"

E-0461 and E-0462 found softer sprites in transparent mode. The live splash (pt 1599) adopted an opaque request and keyed faces while changing the vignette to a complete scene. D-1273 separately allowed native alpha for the offline portrait column. Compare the actual C controls with new transparent requests. Check for real alpha behind each face, holes in the painted scene and loss of internal detail separately.

## Setup

Run node prepare.mjs here. Compare E-0565 01C through 07C to the same seven prompts with only the portrait background sentence replaced. Use the subscription image generator with transparent_background true, one fresh request per unit, no attached images. Preserve the original PNG files in raw/pics. No sprite or event redraw.

The cold reader found no direct layout conflict. The face size and depth wording stay identical across the two requests. Run `node compare.mjs` with v5 Playwright (BROWSER_PATH selects an installed Chromium) to measure both sets and lay out the Page images. The first row uses the E-0565 review key, the second the generated alpha. All 14 source sheets returned at 1254 square, including the controls, despite the requested 1024. Sizes match within pairs. No source resizing or edge enhancement.

## Result

[Seven comparisons and Blidger's full quarry scene](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). The seven new sheets were all RGBA. Every portrait had at least 11% near-clear pixels (alpha ≤5). No left scene had a clear hole (alpha ≤5), but none reached alpha 255 throughout. The two halves share an output mode.

At native size, use E-0462's variance of the four-neighbour luminance Laplacian inside each portrait, excluding a two-pixel rim around pixels below alpha 250. Average over the four faces per character, then divide native by keyed. The median of these seven ratios was 0.619. Lowering the cutoff to 240 (`CUTOFF=240 node compare.mjs`) gave 0.628. See measures.json for the per-face counts and scores.

| Character | Native / keyed |
|---|---:|
| Blidger Rowanpelt | 0.596 |
| Cheetah | 0.619 |
| Pixie-caller | 0.624 |
| Axe smith | 0.567 |
| Dragonkin | 1.020 |
| Bell founder | 0.605 |
| Dressmaker | 0.695 |

## Verdict

The designer chose native transparency after comparing the faces (pt 1787). The portrait score fell on six of seven pairs. It measures high-frequency contrast, including the amount of hatching, and independent drawings vary. A score 38% lower does not mean 38% more perceptual blur. E-0567 verifies delivery.

Point 1785 adopts the exact E-0565 C style in the core document and new illustration prompts. All twelve E-0565 controls remain reproducible. Typecheck and the two affected v5 files passed (33 tests), and the offline E-0557 check covered 1,513 thralls and 3,790 mercs with unchanged sprite prompts. The unit and event writers match their C samples. No paid API calls or changes to the live save.
