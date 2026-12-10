---
id: E-0450
title: Shared offline merc looks by race gender skill and primary archetype
date: 2026-12-04
status: running
type: lab
question: Can 2,034 distinct shared looks cover the eligible offline mercs and preserve their identity at battle size?
verdict:
decisions: [D-1235]
commit: 8bbea0d37
---

## Setup

Recover the E-0354 art table, group the E-0448 census by primary persona, and check coverage and variety. Fit five looks to each work skill and seven to each battle skill. Match approved legacy art where it genuinely fits. Recover space first (E-0451), then test paired movement, alpha and sheet registration before a full run. Generation uses the Codex subscription, with Luna at medium effort for vision reads.

## Art direction

The designer: “rmb the core concepts, make the characters hot and attractive yea?” and “and the experiment about bulge/boobs etc dont forget”. Use the E-0048 body census, E-0041 pose lessons and the E-0354 race-specific body and clothing quotas. Bust silhouettes follow each adult woman's body family. D-0837 and D-0838 govern men's fitted garments, smooth covered fullness and the splash-only wording. Preserve the protected wolfkin greatsword reference. In the hurt pose, keep the bust and hips covered. Check the actual game-size figures, including faces, fur, clothes and tool silhouettes.

The Claude **Unit Art Roster** is listed in `docs/README.md`. Its original Mercs tab is reproducible locally with `python3 experiments/E-0359-*/roster.py <output.html>` and the URL fragment `#mercs`. Verified the rebuilt page rendered all 18 race/gender tables, with 45 rows apiece. The original remote URL is https://claude.ai/artifact/5QZxedoXwV5zCT3rWi5xei.

## Concept coverage

[Open the searchable design table](table.html). Each row shows the shared look, its assigned primary personalities, clothing family, stature, colors, equipment and pose direction. The 378 race/gender/skill groups use all 2,034 looks and cover all 48,195 eligible primary personas. Of these looks, 773 point to complete sets from the existing 810; 1,261 require fresh artwork, or 2,522 first-attempt subscription draws. The original wolfkin greatsword stays in its slot.

Rebuild with `v5/node_modules/.bin/tsx experiments/E-0450-shared-offline-merc-looks-by-race-gender-skill-and-primary-a/build-table.ts`. The browser table, portable mapping and [audit](audit.json) come from that build. All 18 clothing distributions match their scaled E-0354 quotas. The orc-man table uses the original one-row tolerance for four body counts to retain installed designs. After a cold Luna read found unlikely stock assignments, the matcher uses the original family, temperament, twist and expression. In the orc melee bucket the warmaul warlady now serves the sadist and the shield-maiden the consummate professional.

## First installation

The stock verifier registered all 773 matching sets at their original paths. It checked WebP signatures, alpha, dimensions and effect sidecars. A 200 cm wolfkin man with Ranged and loyal retainer resolves to the stock crossbow look. With yandere he uses his old bow until his assigned fresh look ships. The roster and stage agree on the asset base. Custom and held art retain precedence. Typecheck, 42 targeted tests and a browser merc-card check passed with AI requests blocked or mocked.

The first subscription sources are the wolfkin Wharf sling runner and the Easterner pattern drafter. Each has a new splash with faces and a 14-pose sheet. Wolfkin prompts were 775 and 1,459 words. The drafter's were 725 and 1,422. The first native cut flagged frame margins on both, and the drafter source had faint alpha across the canvas. Native PNGs are preserved in `raw/draws/` for comparison with the shipped cuts.

## Production cohorts

Run `python3 experiments/E-0450-*/production.py` to read the queue, pause and disk state without drawing. Start one finite cohort with `experiments/E-0450-*/launch-production.sh --limit 8 --workers 2`, or pass the exact fresh look IDs in that cohort. The launcher keeps the process in the logged-in user's service manager after chat ends and appends to `raw/draws/production.log`. A cohort respects `raw/draws/pause`. `last-cohort.json` records its score and leaves the next cohort for an explicit run. Stop after the current step with `systemctl --user stop airaider-e0450-production`.

Completed sources are checked again before use. A staged PNG can be recovered on re-entry with no new draw. An ambiguous provider result pauses the cohort and retains the attempt marker. Explicit quota refusals retain their diagnostics and can resume after the quota is available. Matte, malformed image or moderation holds go to the individual look. Compute, vision and review checkpoints keep restart work small. An interrupted look without a terminal result stays in the automatic queue. Explicit IDs can retry technical holds after the pause has been cleared and its cause addressed.

Two pilot intermediates measured 9.66 and 11.12 MB before final install. The drawing cache, work directory and installed WebPs share a filesystem, so source/cache and staged/installed hardlinks avoid duplicate allocations. The planner reserves 2 GiB plus 8 MiB per active worker and rechecks free space before drawing. The capacity check scales with active workers across the resumable queue. First-cohort diagnostics are retained for scoring. Exact pilot QA duplicates can share the archived inode, and per-phase temporary files are cleaned separately from retained sources, proofs and game outputs.

## Pilot corrections

In the first four source pairs, the wolfkin and Easterner proved the guides could be separated from the painted character. On the wolfkin a skull-to-foot read produced a scale of 1.5982 and clipped 11 frames. A common fitting scale of 1.4212 kept all frames intact. Its 171.624 cm drawn height and 193 cm authored height let the renderer restore the intended size. The cutter verifies contacts against actual opaque pixels and preserves the native PNGs. The [first comparison](pilot-game-size-comparison.jpg) and [first audit](pilot-audit.json) record the initial cuts. The [second comparison](pilot-second-game-size-comparison.jpg) and [second audit](pilot-followup-audit.json) cover the dragonkin commander and orc quarry worker.

Combat and work actions generally read at battle size. Three of four initial sheets had too little motion between the idle frames. The revised offline brief gives the same character planted feet in both frames, with the gear low and the shoulders relaxed in A, then a raised forearm, raised gear and a taller chest in B. The skill's main tool should read in its active poses. The review keeps the original coverage rule for the hurt outfit. Small fittings and material finishes can disappear at battle size. The revised dragonkin and orc sample sheet prompts are 1,406 and 1,370 words. The first six-look cohort drawn with the revision runs on the subscription.

## Offline idle template

The shipped v76 idle pair differs at 1,218 of 20,750 registered alpha pixels. At opacity above 128 the silhouettes differ at 603 of 4,982 occupied pixels (12.10%). The E-0211 generator’s identical-stand-in shortcut applies when calibration supplies A0. The committed calibration supplies A7, so the shipped pair remains similar rather than identical.

The [offline variant](t-v76-idle.png) puts the approved E-0211 low-handed work B stand-in and raised-nearer-arm leisure stand-in in the two idle cells. Both come from their calibrated E-0429 v76 exports. The ready pose’s boots are brought into registration with a smooth horizontal adjustment below the waist. The two figures share y39–165 head-to-ground bounds and their boot centers agree to within one pixel. Their silhouette delta is 22.36%. All 9,318 separator pixels and every pixel outside the idle cells are identical to shipped v76. A Luna medium read of the [exact comparison](idle-template-comparison.jpg) and variant confirmed a clear arm change, adult proportions, grounded feet, clean assembly and room for gear.

Run `python3 build-idle-template.py` in this folder to reproduce the PNG and [pixel audit](idle-template-audit.json). The same script builds the [full-size magenta edition](t-v76-idle-mag.png) used for fresh offline prompts since E-0483, with both idle stand-ins and the separators kept in place. Preparation hardlinks the guide when the files share a filesystem. Existing prepared cohorts retain their own template. The wolfkin Reagent tester, Southern Desert weigh-house broker and Easterner Japanese fine tool forger were the first three to use the revised guide. All passed the game-size review and were installed.

## Delivery WebP trial

The four existing pilot pairs supplied 56 full-resolution game poses. The preview left native PNGs, existing game assets and lossless pilot outputs in place. It compared Pillow/libwebp 1.2.2 at Q88, v5's stock Q90 setting and Q95, all at method 4 and the original dimensions. All three settings preserved every decoded alpha value. Average chroma and outline errors below are per-frame means on a 0–255 scale. Outline pixels are nearly opaque dark pixels within two pixels of the silhouette.

| Delivery poses | Four-pilot bytes | Space saved | Mean premultiplied chroma error | Mean dark-outline luma error |
| --- | ---: | ---: | ---: | ---: |
| Current lossless | 8,085,182 | 0% | 0 | 0 |
| Q88 | 2,868,400 | 64.5% | 2.34 | 2.22 |
| Q90 stock setting | 3,023,050 | 62.6% | 2.23 | 1.97 |
| Q95 | 3,628,316 | 55.1% | 1.94 | 1.26 |

The attached blind Luna medium read rated all 16 A/B comparisons ties with no material difference, split evenly between gameplay scale and unscaled native-detail crops. The samples used the same pose for Q88 and Q95 within each look. Newly prepared offline art uses Q95 for delivered poses. Its lower measured ink and color drift costs about 0.24 GB over Q88 across the 1,261-look queue. The sample establishes what Luna could distinguish on four existing looks.

The four looks use 19.14 MB of native masters, 4.33 MB of retained full-quality portraits, 2.28 MB of QA and prepared inputs, and 8.09 MB of lossless poses. Count native/cache hardlinks and the future work/install hardlinks once. At 1,261 looks this gives **10.67 GB** of payload at lossless, **9.26 GB** at Q95, or **9.02 GB** at Q88. The Q95 difference is **1.41 GB**. These projections retain the PNG masters and exclude retries, exploratory pilot copies, working reserve and any retained second copy of the lossless poses. The same four baseline worksets used **34.08 MB allocated**.

Reproduce the measurements with `benchmark-delivery-sprites.py --output raw/delivery-compression` from this experiment directory. The boards, blinded Luna response and post-read assignment key are in that output directory. The opt-in `pack-delivery-sprites.py <lossless-look-directory> <new-delivery-directory> --quality 95` stages only the 14 generated poses and verifies decoded alpha. New E-0450 prepares stamp `_offlinePoseDelivery: webp-q95-v1` in the spec. The offline cutter writes delivery poses directly from the full-resolution canvas before FX and visual review, with no retained lossless pose copy. The installer compares the spec and cutter versions and verifies the final image hashes from QA. Earlier specs stay lossless even on re-prepare, and runtime regeneration and full-quality portraits keep their prior encoding. An isolated wolfkin fixture passed the installer’s frame validator in both modes. All 14 alpha masks and all five portrait files matched exactly. A local mock verified that the FX entry point saw the final codec bytes, with no new vision or image calls.

The catkin Seed archivist (Nature, look 2) is the first fresh set installed. All 14 delivered poses, four faces and splash passed the measured cut and in-game-size Luna check. All 21 asset URLs including the spec and FX file served the published bytes from the play folder. [Pose strip](raw/draws/catkin-man/nature-2/game-strip.jpg) · [Portraits](raw/draws/catkin-man/nature-2/portraits.jpg). Wolfkin's focused side-by-side review found the sling work motion readable but the idle weak. The first dragonkin intimidation sheet also stayed on idle hold.


## Full catalog run

The first ten looks produced 20 native subscription images. Four complete sets passed and were installed. Six were held for motion, a cropped pose, or other visible defects. On December 4 at 18:49 Jakarta time the remaining 1,251 fresh looks were submitted to the resumable subscription queue. Up to three Sol workers draw the source art. Luna medium reviews the actual delivery frames. Run `python3 production.py` for installed counts, native sources drawn, remaining first attempts, active holds and free space. The service name is `airaider-e0450-production.service`.

## Incremental publication

A full-queue launch through `launch-production.sh` automatically starts an isolated publication monitor for that systemd invocation. A known full restart attaches a new monitor automatically. An explicit recovery cohort does not start one. Use `launch-production.sh --checkpoint --limit N` to opt an explicitly sized continuation into publication, or run `launch-checkpoint.sh` against the healthy full service already running.

The monitor collects newly installed E-0450 rows and commits up to the current verified snapshot at 10 pending looks or 30 minutes, then flushes published rows when its named production invocation ends. Each checkpoint revalidates the canonical artwork, effects and spec against the approved render. It preserves all rows on `origin/main` and stops on unequal data for a shared look ID. It commits only `v6/tools/merc-looks/installed.json` in a private sparse detached worktree, runs the records index and check, and pushes an ordinary fast-forward. A concurrent advancing main is fetched and retried. The play clone can receive the checkpoint through its normal update and shared asset store.

Run `python3 checkpoint.py --dry-run --check-worktree` to exercise verification and the sparse records check without pushing. Add `--verify LOOK_ID` to audit a row already on main. This left the initial four verified fresh rows untouched on main, with 21 canonical files per look. A fifth completed during the dry-run and was identified as pending. The checkout projected 58.9 MB of tracked files and maintained the 2 GiB safety reserve. The monitor appends operational output to `raw/draws/checkpoint.log`.

## Thin outer guide fragments

The pristine Southerner map conservator sheet had eight thin cyan fragments along its last row. The original cut passed all 14 cell and canvas bounds, with no cyan-classified pixels within five pixels of any exported sole. Its sole blocking flag was 32.3% bottom-edge cyan in the prepared sheet. The fragment rule verifies a long translucent run on the outermost pixel, allows at most two layers of fringe, and protects opaque artwork and its neighboring pixels. It applies when the full-border rule did not identify that edge.

The native replay removed 888 fragment candidates on the bottom edge. It passed all 14 cells and reduced the bottom-edge diagnostic to 1.6%. The four affected outputs have exactly the same alpha-above-160 silhouette and floor as before, with no opaque pixel gained or lost. The E-0448 B and C surfaces did not invoke the new branch. The synthetic check preserves short cyan marks, thicker translucent shapes, an opaque cyan prop and the pixels immediately beneath an opaque sole. Run `python3 check-outer-guides.py` from this experiment to repeat those checks against the archived native sources.

The repaired look passed native and fitted canvas checks with no clips at 183 cm. Luna passed all game-size identity, ink, clean edge, motion, scale, ground, face, kit and clothing checks. `southerner-man/lore-2` was installed from the original PNGs.

## Subscription window continuation

E-0439 recorded HTTP 429 ImageGen refusals for three Slavers boss sheets. The provider reported `usage_limit_reached`, an absolute `resets_at` epoch of 1796305319 and explicit remaining seconds. The corresponding reset was 2026-12-03 13:41:59 UTC. E-0450's finite monitor uses the structured ImageGen refusal in the worker's stderr tool-output section, a timed attempt marker, and the Codex session's generated-image directory. It requires a single confirmed refusal, an explicit reset, and no existing, staged, held or uncertain image for the refused part. Generic 429 messages and worker summaries leave the hold for review.

`launch-limit-monitor.sh` attaches to an already running production invocation and captures its authorized look list. After the reset, the monitor uses the normal launcher and publication checkpoint for a one-worker probe, keeping existing source PNGs. It continues only the unfinished looks in the captured list. A different unit invocation, changed pause, technical error, non-advancing reset or disk guard stops continuation. Stop the monitor with `systemctl --user stop airaider-e0450-limit-monitor`. During a reset wait, creating `raw/draws/limit-monitor.stop` also stops it. Per-invocation refusal evidence, pause snapshots and action IDs are under `raw/draws/limit-monitor/`.

The mocked exercise uses the archived E-0439 refusal and synthetic worker receipts. It covers explicit time, generic and repeated errors, issued/cache and attempt holds, a one-worker retry, preserved splash, skipped moderation, finite continuation and operator stop. No provider request was made by the monitor setup or fixture.

## Concise sheet prompt trial

The approved six-look first-attempt trial keeps the splash prompt and the 14 authored frame roles, and uses the same ink line verbatim. The sheet describes the approved splash and idle stand-in as the inputs, keeps an adult 3.5-head scale and firm baseline, and names the principal tool in the active work and attack poses. The concise sheets are 681–715 words versus 1,366–1,412 for the same specs in the standard style. The [exact relay and mallet examples](concise-sheet-samples.md) and [six-look audit](concise-sheet-audit.json) record the measured outputs.

The first Luna cold read correctly identified the inputs, all frame roles, scale, paired motions, coverage and alpha, and surfaced four ambiguities. The brief now distinguishes named gear from a task prop like food in a pan, supplies the relay timer for its relevant victory pose, explicitly confines the open chest to the men's hurt pose, and names the sledge in the miner's first work pose. Fresh nominated specs record `e0450-concise-sheet-v1`. Existing complete inputs retain their bytes and every unlisted look uses the standard sheet. The cohort draws each trial look once in normal queue order.

## Installed splash direction check

The [game-size gallery](installed-art-direction-gallery.png) shows five complete splash WebPs from their installed registry paths. The contact sheet scales each whole file to a common 342 px image area. The source dimensions and SHA-256 hashes are in `raw/installed-art-direction-gallery-manifest.json`.

One attached Luna medium read called all five adults. The Shaft Surveyor reads fair-skinned, broad and heavy, with tailored opaque breeches and subtly covered fullness. The Seed Archivist reads as a muscular Havana-brown cat man with a round middle and opaque tights. The Corral Worker reads light-tan and curvy, with a full bust, defined waist and rounded hips in structured opaque workwear. The Orchard Keeper reads slender with a smaller bust and long legs in a fitted vest and blouse. The Fine Tool Forger also reads slender, with a smaller bust under a loose trade overshirt and opaque trousers. The read closely followed the stated attributes and raised no fitting or coverage hold in these five samples.

## Inset guide technical replay

A separate replay of the Dragonkin Quarry Worker (`dragonkin-woman/mining-3`) used the existing PNG pair. Its sheet had a full-width cyan stroke on rows 1107–1110, one clear outer row and a guide fringe on row 1106. The cutter now recognises that narrow inset pattern on any edge and protects nearby painted foreground. The replay removed 5,646 guide pixels and protected 1,483 near foreground. All 14 pose cells passed, and all 14 decoded game canvases kept their intended dimensions and had zero foreground above the alpha threshold in their outer two pixels. The synthetic four-edge and opaque-gear checks and the E-0448 fixtures verified the geometry.

The original neutral portrait still has eight non-cyan pixels in its top two rows, including dark painted pixels above alpha 160. This independent contact keeps the set on hold for final QA and installation. The first-attempt reports, PNGs and statistics were preserved. The replay proof and its reports are in `raw/technical-inset-guide/`.

## Targeted pose repairs

The designer approved one targeted subscription edit per affected merc: “Yes, fix only the failed poses and recheck them”. Sol draws just the named replacement poses. The approved splash, portraits and unaffected pose assets keep their reviewed bytes. Luna medium checks the assembled set at game size before publication. Preserve first-attempt evidence separately. The first repair is idle B of the wolfkin Wharf sling runner; a paired review confirmed the sling work motion already reads.

## Targeted pose repair pilot

The Wolfkin Wharf Sling Runner (`wolfkin-man/ranged-6`) received one subscription edit for idle B. The exact idle A and verified splash were attached as lossless PNG references. The 145-word prompt retained the project ink line and asked for a ready stance with the sling arm raised and both feet planted. The original pair and all other poses stayed in place.

The native edit is `raw/draws/wolfkin-man/ranged-6/repair/idle-b/replacement.png`. It is a 1199 × 1312 RGBA hardlink to the provider output, SHA-256 `6557ff1f3fb0ae452993dbb07e563c6964b3b6b6f9049d2870ff6d40bc5af3dd`. At alpha above 20 the visible bounds are (169, 19) through (1087, 1266), with only alpha 0–1 on the outer edges. The same repair directory holds the precise prompt, reference hashes, attempt marker, provider trace and output receipt. This source goes through its own registration, FX and final QA.

`draw-repair.py` prepares a repair from explicit failed roles in order, with one patch sheet when a look has multiple failed roles. The preparation mode makes no provider request. An authorized `--draw` reserves one edit for that look before dispatch. A completed, refused or uncertain attempt retains its marker across scopes. `--inspect` can review or recover the exact issued native from a known session. A local fixture checked the ordered two-role plan and the guard against launching again after an uncertain attempt.

The six-look trial finished in the named cohort. On their first attempts, all six delivered source pairs, three reached and passed Luna visual review, and two installed. The 24 standard attempts among the same first 30 queue positions delivered 24 pairs, 15 reached visual review, and nine passed and installed. The concise reviews flagged zero tool or work failures in three sets, versus five in 15 standard reviews. The relay passed the visuals but failed the separate scale decision because its work frames measured 82.5% and 85.2% of idle and the reader classified them as non-standing. The other three concise holds were native boundaries: miner contacts on a wide cyan guide near the bottom, faint cook fringe with one ambiguous point beside the wind-up art, and original Catkin idle art touching the top. Keep this as a targeted trial while the technical classes are resolved. Approval yield was two of six versus nine of 24, and the small, nonrandom comparison cannot isolate prompt quality.

The first assembled Wolfkin repair cleared idle contrast, identity and scale on the delivered review. The final review held the set on the sling read. Its one edit remains recorded. The two subsequently approved idle-only baselines were the Procession Herald (`dragonkin-woman/intimidation-4`), whose edit keeps the original bronze speaking trumpet, and the Sail Mender (`wolfkin-woman/tailoring-3`), whose edit keeps the curved sail needle and folded white canvas. Both native receipts are under their respective `repair/idle-b/` paths. Both passed the delivered Luna review and were installed. All 18 unaffected WebPs per character retained their original hashes, and the 21 play paths per character matched the reviewed delivery.

`find-idle-repairs.py` requires a completed primary Luna review with only idle marked false, fourteen structurally clear pose cells and nineteen unchanged baseline exports. It checks the same original-source checkpoint and required effects files as the repair assembler. The lane records FX diagnostics while the publication validator checks the required anchors, dimensions and artifacts. `follow-idle-repairs.py <production-invocation-id>` captures that invocation's finite E-0450 set and handles one look at a time through registration, FX and delivery QA. A manual `raw/draws/repair.stop`, a production pause or replacement, a disk hold or an ambiguous provider response ends the lane.

## 40+40 prompt comparison

The [frozen assignment](concise-sheet-block40.json) covers the next 80 unprepared tool-bearing looks, positions 40–119 of the actual active queue when selected. It has 18 exact skill/role pairs, 17 additional same-skill pairs, three tool-family pairs and two adjacent fallback pairs. Each arm takes the earlier position in 20 pairs. Only newly prepared selected looks receive the cohort stamp. The concise arm also receives the existing concise style stamp. Standard sheets, prepped inputs and other looks keep their existing treatment. The read-only watcher writes `raw/concise-block40-status.json` as ordinary first attempts arrive. Use `python3 allocate-concise-block.py --status` to check later or `--watch` to follow a resumed production invocation.

The six-look relay's eventual disposition is separate from the first-attempt counts above. The Westerner relay was installed after the scale check recognized the two authored lowered work stances. Its native PNGs, all 19 visual exports and effects sidecar are unchanged. The first-attempt rate stays two of six, with three eventually installed after this deterministic reconciliation.

## Targeted pose triage

Run `python3 triage-pose-repairs.py --ready-only --limit 6` to inspect a finite queue of evidence-backed holds. `--look LOOK_ID --write` archives a reproducible, hash-bound plan. `--assess` requires explicit look IDs and permits one Luna medium baseline of the already cut exports and native sheet when the first attempt lacks per-role evidence. It never draws. Ambiguous, portrait, and broader unrelated failures stay held. Layout-only faults route to deterministic replay. The plan binds the exact affected roles, original tool and actions, immutable source and 19 export hashes, and the cleared baseline for untouched roles. A clip plan records the exact native flag and all its verified affected roles.

The first two ready work pairs are Wolfkin shelter mallet and Orc ore chisel. Both preserve the original portraits and the other 12 poses. The first extra per-role baseline passed the Northerner lore wind-up alongside the other original roles, so it supplied no reason to draw a replacement. A new Southerner relay read described the baton as visible despite the initial kit hold. The disagreement remains held.

The Procession Herald and Sail Mender passed final delivered QA and installed from their single idle-B edits. The finite idle repair lane is attached to production under `airaider-e0450-idle-repair.service`. It uses the existing single-pose assembler entry point.

Multi-role triage plans bind the complete 26-file original baseline, including all 19 WebPs and its final review. The authorized mallet pilot used one subscription edit for the two work poses. Its 202-word prompt ordered two separate figures across one transparent patch. The untouched native and `patch.json` were saved together. The patch references the original triage plan and assigns the two figures to separate native rectangles using their clear gap. The mallet passed delivered Luna review and installed. Its 17 retained WebPs matched the original SHA-256 hashes. The chisel edit then issued one two-cell native using its own plan and verified at least 12 px of native clearance in each role box. The two chisel poses came back with taller body proportions than their baseline. At the original head scale and fixed ground, their estimated top rows were y −183 and −181. The calibrated geometry check held both before FX, final review or installation. All 26 baseline files still match their recorded hashes, and the one native edit receipt remains closed.

### Deterministic soft edge replay

The [replay tool](replay-soft-contacts.py) uses the immutable source PNGs and the saved Luna pass for every original role. It requires the same 14 registered cells, no clipping in the game canvas, and no first-attempt flag except the exact reviewed contact scope. Each flagged role may have at most eight contact pixels, each no higher than alpha 64. The replay preserves every native ink pixel and uses the ordinary cutter, height/effects pass and final delivered game-size review. It rejects opaque art at the edge and an affected role outside the original scope.

Northern lore and Westerner intimidation both passed and installed from their original art. The original reports and all 19 first-attempt WebPs are archived beneath each look's `soft-edge-original/`. Catkin ranged cleared the soft edge contact but the final game-size review could not read its short braided sling in the active poses, so it remains held. Its delivered review and both cutter reports are retained under `raw/repair-triage/replay/catkin-woman/ranged-6/`. No new artwork was drawn.

`triage-pose-repairs.py --watch --limit 12` follows one named production invocation and writes a bounded read-only candidate snapshot to `raw/repair-triage/watch-snapshot.json`. It reuses unchanged receipts and dispatches neither vision nor edits nor plan releases.

## First-attempt publish recovery

The Sprinter (`southerner-man/athletics-3`) paused publication because the unfitted canvas reported 186.00000000000003 cm against its authored 186. The common cutter now multiplies by the fitted scale ratio. The installer and publication checkpoint accept the existing one-ULP result when both scales are identical and the frame says it was unfitted. The earlier report and review stay byte-identical, and validation still rejects a genuine fitted overshoot.

The recovered set installed its 19 previously approved WebPs with the authored 186 cm. The recovery archived the original pause and publish receipt under `raw/production-recovery-athletics-3/`. The runner continued the 1,194 unfinished keys from that same cohort, along with its limit, idle repair, triage, prompt and publication watchers. Its first resumed checks reused two existing source pairs. Three other resumed looks produced verified transparent native splashes. The read-only prompt watcher records exact prompt hashes, word counts and the ink/background order in `raw/prompt-watch-snapshot.json` for the active invocation.

## Mining idle landmark recovery

The Eastern Miner (`easterner-woman/mining-5`) stopped the idle lane when its automatic skull read fell outside visible alpha. The same one-edit native passed after an attached Luna medium read located the skull on an expanded ruler and a pixel check located both foot runs and the lowest sole. The corrected registration uses ground y501. The original ruler receipt is archived beside the replacement. Final Luna approved the assembled set, and installation verified all 19 reviewed WebPs, including 18 retained byte-identical files.

The restarted idle lane treats a recorded calibrated-geometry failure as an individual hold. Missing or ambiguous receipts and provider failures still stop the lane. The lane continues within the original production invocation.

### Disk pause continuation

The disk-only watcher is `disk-resume.py PREVIOUS_INVOCATION`. It reads the final production receipt and the matching saved cohort, preserves the pending order and worker count, and leaves attempted source files and checkpoints alone. Use `--dry-run` to verify the pause and threshold without restarting. The watcher requires 4 GiB free on the existing production volume, keeps the original 2 GiB reserve, and claims only an unchanged `working reserve reached` pause. A different pause, an operator stop, or a different cohort terminates the recovery. This one-event service archives its original pause and cohort receipts below `raw/draws/disk-resume/PREVIOUS_INVOCATION/`, reattaches the active production observers and verifies new source or result evidence before exiting.

For the 2026-12-04 disk pause, the service verified 1,053 remaining looks and three workers from the saved interrupted cohort. It waited for 4 GiB and resumed as invocation `535509af537248329abe027c2b5ad444`. The active queue matched the saved pending order. All four observers attached, and the Catkin survival look advanced to a new cut checkpoint. Original receipts and attempt markers remain available. A changed provider-pause fixture was rejected without touching its marker.

The Northerner negotiation-5 delivered splash had alpha values from 0 to 254, failing the existing cutout test at publication. The installer returns a distinct data-error status for this failure. The producer keeps that look for review and continues other looks. Unexpected publication failures still pause the queue.
