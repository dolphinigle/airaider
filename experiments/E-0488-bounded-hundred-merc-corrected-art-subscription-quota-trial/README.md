---
id: E-0488
title: Bounded hundred merc corrected art subscription quota trial
date: 2026-12-10
status: running
type: lab
question: What does a finite 100-merc cohort consume on the subscription after the corrected E-0487 instructions?
verdict: Pending bounded production; 91 percent remaining reported by designer at authorization
decisions: []
commit: 98d0ec1ed
---

## Question

The designer, verbatim: "do about 100 irst then tell me and we'll see how many o the weekly limit you use. right now youre at 91%."

Run 100 combat mercs, then stop for a usage comparison. The coordinator stated that this means 100 mercs, about 200 first-attempt source-image calls. A held or failed attempt counts toward the limit; no automatic rerolls, expansion or next cohort.

## Setup

Use the E-0487 reviewed catalog and current preparation renderer unchanged. Sol handles image production through the Codex subscription. Code gates precede one combined Luna medium sprite read per generated asset version; splash and face visual review remains pending. No paid API. Preserve original images, prepared inputs, candidates, receipts and installed media. Prefer genuinely never-drawn IDs across race, gender and fighting style, with a frozen allowlist and fresh version-specific preparation directories. The old work-skill queue, broad production queue, and reset/continuation monitors stay stopped. Save native uncut sources for deferred checks.

The designer-reported starting weekly allowance is **91% remaining**. A read-only authenticated Codex account meter confirmed **9% used / 91% remaining** at 2026-12-10 11:52:06 UTC, window 10,080 minutes and reset epoch 1797492516. Saved minimal receipt: `raw/account-limits-start.json`. No model turn or image call was made for this reading. Record any subsequent meter separately with its timestamp and window. Token logs alone do not establish a percentage of the weekly subscription allowance. Compare the same meter at the end; do not infer exact account usage from token counts or include usage across a reset as one uninterrupted window.

## Result

Started at **2026-12-10 11:57:06 UTC** in `airaider-e0488-trial.service` with `Restart=no`. Frozen plan SHA-256: `20b010777cff5afd3044dddc23f2ace2d877ea5bd672d226713740e0cf259dea`; tracked selection and hashes: `cohort.json`. The 100 unique fresh groups cover 50 men, 50 women, all 18 race/gender groups and all 28 skill/style combinations. All 200 prompt hashes match E-0487. Launch meter: 9% used / 91% remaining at 11:57:07 UTC. Maximum 100 claims and 200 first-attempt image calls; restarting the same plan is refused.

Preflight retained a legacy-alias discrepancy in `raw/preflight-legacy-alias-discrepancy/`: `elf-man/ranged-7` gets a fallback archetype in live preparation omitted by the E-0487 audit. No drawing occurred in preflight. The actual trial selects authored style rows with explicit archetypes and exact audited prompt hashes. No prompt directions were changed.

Status: `python3 experiments/E-0488-bounded-hundred-merc-corrected-art-subscription-quota-trial/trial.py status`. Evidence lives in `raw/e0487-v1/`, including final `finished.json` and `quota-after.json`. Stop with `systemctl --user stop airaider-e0488-trial.service`. The broad queue pause stays intact. `validation.json` records frozen-input and stub-check evidence. `publish.py` separately validates and publishes passing exact deliveries after terminal state.

## Verdict

Pending. Stop at the frozen 100 merc attempts or a provider/infrastructure stop, report the actual count, and wait for another designer instruction before any continuation.

## Publication

The existing game-integration authorization remains active. Publish only passing exact reviewed deliveries through the installer and media-before-registry checkpoint workflow; hold rejected deliveries without rerolling. The 100-attempt cap includes held/failed mercs and does not mean 100 published mercs. The trial stages immutable sources before publication; previous canonical artwork and registry rows remain preserved. Existing broad E-0450 pause stays in place while the separately bounded E-0488 run operates.

`airaider-e0488-finalizer.service` separately watches only trial invocation `e435d8295a73405581069a720734247c` and its frozen plan. `finalize.py` waits for terminal evidence, revalidates exact verified deliveries, publishes through the private registry and media-first checkpoint, then saves a second ending meter and `raw/e0487-v1/finalization.json`. It never starts generation or another cohort and has `Restart=no`. Publication failures are retained for recovery. The account meter measures all account activity during the interval, including coordination; it does not isolate image costs.

The ordinary E-0484 selector does not yet scan E-0488 held sources. Before any later cohort, exclude these 100 IDs or extend receipt inventory to this versioned directory. Keep the old broad queue paused until that integration is complete.
