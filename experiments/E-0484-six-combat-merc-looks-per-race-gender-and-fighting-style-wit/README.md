---
id: E-0484
title: Six combat merc looks per race gender and fighting style with deferred style redraw inventory
date: 2026-12-10
status: done
type: lab
question: How many concepts and draws does six looks per combat style require while preserving existing art and reducing production overhead?
verdict: Six combat looks implemented across 504 groups with 1512 additional concepts and varied archetype mapping; existing art is preserved
decisions: [D-1250]
commit:
---

## Question

The designer accepted E-0483's eight-look pilot and requests combat images keyed by fighting style, race and gender with five to six shared looks mapped across archetypes. Existing older-style images remain in use and must be marked for later regeneration. This pass updates the table and selection, inventories provenance, and estimates calls. Drawing remains paused.

## Setup

Astra reads the style design and runtime entrypoints. Sol inventories source receipts and measured text usage, and a Sol builder drafted a catalog extension. The designer clarified report-first, so every runtime and table edit was restored to HEAD and its draft patch was parked in raw/parked-drafts/. Six is the coordinator's proposal within the designer's range. Reuse E-0473's six briefs per style and persona matcher. Code checks precede any later vision work. This pass draws no images.

Findings cross-check. E-0450 establishes shared archetype looks and phenotype quotas. E-0473 already maps three looks per fighting style. E-0483 establishes the corrected rendering style, distinct pairs and alpha-safe gallery exports. Existing sources and production holds are preserved.

## Result

The initial findings pass preceded approval. The designer clarified, verbatim: "pls report first your findings / proposal / etc before you start ofc". The early implementation draft was restored to HEAD and parked until the findings were reviewed. The designer subsequently approved six, requested varied archetype fits, selected Sol and individual per-merc Luna checks, then approved one combined sprite read in D-1251. The implementation below is now applied; prior draft evidence remains in `raw/parked-drafts/`.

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

The efficiency implementation and retained-source trial are recorded separately in E-0485. One per-merc Luna call combines sprite height, effect anchors and visible sprite quality. Splash/face visual review is explicitly pending. Raw PNGs and exact inputs remain saved. Required check receipts bind source, final assets, attached views, cut geometry and policy. No automatic whole-look rerolls are introduced.

**Approved implementation.** Six looks now cover all 504 groups. All original 3,006 catalog records are preserved, with 1,512 appended designs. The compact index covers 151 current archetypes, including scary softie, and keeps prior assignment digits available as same-style installed fallbacks. Shared and stock art now agree on the actual fighting class and tagged style, with legacy untagged-style handling retained. The current catalog is 9,943,313 bytes, under the repository media-blob cap. Its preserved prefix and deterministic rebuild are verified.

**Concept and poser variety.** Every group has six distinct splash, clothing and work descriptions, at least three body families and four wardrobe families. Body-family counts are 125 groups with three, 347 with four and 32 with five. Every group has at least three serious descriptions, and 158 have six. Idle and walk keep their common animation directions. Six-look assignment has 498 distinct archetype partitions; related chuunibyou variants still share a look in 376 groups. For example, Northern men's polearm assigns the villain to Scythe-lance Reaper and the hero to Halberd Sergeant. Pose text diversity is an authoring measure. Actual silhouette and motion are assessed in the sprite call.

Fresh style preparations, including older planned but undrawn entries, use narrow wind-ups, effect-free action wording, appropriate carried-gear placement and vetted building-work pairs. Already prepared/drawn source inputs stay intact. The first new wolfkin fire pair completed from its prior preparation before this final fresh-only correction and retains that receipt.

**Checks.** Typecheck passed. The full v5 suite passed 165 files and 1,556 tests, with two files and sixty tests skipped, in 851.68 seconds. Seven added shared-look regressions cover fighting-class selection and fallbacks. All 1,512 new prompt pairs and 3,745 non-stock preparation specs passed text audits. The final renderer uses 465 distinct authored wind-up texts. The full test log and rendered inputs are under `raw/`.

The finite launcher previews eight looks and requires explicit launch. Its initial eligible combat list has 2,445 entries, leaving two old provider-limit preparations excluded for receipt recovery. No old-style native/candidate art is scheduled for redraw. The source-only first cohort records eight needed look IDs spanning all four fighting classes and both genders in `raw/first-production-cohort.json`, with uncut outputs saved under E-0450 `raw/draws/<look-id>/`. Its source log is `raw/draw-status.log`. All raw/prepared inputs are retained for deferred review.
OpenAI's current documentation says image generation shares the general subscription allowance and averages 3–5 times the included-usage consumption of similar turns without image generation. It also identifies context, model, reasoning, tools and caching as factors. References checked December 10, 2026 at https://learn.chatgpt.com/docs/pricing . The image quota therefore needs monitoring alongside logged text tokens.

## Verdict

Six-look combat mapping, varied concepts/poses, same-style installed fallback and older-style provenance are implemented. Older source art stays available for deferred redraw. The first finite source cohort is drawing, with one combined sprite vision call per generated sprite set under D-1251. E-0485 carries the validation and continued image-production handover.
