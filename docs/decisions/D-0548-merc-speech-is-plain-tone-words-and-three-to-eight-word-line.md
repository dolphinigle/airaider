---
id: D-0548
title: Merc speech is plain tone words and three-to-eight-word lines; bubbles may answer and name each other
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-12
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0343 (the persona instruction and samples), relaxes E-0077's one-sentence check, swaps the E-0075/E-0077 quip pair
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0195]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, verbatim (2026-11-11):

> dialogues are very cheesy. for example: "Rats at the ford paid better than bone setting ever did, and the rats never once asked me to stop.". its hard to read, annoying. can you figure out a fix?

> the tone should depend on the merc right? dont mercs have tone / personality thing?

And (2026-11-12):

> the ai should be instructed for the mercenary 'speech bubbles' that they CAN interact with each other. also the tone is really cheesy, like before. ... i think the reason is because the persona/speech is also cheesy. also speech examples is empty? the examples are not great either? -- but yea we were fixing these right? this is the most jarring issue with the game right now, ai text quality. also did the prompts not instruct the ai what format the raw answer should be? how are you even parsing it?

> the quest-mid text or reward can mention each other too.

Fable's diagnosis (coordinator's scratchpad, dialogue-voice-fable 1 to 3): the report call carried no voice, only "name, race gender, once a bone setter" under a "tired soldiers, a little wry" group voice, so the old trade became the joke, and its bubbles were checked at 100 characters, not the word cap. The run call told the model to use the persona "for fresh in-world replies", so every bubble performed the persona hook. The recruit call asked for a "distinctive" persona and a speech habit "if distinctive; otherwise empty", and gave speechExamples no sample. speechExamples came out empty because one two-sentence remark failed the one-utterance check and dropped the pair.

Format and parsing: every call already sends a strict JSON schema (openai.ts `json_schema` strict, claude.ts `--json-schema`, codex.ts `--output-schema`); the reply is `JSON.parse`d and checked field by field in `checkReply`, a bad field keeping the engine's stock text. No format line is added (D-0278: an extra rule costs a cheap model attention).

## Decision

Fable's spec (dialogue-voice-fable-3), built as written; the designer left the fix to Claude ("can you figure out a fix?"), so `decided-by: claude`.

1. **Limits:** `P.ai.dialogueWords` 12 → 10, `dialogueChars` 100 → 60. The prompts ask three to eight words; ten keeps a near miss.
2. **shortUtterance** drops the second-utterance check ("Done. Pay me." and "Well… fine." pass; the word cap bounds length) and strips wrapping quotes as `line()` does. This **relaxes the E-0077 ruling** ("one sentence max"); the 10-word cap keeps its intent.
3. **speechExamples** keeps each valid example (deduped by lowercase, at most `P.ai.speechExamples`); the field fails only when none is valid.
4. **Report bubbles** go through `shortUtterance` (not `line(…, 100)`), and the report's `who` is the merc's name with their tone in brackets, `Brakka (blunt, few words)`, `plain` when speech is empty; race, gender and trade leave the input.
5. **Recruit prompt:** persona is "how they come across to the people around them, plain words built on their listed traits", with plain samples ("Quiet and steady. Keeps to herself and does the work." and two more). This **replaces D-0343's "distinctive hook"** instruction and samples on the designer's word ("the persona/speech is also cheesy"). speech is two or three plain tone words ("blunt, few words", "cheerful, chatty", "formal, polite"); speechExamples are plain everyday remarks in that tone, three to eight words, with three samples.
6. **Report prompt:** one plain remark, three to eight words, in the tone in brackets; the bubbles are read in order, so a later speaker may answer, tease or agree with an earlier one; samples "Hale (blunt): "We earned this one." Moss (cheerful): "Pay me first, Hale!" Edda (formal): "A quiet week, thank you.""
7. **Run prompt:** three to eight words a bubble; bubbles in one moment are read in order, a later speaker may answer, tease or agree with an earlier one, and mercs may name each other by first name; the reward comments say the same ("here too a later merc may answer, tease or name an earlier one"). Speech and speechExamples set the tone, persona and traits the attitude; every bubble is the plain thing that merc would say. **The quip pair from the approved target (E-0075, E-0077: "You actually thought that through? / You sound surprised.") is swapped** for the stock-toned pair "before Lior: Stay close, Isolde. / win Isolde: We earned this one, Lior. / Lior: Pay me first."; the reward sample becomes "Lior win: We earned this one. / Isolde win: Pay me first, Lior. / Lior loss: We were not ready. / Isolde loss: Next time, Lior."
8. A bubble may hold another merc's first name (the check never banned names; a test now pins it). A line may name a merc who died that run; accepted for the prototype.

No new field, call, schema or check. Old saves keep their stored persona, speech and examples (D-0498: no migration).

## Consequences

- design/ui-ai.md (quest dialogue, the report bubbles row) and design/mercs.md (Persona and speech) describe plain tone words and the new limits.
- With the AI off nothing moves: the stock lines and every engine number are unchanged.
- If mercs still perform their persona after this, the next lever (Fable) is dropping persona from the run input, keeping speech, examples and traits.
- E-0195 measured it on Haiku and Sonnet; the designer's fine/cheesy marks on its blind sheet decide whether it ships as is.
