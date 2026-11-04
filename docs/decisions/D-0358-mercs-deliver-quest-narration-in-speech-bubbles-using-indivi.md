---
id: D-0358
title: Mercs deliver quest narration in speech bubbles using individual speech patterns
status: accepted
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0074, E-0075, E-0076, E-0077, E-0078]
sources: []
---

## Context

Designer requests, verbatim:

> ALSO i think for quest texts and stuffs, instead of in log saying things like "sekeleotns appear!", have one of the participating mercs say something in their dialogues. SO in addition to the previous PERSONA and BIO, andd onemore thing, their "speech quirk / pattern, if any" and example sentence they might say. show me the example results first. THEN change those things with these small dialogues instead, since nobody reads logs

> the dilaogues can be speech bubbles above them

## Sample direction — review before implementation

Generate examples of optional distinctive speech patterns plus a sample sentence alongside Persona/Bio. Use participating mercs’ voices to carry quest events through short dialogue, presented as speech bubbles above the actual speakers. Character speech is an individual phrasing pattern, rather than another trait list or a mandatory catchphrase/gimmick.

Show actual generated profiles and brief quest exchanges first. Runtime data, prompts and GUI remain unchanged until the designer reviews the examples. Later implementation should carry meaningful quest/discovery context, respecting the unresolved ticket feedback in D-0357.

## E-0074 samples — awaiting designer review

Three example-free profile calls and one speaker-attributed dialogue call are in E-0074 samples/preview.md. Isolde has no distinctive speech pattern; Lior has metaphor tendencies; Umber’s fixed “for now” tag feels forced in the dialogue. All events are intelligible, but some lines remain too expository. No runtime changes. The dialogue uses an authored causal quest brief, richer than the current run-call context; do not assume a prompt-only swap will preserve it.

## Designer review — examples rejected; checkpoint before research

> those are cheesy though? pls look at live the hero or nikke for inspirations. but ready for /compact first.

E-0074’s speech/dialogue examples are rejected as cheesy. Keep the requested feature direction (optional speech pattern/example alongside Persona/Bio, short participating-merc dialogue, bubbles above speakers), but do not implement the rejected writing. After compaction, study actual Live A Hero and NIKKE dialogue for inspiration, using the earlier E-0048 archetype work as context rather than treating its census as dialogue evidence. Then return with a small set of new examples for review. No research or new model calls before this compaction checkpoint.

## E-0075 reference study and target proposal — awaiting review

Designer resumed with:

> compacted. continue.

Focused Live A Hero/NIKKE study is saved in docs/reference/lah-nikke-dialogue.md with source provenance. Two short example-free Luna candidates still produced forced imagery and pay/boots jokes; neither is recommended. E-0075 samples/proposal.md contains separately labelled **authored**, unapproved profile fixtures and three target exchanges. This is a writing proposal, not generated recruit results or shipped dialogue. Review these before further prompt tuning. Optional voice fields, speaker bubbles in GUI/CLI, and D-0357 discovery continuity remain unimplemented.

## Accepted writing target; next prompt trial

Designer review, verbatim:

> yea thats excellent. little banter before the encounters. if solo then just one sentence from the person. put two examples, try agn? very close tho

E-0075's authored samples are the accepted writing target. Use a little banter before encounters for parties; a solo merc says exactly one sentence. Put two approved exchanges in the prompt and test again (E-0076) before runtime implementation. This explicit example request applies to the dialogue prompt; D-0357 ticket instructions are still unresolved. The broader implementation remains pending the generated-sample read.

## Sentence-length refinement

> one sentence max per dialogue it hink, two is way too long

Initial interpretation was one sentence per bubble with 2–3 pre-encounter bubbles. The following steering replaces the combat timing before any new model call or implementation.

## Latest timing/cadence steering — authored shape first

> for combat fights, two setnences max, should be short ones since theyrebasically on it. For skill checks, best is like a pre-skillcheck soomeone says something, then a dialogue after the skill check

> for combat: one sentence before fight, then one/two after fight

> and dont make them appear on every single one, let engine choose but always include last one maybe? pls experiment and see which one best. dont use luna first, first you get the shape/dialgoue right first yourself

Combat: one short sentence before, one/two after. Skill checks: setup before and outcome-aware dialogue after. A bubble stays at most one short sentence; party can distribute the after-lines between speakers. Solo remains one sentence per moment. Engine chooses a sparse set of encounters, with the final encounter guaranteed in the proposed cadence. E-0077 compares selection policies and authored samples only; no Luna calls. Cadence details and authored before/after targets await review. This supersedes multi-bubble pre-fight banter. Runtime unchanged.

## Acceptance and brief reactions

> sound good. do allow things like Ouch! etc too.

The E-0077 authored before/after shape, cadence recommendation and samples are accepted. Short interjections and reactions are valid bubbles; a grammatical full sentence is not required. E-0078 can now trial the agreed target with Luna. Earlier trial outputs remain evidence only.

## Decision — current rules

- Merc speech is shown above its actual speaker in GUI and attributed in CLI. Add optional speech-pattern guidance and an example remark alongside Persona/Bio; ordinary speech is valid.
- Each bubble is one short sentence or interjection. Combat: one before, one/two after; checks: one setup line, then one/two result reactions. Solo: one before and one after.
- Select `ceil(nodeCount / 2)` encounters (2/3/3 at current easy/medium/hard lengths), always including the final encounter when reached. Engine chooses the other slots. A selected encounter keeps setup and result paired. Selection is presentation-only and must not change gameplay RNG/results.
- Outcome and check performer remain engine-owned; show only the actual result branch.
- Use two approved before/after style examples in a short prompt. One call per artifact; independent field fallbacks, no runtime rewrite/re-roll passes.
- D-0357 discovery/reveal continuity remains separate unresolved work.

## Consequences

These are accepted design/writing rules, not a claim that runtime implementation is finished. Prompt conformance, profile fields and GUI/CLI delivery still need implementation/verification; E-0078 is the first model trial of this exact shape. Existing saves retain their current text until the compatible implementation lands.
