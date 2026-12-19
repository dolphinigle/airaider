---
id: E-0585
title: Clean Cel B and separated wording on mercs thralls and events
date: 2026-12-19
status: done
type: lab
question: Does the proposed wording keep the look of Clean Cel B across units, expressions and events?
verdict: The designer preferred the separated wording and credited the guide. Adopt N for new illustrations. Check portrait transparency separately.
decisions: [D-1103]
commit: a768d8988
---

## Question

D-1103 pt 1800. Does the new shared wording keep the desired illustration style while giving the place and hour control of the lighting? Start with units and their portraits, then compare events.

## Setup

Use the built-in Codex subscription. No API, seeds, references or vision. Compare the current Clean Cel B with the proposal using identical text outside the style block, including the scene and delivery. Reuse the two matching subscription controls from E-0575 and E-0577. Request native transparency on the combined unit sheets and opaque output on the events. Test the whole change together, including removal of “bright” and new grouping. No historical event composition override.

## Reproduce

Run `node prepare.mjs` for the [prompts](prompts/) and two preserved B results. B uses the approved E-0577 paragraph. N uses the exact proposed wording and the same text exclusion. E-0566 supplies the native portrait layout. E-0565 supplies the event subjects. All pairs have the same text outside the style block. See [art §2](../../docs/design/art.md#before-changing-or-testing-a-style) and [OpenAI’s Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting).

The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) has the full comparison. 01B (Blidger) and 09B (pillory) are previous originals. The other 18 PNGs are fresh subscription draws. The older keyed portrait sheets and simple-background events would have changed the comparison. Use the built-in tool once per new prompt, transparent background on for units (01, 03–07) and off for events (08–10, 12). Keep `raw/pics/<id><variant>.png`. From the saved run, verify `sha256sum -c sources.sha256`, run `bash cut.sh`, `python3 check.py` and `node boards.mjs 01 03 04 05 06 07 08 09 10 12`. The boards use the exported paintings and portraits on a neutral backing. Event boards use each full source. Chrome and Playwright required.

## Result

Twelve 1254 × 1254 unit sheets (1024 requested) produced 12 opaque splash exports and 48 portraits. The eight 1536 × 1024 event images are opaque. All 12 unit sheets had the requested separators. Of the 12 sets of four portraits, nine have at least 11% near-clear pixels per portrait (alpha below 16). The previous dragonkin has only 0.02–1.27% per portrait. The proposed dragonkin and previous dressmaker have none. See [Blidger](samples/01.jpg) and [the pillory](samples/09.jpg).

## Verdict

A correct separator count does not guarantee cut-out portraits. Keep the three affected strips visible in the test. The results cannot isolate which wording caused the transparency failures. No re-rolls. The designer preferred the guide-based N wording (pt 1801). Use the five lines of [01N](prompts/01N.txt) for future illustrations. E-0586 sprite approval is separate.
