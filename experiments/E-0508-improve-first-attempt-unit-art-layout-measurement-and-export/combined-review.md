# Combined height, effects and quality procedure

A first-attempt review still makes one Luna-medium subscription call after the native and export checks. The clean game strip and native idle ruler remain the first two inputs. Two labelled grids cover the regular effects cells. Image 5 isolates the wide attack, using the visible attack pixels to bound its horizontal field and padding by the existing 2% point-check scale. Its top, ground and native height remain in view. A standing-scale case gets the same anatomy ruler as Image 6.

In the new `cropped-attack-v1` receipt, code saves the exact crop and full game dimensions. It maps attack coordinates back to the original canvas before applying the existing point, required primary item and visual gates. The compact prompt omits glow-circle measurements and swing-midpoint estimates because code derives glow circles from item geometry and alpha and can derive an arc pivot. The response reader accepts one complete JSON object with an optional trailing brace or Markdown fence. Incomplete fields, malformed coordinates and actual visual defects still hold.

A splash export capped at alpha 254 is eligible for a proven derivation before its first read. The cutter replays the exact left crop against the unchanged native PNG and matches the entire pre-derivation WebP raster. Only alpha 254 becomes 255. The decoded RGB and every other alpha value match, all other exports retain their hashes, and the original PNG and original WebP remain available. This also handles a full PNG with alpha 255 confined to the portrait column. The proof and retained WebP are bound into the new combined receipt.

| Full prompt | Before | Updated |
| --- | ---: | ---: |
| Merc with native height | 1,471 | 1,221 |
| Merc with standing-scale anatomy | 1,617 | 1,367 |
| Thrall with native height | 1,515 | 1,265 |
| Thrall with standing-scale anatomy | 1,617 | 1,367 |

The ten-word system prompt is identical. Run `python3 combined-review-preflight.py raw/combined-review-NEXT` to recapture every variant and check exact board hashes, the original receipts, representative invalid geometry and the four alpha cases. The recorded run is raw/combined-review-v5. Its manifest SHA-256 is `d76859d12c3f7b982dff15b5e0b1c2fc98a7a9fbd553bbee4aefe15477ee1382`. It reproduced the four prior prompts byte for byte, replayed a complete legacy pass without another call, and exercised one simulated combined read through the new coordinates, exact receipt reuse and thrall delivery verification. The four previously held crop fixtures derived 28, 3, 5 and 8 alpha pixels in isolated copies. The historical E-0497 standalone mock supplies old full-canvas coordinates to a fresh workdir and is specific to its frozen legacy procedure.

Freeze `v6/tools/merc-looks/alpha_export.py`, the existing E-0492 `recovery-webp.c` fallback and the shared review helpers in future queue captures. The preflight made zero provider calls. Its simulated reads establish geometric and receipt correctness. A representative new first-attempt pilot is still needed to measure Luna's accuracy on the new board.

## Keyed visual findings after the first pilot

All eight fresh receipts passed native and wide-attack checks. The merc Orc `weapon-and-shield-4` had true idle and work booleans alongside a note saying the A/B poses lacked distinct motion. The held Westerner `thrall-melee-2` reported true restraints beside a note which could not locate the written cuffs, and separately failed standing-scale bounds. Orc `thrall-artistry-2` reported a kit failure without a reason while the review prompt listed only the brush from the written brush-and-bowl kit. Catkin and Dragonkin receipts identified missing restraint pieces explicitly.

Fresh `keyed-findings-v1` receipts put every required category in one `visual` object. A checked category clears only when its value is null. Brief category-local reasons record defects or uncertainty and produce a hold. Missing, duplicate, unknown and contradictory legacy fields fail schema validation. Code derives the ordinary consumer booleans and notes from those values. The thrall prompt supplies the full written work kit and worn restraint description. The geometry, alpha, relative-scale and one-call rules stay in force.

| Full prompt | First pilot | Keyed findings |
| --- | ---: | ---: |
| Merc with native height | 1,221 | 1,220 |
| Merc with standing-scale anatomy | 1,367 | 1,366 |
| Thrall with native height | 1,265 | 1,291 |
| Thrall with standing-scale anatomy | 1,367 | 1,403 |

The thrall increase carries the complete written kit and restraints. The ten-word system prompt is identical. The zero-provider capture at raw/combined-review-keyed-v1 has manifest SHA-256 `8df78eaa10238f11f0b232d1009f3256403f808c99d91810858bfaeb49e63bc1`. It replays a saved full-canvas receipt and a saved cropped-board receipt byte for byte, retains the held Westerner's anatomy result, checks both contradiction examples as local field fixtures, and verifies one simulated keyed read through the existing delivery path. The eight source pairs and their review receipts stay in their original run. The next fresh pilot tests whether the revised report captures quality defects consistently.

## Grounded clean view and structural restraints

The second pilot's LIGHT cuff result confirmed visible wrist cuffs but could not identify the fully authored tan rawhide and cord construction. The 150 px canvas height in the review strip also made fine components difficult to read. The LIGHT result stays held. The next revision judges readable form, count, placement, links and distinctive structure across the sheet. Match the material family when visible. Small ties, stitching and grain can be indistinct. Work and gait still have to fit the restraint, with floor attachments limited to rest. This follows D-0913's structural choices and E-0485's existing allowance for indistinct trim. The prompt shortens the controlled finish phrases in the restraint reference. The draw spec and full written kit remain exact.

The new first attachment shows the same delivered sprites at a uniform 292–300 px canvas height in the four checked cases. Pair labels sit clear of the art, the complete vertical frame is preserved, and horizontal cropping removes only empty canvas. The checked boards are 1536 × 656 or 1536 × 672. The existing Image 1 is replaced within five normal or six standing-scale attachments to the same single Luna call. The legacy strip and original review receipts retain their previous pixels and semantics.

| Full prompt | Prior keyed | Grounded view |
| --- | ---: | ---: |
| Merc with native height | 1,220 | 1,227 |
| Merc with standing-scale anatomy | 1,366 | 1,373 |
| Thrall with native height | 1,291 | 1,318 |
| Thrall with standing-scale anatomy | 1,403 | 1,426 |

New `grounded-visual-v1` evidence binds the ordered attachments, the sidecar, the Image 1 PNG, and each of the 14 source sprite hashes. The offline capture is raw/combined-review-grounded-v2, with manifest SHA-256 `a39e4fd9779db9172c28c0c560243b882ebf59f3845458d0e1bc73c138fa43c3`. It replays saved full-canvas, cropped-coordinate, and prior keyed receipts byte for byte. One simulated modern combined read passes and reuses the exact saved evidence. A changed sidecar is rejected. LIGHT and MIDDLE captures retain the expected pair and separate pieces, and distinguish structural gear from microdetail. No provider calls were made.

## Retained first reads and authored scope

The cutter-only reconciliation uses the retained LIGHT Orc Cooking and MIDDLE Elf Alchemy source pairs. It proved and removed three divider pixels from Celebrate and 34 from Work, respectively, without editing either native PNG. The first-read plan is raw/grounded-first-read-v1/plan.json, SHA-256 `753eaed252d157c597d8fbc689ddc0874a6163aa1fadbe411aeb3104af3a9d96`, frozen with cutter `f153851562187156af4728a355216ba16bfbd96b`. Both full code gates passed. The LIGHT Celebrate export is the only changed export for that look. The MIDDLE Work export changed, and a separate pre-existing alpha ceiling check derived 67 alpha pixels in its splash export. The original hold records and all source request and outcome bytes remain.

The durable run completed at 20:47:00 UTC with **two first Luna-medium requests, two complete receipts, zero image calls, two sprite holds and zero publications**. The terminal SHA-256 is `c978f79dfe277671d330beb4a3b12b3ea5f4bb5d4f7e329eafc9afb1677f037d`. The individually bound files remain in raw/grounded-first-read-v1/receipt-index.json. Both receipts still report unresolved restraint visibility. LIGHT's native geometry and 50–350 px idle-height read passed, and its wide attack had valid primary gear and body anchors. Ten other effects advisories concerned the haft head in regular frames or its base location. MIDDLE had zero FX advisories.

The LIGHT receipt also asks for a floor tether even though neither rest pose authors one, and for a separate combat weapon even though the authored elbow strike carries the bread peel. The MIDDLE receipt similarly asks for combat gear while its authored attack uses the mortar and pestle. These two unsupported expectations do not resolve either restraint hold. The larger board and native cleanup allow first reads to reach review. The sample still has no verified restrained thrall set.

The prospective `thrall-authored-v1` profile names the actual attack pose, keeps the complete work kit, and lists the specific rest pose with an authored floor tether or says there is none. The judge checks those written actions and gear. The raw/authored-review-v1 manifest SHA-256 `640990c0da83c2ca509c70d7ba8754d8df3e9e0ee47a7b62ee1a829cb89c9615` records the exact LIGHT 1,291→1,325 and MIDDLE 1,284→1,316 word changes. It confirms the prior grounded prompts byte for byte, stages the same five images without a provider call and checks that an authored tether in Rest B only changes the expected rest label. The normal and standing merc prompts remain byte-identical at 1,227 and 1,373 words. Existing receipts retain their own profile and all outcomes remain as recorded.

## Merc physical review after the first production window

Two saved merc holds asked for drawn sparks or a lit candle, even though code applies luminous effects. A third marked a distinct A/B walk pair deficient for sharing its direction. All five old sprite holds also reported independent defects or unresolved expectations. Those outcomes remain held.

Fresh `merc-physical-v1` reviews check distinct right-facing strides and the authored physical weapon, tool or body strike. The criterion explicitly assigns luminous effects to the game. The outfit, one-call and geometry gates retain their existing criteria. Cached reviews keep their own prompt and profile.

The full normal and standing captures are in raw/merc-physical-review-v1. The manifest SHA-256 is `bd9c6a32c026fd2b7baee9c5f4fa9f21689b65c1546843b74c7854ca68612b33`. Word counts are 1,230→1,224 and 1,373→1,367, with the same five and six attachments. Code-only replay preserved the old Elf lightning hold and its exact receipt, inputs and attachments. No provider calls were made.
