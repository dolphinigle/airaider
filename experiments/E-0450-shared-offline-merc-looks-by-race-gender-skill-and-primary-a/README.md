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

Two pilot intermediates measured 9.66 and 11.12 MB before final install. The drawing cache, work directory and installed WebPs share a filesystem, so source/cache and staged/installed hardlinks avoid duplicate allocations. The planner budgets 12 MiB for each selected pair plus 2 GiB of working reserve and will refuse the full 1,261-pair queue at the current disk capacity. First-cohort diagnostics are retained for scoring. Exact pilot QA duplicates can share the archived inode, and per-phase temporary files are cleaned separately from retained sources, proofs and game outputs.

## Pilot corrections

In the first four source pairs, the wolfkin and Easterner proved the guides could be separated from the painted character. On the wolfkin a skull-to-foot read produced a scale of 1.5982 and clipped 11 frames. A common fitting scale of 1.4212 kept all frames intact. Its 171.624 cm drawn height and 193 cm authored height let the renderer restore the intended size. The cutter verifies contacts against actual opaque pixels and preserves the native PNGs. The [first comparison](pilot-game-size-comparison.jpg) and [first audit](pilot-audit.json) record the initial cuts. The [second comparison](pilot-second-game-size-comparison.jpg) and [second audit](pilot-followup-audit.json) cover the dragonkin commander and orc quarry worker.

Combat and work actions generally read at battle size. Three of four initial sheets had too little motion between the idle frames. The revised offline brief gives the same character planted feet in both frames, with the gear low and the shoulders relaxed in A, then a raised forearm, raised gear and a taller chest in B. The skill's main tool should read in its active poses. The review keeps the original coverage rule for the hurt outfit. Small fittings and material finishes can disappear at battle size. The revised dragonkin and orc sample sheet prompts are 1,406 and 1,370 words. The first six-look cohort drawn with the revision runs on the subscription.
