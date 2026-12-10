---
id: E-0485
title: One Luna read for merc sprite height effects and visual quality with portraits deferred
date: 2026-12-10
status: done
type: lab
question: Can one per-merc Luna call produce height effects metadata and sprite quality without separate portrait review?
verdict: One Luna call supplies sprite metadata and quality; the first eight new looks used eight calls and four passed while four remain held
decisions: [D-1250, D-1251]
commit:
---

## Question

The designer, verbatim: "ok how about this. just generate images, no checks. we can do the checks later as a secondary pass" / "but do make it so the checks can be done later (ie save the uncut images etc)" / "or just do the checks for sprite since sprites needs effects and height right" / "but splash/faces dont" / "how much will this save?" / "so the effect / height prompt should, in the same prompt, also do the check, instead of two separate prompts".

## Setup

Sol implements the offline single-merc combined read. Explicit gpt-6-luna medium runs on the ChatGPT subscription. The initial trial uses the eight retained E-0483 native image pairs, and generates no replacement images. Pure code verifies alpha, layouts, metadata geometry and output hashes. One call returns sprite quality, anatomical height and effect placement for the same merc. Splash/face visual review is deferred and explicitly recorded. Original native images, prompts, templates, specs, replies and review scope remain available for later passes.

The earlier offline path makes one height call, two FX montage calls and one delivered visual-review call. Measurements will compare actual recorded usage where available. The sixteen drawing calls remain a separate stage.

Findings cross-check. E-0483 established sharp opaque magenta sprite sheets and byte-preserving preview export. E-0484 measured per-look worker and review overhead. The new path preserves source identities and saves check receipts keyed by exact files and policy, allowing safe restart reuse.

## Result

Eight retained native pairs received eight initial single-merc Luna calls and no image redraws. The text-token total per call was 16,122–17,323, median 16,578. Five quality results passed, two early rubric holds concerned allowed empty hands/clothed bulge, and one answer omitted work-b. Every reply and original source remains saved. These first calls exposed a systematic wide-attack coordinate ambiguity and are retained as failed/intermediate evidence.

The corrected protocol reads effect geometry from each frame's full numbered 0–10 grid, in a role-keyed dictionary. Code converts grid values to the existing fractional FX schema. The fixed positional example was removed. Separate attached views serve quality, native height and effect geometry. Wide attacks require directly valid head/chest/ground and a primary strike. Missing roles are held. Pure-code fixtures confirm x=2.5 projects to 320px on a 1280px-wide canvas and reject half-width assumptions. Two existing targeted cutter tests passed.

A new, genuinely needed wolfkin-man/fire-magic-3 pair received one live corrected v3 call with four views and 16,191 tokens. All twelve effects roles validated, 94 body points were accepted and no body point fell back. Attack head/chest/ground and primary focus were valid, with zero attack warnings. Nine nonattack warnings remained. Nineteen exact delivered WebPs and the sidecar were hashed and validated without changing native sources. The quality result held on minor missing garment trim. Its original ruler read fell outside the accepted tolerance, so physical scaling used the documented D-1215 alpha fallback. This is recorded as fallback evidence, not an independent anatomical-height success.

The next policy v4 limits expected-outfit input to structural garment construction and permits indistinct small trim at game size. It retains opacity and identity requirements and the corrected coordinate protocol. Standard prompt length is 1,492 words on the live spec, 1,612 with a standing-scale exception. Earlier receipts are preserved and have not been retried. Fresh assets each use one call under the final policy.

Calibration keeps exact reviewed rasters and updates effective canvas height from accepted native landmarks. The publisher records portraitReview pending. Code checks raw layout, alpha, silhouette fit and metadata schema. Registered divider fringe needs positive evidence and zero foreground contact. Source, prepared views, provisional cut report, output assets and policy bind the cached receipt. A zero-provider-call replay test passed, and mutated calibration/FX evidence was rejected. Runtime physical-height fixtures and the first seven complete retained-source results matched the intended height within rounding tolerance. An unconstrained height-first crop could have 1.96–17.42% more landmark pixels in these cases, subject to its own canvas fit, while all native full-resolution sources stay retained.

Real overall token savings remain partly unmeasured because earlier FX calls did not store token tallies. The initial median single call is below the historical 18,601-token median for height plus qualitative review alone, before that workflow's two additional effects calls. The vision request count drops from four to one per merc. Image-generation usage remains a separate measured stage.

**First new production cohort.** Eight needed native pairs were drawn in E-0484 using sixteen subscription image calls and 292,401 CLI-reported drawing tokens. Their eight combined vision calls used 134,334 text tokens, median 16,710 and range 15,865–17,980. The first wolfkin used v3 and the other seven used v4. There were no repeated vision calls on those assets. Four passed and were installed with portraitReview pending. Four stayed held with their exact sources and replies preserved.

| Look | Result |
|---|---|
| elf-man/unorthodox-ranged-2 | Passed and installed |
| elf-man/fae-3 | Passed and installed |
| easterner-woman/dark-magic-2 | Passed and installed |
| westerner-man/single-weapon-2 | Passed and installed |
| wolfkin-man/fire-magic-3 | v3 minor-trim hold retained |
| easterner-woman/polearm-3 | Attack anchor and standing-scale evidence held |
| catkin-woman/fae-3 | Idle/walk movement held |
| southerner-woman/unorthodox-ranged-2 | Primary attack anchor held |

The final exact-file checks confirmed no original source/prepared input changed. The source and per-look summaries are in E-0484 `raw/first-production-native-pngs.json` and E-0485 `raw/v4-live/cohort-summary.json`. Game-ready media moved into the dedicated asset repository using verified hardlinks, preserving the earlier local store. The first four publications are durable in airaider-assets main and the code registry on main. The remaining 2,437 undrawn combat looks started as a finite three-worker subscription cohort, with held art preserved and deferred older-style redraws excluded.

The automatic checkpoint reuses the installer's read-only evidence validation and pushes reviewed media before registry rows. Local Git fixtures cover remote advancement, dirty-worktree holds, idempotence and unrelated staged work. Real sparse-worktree record checking passed after including the media-link manifest. A controlled concurrency fixture reproduced one lost registry row with per-phase temporary locks and preserved both rows with the fixed shared `/tmp/airaider-merc-looks.lock`.

## Verdict

The single-asset call is validated by exact-file geometry tests and four new published sprite sets. It reduces routine vision request count from four to one and keeps portrait review pending. Full-run art outcomes retain their own pass/hold status and all native sources. Failed receipts were preserved without automatic repeat calls.
