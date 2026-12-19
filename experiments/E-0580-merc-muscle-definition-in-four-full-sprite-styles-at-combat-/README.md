---
id: E-0580
title: Merc muscle definition in four full sprite styles at combat scale
date: 2026-12-19
status: done
type: lab
question: Can the original hand-inked shading or rounder cel shading bring out adult physiques at play size without losing clear poses?
verdict: Eleven new sheets and four controls produced 210 distinct cuts. The Shaded Mini archer was refused. The designer chose Shaded Mini (pt 1797).
decisions: [D-1103]
commit: 64ac4d185
---

## Question

The designer, verbatim, "ok actually, lets go back to merc sprites first. Can you use codex to generate several artsytles. In particular, something resmembling Live a Hero / our initial artstyle, the current one is a little too flat, eg the merc muscles arent really visible/hot". Use D-0311 and E-0041 run 11C. E-0570 to E-0572 showed gear continuity can change over paired frames. Compare movement, whole poses and how the torso reads at small size.

## Setup

A is the original E-0570 Chunky Mini. B keeps compact proportions with more shading, C uses a taller glossy anime hero, D adapts E-0041's first approved inked finish. Keep Blidger (01), the cheetah archer (02) and the Nordic smith (04) in their original gear with the same fourteen poses. E-0570 used the E-0567 C splash panels, so use the same images throughout to isolate sprite style. The current illustration choice stays Clean Cel B.

The heavier dragonkin monk (05) rounds out the set. The image service refused the B archer. Leave that slot empty. No paid calls, vision reads or live game changes. All comparisons and four battle clips are on the [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47).

### Reproduce

1. Run `python3 build.py`. Compare the [rendered prompts](prompts/) with E-0570. Only the style line changes. B keeps 2.5 heads and asks for two rounded shadows. C targets 3.75 heads with glossy highlights and reflected colour. D targets 4.5 heads, reuses E-0041’s STYLE with the splash rim light adapted to a figure edge highlight, and copies RENDER_C exactly. All three describe the particular build in words. Proportions are requests, not measurements.
2. Run `sha256sum -c sources.sha256`. The Codex subscription built-in image tool received one prompt per full sheet, opaque, with `t-inset-mag.png` first and the matching E-0567 `u-splash.webp` second. Originals in `raw/pics/<letter><number>.png`. Run `sha256sum -c sheets.sha256` for the saved run. Leave B2 held.
3. Run `bash check.sh` for the game cutter with AI and effects off. Compare the four E-0570 controls at the same nominal 180 cm. `node review.mjs` produces the idle and upper-body grids, synchronized loop and labelled sheets in `raw/review/`. The loop maintains a fixed scale per character within each treatment. The close-ups fit their panels separately. Chrome, Playwright and ffmpeg are required.
4. `node battle.mjs` renders the v5 Stage offline through Playwright with all requests intercepted. Bell Tower Yard at 15:00, clear weather, the same three E-0578 bandits, all mercs at a nominal 180 cm. Blidger strikes, the Bell-Wrecker counters, the smith attacks. Standard alpha fallback anchors, no new height or effect reads. The four GIFs are scripted animation examples. HP, damage and lineup are for comparison only.

## Result

The built-in tool returned 11 of 12 sheets. B4 and C2 had pale outside borders. The first cuts flagged 11 and 9 cells respectively. Excluding two pixels around the outside for those two cuts cleared all 20 warnings. The source PNGs stay intact. C5 and D4 had extra cyan borders, and some work poses triggered standing-height warnings. The final 15 sets contain 210 distinct nonempty frames, including the four original sets, with no canvas clipping. Each fight clip has 49 frames over 4.9 seconds.

## Verdict

The same encounter and pose set can be compared across all four treatments on three mercs. The archer is a supplementary comparison of A, C and D. The checks measure cut geometry only. The designer picked B, “shaded mini looks best.” The [approved sprite wording](../../docs/design/art.md#prompt-lines) generalizes B and keeps Idle B nearly still (pt 1797). The original prompts and pictures show the trial wording.

## Next

Use the shorter wording for future draws. Hold the merc lineup fixed in E-0579.
