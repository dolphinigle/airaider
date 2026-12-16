---
id: E-0547
title: Audit merc and thrall splash framing and square offline prompts
date: 2026-12-17
status: done
type: lab
question: Which installed paintings lose height in a standard card, and does the offline prompt explicitly specify the canvas?
verdict: Of 408 installed paintings, 405 had non-square originals from the offline pipeline. The corrected prompt is tested as text only.
decisions: [D-1273]
commit: 9e5650614
---

## Question

The designer wrote "the splashes are far taller", "for example the orc thrall animal handling", "do trial first", "stop the generation", "that you are running in the background", and "pls first fix the instruciton that wasnt clear on the size. so this dont happen again on other sessions".

## Setup

E-0538 measured paint coverage. The missing check was the geometry of the combined image and of its cut panel. The live redraw supplies a size and includes it in the prompt. The subscription path used the offline prompt and omitted the size. The original Orc man Animal Handling 4 source was 1024 × 1536. Its 713 × 1536 painted export loses 38.1% of its height under the centered 3:4 cover rule. The older 507 × 1012 stock cutout and 706 × 1429 look 3 are displayed at full height. Their aspect ratios alone do not indicate a framing failure.

We stopped E-0536 and disabled its gate. This audit ran without generation, vision, publishing or changes to existing artwork. The game library includes distinct registry bases plus the 18 stock race/gender directories. Exclude personal saves, unpublished jobs, face portraits, sprite sheets and enemies. One file can serve many archetypes or dispositions.

From the repository root, with `d` set to this directory:

```sh
python3 "$d/audit.py" "$d/raw/headers.csv"
python3 "$d/native.py" "$d/raw/headers.csv" "$d/raw/native.csv"
python3 "$d/report.py"
v5/node_modules/.bin/tsx "$d/render.ts" after
```

Read the WebP header dimensions and alpha flag. For a painted panel of width W and height H, a 3:4 card using cover discards the fraction 1 − min(4W/3H, 3H/4W) along one axis. Taller panels lose height. Wider panels lose width. This is a framing measurement and cannot identify which pixels contain a face or feet. The alpha flag is a file-level classification. The game checks the rim at load time. The native check reads original PNG headers for bulk paintings via their exact look IDs. A square source can still have an off-center separator.

## Result

Checked 3,903 distinct game paths twice with identical output. The 2,738 mercs and 1,165 thralls included 3,495 files with alpha, outside this opaque-panel count. We traced all 408 opaque exports to their original canvas dimensions.

| Source | Mercs | Thralls | Non-square sources |
|---|---:|---:|---:|
| E-0506 first pass | 0 | 337 | 337 |
| E-0536 recovery | 1 | 67 | 68 |
| E-0540 stock redesign and E-0544/0545 playtest promotions | 3 | 0 | 0 |

The 405 affected panels include 404 thralls and one merc (`orc-man/spirit-nature-4`). All 405 native canvases are taller than square, including 241 at 1199 × 1312 and 106 at 1024 × 1536. The median calculated vertical crop in a 3:4 card is 16.26%. A total of 387 lose at least 10%, 112 at least 20% and 106 at least 30%. These are descriptive thresholds. Actual subject clipping and the need for redraws have not been assessed. The three other paintings have 1024 × 1024 originals and under 5% vertical crop. The stock Westerner man Intimidation 1 entry retains the older E-0354 registry label, but its exact bytes match E-0540. The [affected list](affected.csv) is ordered by the fraction of the height hidden.

## Prompt checks

One edited layout line applies to fresh offline mercs and thralls. The target is a 1024 × 1024 square with a 768 × 1024 scene, cyan separator at 75% and four faces in the remaining strip. Both complete renders were read by an independent Luna text reader who identified the correct dimensions, subject, background and portrait rules. Exact portrait spacing stays flexible. Northerner man Nature 2 went from 693 to 681 whitespace-delimited words and Catkin man Melee 2 from 725 to 713. Live and historical splash samples and all sampled sheet prompts matched byte for byte. All seven tests in `v5/test/unitart/parity.test.ts` passed. Saved comparison prompts are in `raw/rendered/`.

## Next

The change is to instructions and prompt rendering. Image compliance is untested. Before a new batch, run an isolated, approved trial through the real subscription worker, measure the native canvas and actual separator, check painted coverage and portrait alpha, and compare the exported panel with its game crop. Keep existing artwork and frozen inputs intact. The stopped capture does not inherit these prompt edits.
