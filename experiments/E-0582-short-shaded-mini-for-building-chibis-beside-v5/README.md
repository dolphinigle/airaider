---
id: E-0582
title: Short Shaded Mini for building chibis beside v5
date: 2026-12-19
status: done
type: lab
question: Do the short Shaded Mini cues keep building icons compact and their tiers legible without an explicit proportion cue?
verdict: Nine separated icons. The designer clarified the requested subject was a merc. See E-0583.
decisions: []
commit: a2f451b29
---

## Question

The designer, verbatim, “ok try shaded mini shortened like that first with the rest, just one. i am a bit worried that by removing the deformed woridng thing it beocmes weird. go ahead, then compare it with the previous ones”

Do the Smithy, Farm and Watchtower still look like miniatures at button size when the style specifies chunky rounded shapes alone for proportions? Compare adjacent tiers 1 and 2 and the end point at tier 6.

## Setup

One text-only Codex subscription draw of [prompt.txt](prompt.txt), native transparency, after the [OpenAI guide](https://developers.openai.com/api/docs/guides/image-prompting) and [art §2](../../docs/design/art.md#before-changing-or-testing-a-style). Use the same subjects and tiers as the existing v5 chibis from E-0430 and E-0568. Those used an opaque room and a room reference. This is a comparison with existing art. It cannot isolate a word change. E-0580 used “super-deformed” for merc sprites.

## Result

A single sheet was generated before the designer clarified the target was a merc. It returned 1254 × 1254 RGBA instead of 1536 × 1536. Nine nonempty icons separated cleanly using the actual transparent gaps. For the original run, verify `sha256sum -c sources.sha256` then run `node compare.mjs` with Chrome and Playwright to build the 52 px and 200 px previews. The first uses the height of the v5 Research picture. The previews use one scale for all nine new icons. Both previews were uploaded to Page files but omitted from the Page itself.

## Verdict

Parked for the future building review. No style decision. See E-0583 for the requested merc comparison.
