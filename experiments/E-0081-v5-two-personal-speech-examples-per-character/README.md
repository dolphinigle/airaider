---
id: E-0081
title: v5 two personal speech examples per character
date: 2026-11-05
status: done
type: lab
question: Do two distinct personal speech examples survive generation validation, storage, run input and both UI displays while old single samples remain usable?
verdict: Two distinct personal remarks now survive generation/storage/run input and both UI renderers; old single samples stay compatible, with no extra call.
decisions: [D-0361]
commit: 51fa0132
---

## Question

Designer correction, verbatim:

> didnt i asked you to give 2 examples

> for each character

Two means two personal voice samples per character, in addition to the two shared dialogue style demonstrations. Fix the field across generation, storage, the run request and full merc details. Cross-check E-0080's data-flow omission and E-0075's fixed-catchphrase failure: samples should be distinct, brief utterances, used for fresh situation-specific speech. No extra calls or duplicate-sample migration.

## Setup

Start 51fa0132. Full recruit and run prompt renders/audit; focused AI/dialogue tests and typecheck/build. Preserve old singular-field saves/queued replies without inventing a second sample; new generation writes two. No model/API calls, no playtest save edits or servers. Actual data-flow renderer checks the pair and legacy fallback.

## Result

The recruit schema requests two different short speechExamples; field checks accept only a valid distinct pair. Both persist on the character and flow through the same run request. Shared voiceExamples returns a new pair or the legacy single line, used consistently by engine, full GUI profile and CLI profile. A missing/invalid pair preserves existing data; no duplicate is invented.

render.mts asserts pair storage, run-request input and unchanged RNG, plus old singular compatibility; full recruit/party prompts saved and independently field-audited. The reader distinguished per-character examples from the two global style demonstrations with no blocker. CLI rendered all runtime call kinds; only changed recruit/run fixtures retained. Typecheck, 30 existing AI/dialogue tests (including pair/duplicate/count checks) and production build pass. No additional live generation, API calls, game saves or servers.

Old one-example characters remain readable until a normal profile generation supplies two; this is not a claim of automatic backfill. No new live-model quality conclusion.

## Verdict

D-0361 is implemented across the full personal-example data path, in the existing two artifact calls rather than another generation pass. Older saves remain compatible; new profiles require two.

## Next

Continue playtesting; D-0357 discovery continuity remains separate. Do not reinterpret the two shared prompt demonstrations as the personal sample count.
