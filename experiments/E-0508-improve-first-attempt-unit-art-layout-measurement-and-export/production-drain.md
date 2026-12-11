# Production drain and continuation inventory

Both old queues stopped on December 11 UTC, December 12 WIB. Their durable stop markers and original runtimes remain in place. No image request followed either stop marker.

| Queue | Stop marker UTC | Terminal UTC | Terminal receipt SHA-256 |
|---|---|---|---|
| E-0505 merc fair V2 | 18:11:33.424533 | 18:12:20.725604 | `fb05329c74ae07f4253bc140cf45521da5a9bafc604d5b6d3b43c432f80109d9` |
| E-0506 thrall V2 | 18:11:33.906159 | 18:12:11.871713 | `2392f6fa122f4bb3fb8da132058c2b3310d7c0587b37138759250408e90ca004` |

Both service MainPIDs are zero and all three shared worker locks are released. Merc fair V2 has `next: null` and exited through its operator-stop path. Both E-0505 timers are disabled and inactive with no next firing. E-0506 ended through its operator-stop path, with `Restart=no` and no timer. The last merc meter showed 62% weekly allowance remaining in the same window. No restart or provider call was made for this drain audit.

| Cohort | Complete native pairs | Verified and published | Holds | Awaiting first review | Untouched |
|---|---:|---:|---:|---:|---:|
| E-0505 mercs, deduplicated across V1 and fair V2 | 102 | 30 | 71 | 1 | 1,588 |
| E-0506 thralls | 48 | 12 | 36 | 0 | 1,456 |
| Total | 150 | 42 | 107 | 1 | 3,044 |

The 102 merc pairs retain 204 original source images and 62 combined sprite receipts. The 48 thrall pairs retain 96 original source images and 35 combined sprite receipts. The last merc checkpoint advanced media to `886ff9aec143aa86ebbdb7dbfaf8dc40d1310e41` before registry `305317363d0461c536e5dce874d7a3ea33828b60`. The 12 portable thrall deliveries are listed in their exact verified index. E-0502 and earlier archived looks stay outside this production inventory.

`raw/production-drain.json` records every untouched ID in its captured order, each terminal classification, and hashes of the plans, stops, starts, windows, terminals and publication evidence. SHA-256 `921a1273037899439158222ba9fcdf9ef988a0ff001244f11699590d77b42a52`. All 3,044 untouched IDs had absent source directories across their captures. Recheck installed registry and shared media occupancy before a later versioned capture.

The only deferred candidate is `dragonkin-man/animal-companion-3` in E-0505 `raw/vignette-v2-fair/window-1`. Both native roles pass prior receipt verification. There is no prior sprite-review claim, request or receipt. Its prepared files, requests, ordered references, outcomes and originals are bound in the drain report. The splash SHA-256 is `0119d578afd2c5fe04c60e84c9a47033d41e1b9701668787b5f09bbd8d244073` and the sheet SHA-256 is `0c5b74d8e8365329b38e0a970caff472737a580ced40ba3b74fb1d8acd8a0bef`. The pair needs zero new source requests. Any later first sprite review must use a procedure verified against its exact original inputs. It is outside the fresh first-attempt pilot.

Prepare fresh versioned captures only after the new procedure and bounded pilot are reviewed. Subtract any trial IDs already started and preserve their independent receipts. The untouched snapshot permits at most 6,088 unique source roles before that subtraction. Retain the two-merc and one-thrall slot allocation, same provider account, applicable natural quota limits, code gates before the one combined sprite review, and media-first publication. No future capture is armed.

## Prepared continuation

[The fresh-production launcher](fresh-production.py) reuses the E-0499 receipt and one-shot natural-window scheduler with the exact committed pilot runtime. Before registry and media overlap checks, removing the eight pilot IDs leaves 1,584 merc and 1,452 thrall IDs. The complete reviewed inset index covers all 3,036. That inventory allows at most 6,072 new source roles and 3,036 combined reads. Complete prior pairs, including the deferred dragonkin pair, are excluded from the new source queue.

The launcher requires the accepted pilot terminal hash and accounts for all eight pilot outcomes. It prepares each untouched look on demand and checks both prompt hashes before drawing. The single ordinary probe precedes two merc workers and one thrall worker. Verified output checkpoints after the first pass, 16 waiting approvals, 30 minutes with waiting approvals, or at termination. An image-free quota refusal must match an advancing provider-advertised daily reset before another one-shot probe can be armed. The four-window and original weekly limits remain in place.

Code-only verification matched every remaining ID to its revised render. A fresh preparation and deferred-input carry round-trip passed for each kind through the frozen pilot runtime. The 13 inherited quota, source-receipt, schedule and checkpoint tests passed. The fresh bulk capture remains unarmed pending the completed pilot and its verdict.

The mixed-path [offline smoke](production-smoke.py) exercised one merc and one thrall through kind-prefixed preparation, mock source admissions, exact ordered-reference and PNG receipt verification, one saved combined response per check, all 21 verified outputs, and their respective publication arguments. Mock publishers made zero remote writes. The test used prior originals and checks their hashes after replay. Its proof is in `raw/bulk-prefixed-smoke-v3/proof.json`. The adapter now hashes the exact live pilot and media helper code it executes. Pilot V1 did not qualify the complete procedure for bulk, and no capture or timer was created.

The inactive bulk adapter now binds the separate follow-up pilot's frozen runtime and its keyed review format. It removes both pilot rosters from the untouched inventory. Before the next occupancy check, 1,583 mercs and 1,449 thralls remain, totaling 3,032 and at most 6,064 source roles. The frozen follow-up runtime rendered mock fresh merc and thrall profiles and round-tripped their deferred inputs offline. Every remaining ID matches its own reviewed inset or thrall-gear index. The adapter requires the accepted second terminal hash before taking a capture, and no bulk capture or timer exists.

The same prefixed offline smoke passed against the follow-up runtime with a saved copy of its successful merc read and the frozen simulated thrall fixture. It exercised keyed findings, exact ordered reference and native receipts, all 21 files, and the respective media-first checkpoint arguments. No provider calls or remote writes occurred. The proof is `raw/bulk-followup-smoke-v1/proof.json`.

The unarmed adapter also binds the final two-look capture's exact runtime, larger-view evidence and all three pilot rosters. Before an updated registration and media occupancy check, 1,583 merc and 1,447 thrall IDs remain untouched, totaling 3,030 and at most 6,060 source roles. The final pilot runtime and preserved preflight passed offline identity and roster checks, both lazy preparation profiles, and a deferred-input carry round trip. The final two looks held before vision. This binding is preparation only, pending a decision about the production procedure.

The dormant queue now requires the separate first-read reconciliation terminal and its frozen cleanup runtime. It compares both copied native PNGs and both request/outcome pairs to each original held look before accepting their procedure evidence. New production binds the divider-cleanup marker to the admitted sheet hash and verifies its correction report before the sole sprite read. The offline wiring check held a modified sheet and preserved the original source bytes. Scope remains 3,030 untouched IDs, and no capture or schedule exists.

The exact reconciled-runtime smoke passed against terminal `c978f79dfe277671d330beb4a3b12b3ea5f4bb5d4f7e329eafc9afb1677f037d`. It rebuilt both attached views from copies of the admitted originals, reproduced each bound divider proof and replayed both saved responses with the provider entry point disabled. The two sprite holds remained intact. It also verified the 3,030 untouched IDs against their reviewed indices and prepared one future merc and one future thrall in scratch. The proof `raw/bulk-reconciled-smoke-v1/proof.json` has SHA-256 `ad24da35e0e16de88ff31c22afcf3cb40c4d0c469361980e08b0b2dc1b320aad`. No capture, timer, provider call or remote write occurred. Any later procedure change needs its own validated runtime binding.

The accepted continuation scope is merc only. The capture's `--kind merc` binds the exact 1,583 untouched merc IDs before remote occupancy checks and limits the window to slots 0 and 1. The capture hash includes cohort, slots and runtime manifest. Arm and run take their scope from that capture. The default capture scope still covers both cohorts.

The future runtime copies the reconciled snapshot and overlays the two exact reviewed helper files from commit `a85d13e9762f34e184040a13078998cdcfae45fe`. All old inputs and receipts stay in their original runtime. Code-only scope smoke routed all 1,583 locally unoccupied merc IDs, rejected a thrall key before any work, and exercised no provider or publication calls. Its scratch proof `raw/merc-scope-smoke-v1/proof.json` has SHA-256 `f1ce4e42070058bd81f281bcaa50a752c82a69cfb9f941e3ed09ffd43210332f`. The actual capture and media occupancy check remain pending.

### Merc-only launch

The capture reconciled live registry and shared media occupancy. All 1,583 merc IDs remain eligible, with zero occupied IDs and an upper bound of 3,166 new source roles. The scoped snapshot is `raw/fresh-production-v4/capture.json` (SHA-256 `eaefe67515774b8820cda4be5a9113f62270c451c61098b5ea00c2462e90835b`). It binds the accepted first-read terminal and the reviewed helper commit `a85d13e9762f34e184040a13078998cdcfae45fe`. The image-free preflight and service meter both reported 55% weekly allowance remaining in the same weekly window.

`airaider-e0508-fresh-production-v4-w1.service` started at 20:55:01.742761 UTC December 11 (03:55:01 WIB December 12), invocation `39aabe0a48694ff783331a4554850649`. Window receipt SHA-256 `0e25d71c9a610759efaa86c0527a07b0d412ef192f0945340d3cc2fc617e5e66`. The ordinary probe `catkin-woman/unorthodox-ranged-2` claimed its first transparent splash request at 20:55:05.045482 UTC on slot 0. The durable request receipt, attempt file and running Codex worker log are under `raw/fresh-production-v4/window-1/merc/catkin-woman/unorthodox-ranged-2`. One look was claimed and 1,582 were untouched at the launch check. Slot 1 opens after the ordinary probe and the thrall cohort stays paused.

Use `python3 fresh-production.py status` for live counts and any natural quota wait. The one-shot timer and service use the new E-0508 unit names. Their inherited descriptive text still says E-0499. The command and provenance paths point to the new runtime only.
