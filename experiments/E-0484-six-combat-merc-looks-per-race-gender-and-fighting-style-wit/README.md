---
id: E-0484
title: Six combat merc looks per race gender and fighting style with deferred style redraw inventory
date: 2026-12-10
status: done
type: lab
question: How many concepts and draws does six looks per combat style require while preserving existing art and reducing production overhead?
verdict: Six looks require 1512 additional concepts and 4894 initial source-missing calls; implementation drafts are parked for proposal review
decisions: [D-1250]
commit:
---

## Question

The designer accepted E-0483's eight-look pilot and requests combat images keyed by fighting style, race and gender with five to six shared looks mapped across archetypes. Existing older-style images remain in use and must be marked for later regeneration. This pass updates the table and selection, inventories provenance, and estimates calls. Drawing remains paused.

## Setup

Astra reads the style design and runtime entrypoints. Sol inventories source receipts and measured text usage, and a Sol builder drafted a catalog extension. The designer clarified report-first, so every runtime and table edit was restored to HEAD and its draft patch was parked in raw/parked-drafts/. Six is the coordinator's proposal within the designer's range. Reuse E-0473's six briefs per style and persona matcher. Code checks precede any later vision work. This pass draws no images.

Findings cross-check. E-0450 establishes shared archetype looks and phenotype quotas. E-0473 already maps three looks per fighting style. E-0483 establishes the corrected rendering style, distinct pairs and alpha-safe gallery exports. Existing sources and production holds are preserved.

## Result

This is a findings and proposal pass. The designer clarified, verbatim: "pls report first your findings / proposal / etc before you start ofc". The implementation draft was made too early. Its source/table edits were restored to HEAD. Draft code and the proposed rendering marker remain in `raw/parked-drafts/`, awaiting approval. No images were generated and production remains paused.

The existing table already supplies three looks per fighting style across 18 race/gender tables and 28 applicable style rows per table. There are 504 groups, with nine Melee, five Ranged, seven Magic and seven Spirit rows per race/gender. The original E-0450 design grouped art by combat skill. E-0473 subsequently added the style mapping, with only three looks per style.

A runtime mismatch remains to fix. `artKey` selects the fighting combat class from `battle[0]`, while shared art uses `mainSkill`. Also, stock art uses the first style trait while shared art filters a tagged style. Two-combat-skill or reordered-style data can therefore select different classes between the paths. The proposed art-specific resolver and compatible installed fallback are parked with the six-look table draft.

| Target | Five looks | Six looks, proposed |
|---|---:|---:|
| Combat looks | 2,520 | 3,024 |
| Additional concepts beyond the existing three | 1,008 | 1,512 |
| Sprite frames for those additional concepts | 14,112 | 21,168 |
| Total combat sprite frames | 35,280 | 42,336 |
| Looks with no native source | 1,943 | 2,447 |
| Initial source-missing image calls | 3,886 | 4,894 |

Each complete look uses two image calls and supplies fourteen sprites, four faces and a splash. The six-look plan also adds 6,048 portrait faces through the 1,512 additional concepts. These counts retain existing stock and old-style work. Repair/review work remains separate from initial source-missing calls.

All 504 combat stock bases have nineteen WebPs and their FX file, including 36 implicit stock fallbacks. Fifteen additional old-style combat pairs are installed. Forty-one more admitted pairs have pending technical or visual QA, eleven old splashes have rejected sheet candidates, and six accepted-style combat pilots await publication. One pilot overlaps an old held pair and is counted once. The eleven sheet candidates can add up to eleven replacement-sheet calls if their old splashes are kept. The forty-one held sets do not automatically require new draws.

**Older style inventory.** Archived prompts identify 895 E-0450 looks with inked splashes and transparent-sheet wording, comprising 766 admitted sheets and 129 rejected sheet candidates. Three accepted-style pilot versions supersede old pairs, leaving 892 potential historical pairs for later redraw. Of 300 installed E-0450 old pairs, one has a corrected pilot replacement, leaving 299 installed pairs for later generation. This subset would take 598 calls. Combat alone has 68 old native looks, one superseded by a pilot, leaving 67 potential historical pairs, including fifteen installed pairs. The 773 installed E-0354 stock identities remain separately classified for style review rather than being assumed to share E-0450's double-obsolete prompt signature.

**Measured usage.** E-0450 saved 1,790 image-worker CLI token totals. The 893 measured pairs have median 26,378 and p90 37,864 tokens. Across 430 looks with both height and qualitative QA receipts, their combined median is 18,601 and p90 18,645. E-0483's eight image pairs have median 37,365 and p90 52,969, with qualitative vision median 9,845. These logged measures cannot isolate repeated startup overhead or account-level subscription billing.

The proposed efficiency trial reuses existing pilot assets for testing a compact combined Luna read, retaining all required height, effects and visible-quality outputs. Image workers would handle both calls in one bounded Sol session, use explicit low reasoning and minimal tool/context exposure, and emit compact receipts. Required checks and the accepted art wording remain the baseline. Measure any reduced prompt variant before changing it globally. The coordinator receives short cohort summaries. Completed stages remain cached by asset hashes. These changes are proposals, with savings awaiting measurement.

OpenAI's current documentation says image generation shares the general subscription allowance and averages 3–5 times the included-usage consumption of similar turns without image generation. It also identifies context, model, reasoning, tools and caching as factors. References checked December 10, 2026 at https://learn.chatgpt.com/docs/pricing . The image quota therefore needs monitoring alongside logged text tokens.

## Verdict

Propose six looks per fighting style, preserve every original identity, append 1,512 concepts, correct the combat lookup, and use source receipts to mark older rendering for later surplus-capacity redraw. Keep existing art available through compatible same-style fallbacks. Report and obtain the designer's review before applying the parked implementation or starting image production.
