---
id: E-0078
title: v5 approved before-after dialogue with brief reactions
date: 2026-11-05
status: done
type: lab
question: Can Luna follow the approved combat/check before-and-after shape while allowing brief interjections?
verdict: Brief reactions are valid; schema trial fixes utterance count in twelve bubbles, while generated voice/punctuation remain uneven.
decisions: [D-0358]
commit: fe9dd895
---

## Question

Designer approved E-0077's authored shape, cadence and samples, verbatim:

> sound good. do allow things like Ouch! etc too.

The authored-first prerequisite is met. Brief reactions/interjections are valid bubbles; sentence limits are about brevity, not complete grammatical sentences. Cross-check E-0076's long tactical reporting and E-0077's accepted one-before/result-after, sparse selection, solo-one-line rules. Keep the two approved before/after style examples. This small trial evaluates shape/voice, not cadence (already counted in E-0077).

## Setup

Starting commit fe9dd895. Two Codex Luna subscription artifacts, one party and one solo, each with a combat before/win and Crafting before/pass/nonterminal-fail branch. Fixed authored profiles and scenes; no recruit-generation test or game playthrough. Full party/solo prompts rendered and independently field-audited before generation/evaluation. One call per artifact/candidate, output reuse on recheck, no API key/re-roll/AI rewrite gates. No game saves, servers or runtime changes.

## Result

[Unedited results](samples/preview.md). Three calls total: initial party, new-schema party, new-schema solo; 23,565 reported input / 456 output tokens including CLI overhead. No initial solo call after initial party failed. No API key or runtime changes.

Initial party: 7/8 bubbles violate the one-utterance cap. Single-utterance schema: 12/12 party/solo bubbles pass sentence/word limits, allowed speakers, before/after counts and check-performer-first. Interjection/fragment pattern probes pass, including Ouch!; two punctuated utterances fail the probe. Checks report violations without discarding replies. Both full schema candidates were independently audited before their live evaluation.

Conformance is not quality: strict outputs contain Good.. / There.... and stiff or expository lines. The output pattern is a small trial, not a production recommendation or a complete sentence recognizer. E-0077's authored level remains the accepted target; none of these model results is automatically approved by the new user ruling.

## Verdict

The accepted maximum permits short interjections and fragments, not only grammatical full sentences. Punctuation-shape constraints improved length compliance in this small trial, but did not establish voice quality and produced awkward punctuation. Keep runtime unchanged until the agreed writing level is reached; do not add a runtime rewrite/re-roll pipeline.

## Next

D-0358 shape/cadence/interjections are accepted. The remaining work is prompt voice quality, real engine run-context/performer/outcome integration, optional profile speech fields and GUI/CLI bubbles, then actual CLI/GUI playtesting. D-0357 discovery continuity is still unresolved. No cadence or interjection approval needs asking again.

## Initial response / adaptive follow-up

The first party call broke the one-utterance rule in 7 of 8 bubbles despite short word counts; the initial assertion stopped before any solo generation. Its unedited reply/prompt are retained as initial. A second schema candidate adds a punctuation pattern enforcing a single utterance, while allowing brief interjections. Prompt wording, cast and scenes stay fixed, so this tests structural conformance without another prose rule or a runtime rewrite pass. The strict party/solo prompts are rendered and re-audited before new calls. Lab reports all violations rather than discarding partial outputs.
