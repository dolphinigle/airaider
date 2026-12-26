---
id: E-0508
title: Improve first-attempt unit art layout measurement and export procedure
date: 2026-12-12
status: done
type: lab
question: Can targeted generation layout and combined measurement fixes improve first-attempt unit art acceptance while retaining genuine defect checks?
verdict: "Processing fixes and supervised recovery verified. The bulk stopped on 2026-12-17 and stays stopped: the v6 unit art replaces it (D-1103 point 2632)"
decisions: [D-1258, D-1259, D-1260]
commit: 305317363
---

## Question

The designer, verbatim: "what i want u to do is to FIX the procedure" / "so future ones have better success rate" / "just rmb the principle: only ONE cheap vision call per image. we dont want the subscription token to run out really fast like last time".

Improve future first attempts while preserving meaningful quality gates. Keep every native source, frozen input, request, outcome and combined receipt. Subscription generation and explicit gpt-6-luna medium only; paid API budget is zero. Splash and face visual review remain pending. Code replays make no provider calls.

## Setup

E-0506's frozen diagnosis had 40 passes from 138 pairs. Fifty holds stopped before vision; 29 failed wide-attack coordinates, 13 visual/size checks and six read/schema checks. The later safe drain preserved 150 original pairs: 42 published, 107 held and one pair awaiting its first read. It bound 3,044 untouched IDs and disabled the old queues. See [production-drain.md](production-drain.md).

Read the samples SOP, E-0041 and prior findings before prompt changes. Full changed prompts, word counts and zero-context field reviews are retained in [prompt-review.md](prompt-review.md). Frozen legacy prompts and receipts stay exact. Pilot IDs were selected before seeing art; old art is not automatically rerolled or rechecked.

## Result

### Procedure corrections

- **Inset layouts:** fresh mercs use `--inset-layout`; thralls use `--inset-thrall-gear`. Supporting feet and silhouettes have clear margins. New sheets are 116 words shorter; all 5,258 legacy prompt pairs reproduced exactly. Splash staging/vignettes remain separate from sprite rules. See [layout-procedure.md](layout-procedure.md).
- **Written thrall gear:** written outfit, restraints and carried kit govern new sheets. Reference art supplies identity. Generic implement aliases resolve to the authored tool; materials/props remain distinct. Canonical concepts and frozen source prompts are preserved. See [thrall-gear-procedure.md](thrall-gear-procedure.md).
- **One combined read:** a dedicated attack crop maps measurements invertibly to the full canvas. A category-keyed null-or-reason map derives both flags and reasons, preventing contradictory booleans and notes. Full work kits remain in the input. See [combined-review.md](combined-review.md).
- **Larger clean evidence:** grounded-visual-v1 replaces the tiny clean thumbnail inside the same call. Common-scale, horizontally cropped exports retain full vertical alignment and outside labels. Tested boards are about 1.03 MP, with bodies 227–254 px high instead of 117–130 px. Attachment counts remain five normal or six with anatomy. Ordered hashes and the layout sidecar bind all 14 source sprites. See [grounded-visual.md](grounded-visual.md).
- **Exact alpha derivation:** four saved splash crops already had maximum alpha 254 in their native left panel; portrait pixels supplied the whole PNG's 255. Only proven 254 pixels become 255 in a derived export. Native PNGs, RGB and other exports stay unchanged. The earlier encoder-loss explanation was incorrect.
- **Native divider proof:** registered cyan/magenta fringe keyed to brown and was mistaken for clipped figures. Source-color, whole-component, guide and transparent-gap proofs removed exactly 3 LIGHT, 34 MIDDLE and 4 older Doctor guide pixels. All seven real-art or ambiguous negative fixtures still held. Every other pixel and original PNG stayed exact. Opt-in requires the admitted sheet hash. See [divider-blend.md](divider-blend.md).

The merged v5 typecheck and 21 focused unit-art tests passed. Coordinate, alpha, native-layout, negative, receipt/export tamper and legacy parity fixtures passed without providers. No game-wide suite, play-through or balance bench was needed.

### Bounded first-attempt pilots

| Cohort | Characters | New native PNGs | Actual combined reads | Unambiguous accepted sets |
| --- | ---: | ---: | ---: | ---: |
| First merc/thrall mix | 8 | 16 | 8 | 3 mercs |
| Written-gear/keyed follow-up | 4 | 8 | 3 | 1 merc |
| Final LIGHT/MIDDLE pair | 2 | 4 | 2 | 0 |
| Total | 14 | 28 | 13 | 4 |

The first cohort had zero native-layout or wide-attack coordinate holds. One apparent merc pass had contradictory motion notes; its registry row was withdrawn separately while all original evidence/media remained. See [pilot-run.md](pilot-run.md).

The final two pairs initially stopped before vision on the proven divider fragments. Cutter-only recovery reused their native sources and then obtained exactly one FIRST Luna read each, with zero new source calls. Both remained held for unclear restraints. Terminal SHA: `c978f79dfe277671d330beb4a3b12b3ea5f4bb5d4f7e329eafc9afb1677f037d`.

Across these cohorts, four of five mercs passed; zero of nine thralls passed. One Doctor never reached vision. This small sample does not establish reliable thrall generation or a universal merc pass rate. All genuine holds remain.

The saved answers exposed prospective reviewer scope errors too: demanding separate combat gear for tool attacks, a floor tether on unlinked cuffs, painted sparks despite effect-free sprite rules, or different facing instead of distinct strides. Fresh thrall-authored-v1 names the actual attack and rest tether. Fresh merc-physical-v1 judges authored physical actions and lets the game supply luminous effects. Existing receipts replay byte for byte and remain held. The merc normal/standing variants are six words shorter; the exact captures are in raw/merc-physical-review-v1. No old image received another vision call.

### Initial bulk failure

Merc-only v4 captured 1,583 candidates and started Dec 11 at 20:55 UTC. It stopped at 21:09:24 after fourteen minutes and remained stopped until the designer asked at 14:02 UTC the next day. The coordinator missed the stop and the board was stale.

Nine claims produced 17 native PNGs and six combined receipts: one verified/published, five sprite holds, one native hold, one provider-blocked sheet and one deferred complete pair. Another 1,574 candidates were untouched. Orc woman Beast-form-3 was published media-first: assets `281463793308636ccbad3d5a9241becadeb8b0ea`, registry `40305315b3d7b0f270eeaa11d02b8f4e7dc614fb`.

Orc woman Firearm-2's sheet received an input moderation refusal. The shell parser required rg, absent from its systemd PATH, so it misclassified the refusal as ambiguous exit 76 and stopped the whole queue. This was not a quota stop; 55% weekly allowance remained then. Preserve the refused request/log/outcome. Do not retry it or rewrite its prompt to bypass the refusal.

### Supervised recovery

The designer, verbatim: "did you just stop????" / "can u ensure you dont stop like that again until finished?". D-1259 records the correction.

The corrected wrapper uses an available grep. A structured classifier proves the archived moderation refusal. `continue-merc.py` quarantines individual failures, reuses exact role/read receipts, and continues unrelated untouched work. Ambiguous attempts are never silently resubmitted. Global quota/prerequisite waits have explicit statuses and recheck times. Process crashes use unlimited systemd restarts with a 60-second delay. A deliberate stop persists.

Zero-provider regression covered the actual saved refusal followed by an unrelated worker, completed-role reuse after a crash, ambiguous-request quarantine, deliberate stop, authentication recovery and four successive disk waits. A disposable **real systemd worker** exited 75, restarted after 60.102 seconds and completed with exit 0/counter 2. Two distinct invocation IDs were 60.225 seconds apart. Proof SHA: `570606d9313dbfab12994f0e9527e0b587ce0b2b420d818ce643affe7b9b04d8`. Its initial journal-phrase assertion was corrected using the same retained run; the smoke was not repeated. No production unit or provider was touched. See check-systemd-recovery.py and its report.

Exact service dependency and remote occupancy preflights passed. An initial unarmed capture correctly stopped when the official weekly reset differed from v4; the fresh capture binds the current official receipt and preserves the prior capture separately. Final capture SHA: `3bd2c5b2a87104a4b34dc792ddde6c7e182a56f01c36f82c8ad4e2d3829aa2ab`. It contains 1,575 eligible candidates: 1,574 untouched plus the already-drawn Northerner woman Draconic-2 pair. Zero remote overlaps; maximum 3,148 new source roles. The 14:15 UTC meter showed 1% used, next official weekly reset Dec 19 at 10:56:54 UTC.

The enabled `airaider-e0508-merc-continuation-v5` service started Dec 12 at 14:15:45 UTC. The retained pair completed its FIRST/ONLY combined read at 14:17:11 as a sprite hold, and the queue continued to a fresh Westerner man Unorthodox-melee-2 splash request at 14:17:13. Its two source PNGs were not redrawn. At 14:20:22, the new source was still waiting inside the image tool, without an error or accepted outcome. A source subprocess has a 20-minute bound; ambiguous completion is quarantined rather than redrawn.

Own-user lingering was enabled (previously no) for logout durability. Do not promise blanket reboot recovery: the current handler treats graceful shutdown SIGTERM as a deliberate stop. Restore lingering after completion if other jobs do not need it.


### Dec 12 progress audit, 15:35 UTC

The supervised run remained active without restarts. Nineteen sets were processed: nine verified, six sprite holds and four native holds. Eight verified sets were pushed media-first to main; the ninth awaited the normal checkpoint. Two were in progress and 1,554 untouched. There were 39 native PNGs including the two retained originals, and 15 combined reads.

The last hour completed 15 sets; the last 30 minutes completed eight. At 15 sets/hour, the 1,556 remaining candidates need about 104 active hours, roughly four to five days for the merc first pass. This excludes quota waits, held-art repairs and the paused thrall queue. The shared weekly meter showed 2% used at 15:35 UTC. This is an observed throughput estimate, not a completion guarantee or a claim that all sets pass. The dated machine-readable snapshot is raw/fresh-production-v5/progress-2026-12-12T1535Z.json.


### Four-worker throughput trial

The designer, verbatim: "can you do it in two parallel runs or something to speed it up?". The running queue already used two workers. D-1260 adopts a four-worker trial under one coordinator and publisher. Preserve the v5 art/runtime and every completed request or receipt; perform a versioned execution-policy handover after admitted work reaches a safe saved boundary. Extra workers own disjoint untouched IDs. No extra variants, rechecks, rerolls or paid API calls are added. Baseline throughput was fifteen processed sets/hour at 15:35 UTC and sixteen at 15:41 UTC. The source-call sample had median 94 seconds, p90 436 seconds and maximum 509 seconds, including CLI orchestration. raw/fresh-production-v5/two-worker-baseline.json retains the exact baseline.

Code bf53e1dc0 added a small versioned execution wrapper. Zero-provider tests entered four simultaneous disjoint shards, processed twelve simulated fresh keys exactly once, reused a completed result/review unchanged on a second pass, and rejected an active old controller. Existing recovery tests also passed.

Four-slot policy SHA `8d7d152cc777f25d510f9aac34afa6b026816106a4c91d6afcd80c290a7d7756` retains all 1,575 cohort IDs and the exact v5 art runtime/work. Drain started at 15:41:22 UTC. Both previously admitted PNGs were saved, including the slow Dual-wield sheet at 15:49:48. The old service exited and was disabled. The new service acquired the cohort and all four slot locks; handover SHA `188440e99bb5bd6fe2f82e475c321ebb97d79d70892f815eccfed3a1ac2580c3` seals the prior receipt inventory.

The enabled v6 service started at 15:50:12 UTC, PID 3168800. At 15:51:12, all four source slots were active on distinct look IDs; raw/fresh-production-v6/parallel-launch-proof.json binds their requests. By 15:51:36, 22 sets were processed (nine verified, eight sprite holds, five native holds), four active and 1,549 untouched. The retained Dual-wield pair received its first read and remained held. No image or read was repeated. The ordinary-access meter was 2% used / 98% remaining.

All four initial concurrent source calls then saved accepted native PNGs, with individual elapsed times of 74.6, 76.2, 84.7 and 79.3 seconds. All four completed within 86.4 seconds of the first request. Three splashes advanced to their dependent sheets; the inherited Fae sheet advanced to its first code/vision check and remained held. Proof SHA `c7782255ada6d1d753a441a77e31b520d4b0609fdb3881a08e3916765f1cb1bc` in raw/fresh-production-v6/parallel-first-source-outcomes.json binds the exact successful outputs. These are four source images, not four completed merc sets.

This proves real concurrent image delivery and receipt-preserving handover, not a sustained twofold set-rate speedup. Measure new completed-set throughput and latency before revising the ETA. The live command is now `python3 experiments/E-0508-improve-first-attempt-unit-art-layout-measurement-and-export/parallel-merc.py status`.


### Dec 12 progress audit, 16:39 UTC

The four-worker service remained active with zero restarts. It had processed 33 sets: 11 verified and published, 16 sprite holds and six native holds. Four were active and 1,538 untouched; 1,542 candidates remained in the first pass. The source count was 73 native PNGs including two earlier carried images, with 27 combined reads. The shared weekly meter showed 3% used at 16:37:52 UTC.

The first 46.5 minutes after handover completed twelve sets, about 15.5/hour, compared with the two-worker baseline of 15–16/hour. Thus the fast initial batch did not establish a sustained speedup. Twenty-eight successful post-handover source calls had median elapsed time 462 seconds versus 94 seconds earlier. These intervals include CLI orchestration, image generation and saving; the cause cannot be attributed to rendering or concurrency alone. Saved-log diagnosis across 41 baseline and 28 new successful roles found CLI session startup unchanged near half a second, native-PNG appearance moving from median 79 to 454 seconds after request, and receipt saving around eight seconds after the PNG existed. The extra delay is inside the subscription operation. Ephemeral logs lack sufficient timestamped tool-invocation events to distinguish model/tool waiting from rendering. raw/fresh-production-v6/source-latency-breakdown.json retains the evidence; no provider calls or runtime changes were made. Keep the first-pass estimate near four to five active days, plus quota waits; repairs and paused thralls remain excluded. The machine-readable audit is raw/fresh-production-v6/progress-2026-12-12T1638Z.json.


### Concurrency settled at four; saved-text hold audit

The designer briefly asked "ok i think you should parallelize a bit then?", then ruled "four is fine". The six-worker draft was canceled before capture, handover, stop marker or any model calls. It is archived under raw; the running four-worker service was unchanged. At the 17:02 UTC check it had 42 terminal looks (13 verified, 29 held), four active and 1,529 untouched.

A read-only saved-text audit at the exact 16:59 UTC cutoff covered 38 terminal looks: eleven passed, nineteen sprite holds and eight native holds. Native holds were four splash-edge cases, three sprite-cell contacts and one demonstrated metadata ordering bug. Southerner man Lightning-magic-4 had valid standing-review candidates in its original report, but JSON role-key sorting changed an order-sensitive flag comparison and eligible() returned none; no Luna read ran. The prospective correction is a structured order-independent comparison tested against that exact report. No live helper or hold was changed.

Sprite findings overlapped: eight motion, twelve gear/outfit, two silhouette/grounding and two standing-size failures. There were no schema or required-anchor failures. Some saved reasons still demanded a prohibited candle flame, rejected explicitly different right-facing strides, or asked for motion between authored static frames. This is evidence for further procedure work, not permission to clear the holds. raw/fresh-production-v6/hold-audit-2026-12-12T1659Z.json preserves the source text and classification. No image was attached, reread or generated for the audit.

### Dec 13 audit of the second unattended stall

The designer, verbatim: "can you ensure this dont happen agan" / "you keep wasting work like this." / "ok switched to astra. PLS act as coordinator only, making sure everything works fine."

The enabled v6 controller remained active with zero systemd restarts, but the last terminal set was Westerner man Blood-magic-4 at Dec 12 17:38:39 UTC. The last request was Wolfkin man Draconic-4's splash at 17:37:33, admitted at 17:38:50. No subsequent production messages appeared in the journal through the Dec 13 06:50 UTC baseline, more than 13 hours later. The status and its scheduled 60-second retry showed the same local exception looping without a new source or terminal result.

The blocked set was Orc man Spirit-nature-4. Its saved code log first showed `CutoutAlphaError` for the derived splash, then the strict exact-alpha repair rejected the export. Both native role receipts exist, and the set had not reached vision. The worker raised a generic prerequisite error, pausing its siblings. The next attempt started with this same pending set and failed again. A healthy systemd process and recent status timestamp therefore masked a stalled queue. The old exception log establishes an export validation failure.

The baseline had 73 terminal looks (23 verified, 41 sprite holds, nine native holds), three unfinished claims and 1,499 untouched. It counted 151 native role receipts including carry-ins and 64 combined reads. The three unfinished claims retained five native roles: both roles each for Orc man Spirit-nature-4 and Orc woman Unorthodox-melee-4, and the splash for Wolfkin man Draconic-4. All 23 verified sets were in the Dec 12 17:36:24 UTC publication receipt. Media commit `3b2df89b8feaa4df3176ede707348f52332bdbca` was the assets remote main tip at the audit. Registry commit `fe82bd397e8bab53344f70906796e974671c7f3c` was present on the game remote main. Evidence: raw/dec13-second-unattended-failure-record-draft/baseline-{status,publication}.json and the saved Spirit-nature-4 sprite-code.log.

Withdraw the historical four-to-five-active-day estimate as a current ETA. Re-estimate from sustained completed-set and publication counts after recovery, and account for quota waits separately.

#### Recovery and independent monitoring

Code `3fd926758` classifies only the proven per-look splash export failures at the existing native gate and keeps their originals. The frozen inputs, procedure and exact-match repair precondition remain bound. The recovery proof measured derived splash alpha 0–253 for Orc man Spirit-nature-4. It reached a native hold at 06:54:53 UTC without a vision request. Orc woman Unorthodox-melee-4 reused its two source roles and reached a sprite hold at 06:55:48 UTC on its first combined read. Wolfkin man Draconic-4 reused the admitted splash, drew its still-missing sheet, and reached a sprite hold at 06:57:01 UTC on its first combined read. The old v6 service was stopped and disabled before v7 started at 06:54:40 UTC. The handover records bind the same cohort, originals and receipt inventory.

The v7 runner tracks durable progress and triggers its systemd watchdog after about 22 minutes without a claim, request, outcome, review or publication outside explicit waits. Systemd also provides a 25-minute heartbeat watchdog and a one-minute failure restart. In a disposable provider-free user service, real runner `watch()` triggered systemd through its notify socket. The journal proved one restart and final successful completion with a new invocation ID 2.672 seconds later. That smoke used shortened fixture timeouts. See raw/watchdog-trigger-smoke-20261213T065618Z/report.json and its retained journal. The production run has not needed a watchdog restart.

Code `1fe6dc985` adds a separate user timer that inspects actual receipts every two minutes, including overdue source or review phases after 25 minutes and verified publication backlog or stalled receipt progress after 45 minutes. It records its state and attempts a desktop notification when an alert is due. The production monitor journal recorded `progressing` at 06:57:10 UTC. This verifies an independent live check, without asserting delivery of any desktop alert.

At 06:58 UTC v7 reported 76 terminal looks (23 verified, 43 sprite holds, 10 native holds), four in progress and 1,495 untouched, with 156 native roles and 66 combined reads. The latest admission was Dragonkin woman Dual-wield-4’s sheet at 06:57:27 UTC. The earlier 23 published looks still matched the latest queue publication receipt, which remained dated Dec 12 17:36:24 UTC. No new verified look was pending at this audit. The monitor snapshot and updated queue status are retained with the baseline receipts.

#### Hourly progress verification

The designer asked, verbatim, "can you periodically (like every hour) check things are progressing". `airaider-e0508-hourly.timer` runs a receipt-only check each hour against the same capture as the two-minute monitor. It records finished, held, passed, published and outstanding looks, their deltas, the newest receipt and any official resume time. An active hour with no finishes, or at least four finishes that were all held with zero passes, is flagged. The hourly check also flags a stale or stopped two-minute monitor. Both services share one desktop alert cooldown.

The first scheduled baseline at 07:11:56 UTC found 91 finished, 64 held, 27 passed, 25 published and 1,484 outstanding. The newest receipt was 07:11:48 UTC. The two-minute monitor was healthy and no alert was due. The next check was scheduled for 08:11:56 UTC. Eleven provider-free monitor tests and both hourly unit definitions passed. The hourly snapshot is in `~/.local/state/airaider/e0508-hourly.json`, the history is in the user journal, and the activation evidence is in `raw/hourly-monitor-baseline/`.

### Dec 13 audit and visual threshold ruling

The 15:20:03 UTC receipt snapshot covered 612 terminal looks of 1,575: 199 verified (32.5%) and 413 held (67.5%). Visual findings alone accounted for 290 holds (70.2% of holds), and another 15 had both visual findings and failed standing landmarks. Five failed standing landmarks alone. The other gates were attack coordinates (20), review format (10), native gates before vision (68) and source moderation (five). Motion, kit and outfit categories overlapped across 292 distinct looks. Forty-six visually held looks included explicit uncertainty, 45 of them about motion. These figures measure decisions recorded by the pipeline under the prior policy. The audit used saved receipts without opening images or invoking providers. Snapshot and recomputation are in raw/merc-failure-audit-20261213T152003Z/.

The designer, verbatim: "ok make the flag less strict. flag only obviously incorrect stuffs like extra limbs etc." / "cliping etc should correctly be flagged. but minor pose issues dont bother just flag the ones that are really apparent". D-1266 adopts `obvious-defects-v1` for visual findings on eligible future merc and thrall first reads. The five visual categories cover obvious anatomy or impossible poses, clipping including clothing and held gear, missing or corrupted sprites, wrong character, and SFW violations. Minor pose, clothing and kit differences pass. Exact duplicates across distinct required actions still hold in code. Subtle A/B differences pass. Native and exact export, height, and FX/anchor checks still apply. The same combined Luna call yields the category-keyed map and all measurements. Existing holds and prior receipts stay intact with zero repeat reads.

Code `9d0dc9612` ships the profile for both tools. The final zero-context reader confirmed the inputs and outputs of all rendered variants. Saved prompt word counts, old → new: merc normal 1,224 → 1,171, merc standing 1,367 → 1,289, thrall normal 1,325 → 1,174, thrall standing 1,462 → 1,293. Five normal or six standing attachments go into the same single first Luna-medium call. The saved fixtures preserved old receipts and native clipping holds, with zero provider calls. See raw/obvious-defects-review-v1/manifest.json.

The v8 preflight verified matching 21-file deliveries and registry entries under old and new profiles, with original source and receipt hashes unchanged. Its fixture used one mock review, zero provider calls and zero remote writes. See raw/v8-production-preflight/proof.json. The v7 service was disabled after its saved handover and v8 started at 15:41:03 UTC with the same 1,575 IDs, four slots, and capture `17f909314ebb3dbda3ee6fdfa547340562d8edc1e4760b48969f02417c3a347c`. At the 15:43 UTC cutover audit, 631 historical results comprised 210 verified and 421 held, with four in progress and 940 untouched. Both systemd timers are enabled. The independent monitor reported progressing at 15:41:05 UTC, and the hourly timer established its v8 baseline at the same time.

The last pre-cutover publication at 15:39:11 UTC included all 210 verified sets. Registry `c8c661942a7008ed000503eb4dd9336f2df56beb` was on code main and media `6ba054095838f33a369f6157c6e9e36827720a1f` was on assets main. The cutover counts contain no completed v8 result, so they do not estimate the new threshold’s pass rate.

### V8 first results and v9-r2 priority handover

The complete v8 run verified 9 of 17 finished looks (53%), compared with 210 of 631 (33%) across the prior cohort. Six v8 holds stopped at native gates. The other two held on review measurements: the primary strike anchor missed the wide attack sprite for Easterner woman Single-weapon-5, and Catkin man Firearm-5’s leisure standing-height interval reached 111.9% of idle, above the 110% gate. All five visual categories returned clear or uncertain (null) in each of the eleven saved v8 reads. This small, non-random sample compares observed acceptance only.

All nine v8 passes published by Dec 13 16:02:16 UTC. The publication proof verified 189 exact remote files and 9,063 prior artifact hashes. Media commit `bd837d5fa9cb0fcf275bb325eeedee0c663d1df4` and registry commit `b6b366c3924b33a4d28e004b4dbe39cc4b989e53` were on their respective main branches. See raw/v8-production-preflight/live-publication.json.

The v9-r2 handover retains the original queue and adds the 45 Intimidation looks from E-0518/D-1265 as priority work. Preflight preserved 4,522 original catalog rows and validated 90 distinct rendered requests locally with zero provider calls. It bound the revised catalog at `931ad030e` to capture `7e2917feb4fc79becb172ce96902e5156c234aa6e9142a98db228064b032f2ae`. The independent monitor and hourly baseline followed the new capture. At 16:02:59 UTC the active controller logged its first priority request, Northerner man Intimidation-6’s splash. This receipt records a request. See raw/v9-production-proof/production-preflight.json and raw/fresh-production-v9-r2/.

### Dec 14 v9 watchdog restart loop

At 03:37 UTC Dec 14 (10:37 WIB), v9-r2 was active in a prerequisite wait with nine watchdog restarts and no new terminal look since Catkin man Holy-6 at Dec 13 23:54:27 UTC. The last native admission was Southerner woman Spirit-nature-6’s sheet at 23:55:45 UTC. The last publication receipt at 23:58:25 UTC contained all 635 verified looks and bound media commit `e10557c68bd48bfb9ea57703bf34a85e7ce72c44` and registry commit `2429d9e7da9490f03a953dc5d86fa2306465d6dc`.

The four-worker cohort had 1,188 terminal looks: 635 verified, 417 sprite holds, 124 native holds, five provider holds, five ambiguous source holds and two source holds. Four claims were unfinished and 428 untouched. The 45 Intimidation looks were already terminal, with 28 published.

A saved exit-65 outcome for Easterner man Blood-magic-6’s splash at Dec 13 23:33:20 UTC bound a structured output moderation refusal. The classifier accepted only input moderations. Its fallback interpreted an incidental missing `python` command as a startup failure despite the successful `python3` fallback and later structured provider outcome. Replaying the saved attempt therefore repeatedly paused the cohort on the same prerequisite. The monitor recorded a successful desktop notification send at 00:01:31 UTC. The first watchdog fired at 00:20:41 UTC, then the ninth restart ran at 03:27:12 UTC. These protections detected and reported the stall, while replay still encountered the same classification error.

The saved output refusal was quarantined using its exact evidence, and v9 advanced again before handover. Its next three verified sets published media-first at 03:55:11 UTC. All 63 remote delivery files were verified, and the sealed refusal result plus its six underlying files still matched the recorded hashes. Publication bound media `97f1649c7f54e824c510e4e7192e0af7c4fa0107` and registry `5e58ed2339b3c5030d1aaee52cdb6d60b161a8e8` on their respective main branches. See raw/v10-source-recovery-publication.json.

Code `22ee46664` classifies durable completed attempts before checking current access. Structured input and output moderation become per-look provider holds. Unknown completed failures hold locally. Fresh-launch or usage-access failures can pause new issuance, with one controlled startup probe and explicit waits when access is still unavailable. The provider-free `check-durable-source-merc.py` regression reproduced the exact old exception before checking that replay strictly retained the same evidence and called no draw. It also covered prior input moderation, nested startup wording, a changed evidence hash, a valid daily reset and a malformed quota look-alike, a single startup probe, access-signature changes after authentication failure, and a failed live meter.

V9 was disabled before v10 started on Dec 14 at 03:57:19 UTC (10:57 WIB). Capture `02aa0850a4edc3c37c7f557bab927396a2fa3b8922c7f61109dc0f8df684e3a6` and handover `889805627445d77f8f974a54ebe7fc454f88cb991446b35333439c46a747a370` retained all 1,620 IDs, the source and review runtime digests, review policy, and additional render index. Both monitor timers rebound. Their 03:57:19 UTC baseline was 1,195 terminal, with 638 published and 557 held. The v10 journal recorded its own first terminal result, Northerner woman Firearm-6 verified at 03:58:07 UTC. At the 03:58:10 UTC audit v10 had zero restarts and four unfinished claims, with 420 untouched. A fresh source request had been saved. See raw/fresh-production-v10/ and raw/dec14-v9-stall-record-draft/ for the handover and progress proof.

### Independent bounded recovery guard

The designer, verbatim: "umm, didnt i tell u not to stall? have an hourly check or smth?"

The Dec 14 v9 loop confirmed that a watchdog restart and a desktop alert can leave the queue in the same saved failure. The independent two-minute guard evaluates durable activity from successful source outcomes, review receipts, terminal looks and publication. A changing retry deadline, status timestamp, invocation ID or failed attempt does not advance this clock. The hourly report independently compares finished and published totals, and can request a fresh check from the existing enabled guard timer when its receipt is missing or stale.

The guard uses a capture-bound local recovery helper. An inactive controller may receive one start request if the exact enabled unit is drained, unfinished or unpublished work remains, and the 30-minute cooldown and receipt history allow it. A repeated active prerequisite wait can receive a per-look quarantine only when the exact saved source outcome proves a local hold, has no conflicting source or review evidence, and at least five minutes have passed without durable progress. The same failure must recur across observations at least two minutes apart. The helper checks again under the existing locks. Deliberate stops, official waits and unresolved access or integrity waits stay protected. Any successful local action describes what it requested or recorded. New durable activity confirms queue recovery.

Integration `8f7b38f1c` and `7dc71c6a8` passed 16 provider-free monitoring tests. They include replay of the actual v9 01:03 UTC stuck interval, a rotating invocation and retry deadline with no durable progress, a stale guard, and an inactive official wait. Helper `251d4cf01` quarantined the exact archived refusal once in scratch, retained its evidence hashes, and exercised held locks, invocation changes and quota deadlines. In a disposable enabled user unit it requested and verified one real systemd start and blocked a second without new progress. This fixture made zero provider calls.

Both live timers ran on their recovery-enabled paths at Dec 14 04:11:24 UTC. The unchanged v10 invocation (PID 892345, zero restarts) showed 1,210 terminal looks and 638 published, with eight verified awaiting publication and 410 unfinished. Both timers observed progress, so the live guard took no recovery action. Deployment evidence is in raw/active-recovery-monitor/.

### Dec 14 daily image quota receipts disagreed by one second

Three validated 429 image quota refusals arrived at 05:36:05–05:36:21 UTC. Southerner man Unorthodox-magic-6 splash and Catkin woman Natural-weapons-6 sheet reported reset epoch 1797258403. Easterner woman Unorthodox-spirit-6 splash reported 1797258402. All three saved worker logs matched the exit-75 outcome hashes. The controller required identical reset epochs, so it reported a prerequisite failure and restarted instead of entering its normal quota wait. The watchdog first fired at 06:00:32 UTC. The independent monitor reported the repeated wait and withheld recovery because no local source remedy was proven.

The last pre-wait publication at 05:38:16 UTC left 1,312 terminal looks: 724 published and 588 held. Another 308 remained, including three daily quota waits and 305 untouched. Conservative resume uses the latest proven reset plus the existing 60-second grace period, epoch 1797258463 (14:27:43 UTC / 21:27:43 WIB Dec 14). The refused roles and already admitted sources stay bound to their receipts.

The reconciled marker was written at 11:12:21 UTC with SHA-256 `9b7c77840b0d2b2acd3ad2cf27ef66c47e326bb36e5e0f8b89185e53cfe32111`. V10 entered explicit daily quota wait at 11:13:07 UTC, and the independent monitor confirmed the same resume epoch at 11:14:03 UTC. The marker preserves the admitted Catkin splash while its sheet waits for reset. See raw/v10-daily-window-reconciliation.json. After the reset, v10 recorded a verified look at 14:33:13 UTC. The guard hardening in `ef7a9f322` replayed the saved quota mismatch and validated the wait and carry behavior without provider calls.

### Merc first pass complete

V10 completed all 1,620 merc first attempts on Dec 15 at 02:10:24 WIB (Dec 14 19:10:24 UTC). Of these, 958 were verified and published, and 662 remained held. Every captured merc has a terminal result. The final publication receipt binds media `a0f1d36e08b0c159dc4cbff1a54de336e4d33446` and registry `bb3cc916c453fbe3537146b853ca6989559e5220` on their respective remote main branches. The hourly monitor independently reported 1,620 finished, 958 published and zero unfinished at 19:19:16 UTC.

The hourly monitor covered the merc cohort only. There is no active thrall production queue. The separate handoff for the 1,447 untouched thralls remains outstanding.

## Verdict

Adopt the tested processing and supervision corrections. They remove proven avoidable failures while preserving quality gates, original evidence and the one-call budget. The small pilot did not prove reliable thrall restraint generation; thrall bulk remains paused. A completed first-attempt queue is distinct from all art passing or being installed.

## Next

Keep completed merc receipts and held art available for audit. The outstanding thrall handoff needs its own launch and monitoring. Any later source-design trial needs a bounded record and a new image version.
