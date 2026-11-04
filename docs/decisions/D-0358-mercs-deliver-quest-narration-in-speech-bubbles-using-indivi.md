---
id: D-0358
title: Mercs deliver quest narration in speech bubbles using individual speech patterns
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0074, E-0075, E-0076]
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
