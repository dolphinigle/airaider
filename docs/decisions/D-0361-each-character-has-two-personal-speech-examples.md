---
id: D-0361
title: Each character has two personal speech examples
status: accepted
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0081]
sources: []
---

## Context

Designer corrects the count, verbatim:

> didnt i asked you to give 2 examples

> for each character

The two shared dialogue style demonstrations do not replace personal examples. The previous implementation stored one speechExample per character; new generation needs two.

## Decision

Generate two distinct short voice remarks per character in speechExamples, within the existing recruit call. Keep the one-short-utterance/interjection and twelve-word limit for each. Store both and pass both with Persona, personality traits and speech guidance into the existing run call. Full GUI/CLI merc details display both. The two shared before/after style demonstrations remain separate.

Refine D-0358/D-0360's personal-example cardinality without changing cadence, actor/outcome attribution or call count. Preserve old singular speechExample saves/queued replies as a compatibility fallback. Do not fabricate a duplicate second example or spend calls solely to backfill old profiles.

## Consequences

New generated profiles have a validated distinct pair. A bad pair retains prior valid profile data. Older characters may still have one saved example until their text is regenerated normally; they remain playable. No extra AI call or forced rewrite, no gameplay RNG change. E-0081 checks generation/storage/run data flow and both display paths.
