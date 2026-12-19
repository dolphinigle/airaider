---
id: E-0587
title: Shared Clean Cel and Shaded Mini F for six enemies
date: 2026-12-19
status: done
type: lab
question: Can the merc style prompts carry three ranks each of humanoid and creature enemies through all ten poses?
verdict: All 60 poses cut cleanly. Idle silhouettes overlap by 96–99% across the six new pairs. The designer approved F (pt 1802).
decisions: [D-1103]
commit: a73ddd31f
---

## Question

The designer asked "ideally we want the same style prompt for enemies and mercs" and "go ahead and do the enemies". Compare the six E-0578 concepts with new draws using E-0585 N and E-0586 F. Can the same treatment work across body shapes, preserve the enemy poses and keep idle motion quiet?

## Setup

Keep the original scenes, equipment and actions. Supply the enemy template and each new full scene as references for one complete sheet. Keep the concept and layout separate from the shared style.

## Reproduce

From this folder on the recorded commit, run `python3 prepare.py` to rebuild the [twelve prompts](prompts/). Each splash keeps the E-0578 scene and uses the shared five-line illustration block, checked against E-0585 N. Each bandit has the exact E-0586 F line. Creatures retain the same rendering with their own anatomy in place of the 2.5-head humanoid proportions. Every sheet uses the shared quiet Idle B (pt 1797).

1. Use the built-in Codex subscription generator with transparency off. Send each splash prompt alone and save to `raw/pics/N.png`. For each sheet, use the template in the first line of [sources.sha256](sources.sha256) as input 1 and that enemy’s new splash as input 2. Save to `raw/sheets/N.png`. One call per splash and one per sheet, 12 calls total. No paid API or vision checks.
2. For the recorded draw, run `sha256sum -c sources.sha256`. Run `bash run.sh` for the checks and previews. This uses the E-0578 enemy cutter and review script, the E-0578 baseline splashes and cuts, and E-0586 merc cuts. Requires the v5 dependencies, local game media, Chrome and ffmpeg.
3. The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) pairs the earlier and new splash, idle and attack. See all ten poses in the [synchronized loop](samples/combat.gif) and the two offline Bell Tower Yard previews on the Page. Both use the same v5 stage, scripted exchange and illustrative heights from E-0580, with Blidger, the smith and the dragonkin monk. The two trios occupy the same slots. No height or particle reads.

## Result

Six opaque 1254 × 1254 splashes. Five 1413 × 1113 sheets and one 1414 × 1113 mantis sheet. The game cutter found all 54 separators and 60 distinct nonempty frames without edge warnings. Both battles rendered 49 frames apiece.

| Rank | Enemy | Earlier idle overlap | New idle overlap |
| --- | --- | ---: | ---: |
| Normal | Toll-Bridge Breaker | 87.7% | 98.7% |
| Elite | Bell-Wrecker | 61.9% | 98.8% |
| Boss | King of the Gallows Road | 73.0% | 97.5% |
| Normal | Needle Mantis | 66.4% | 99.0% |
| Elite | Dragonfly Lancer | 48.5% | 96.0% |
| Boss | Silk Widow | 84.2% | 97.4% |

## Verdict

All six new idle pairs have steadier outlines by intersection over union of bottom-centred cutouts with alpha above 80. Splash, style and idle instructions changed together, so this comparison cannot isolate their individual effects. The measure misses changes inside the outline, including gaze and gear. The designer approved F for units and enemies (D-1103 pt 1802). The original art stays in place. New v5 redraws use the approved style.
