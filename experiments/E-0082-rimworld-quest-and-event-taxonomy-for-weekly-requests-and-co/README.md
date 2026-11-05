---
id: E-0082
title: RimWorld quest and event taxonomy for weekly requests and conditions
date: 2026-11-05
status: done
type: research
question: "Which unmodded RimWorld quest and event types can inform one-week optional requests and good or bad weekly conditions?"
verdict: "Public catalogue saved across Core and five DLCs; lending, hosting, commissions and paid burdens suggest distinct weekly resource commitments, not a second combat loop."
decisions: [D-0371]
commit: 92de19ea
---

## Question

The designer wants a reusable list of all RimWorld quest/event types, then a revised airaider proposal: separate weekly requests (goods, mercenary/captive services, captive buyers), mixed rewards, instant versus one-week fulfillment, integrated with the big weekly quest; independent positive/negative events. Research must identify base/DLC coverage and documentation gaps rather than promise a source-code-complete catalogue from partial wiki pages.

## Setup

Read public official Ludeon/Steam material for quest/event principles and DLC features, then current community wiki indexes and detailed DLC/category pages for the catalogue. Save source links, access date, scope and coverage caveats in docs/reference/rimworld-quests-events.md; keep game facts distinct from proposed adaptations. No game executable, mods, model calls, AI spend, benchmarks or UI work. Research plan opened before browsing.

Findings cross-check: E-0002 roster-dependent choices; E-0013 expiry fun remains open; E-0028 useful rewards; E-0013/14 sink failures; E-0044 all-purpose gold risk. Accepted D-0291 emphasizes growth rather than outside-threat escalation; the new request explicitly allows bad events, not automatic approval for base raids or permanent disasters.

## Result

Saved [RimWorld quests and events](../../docs/reference/rimworld-quests-events.md), a roughly 2,100-word reusable catalogue with source links and access date. Covers named Core/Royalty/Ideology/Biotech/Anomaly/Odyssey quest families, subtypes, progression sites and endings. Event coverage audits the public tables: 42 storyteller rows, 46 incidental summary rows, 13 world rows, 34 Anomaly rows and 11 Odyssey rows (146 source rows, with overlap), plus incidental Disturbing Vision, diseases, condition-causer variants and legacy/scenario distinctions. These are source-category counts, not 146 unique mechanics.

Public indexes explicitly have gaps (Biotech/Anomaly/Odyssey quests, Ideology events); the document marks these and does not claim an installed-game/internal-ID enumeration. Current version context was checked: official October2026 announcement presents 1.7 as an unstable engine migration; catalogue concerns documented 1.6-era content. No installed assets audited.

Official primary sources read: Royalty/Ideology/Biotech product descriptions, Odyssey quest preview, Anomaly announcement, and the 1.7 announcement via official index/developer-posted Reddit text where direct fetch returned403. Community wiki supplied systematic names/tables and mechanics cross-checks. Mod content and unrelated search results excluded. collect.py preserves a reproducible public heading/table fetch into ignored raw/. No copyrighted quest prose copied into the curated reference.

Useful patterns: selling requested stock; lending people; hosting guests/prisoners; commissioning skilled work; accepting an explicit paid burden. Hosting is the best distinct extra candidate because it makes spare capacity valuable. Service variants can exercise more skills without separate minigames. Events include opportunities and temporary adverse conditions rather than only bonus payouts. These are proposals, not measured fun or balance results.

## Verdict

Research requirement fulfilled at the documented public-type level, with source completeness limitations explicit. Rewrite D-0368 around the designer's one-week request rules, mixed rewards and good/bad events. Propose core types first, hosting and commissions as additions for review; retain burdens/betrayals in the reference rather than silently expanding implementation scope. Main UI mock follows the designer's read.

No game code, mock, prompt edits, models, paid API, tests or simulations. Findings E-0082 records the reusable design observation. D-0371 records the designer's accepted constraints; D-0368 remains proposed.
