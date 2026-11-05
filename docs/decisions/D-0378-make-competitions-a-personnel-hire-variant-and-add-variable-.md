---
id: D-0378
title: Make competitions a personnel hire variant and add variable relic buyer payments
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0377]
superseded-by: D-0389
evidence: []
sources: []
---

## Context

Designer, verbatim:

> relic loan bad. competition entry is good. but this should be a variant of the merc/captive loan. same for relic selling also have a variant that has variable price based on that.

D-0377 proposed relic loans and competitions as extra high-level types. Designer rejects relic loan and folds competition into the existing personnel commitment.

## Decision

Reject **relic loans**. Retain **competition entry as a variant of mercenary/captive hire**, with the same one-week personnel commitment and return afterward. Ordinary hire can quote fixed pay; competition offers have variable rewards based on performance/result. Meeting entry requirements and determining reward are separate steps. D-0374 minimum skill-star qualifications and combined requirements on harder requests still apply. No seventh type, separate tournament system or new big adventure is authorized.

Relic buyers also have a **variable-price variant**, with payment depending on the submitted relic's relevant quality/match, alongside fixed-price qualified orders. This interpretation of "based on that" uses the existing relic properties; it does not invent a separate contest, random auction or relic loan. Exact scoring/price formula remains a balance detail. Preserve permanent transfer and keep-versus-sell choice.

Engine determines evaluation and payment; AI writes presentation. As a presentation/implementation detail, show the basis/range for variable personnel rewards and quote the actual relic payout for the selected item before transfer. Reward evaluation must be stable when reopening or switching selection, not a free reroll. Competition outcome/scoring and exact prize tiers remain to be designed; no assumed betting, injury, multiple-round tournament or entry fee.

## Consequences

Six high-level types remain: goods orders, mercenary hire, captive hire, captive buyer, relic buyer, forging commission. Relic buyers/gear-material commissions D-0376, hosting/sponsored expedition/paid burden rejections, and factions after v5 all remain. Curate D-0375/D-0368 and living spec/TODO/NOW. No new research, code, prompt, model calls, tests or simulations required for this correction. Next is selected request variant detail as needed, events separately, main UI afterward.
