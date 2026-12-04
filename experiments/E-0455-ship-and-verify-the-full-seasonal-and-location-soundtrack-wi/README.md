---
id: E-0455
title: Ship and verify the full seasonal and location soundtrack with independent quest-track resume
date: 2026-12-04
status: done
type: lab
question: Can both clients play the seasonal library and retrieve the correct exploration and combat tracks at each site, fading and resuming them through a real encounter?
verdict: Both release players passed. The catalog ships 300 full recordings, four distinct season pools and 50 independently resumable pairs mapped across 360 named locations.
decisions: [D-1240, D-1241]
commit: 4df6d7783
---

## Question

The designer approved the two-clock E-0454 audition: "sounds good. go ahead. i want about 50 quest/battle music pair, and about 50 songs per season for base." Test the expanded offline catalog against both location rosters and through the runtime playback entry points. Keep the source, license, and changes visible alongside each recording.

## Setup

Audit every final Vorbis master with FFmpeg. Check for duplicate recordings, four separate season pools, named-site and terrain coverage, and reachable quest pairs. Run the shipped Godot scene from an exported PCK. In the v5 browser game exercise a held seasonal score, a real watched encounter, a return to travel, and a second combat entrance.

## Music and routing

The four seasonal bags hold separate compositions. Spring includes fiddle, harp and whistle on *Achaidh Cheide*. Summer includes the banjo and mandolin of *Fireflies and Stardust*. Autumn includes the lute and cello of *Heavy Heart*. Winter includes the celesta and strings of *Frost Waltz*. The quartet uses its existing spring stem mix.

Each terrain has five pairs. The 360 named sites have explicit assignments by terrain and resident. For example, a frozen orc horde gets *Frost* and *Frozen Horde*, while a frozen dragon site gets *Frozen Mountains* and *Glittertind*. The ten terrain defaults serve new sites and the stronghold raid. The authoring tool prints either the whole mapping or a single site's exploration and battle titles.

Sources are the artists’ released recordings. The musicians give permission under CC BY, with attribution. Each catalog row links the work and download and identifies the original file by SHA-256. The game levels and encodes every recording. [Incompetech’s catalog licence](https://incompetech.com/agent-section/) · [Audionautix’s credit terms](https://audionautix.com/creative-commons-music) · [Silverman Sound’s work licence](https://www.silvermansound.com/free-music/outdoors-in-summer) · [CreatorChords’ work licence](https://creatorchords.com/music/stillwater/) · [ccMixter’s quartet and stem licence](https://ccmixter.org/files/tobias_weber/56145)

## Packaged recordings

| Pool | Pieces | Playing time | Bytes |
| --- | ---: | ---: | ---: |
| Spring | 50 | 2h 31m | 181,861,591 |
| Summer | 50 | 2h 32m | 195,533,177 |
| Autumn | 50 | 2h 40m | 191,990,116 |
| Winter | 50 | 2h 53m | 189,406,443 |
| Quest exploration and battle | 100 | 5h 34m | 395,838,048 |
| **Total** | **300** | **16h 11m** | **1,154,629,375** |

All 300 originals have distinct hashes. Chromaprint comparisons across the 19,900 base opening pairs found no duplicate recording. Two originals with decode errors were replaced with *Pippin the Hunchback* and *Darkest Child*. *Silver Flame* needed a second encode from its original after the first Vorbis master exceeded the peak ceiling. The corrected master measures −20.3 LUFS and −1.6 dBTP. The full library spans −21.4 to −18.9 LUFS with a highest true peak of −1.4 dBTP. The catalog covers mood, instrumentation and game setting. A listening pass over the entire soundtrack in play remains open.

## Client checks

The v5 production build emitted all 300 masters with identical SHA-256 hashes. TypeScript and the 10 affected audio tests passed. Chromium drove seed 7’s watched quest *The folded shutters* through travel, two fights, a skill check, skip and return. *Village Ambiance* resumed at 4.38 seconds and *Chase* at 20.03 seconds. It also checked the season pool, music slider, mute, title-screen silence and all 300 credit entries with publisher links and supplemental credits.

The exported Godot 4.5.1 .NET PCK reported 200 holds, 50 quest pairs and zero errors. The capture returned 45,056 audio frames at a peak of 0.1487. The test checked all four shuffle bags, a natural track ending after a season change, the named and terrain routes, a stronghold raid, rapid reversals, loop boundaries and silence after exit. All 300 titles, publisher credits, supplemental notes and the portable CREDITS.txt were present in the PCK.
