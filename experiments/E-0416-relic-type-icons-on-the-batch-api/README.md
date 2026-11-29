---
id: E-0416
title: Relic Type icons on the Batch API - six new Types in two 2x2 transparent sheets
date: 2026-11-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one Batch API job of two 2x2 transparent icon sheets draw the six relic Types (D-1136) that still borrow E-0214's old pictures?
verdict: Yes. One batch of 2 sheets ($0.0075 at half price, 13 minutes) gave all six icons; all 8 cells cut cleanly, every icon is 256x256 with a fully transparent border, and the nine Types now resolve to nine different pictures. No second take was needed. Placeholders, not scrutinized.
decisions: []
commit:
---

## Question

The designer (2026-11-29, verbatim): "pls generate images for the relic types too".

D-1136 made nine relic Types (`RELIC_TYPES`, `RELIC_SUBTYPES` in `v5/src/engine/data/content.ts`). `TYPE_IMG` in `v5/src/web/look.ts` still drew them with E-0214's old eight icons. Furniture (armchair), Literature (book) and Artwork (`decor.png`, a framed painting) fit and stay. Six were stand-ins: Wearable showed the breastplate, Metalwork the tools, Curio the ring, and Medicine, Food and Drink all showed the food basket.

These are placeholders, like E-0415's: one pass and no re-rolls. Checks are by code. A cell fails only if it does not cut cleanly, or the icon is not 256x256 with a fully transparent border.

## Setup

- **`gen.mjs`**: E-0415's batch pipeline, reduced to icons. It sends one JSONL of 2 `/v1/images/generations` requests as one Batch job (`batch_6b0c3d7636e0819094021708106b40eb`, `state.json`). Each request asks for `gpt-image-2.5-sunburst`, low, 1024x1024, PNG, **`background: "transparent"`**. The prompts are verbatim in `prompts/`.
  - **Prompt:** E-0415's 2x2 icon prompt. Its "Use" line is E-0214's relic line: the kinds of relics a building or a mercenary can hold, shown small (about 20 to 40 px) on an item slot. It adds E-0214's "distinct colours from the other icons". The prompt asks for a fully transparent background. There is no magenta key.
  - **What each icon shows:** each picks a colour and silhouette apart from the three kept icons (red armchair, blue book, gold frame).

    | Sheet | Cell | File | Picture |
    |---|---|---|---|
    | 1 | 1 | `wearable` | an empty hooded cloak of forest green wool with a gold clasp (not armour) |
    | 1 | 2 | `metalwork` | a steel sword crossed in front of a round steel shield with a copper rim |
    | 1 | 3 | `curio` | a round glass alchemy flask of glowing violet liquid with a cork |
    | 1 | 4 | `medicine` | a white porcelain salve jar of mint-green salve with a sprig of herbs |
    | 2 | 1 | `food` | a roast chicken on a wooden platter with carrots |
    | 2 | 2 | `drink` | a dark red wine bottle beside a silver goblet of wine |
    | 2 | 3 | `wearable#2` | second take: a green hooded cloak hanging from a wooden peg |
    | 2 | 4 | `medicine#2` | second take: a leather healer's satchel with a bandage and herbs |

  - **Second takes:** they went to Wearable (a cloak alone might read as a hooded figure) and Medicine (a jar is a generic shape). A second take ships only if its first take fails the code check.
- **`cut.py`**: runs E-0384's `cut-alpha.py` on a 2x2 grid, as E-0415 did. It cuts on the sheet's real alpha, with gutters found from the alpha profile, then trims, centres and outputs 256 px. Shipped icons go to `v5/public/img/relics/<file>.png`; second takes stay in `samples/icons/`. The script writes `measure.json`.
- **`check.mts`** (`cd v5 && npx tsx ../experiments/E-0416-relic-type-icons-on-the-batch-api/check.mts`): runs `typeImg` from look.ts over every Type and the plain relic. It reports any missing file and any two Types that share a picture.
- **Wiring** (`v5/src/web/look.ts`):
  - `TYPE_IMG` maps Wearable, Metalwork, Curio, Medicine, Food and Drink to the new files.
  - The stand-in note above it is gone.
  - The old files (`equipment`, `tool`, `baubles`, `provision`, `restraint`, `relic`) stay; `relic.png` is still the plain relic.

## Result

- **Batch:** the job was done in 13.1 minutes. 2 of 2 requests returned an image, with nothing refused.
- **Cost:** $0.00377 and $0.00373 a sheet, **$0.0075** in total (sync price $0.0150). The numbers come from each response's `usage` (`cost.json`).
- **Cuts:** 8 cells, 0 flagged. Every source sheet is RGBA, every icon is 256x256 and every icon's border is at alpha 0. Coverage runs from 0.33 (drink) to 0.53 (metalwork); the second takes are 0.38 and 0.61.
  - Sheet 2's gutters sat off centre, with the column at 527 and the row at 488. The alpha gutter finder followed them.
  - The peg-hung cloak (a spare) reaches 3 px above sheet 2's row cut. It is one connected piece, and cut-alpha gives it whole to its own cell. The roast above it is untouched.
- **Second takes used:** none. Both stay unused in `samples/icons/` (`wearable_2.png`, `medicine_2.png`).
- **Look:** one contact sheet (`samples/relic-types.png`) was opened to check the cutter. It shows the nine Type icons at 128 and 32 px on a dark brown. Every icon is whole, with no fringe, and each has its own colour.
- **Resolve check:** 9 Types resolve to 9 different files, with 0 missing. `npx tsc --noEmit -p .` exits 0.
- **Files:** `v5/public/img/relics/{wearable,metalwork,curio,medicine,food,drink}.png`.

## Verdict

Two batch sheets for under a cent give the six missing relic Type pictures. Each of the nine Types now has its own icon in the E-0214 family. E-0415's transparent 2x2 pipeline carries over to any small icon family without change.
