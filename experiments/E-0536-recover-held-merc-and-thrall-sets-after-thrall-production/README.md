---
id: E-0536
title: Recover held merc and thrall sets after thrall production
date: 2026-12-16
status: done
type: lab
question: Can a separate recovery pass safely install additional held sets after thrall production?
verdict: "Stopped and closed: E-0548 took the recovery over, then the v6 unit art replaced it (D-1103 point 2632)"
decisions: [D-1272]
commit:
---

## Question

Can a single recovery pass add playable merc and thrall sets while preserving successful art, original receipts and the one-read limit?

## Setup

D-1272. Freeze only holds from the completed E-0508 merc cohort and the E-0530 thrall pilot and production cohorts. Check the final thrall installation before starting. Order the 17 Intimidation additions first, the other 645 mercs second, then thralls. Exclude previously installed sets.

Keep all deliveries and request history in a separate work tree under raw/recovery-v1. Prefer deterministic recovery using existing receipts. Reuse a good splash. Budget at most one new sheet and one necessary splash per eligible look, with at most one Luna-medium review per new sheet. Use the subscription only. Paid API ceiling $0.

## Result

As of Dec 16, the two recovery timers are enabled and the real gate stayed closed while the first pass ran. Zero recovery draws or reviews during setup. The inventory reconciled 662 holds to the 1,620 merc results and 958 published IDs. Eleven provider holds and six ambiguous requests remain protected. All 17 Intimidation additions and four pilot cases selected only a sheet replacement in the offline routing check. Replaying a verifiable delivery can still avoid the new draw. The four Intimidation cases with a completed response but no final review were one malformed answer and three anchor failures.

Twenty-nine offline tests passed across controller (8), worker (13), saved review evidence (3) and publisher (5). Both the previously verified Catkin man Intimidation-7 and thrall Mining-3 deliveries passed the publication check for all 21 files each. The live handoff is recorded below.

D-1273 and E-0538 switched both the handoff gate and inventory to the exact v4 thrall capture. The gate remains closed during the first pass. Recovery reuses a valid old splash and its original inputs for a sheet replacement. Only a job requiring a new splash gets a freshly prepared painted scene. Its new hashes and original input hashes are recorded separately. The worker tests cover both paths, including full-scene preparation for both kinds of unit.

## Dec 16 recovery and subscription audit

The v4 completion and installation receipts opened the gate at 12:14 WIB. Capture `645efc0862d042c68ceab42a9060fdd4b43ff05109a2de581491cbaccdad90e6` covers 662 mercs and 767 thralls. The merc stage published 337 sets including 11 of the 17 Intimidation additions. Of 662 jobs, 637 retained their splash, eight requested a new pair and 17 were protected. The 427 merc recovery and 880 bulk thrall sprite reads all used Luna medium. The logs show one invocation each with 1,307 distinct sheet hashes. Together the receipts report 20,201,281 input and 2,203,636 output tokens. The 2,407 bulk and 650 new recovery source requests specified Sol. Reused splash receipts are excluded. The account meter was at 27% used at thrall launch, 57% at v4 startup and 100% when recovery entered weekly wait. It cannot attribute usage to individual sessions.

Of 325 merc holds, 70 sheet workers exited 76 with a weekly usage-limit message from 18:09:47 to 18:13:14 WIB. They produced no local sheet or candidate. These are part of the 71 ambiguous holds. The worker recognized image HTTP 429s but continued dispatching on account-level refusals until the next group boundary. After the designer reset the allowance, two live readings showed 0% used and a new window. The stale weekly marker and fresh reading are preserved in `raw/recovery-v1/window-refresh-20261216`. The same controller rechecked the meter and began thralls at 21:15 WIB. Keep actual daily quota waits intact.

## Resuming after the weekly reset

The designer said "ok resume go ahead". The first 70 account errors were included in the old terminal count. Reconciliation returned these 70 to pending without changing the roster or replacing the running controller. It finishes the in-flight thrall group before selecting pending jobs again.

- `reconcile-weekly-refusals-20261216.py` proved 69 startup refusals from their fixed roster, matching inputs, logs, outcomes, original splash receipts and empty per-session caches. The dry run passed. Applying the one-time reconciliation moved those 69 directories into `raw/recovery-v1/weekly-refusals-20261216/`. All 69 archived log and outcome hashes were verified again. Each job still needs its first replacement sheet. It keeps the original splash.
- The remaining job, Wolfkin man Draconic 5, had a PNG in its own generation session cache dated within the request interval. `recover_cached_sheet.py` checked the session, prompt, original receipts, input hashes and the single cached PNG. The pinned local candidate validator passed with the generation executable disabled. Both dry run and deployment passed. The live sheet matches the archived bytes (`cd14364b6bdb3275d993ae498251a2e54d0704b875f9bb58acfa27dbb48bbb13`). The old result and return code 76 remain in `raw/recovery-v1/cache-reconciliations/` with the cache and new validation receipt. The job resumes at sprite preparation without another draw.

These helpers are specific to the Dec 16 evidence. Neither called a provider. Neither changes the sealed workers. No completed vision read was reopened.

The designer clarified "say you generate 6 images for a certain combination of (skill style, gender, race). then it should be roughly spread so that 1/6th of the archetyp is in one image, etc, understand?" Main's `188fa5dd3` already provides this for mercs. The publisher changes the installed registry and keeps the assignment plan. In v5, `node scripts/even-looks.mjs --check` verified all 810 groups and 115,929 assignments within one archetype of even. All 18 tests in `test/shared-merc-look.test.ts` passed. A missing look uses an available alternative in its group. This fallback is approximate until all looks are available.

## Running the handoff

Two user timers are enabled on the art PC. The gate checks every three minutes. It requires the exact 1,439 terminal thrall results, matching archive and game-install receipts, and a drained first-pass service. The recovery controller then checks the same evidence under the shared cohort lock, freezes the inventory and runtime and uses four disjoint slots. It starts the Intimidation group first. It uses the first pass's subscription environment. An official quota wait, low disk or an access problem pauses the queue. A deliberate stop is durable. The hourly timer tracks completed and published sets independently.

From this directory, inspect the handoff without starting any worker.

```sh
python3 -B controller.py status
systemctl --user list-timers 'airaider-e0536*' --no-pager
systemctl --user show airaider-e0536-recovery.service -p ActiveState -p MainPID -p NRestarts
journalctl --user -u airaider-e0536-recovery.service -n 8 --no-pager
```

The gate timer and hourly check live in the five `airaider-e0536-*` files in this directory. Install the definitions under `~/.config/systemd/user/`, reload the user manager, then enable only the two timers. Leave a running service intact. The existing E-0530 checks have a local `receipt-scan.conf` drop-in extending TimeoutStartSec to 15 minutes after disk contention outlasted the 40-second limit. Both checks subsequently completed. For a fresh installation on the same hard drive, keep that timeout for the E-0530 monitor template too.

Recovery writes only to `raw/recovery-v1` and the approved publication destinations. The frozen roster is in capture.json and its digest is in capture-seal.json. Read work/installation.json for verified IDs and the two Git revisions. The publisher verifies file hashes and pushes the game media before the registry. Existing game files, the excluded pilot archive and original review records stay intact. Check finished.json and the cumulative installation receipt together at completion. Report any remaining holds. Follow the [archive handoff](../../tools/art-archive/README.md) for a completed cohort and use a separate plan for each run.

## Offline checks

Run `python3 -B` with each of check-controller.py, check-worker.py, check-review-evidence.py and check-publish.py. The tests use isolated fixtures or original read-only evidence on the art PC. Use `python3 -B inventory.py` to reconcile the original holds. A full inventory scan can take minutes on this disk.

The offline checks cover handoff and quota waits, disjoint worker slots, crash recovery, preserving original art, replay without a provider, binding a completed response even when the answer was malformed, identical-sheet rejection, and cumulative game publication. A response that failed parsing or anchor validation is evidence that a call happened. It cannot approve a delivery. A fresh sheet may get its own first read. An ambiguous request or provider refusal stays isolated.
