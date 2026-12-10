---
id: E-0485
title: One Luna read for merc sprite height effects and visual quality with portraits deferred
date: 2026-12-10
status: running
type: lab
question: Can one per-merc Luna call produce height effects metadata and sprite quality without separate portrait review?
verdict:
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

Implementation and retained-source trial in progress.

## Verdict

Awaiting single-call correctness and usage measurements.
