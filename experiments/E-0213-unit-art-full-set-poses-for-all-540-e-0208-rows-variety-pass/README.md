---
id: E-0213
title: unit art full set: poses for all 540 E-0208 rows, variety pass, batch images, wired into the game
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the E-0211 method (pose-writer rules, stand-in height template) carry all 540 E-0208 rows to varied, rule-following specs and a full image set on the Batch API, ready to wire into the game?
verdict: Yes. All 540 rows got varied, rule-checked specs and a full image set on the Batch API ($16.31); every image checked at full size, about 80 redrawn for SFW, anatomy or a missing image, 133 frame defects left for the designer's pick; all 540 in the game (merged 7dbf31d8) with the stage positioning fixed
decisions: [D-0588]             # decisions it led to or proposed, e.g. [D-0005]
commit: 7dbf31d8
---

## Question

The designer's job for the night of 2026-11-14: "(1) consider giving some furry men hair like in live a hero. (2) redo the raider splash, the bulge still shaped like a ball ... pls fix the POSER not the prompt. (3) pls fill the rest of the pose. pls ensure they are VARIED -- do pass after you fill in the poses to ensure variety. pls resaerach other games (live a hero, nikke) if you wnat to get pose inspirations or you want to get chart like the hero poses. (4) once done and checked, use the BATCH api to generate iamges ffor all, then wire them into the game." And: "dont forget, use the BATCH api for 50% discount."

E-0211 proved the method on 8 mercs. The open risks at 540: sameness (45 rows per table written by one hand drift to the same splash, the same leisure, the same victory), rule slips the trial caught by eye (unplaced weapons, raised arms, missing feet), and the Batch API path for sheet edits with two input images, which E-0211 never ran. A result that would change course: specs that a context-free read or the checker shows breaking the rules at scale, or batch sheets that come out worse than direct ones.

## Setup

- `research/`: pose chart (Live A Hero, NIKKE and other gacha games) and the furry-hair note, by an Opus research agent.
- `build-skeletons.py`: `specs/<race>-<gender>.json`, one spec per E-0208 table row, table text copied, the 8 E-0211 trial specs as their rows.
- Spec writers (Opus agents, one per table) fill the pose writer's fields under E-0206 `pose-writer-rules.md`; `spec-check.mjs` checks what code can see; `variety-dump.py` feeds the variety reviewers.
- `run.mjs`: the image runner (direct for tests; Batch API for the set: splashes, then sheet edits with the stand-in height template from `make-template.py` and the splash). Model gpt-image-2.5-sunburst, medium. `cost.json` logs every call.
- Bulge tests (D-0588): `tests/bulge.json`, `tests/bulge2.json`, run `bulge1` (4 direct splashes, $0.07).

## Result

**Bulge (D-0588), run `bulge1`, 4 direct splashes ($0.07).** The E-0211 raider's thin breechclout with "a subtle bulge" drew a ball; the orc's loose trousers with the same words read right. A heavy flap with no fullness word hangs flat (A, B); "the top of its front flap pushed out round and full, the heavy cloth smooth over it and falling in soft folds below" hints the fullness with no shape (C); a wrapped loincloth (D) was hidden by a raised thigh.

**Batch API sheet edit with two images, run `bt1` (1 line).** `images: [{file_id: template}, {file_id: splash}]` on `/v1/images/edits` works in a batch: the sheet matches the direct t2 sheets (heads on the line, walk, leaping attack), $0.0176 (half of direct). Turnaround for one line: about 40 minutes.

**Spec writing (12 Opus writers, one per table, `writer-brief.md`).** All 540 specs written; `spec-check.mjs` 0 errors. Lessons fed back mid-run (the brief's "Lessons from the first tables"):
- Postures repeat even when activities vary: the first six tables had 99 of 270 rests cross-legged (37%); capped at 1 in 6 rests and 1 in 8 leisures per table (checker warns), 66 rows rebalanced.
- The `gear` line goes into every box of the sprite prompt, so a pose word there ("held high", "whirling overhead", "swung in wide arcs", "in each hand") pulls every box toward it: 40-odd gear lines across the set cut back to what is carried, synced into the E-0208 table; the checker rejects pose words in gear.
- Gear that conjures copies or ghost people (after-images, illusions of herself, ghostly dancers, ancestor ghosts, a life-size marionette) draws second people: rewritten as glows, petals, wisps, small spirit animals; marionettes knee-high.
- Banner poles and back-slung poles taller than the merc cross the narrow box's top: shoulder-high, or a belt pennant.
- An expression's passing blush is the splash's look; only an always-flushed merc (`_flushed`) carries it in every box.
- Hair on furry men (designer item 1): wolfkin 29 of 45, catkin 22 of 43, dragonkin 9 of 45; rows without say so.
- Two writers shared a scratch script path and wrote rows into each other's table; caught and restored, then each writer used its own folder.

**Variety pass (designer item 3).** Round 1, three reviewers by key (each key's 12 rows across races and genders, `variety/by-key-*.md`): 1057 rewrites across 434 rows. The worst: 11 of 12 bow idles one pose; 11 of 12 two-handed-graceful serious poses the blade before the face; 9 of 12 miners swinging at a rock; all 12 roguery attacks a dagger lunge; 10 of 12 fire mages the same fire stream; in most keys 8 to 11 of 12 rests eating. Round 2, four reviewers by slot over all 540 (`variety/slot-*.md`): splash 55 (pairs inside a table; low splashes 5 to 9 per table), shocked and idle 258 (the stock white-circle-eyes face 33 to 15, "Hah?!" 29 to 15; the square feet-apart-hand-on-hip idle 293 to 185 openings; cartoon share 33%), victory and serious 146 (blown kiss 12 to 4, bows and curtsies 33 to 21, weapon-upright-before-the-face serious about 35 spread), leisure and rest 191 (eating or drinking rests about half of each table down to 12 to 16; scenery seats removed). Every change with its reason: `variety/applied.json`.

**Images on the Batch API (designer item 4; D-0587).** Run `full` (specs at 3d3ef180, gpt-image-2.5-sunburst medium): 540 splashes in 6 batches (about 30 min, $4.68; one line came back empty), then 539 sheets with the stand-in height template ($9.39). Two sheet batches failed at submission on the organisation's queue cap ("Enqueued token limit reached … 1,000,000 enqueued tokens"): at most about 4 batches of 100 sheet edits in flight; resubmitted when the queue drained. Total for the experiment: $16.31 (cost.json; $16.24 of it on the Batch API, $0.07 direct for the bulge trial).

**Checks (12 Opus checkers per kind, every image at full size; `checks/`).**
- Splashes: 38 redraws (7%), run `redo1`; 6 again with structural covers, run `redo2`; all 540 pass now. Causes: SFW slips on sheer, thin, slit or open cloth (adjectives like "thick opaque" don't hold on clingy cloth; a bodice, corset, vest or shorts under a slit do), the bulge drawn on tight cloth (D-0588 holds on roomy trousers and hanging fronts), two tails, extra hands, literal gear words ("stiletto" drew a shoe, "hand drill" a power drill), stacked soft cues drawing a young face.
- Sheets: 44 SFW redraws (run `sheet1` for a new sheet from the same splash, `redo3` for 9 rows whose outfit or build changed), mostly the women's hurt box tearing the top off the bust or the crotch open, knees-up rests in skirts, and two faith rows drawn young. The prompt's women's hurt text now names where rips go and that the top and the skirt stay whole; the hurt box keeps the same face (13 of 45 human men lost the beard or looked younger). The redraw check found 33 of 44 fixed; the 8 SFW left got structural covers, shorts or standing rests (runs `redo4`, `sheet2`), and 7 of 8 passed; the last, the tailor's slit skirt, was closed (`redo5`) and passes. 133 frame defects (a prop dropped in one box, a weapon past a box line in the wind-up or serious box, an outfit drifting in one walk frame) are proposed to the designer in `checks/sheet-redraws.json`, not redrawn.
- The automatic sheet check (`check-sheets.py`) only sorts: its head-height flag measures the topmost pixels (ears, horns, raised weapons), and thin crossings slip under its edge threshold.

**In the game (worktree `code/unit-art-v3`).** `cut-unit-v3.py` cuts every merc from its newest run; `wire-v3.patch` applied; `ART_STANDIN` off; typecheck and the roster tests pass (every style and every rolled unit names a sheet that ships). The GUI run (`test/gui/art-v2.mjs` on port 5299) found the designer's "sprites got way too down in the quest screen": base.css gives every `.art` a sticky `top: 70px`, and the quest stage's sprite wrapper is an `.art` made `position: relative`, so every unit (mercs and foes) stood 70 px into the floor. Fixed in run.css (`top: 0`). Cutter fixes found on the way: blue and teal art erased with the box lines (now only the line fringe at the box edge), box lines broken by a weapon drawn over them (per-row thresholds, expected 5/5/4), the head line's magenta-blended fringe left as a pink dash (now keyed with it).

**Stage positioning (the designer: "fix the in-game positioning too").** `test/gui/stage-check.mjs` samples the stage every 350 ms through the walk-in and a fight and measures each merc's sprite box against the stage floor and whether the shown frame has loaded. Run with 2 and 3 mercs (an orc at 194 cm, a crouching catkin at 160, a dragonkin with a tail and a back-pack rocket) at 1366, 1920 and 820 px wide. Found and fixed:
- The attack lunge was `transform: translateX(14px)` on the frame image, which replaced `img.v3`'s own shift: an attacking merc jumped about 100 px right for the attack. The lunge is a `translate` now, which adds to the shift.
- A pose change mounted new `<img>` elements for frames never shown before (the hurt, the wind-up), which draw nothing until loaded: the merc blinked out (seen in a hurt shot). The stage keeps all of a merc's frames mounted and switches visibility; frames, faces and foe poses are also preloaded when the stage opens. 0 blank frames in 240 samples after.
- A caster's pulse (Run.tsx `wave`, scale 1.12) grew from the centre and sank the feet 12 px; it grows from the feet now. After: every sample's sprite bottom on the floor line (23 px at 1366, 28 at 1920, 17 at 820, the stage's `bottom: 5%`).
- The back merc of three stood at 8% and its tail touched the stage edge; the squad stands 3% further right.
The standard check (`test/gui/art-v2.mjs`) passes: 0 broken images, no console errors; typecheck clean, 766/766 tests. Merged into main (7dbf31d8); the worktree removed. Gallery republished with the final images: https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x

**Work poses do the trade's job (2026-11-15, the designer: "atheltcis is related to work yard stuffs. so can just make him chop wood etc"; "any other skill that isnt working?"; "do all 164 including borderline, with batch api").** The wolf greatsword was redone direct first (runs wolf1 to wolf4, $0.27; wolf4 at high quality, $0.13: clipped serious and wind-up, a weird idle arm reaching for the back hilt, two swords in the wind-up, a human-skinned hurt chest, juggling swapped for oiling the sword). Then:
- All 35 Athletics work poses were exercise (high knees, skipping rope, squats); rewritten as Work Yard jobs (chop, saw, shovel and sieve sand, haul water, stack logs), run `ath1` (34 sheets, $0.60): 14 passed. An Opus audit of the other 505 work poses against each trade's jobs (`work-redo/audit.json`) flagged 74 and 91 borderline: Roguery thieving (its job is the Salon's Courtier; the designer's ruling: court charm), Lore reading for themselves, Crafting and Smithing on their own weapon, Survival splitting logs and camp chores, Artistry painting (ruling: performance only). Three Opus writers rewrote 165 (`work-redo/brief.md`, `g1..g3-out.json`).
- Run `work1` (185 sheets: 165 plus the 20 failed Athletics, $3.25): 78 passed, 17 more cut whose only fault was a stowed weapon absent from both work frames. The prompt line added for work B ("the same scene, every prop, tool and carried item in the same place") fixed props appearing in one frame only but froze the body: about 50 near-identical A/B pairs. Reworded to "the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face)".
- Run `work2` (90 sheets with spec fixes, `work-redo/fix-brief.md`, $1.59): A and B now differ on all but one; 46 passed. Asking for every item in both frames brought duplicates (two staffs, two pens, a second orb) and three third hands. Final pick per merc (`work-redo/final-state.json`): 77 work2 sheets cut (31 with a moderate fault: a prop in one frame, a small line crossing), 3 work1 sheets, 10 kept their original sheet (both redraws had a safe-for-work slip, a third hand or a doubled weapon).
- Cutter fixes found on the way: the splash and face crops were fixed coordinates, so 314 of 540 splashes carried a strip of the blue divider (high quality moves it to x 750); the crops now read the lines from the picture, faces are cut square, and the head line's dark leftover bits are dropped. All 540 recut.
- Prompt: a furry or scaled man's chest under the hurt tears is "the same thick fur (scales) as the rest of him, never bare skin" (four bald hurt chests).

## Gun attacks in the pose chart (D-1103 point 864, 2026-12-02)

`research/build-pose-chart.py`, rebuilt into `pose-chart.json` and `pose-chart.md`: the guns note and the three gun attack cells used to say the smoke plume or blast ran to the end of the box. They now say a flash at the pan and a puff of smoke at the muzzle, because the game adds big effects as particles. `specs/` (the 540 E-0213 specs) are left as they are: they record what this run drew, and E-0354 `specs/` carries the live copies, which have been fixed.

## Verdict

The E-0211 method scales: per-table writers plus a by-key and by-slot variety pass give 540 varied specs that follow the pose rules, and the Batch API carries both the splash and the two-image sheet edit at half price, held only by the organisation's queue cap (about 4 batches of 100 sheet edits in flight). The image model's slips at this scale are SFW on clingy or slit cloth and the women's hurt box; prompt structure (named garments, where rips go) fixes them, adjectives don't. All 540 mercs are in the game. D-0588 (the bulge is the men's bust size, hinted by heavy cloth, fixed in the poser) was accepted by the designer.

## Next

The designer's pick from the 133 proposed frame re-rolls (`checks/sheet-redraws.json` `frame_proposed`, amber in the gallery; about $0.02 a sheet on the Batch API); then recut with `scripts/cut-unit-v3.py <runs> -- <ids>`. The reward screen's hire strip shows the wide attack frame with its empty right half as a gap; a layout touch if it bothers in play.
