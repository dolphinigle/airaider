---
id: E-0530
title: Test eight fresh thrall looks before resuming offline production
date: 2026-12-15
status: running
type: lab
question: Does the current obvious-defects procedure yield a good enough eight-look thrall pilot to reopen bulk production?
verdict:
decisions: [D-1270]
commit:
---

## Question

Can the updated D-1266 procedure produce usable thrall sets while keeping clear visible defects and clipping on hold? The designer, verbatim: "only clips or obvious mistakes shouldnt pass???" / "ok go ahead and test. if it looks good, go ahead and do the thrall image work."

## Setup

Freeze eight untouched first-attempt thrall looks and their exact prompts, runtime and review policy. Use the E-0508 supervised receipt workflow with disjoint workers and one publisher. Run source and delivery code gates, then one combined subscription Luna-medium review per eligible sheet. Paid API budget is zero. Keep all original art, role outcomes and review receipts.

## Result

Pending the eight actual pilot outcomes. Record admissions, combined review receipts, verified sets and hold causes. Review the pilot before proceeding to the remaining cohort.

## Verdict

Pending. If the pilot looks good, continue through up to 1,439 additional untouched looks under the same policy.

## Handoff between services

E-0508's new pilot uses `airaider-e0508-thrall-pilot-v1.service` with the capture, status and work directory under `raw/fresh-thrall-pilot-v1/`. E-0506's verified-index.json is a receipt for archived media. The playable set needs a second step through [install_thralls.py](install_thralls.py). Save its cumulative publication result at `work/installation.json` with verified IDs, media_commit and registry_commit. Use that path as the independent monitor's installation setting. The archive, installation and monitor must agree on the same cohort.

The first candidate list exposed combat rows with unrelated work trades. Use eight noncombat trade rows for the pilot. Check the four combat groups against D-1103 points 1518 and 1519 before preparing their fresh bulk inputs. Preserve the original captures and all prior art.
