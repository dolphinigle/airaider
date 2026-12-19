---
id: E-0578
title: Clean Cel enemy splashes and Chunky Mini enemy sheets across three ranks
date: 2026-12-19
status: done
type: lab
question: Do Bandit Heavyweights and Insect Rogues keep their identity and menace across the splash and all ten enemy poses?
verdict: Six full scenes without portrait strips and 60 distinct enemy poses. All cells clear, with a missing hammer head in one hurt frame.
decisions: []
commit: 2d32b4157
---

## Question

The designer, verbatim, "ok go ahead and demo enemy splashes AND sprites. just use codex sub." Can the same two finishes cover a humanoid, a flying insect and a spider queen while keeping rank and actions readable? Check the silhouettes in motion and show the complete sheets before considering any production work.

## Setup

Six concepts from E-0560 round 2. For each, use the Codex subscription’s built-in image generator once for the opaque splash, then once for the whole opaque sheet with the E-0560 enemy template first and that splash second. E-0570 showed that paired frames reveal equipment drift even when the cell checks pass. Keep the original outputs in raw/. No game assets change.

The designer clarified "not the artstyle, the intsrucitons" and "wait i mean no FACES". Keep pt 1697 and pt 1698. No face column, separate portrait outputs or merc poses. The enemy still has the appropriate expression in the scene.

Run from this folder with the project dependencies from the recorded base commit.

1. Run `python3 build.py` to regenerate the [exact prompts](prompts/). The splash builder uses the shared illustration file, keeps the E-0560 concepts and resolves duplicate or contradictory hours in their settings. The sheets use E-0570's Chunky Mini wording with bare feet for the bell fighter and the same strokes and shadows applied to creature anatomy. The poses follow the enemy layout.
2. Use each `splashN.txt` verbatim with no reference images and transparent background off. Save to `raw/pics/N.png`. Use each `sheetN.txt` with the template in the first line of `sources.sha256` and the matching splash as the two references, transparent background off. Save to `raw/sheets/N.png`. N runs from 1 to 6 in the order below. Twelve subscription calls, no API calls.
3. Run `sha256sum -c sources.sha256` for this run's originals. Run `python3 -B cut.py` to key the sheets and locate each cell using the v5 enemy cutter, scaling expected divider positions to the actual sheet dimensions. This extracts the poses without the legacy face crop, height read or effects. Run `node review.mjs` with Chrome and ffmpeg to produce the comparison boards and loop in `raw/review/`. The preview keeps one scale per enemy and aligns poses to their lower edges. It does not simulate in-game timing, flight height or comparative unit heights.

## Result

The [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) pairs the splashes and all ten poses and shows the six enemies in motion together.

| Rank | Bandits × Heavyweight | Insects × Rogue |
|---|---|---|
| Normal | 1. Toll-Bridge Breaker | 4. Needle Mantis |
| Elite | 2. Bell-Wrecker | 5. Dragonfly Lancer |
| Boss | 3. King of the Gallows Road | 6. Silk Widow |

All six splashes returned as opaque 1254 × 1254 squares with no face strip. The dragonfly's wings extend past the splash edges. Five sheets returned at 1413 × 1113 and the mantis at 1402 × 1122. All 54 separators matched, with 60 distinct nonempty cuts and no cell edge warnings. The Breaker's hammer loses its stone head on Hurt. The Widow's attack extends her front legs and her skill reaches with her hands, a subtle difference at this size.

**Review method.** The main Codex session inspected images and a preview directly. This violated the cheap-model-only vision rule. No separate vision service or paid API was called. The file, divider and cell checks were automated. For future demos follow [art §7](../../docs/design/art.md#7-how-art-is-made-and-checked) and pt 1795.

## Verdict

The contrasting weapons and creature silhouettes survive the move into the smaller poses. Check weapon continuity even on damage frames. The cutting checks alone cannot catch missing equipment.

## Next

Designer review of the six comparisons. No production redraw or style change.
