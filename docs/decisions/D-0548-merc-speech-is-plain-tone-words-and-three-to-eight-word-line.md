---
id: D-0548
title: Merc speech is plain tone words and three-to-eight-word lines; bubbles may answer and name each other; persona is the want or fear under the traits with a flaw; rare dealt quirks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-12
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0343 (the persona instruction and samples), relaxes E-0077's one-sentence check, swaps the E-0075/E-0077 quip pair
amends: [D-0343]       # backfilled 2026-11-18 from the text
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

After the first round of E-0195 (2026-11-12):

> ok those are good. RARELY they should add speech quirks (engine triggered only), e.g., "likes to end with ,friend", "calls everyone with a nickname", etc. ensure the persona isnt all the "likable" types, some like braggart, etc are also available on the table. rest is good. pls do the fix so the tone is closer to these

> the "temper" should already be supplied by the traits right?

> ok cruel is there good. try fable writing for a "bad personality" merc

And, on Fable's bad-personality samples (2026-11-12):

> "lies when it pays and works only for coin" level of persona is bad. can you look for say persona characters "personas"? i think thats a "corollary" of his persona should be.

And, on E-0195 round 4's personas (2026-11-12):

> everyone keeps getting "a. Fears xxx"?

Fable (persona-fable-3): in round 4 the second sentence is a fear or worry on about 16 of 20 cards, because all three samples end on one and the line asked for "what they want, fear or think" "with a small worry"; the worry also softened harsh mercs ("Dreads that her courage is just another way of being cruel").

Fable's persona research (persona-fable: Bishop in NWN2, Astarion and Lae'zel in BG3, Morrigan and Sten in DA:O, the Leper in Darkest Dungeon, Dwarf Fortress, Disco Elysium, Wildermyth; RimWorld's trait text as the counter-example): loved personas state one belief, want or fear plainly, often with one thing that pulls against it, and leave the behaviour to show in play; a list of habits repeats the trait chips.

Fable's addendum (dialogue-voice-fable-4): the traits already reach the persona, negative ends included (11 of the 24 personality traits; Proud is the braggart, Proud with Gregarious the loud one); personas read likable because every persona sample was likable and the old line asked for character beyond the traits. So no temper table and no new trait.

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
8. **Persona is who they are underneath** (replacing item 5's persona line and samples, and the addendum's "state the attitude their listed traits give them", which produced behaviour lists): "persona: who they are underneath: the belief, want or fear their listed traits come from, then one thing that pulls against it. One or two plain sentences. An unpleasant belief stays unpleasant." **Round 3 (the coordinator's read of E-0195's sheet: every persona opened with "Believes" and ended on a redeeming "Still … / yet …" clause that softened the Cruel, Greedy and Craven mercs, against "an unpleasant belief stays unpleasant"; and Sonnet ran past 140 characters on 5 of 20):** the line becomes "persona: who they are underneath: what they want or fear and the belief behind it, in one or two plain sentences starting with different words. Add a flaw that goes with it, not a kindness. An unpleasant belief stays unpleasant."; the third sample's second sentence carries a flaw ("Thinks good work speaks for itself. Has no patience for talkers."); the Persona check rises to `P.ai.personaChars` 180 (Bio and speech stay 140; the merc card already cuts the line to one with the whole text in its tip). To keep the recruit prompt under its 2200-character budget (D-0278) the sample header is shortened and the second Bio sample trimmed ("A border guide who led caravans and smugglers through the marshes for a price."). **Round 4 (Fable, persona-fable-2, after round 3 made every merc sour, copied "Wants … Believes …, so she …" 17 times and labelled "Flaw:"):** the persona line becomes `persona: two short sentences, under twenty-five words, starting "<opener>": what they want, fear or think inside, not what they do. Kind traits give a kind inner life with a small worry, harsh traits a harsh one, mixed traits a tug between them.`; the opener is dealt from `OPEN` (Wants, Fears, Loves, Hates, Sure, Needs, Thinks, Misses) by hash of the request's own ref, initial and atom (Claude's choice: Fable's `charCodeAt + atom.length` sketch spreads poorly; no new field, no gameplay rng); the limits line is "Bio and speech fit in a hundred forty characters." (the Persona check stays 180); the samples are one pleasant, one harsh, one mixed: "Persona (Kind, Diligent): Loves a full table and a job done right. Worries that she is too soft for this work.", "Persona (Cruel, Greedy): Sure that the strong are owed whatever they can take. Hates anyone who pities the weak.", "Persona (Craven, Kind): Fears pain more than anything, his own or anyone else's. Wishes he were braver." E-0195 round 4: 20/20 start with the dealt word and fit 180 characters on Haiku and Sonnet; harsh cards read harsh 10/17 on Haiku, 16/17 on Sonnet; the one sample fix tried was within noise and reverted. **Round 5 (Fable, persona-fable-3, on the designer's "everyone keeps getting "a. Fears xxx"?"):** the whole shape is dealt, not just the first word: `SHAPES` holds twelve pairs of openers, three of them single (one sentence): Wants/Thinks, Sure/Once, Loves/Distrusts, Misses/Wants, Thinks/Proud of, Hates/Treasures, Needs/Never forgave, Proud of/Fears, Trusts/Lost, Wants, Sure, Loves (one pair in twelve is a fear); `personaShape` picks one by the same hash (ref, initial, atom), replacing `OPEN`/`personaOpener`. The line is `persona: <shape>: who they are inside, not their habits. Kind traits give a kind inner life, harsh traits a harsh one that stays harsh, mixed traits a tug between them.`, the shape being `two short sentences, under twenty-five words, the first starting "A", the second "B"` or `one short sentence, under fifteen words, starting "A"`; "with a small worry" and "want, fear or think" are gone. The samples are one sentence, a past event, a belief: "Persona (Kind, Diligent): Loves a full table and a job done right.", "Persona (Cruel, Greedy): Sure that the strong are owed whatever they can take. Once sold a partner for a horse and never looked back.", "Persona (Brave, Greedy): Wants the hardest fight and the biggest share. Thinks most people give up too early." E-0195 round 5: the dealt shape followed on 20/20 (Haiku) and 19/20 (Sonnet), a fear in the second sentence 1 of 20 on each (the dealt Proud of/Fears card), all within 180 characters; Haiku still has one harsh-only card regret its trait (Craven), Sonnet none; the one wording fix tried did not help and was reverted. Speech gives "two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting" or "formal, polite""; the samples carry their traits: "Persona (Greedy, Deceitful): Wants enough coin never to need anyone again. Trusts a deal only while she is winning it.", "Persona (Proud, Gregarious): Needs to be the best in the room and to be seen at it. Fears being forgotten.", "Persona (Calm, Diligent): Thinks good work speaks for itself. Wants a quiet life more than praise."
9. **Rare speech quirks, engine-dealt:** `P.ai.quirkChance` 0.1 of recruits get one of the twelve `QUIRKS` (engine/text/atoms.ts: `often ends a line with ", friend"`, `calls everyone "boss"`, `speaks of themselves by their own name`, …), hashed from the seed and the merc id (no gameplay rng), on `RecruitReq.quirk` (no merc field). The recruit prompt shows `Speech quirk: …` and asks that exactly one example shows it, the other plain (E-0195's one fix round; Fable's wording "One of them shows the quirk" gave both on 2 of 6); the reply stores `speech` as the tone words, a semicolon and the quirk. The run prompt: a speech that ends with a quirk after a semicolon means that merc uses it "in only one bubble of the whole quest, rewards included; all their other bubbles are plain" (the fix round's wording). Round 3: the models still overused a quirk they were shown (E-0195), so the run request gates it like the report: `quirkSpeech` keeps the quirk in the speech sent to the run call on one quest in `quirkEvery` (hash of seed, quest and merc), the tone words alone otherwise. The report keeps the quirk in the bracket on one week in `P.ai.quirkEvery` (3, by hash of seed, week and merc), the tone words alone otherwise, and the report prompt says a quirk in the bracket is used in that line. Validation is unchanged (every quirk fits the cap and holds no digit).
10. A bubble may hold another merc's first name (the check never banned names; a test now pins it). A line may name a merc who died that run; accepted for the prototype.

No new field, call, schema or check. Old saves keep their stored persona, speech and examples (D-0498: no migration).

## Consequences

- design/ui-ai.md (quest dialogue, the report bubbles row) and design/mercs.md (Persona and speech) describe plain tone words and the new limits.
- With the AI off nothing moves: the stock lines and every engine number are unchanged.
- If mercs still perform their persona after this, the next lever (Fable) is dropping persona from the run input, keeping speech, examples and traits.
- E-0195 measured it on Haiku and Sonnet; the designer's fine/cheesy marks on its blind sheet decide whether it ships as is.
