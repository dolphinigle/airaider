---
id: E-0548
title: Trial square offline splashes and replace the misframed panels
date: 2026-12-16
status: done
type: lab
question: Can a square prompt deliver a complete 3:4 scene and can a standalone expansion repair a published painting without disturbing its other art?
verdict: "The 405 misframed panels were replaced and installed. The recovery of the other sets stopped with 131 thrall pairs not drawn; the v6 unit art replaces it (D-1103 point 2632)"
decisions: [D-1273]
commit: 470b04978
---

## Question

The designer said "ok delete all those. then resume the image generation and make sure it works. did the pilot you do work". [E-0547](../E-0547-audit-merc-and-thrall-splash-framing-and-square-offline-prom/README.md) found 405 installed paintings made from non-square sources. Its regression tests were text only.

## Setup

Two real subscription image pilots, paid API budget $0. The first uses the corrected offline builder's square instructions on Orc man Animal Handling 4. The second expands the exact Catkin woman Roguery 4 painting into a standalone opaque 3:4 scene. Check the native dimensions and the game-ready panel after export. Keep every sprite, portrait, effect, assignment, and original receipt. Each pilot gets one attempt.

## Withdrawal

The 405 affected WebPs from the E-0547 list total 674,295,184 bytes at media revision `6524abaf05cb1bd92b3afc7884906e43605b9519`. Before removing them from the shared game, `withdraw.py` verifies the registry path, image dimensions, source format and Git blob for each entry and preserves the original references in `raw/originals` with a SHA-256 manifest. Keep the original sources for exact restoration. Vite's shared-look availability check requires the splash alongside the idle sprite and spec. While the file is absent, normal selection falls back to available art. The existing registry and assignments apply again when a replacement is installed and the catalog is loaded.

## Handoff

E-0536 v1 is stopped. Its captured worker still has the old prompt. Never start it to pick up the changes. All new art work uses the subscription and separate receipts.

## Pilot results and adoption

Two subscription draws. One combined `gpt-6-luna` medium read of the actual cards, no paid API. See `raw/fresh-pilot/pilot-validation.json`, `raw/replacements/catkin-woman/thrall-roguery-4/receipt.json`, `raw/trial-cards.png` and `raw/trial-cards-vision-receipt.json`. Reproduce the browser comparison using `node trial-cards.mjs` from this experiment's folder. Keep the saved review.

- The fresh Orc prompt changed from 723 to 711 words. It requested 1024 × 1024, got 1254 × 1254 with a separator at 72.49% and yielded an opaque 906 × 1254 painting and four separate portraits. Expected card loss fell from 38.1% to 3.7%. Luna found the full figure and gear visible, but the outfit changed. This validates the fresh path only. Keep this trial separate from the old Orc's replacement.
- For existing looks the 54-word expansion prompt uses the original WebP as a reference. The Catkin painting went from 660 × 1536 to 1086 × 1448 (exact 3:4). Luna reported visible head, feet, gear and no obvious artifacts in the card, with a closer identity match. The pilot comparison did not include the sprites or separate face portraits. We chose this method for all 405 existing paintings. One edit per ID including the pilot. Accept a native opaque source within 5% of 3:4 with at least the original pixel count. Retain the PNG and export lossless WebP.
- Vite counted 2,715 shared sets initially, 2,310 after deletion (assets main `8405822eb`), and 2,311 after the Catkin pilot was installed (assets main `5c60b5b09`). The 18 shared-look and seven prompt tests passed. The next four edited images each passed at 1086 × 1448. The game checks shared set availability when Vite loads its configuration.

The designer said "rmb the rules for image gen to use cheap vision models and definitely not astra". Use Sol low subscription workers for draws and a single Luna medium subscription read per new eligible sheet for measurements, effects and obvious defects. Standalone splash replacements use code checks. The pilot was the one combined sample read. The pilots and production use no paid API. Do not add a second review pass.

## Live queue and recovery

The current user services are in `~/.config/systemd/user`. The monitor timer checks every three minutes, writes hourly deltas and publishes completed replacements in batches of 12 plus the final tail. It checks for a fresh stop marker before scheduling. Each queue has four disjoint slots. They run in order. The active pilot and production edit receipts live under `raw/replacements/{look}`. The publisher checks the original hash, prepared registry ID, WebP opacity, aspect and bytes against the worker receipt. It pushes the new files to the assets main branch under the shared publication lock. The original registry rows stay in place. The publisher fixture covered staging and idempotent publication. The replacement worker fixture covered wrong aspect, cache recovery, quota waits and no repeated requests.

The continuation preserves E-0536's stopped capture. `resume-check.py --capture` checked the real handoff in isolation. `resume-recovery.py prepare` has already sealed `raw/recovery-v2`, SHA-256 `7f2a90a67713c74b862ab3f9deb9d48af6ad3678d14550f3a477fdb579f29ea4`. Its 560 jobs are disjoint from all 405 panel edits. Of 556 pending and four awaiting publication, three retained transparent splashes are eligible, two 1024 × 1536 sources are held (Elf man Melee 3 and Negotiation 5) and 555 remain. This path checks the actual square prompt before dispatch and checks the returned source within 2% of square and up to 5% of panel loss in the card before drawing a sheet. These are tooling tolerances selected for this pilot. Existing sound cutouts stay untouched. Account refusal blocks new calls and triggers a fresh meter check. Prior ambiguous requests remain held.

From the repository root:

```sh
d=$(echo experiments/E-0548-*)
cat "$d/raw/progress.json" "$d/raw/hourly.json"
systemctl --user list-timers 'airaider-e0548*'
journalctl --user -u airaider-e0548-panels.service -u airaider-e0548-monitor.service -n 12 --no-pager
python3 -B "$d/resume-recovery.py" status
```

To pause when requested, first put a marker at `raw/stop`, stop the monitor timer and stop the active user service. Keep all evidence. Inspect the worker caches on interrupted jobs before considering any reissue. Never start the E-0536 v1 gate or its worker. Do not rerun withdrawal or preparation. Keep a new version for changes to captured code.

## Subscription audit, Dec 17 at 00:58 WIB

The weekly meter reset at 21:12 WIB on Dec 16. The saved E-0536 window refresh measured 0% at 21:14. Local Codex rate-limit events showed 8% by 00:06, 9% before the two pilot draws, 10% at 00:26 and 11% at 00:53. The account meter gives no per-job attribution. Coordinator and helper text sessions, worker setup and failed draws also use the subscription.

- Filter each request by its own UTC timestamp from 2026-12-16T14:12:19Z. Files copied for a retained splash can have new modification dates. Count distinct worker session IDs and native cache outputs. The 357 E-0536 draw requests used Sol low. There were 165 splash and 190 sheet outputs, one each, and two interrupted workers. Of 166 splash requests, 89 ended in code holds, including 60 for panel coverage and 26 for the portrait column. These draws consumed work even though the source gate prevented further steps.
- The 160 sprite review requests used Luna medium. The 160 completed reads had 160 distinct sheet hashes. Each had one review log start. The two E-0548 pilots shared a separate Luna medium review. No Astra image inputs appeared in the coordinator history for this window.
- At the E-0548 snapshot the fresh pilot and 122 panel requests all used Sol low. Each of 118 finished panel jobs had one native output, all passed code checks, and four were in progress. The panel worker logs reported a median 10,134 tokens per completed session, including worker setup. Use the monitor and receipts for routine progress, keeping image inputs out of the coordinator and standalone panel checks local.

## Handoff repair and usage, Dec 17

All 405 panels passed and were published by 02:27 WIB. All 405 worker logs identify Sol low, with 405 distinct session IDs and one cached PNG each. The logs total 4,147,993 reported tokens with a median of 10,137 per panel. The account meter went from 11% at 00:59 to 35% at 11:33. Of our panels, 283 finished in that interval. The separate E-0516 event queue in folder 4 produced over 1,800 PNGs after our last panel. A shared meter cannot allocate a percentage to either queue.

The recovery service failed before dispatch on the sibling import of E-0536's review_evidence.py. Systemd retried 540 times while the old hourly check treated the prepared state as quiet. No recovery draws or vision reads ran during those failed starts. The deployed unit now sets an explicit import directory, with four starts per ten minutes and an hourly monitor retry after a failed unit. The monitor records recovery counts every tick, marks a prepared or starting queue overdue after ten minutes from handoff or the latest receipt, and preserves quota waits. Check the outer progress.json and hourly.json for these flags. The sealed capture and all jobs are unchanged.

Run python3 -B resume-check.py for the worker import, stuck startup, quota wait and geometry checks. The live capture also passed a dry launch through worker and publisher imports with drive mocked. The repaired service started at 11:34 WIB, installed the three queued deliveries and returned the first four fresh sheet outcomes.
