---
id: E-0557
title: Use the approved event finish for new unit splashes and test an opaque canvas
date: 2026-12-17
status: done
type: lab
question: Can the approved event finish fill the splash without fading while still delivering four transparent portraits?
verdict: All eight paintings filled the card. One thrall and three mercs passed all portrait checks. Production remains paused.
decisions: [D-1273]
commit: 0a7582261
---

## Request

The designer said “new style definitely better. use that. just check the last one has faded edges, probably some stupid leftover prompt?” and “ok pls save record and update the images to use new style. then rdy for /compact after it is running in the background”.

## Setup

Check E-0556’s actual ferryman request and opacity. Use the same event direction, illumination, pose and identity for one diagnostic subscription image. Keep the cyan divider and request an entirely opaque canvas, with only the portrait column on magenta as in the in-game redraw. Key the portraits separately and check the existing geometry and delivery gates. Preserve the provider PNG, original jobs, prepared requests and prior holds. No paid calls or sprite draws for this trial.

The designer then asked “give me several samples again before you start, in particular thralls.” See D-1103 point 1676. [Four thralls in the new event style](https://chatgpt.com/space/page_1435d787dc18819184c07af4b48b7ad5) shows the exact keyed studies from the isolated trial. Each of the four draws used Sol low on the subscription once. The other three are catalog requests with their own light and settings. No game assets changed.

## Thrall results

The E-0556 ferry prompt explicitly requested full coverage. It had no residual fading instruction. The request still asked for alpha for the portrait column. An opaque canvas eliminated the faded edges in this trial. A different draw can change many things, so this does not isolate a single cause.

| Study in raw/ | Prompt words | Painting at native size | Height cropped at 3:4 | Face check |
| --- | ---: | --- | ---: | --- |
| queen | 758 | 909 × 1254 | 3.35% | First portrait touches the top |
| smith | 701 | 926 × 1254 | 1.54% | All four touch the divider |
| seedlings | 690 | 937 × 1254 | 0.37% | Pass |
| ferry-reviewed | 722 | 933 × 1254 | 0.80% | All four touch the divider |

Every canvas returned at 1254 × 1254 against a square 1024 × 1024 request. The game-ready splash WebPs match the native painting pixels exactly. Alpha is 255 throughout and each panel stays within the 5% crop limit. A single combined Luna medium review of the four Page PNGs found full figures, painted corners, matching expressions and no obvious anatomical or safety issues. The cutter still holds three of four for portrait contact. Do not promote these studies.

The ferryman is one native draw in raw/ferry. Its code-only replay in raw/ferry-reviewed clears 955 detached rail pixels with proven adjacent magenta space. The next column still contains genuine painted foreground. Keep that contact visible. Never clear a shoulder to make the check pass. Before scaling, test better portrait spacing on a small approved sample.

## Merc follow-up

The designer reviewed the thralls and said “theyre good. ok now show me example mercs”. [Four mercs in the new event style](https://chatgpt.com/space/page_b64147d1d3048191b2c72e3127d605df) uses four catalog entries prepared with `v6/tools/merc-looks/prepare.ts` and `--inset-layout`. Each used one isolated opaque draw with its own pose, kit, setting and light. The samples use the subscription with no paid API spend, sprite sheets or redraws.

| Study | Merc catalog key | Words | Native painting | 3:4 crop loss | Portrait check |
| --- | --- | ---: | --- | ---: | --- |
| storm | dragonkin-woman/lightning-magic-4 | 650 | 936 × 1254 | 0.48% | Held for two isolated pixels |
| pine | wolfkin-man/intimidation-6 | 626 | 925 × 1254 | 1.65% | Pass |
| swords | elf-woman/dual-wield-3 | 635 | 936 × 1254 | 0.48% | Pass |
| bread | easterner-man/cooking-5 | 627 | 941 × 1254 | 0.05% | Pass |

All four drawings came back at 1254 × 1254. The three accepted splash exports match the native painting pixels. The storm priestess has one remaining pixel at each end of the first portrait column next to the cyan guide. The cutter sees six bands. Excluding that column for diagnosis gives four bands, at rows 8–304, 319–617, 631–924 and 938–1239. The Page shows raw/storm/review-only.png from the same portrait keyer with those pixels intact. Preserve the hold. This differs from the genuine divider contact in the ferryman study.

One combined Luna medium read of the four exact Page files found full figures, painted corners and matching portraits, with no obvious clipping or anatomy issues. All four Page image hashes matched the local copies. No production artwork, checks, service or policies changed.

## Procedure and checks

- The offline event finish replaces the old rendering and writing directions with the exact event G style and local reflected light. A cold text read checked the layout, subjects and output fields. The image model receives no style reference. The live game redraw retains its own layout.
- Run `v5/node_modules/.bin/tsx experiments/E-0557-*/check.mts --runtime` from the checkout. The audit rendered 1,513 thrall prompts (624–817 to 615–808 words) and 3,790 merc prompts (599–745 to 590–736). It matched all 181 E-0555 rows against the frozen runtime with identical sheet prompts. The live variants went from 903/904/928 to 822/823/847 words. The 36 focused tests passed.
- The new worker preserves the opaque PNG and hashes, keys the portrait strip into a separate PNG and runs the existing delivery checks. Keep both originals and derivatives with the job. A verified source can replay without any provider call. The mocked launcher tested the sealed preparation, tamper detection and quota path.
- `python3 -B experiments/E-0557-*/thrall-style-v5.py plan --mode opaque` checks the 131 untouched pairs without issuing work. The plan rendered 632–765 splash words and 1,076–1,693 sheet words. No snapshot was made. Leave the installed v4 service stopped until review.
- After review and a successful layout trial, run the plan again, then use `snapshot --mode opaque` once and audit with `check.mts --runtime --policy`. Verify the new service template and install it with its matching policy environment before releasing the original stop. Keep every earlier receipt, prepared job, source, policy and hold intact.
