---
id: D-1159
title: Dialogue shows the merc's face, its expression the AI's; a merc does not recite its ties
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's ask (D-1103 point 646); the build is Claude's
supersedes: []
amends: [D-1155, D-0627, D-0599, D-1123]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, verbatim (D-1103 point 646): "dialogues, e.g., in front page,s hould use merc face. ai should be asked what expression too". Every merc has four face portraits (`img/units/<key>-face[-happy|-serious|-shocked].webp`, web/look.ts `Mood`). D-1155 had drawn the Paper's headline comments as the merc's small sprite with a speech bubble. The week report's talk already showed a big face with its line, and its AI call already picked the face (D-0627: `face`, an enum of the four, with the rule `TALK_MOOD` when it gives none). The quest-run calls (D-0358, D-0599, D-1075) wrote bubbles and end lines with no face.

## Decision

**Faces for dialogue in a panel.** A merc's quoted line shown in a panel, outside the quest stage, is that merc's face portrait at the line's expression, with the line in a speech bubble beside it. The line stays text.
- **The Paper's headline comments** (the only merc quotes the Paper prints) draw the 64 px face, not the sprite. These comments are engine templates, and no AI call writes them (events/post.ts). So the face follows the item: good news is happy, bad news serious. A merc who has left keeps the plain quote.
- **The week report's talk** is unchanged: it already does this (D-0590, D-0627).
- **The homecoming card** shows the AI's face for its end line when the AI wrote that line. Otherwise its rule picks the face, as before (hurt shocked, MVP or level-up happy, a win neutral, a loss serious).
- **The stage keeps its sprites.** The moment-of-the-week scene keeps the sprites the designer asked for (D-1103 point 616), and the quest run's bubbles stay over the sprites.

**The AI picks the expression.** Every AI call that writes a merc's spoken line asks for its face with it. The field is `face`, the same name the report call has used since D-0627. Its value is an enum of neutral, happy, serious or shocked (prompts/common.ts `FACES`), and it comes after the line's text.
- **The quest-run calls** (the before call and the departure call) ask for it on every bubble (`before`, `after`, `intro`) and on each merc's `reward.<id>.end` line.
- **The prompt** gains one sentence in the shared voice line: "face: the face they make saying it." That is 7 words per call, and the cheap-model rule asks for short prompts (D-0278).
- **Where it is kept.** The engine stores the face on the line: `SpeechLine.face` and `RewardComment.face`. The stage does not show it yet; it is kept for later.
- **The end line's face** reaches the homecoming card (`HomeCard.face`, read through `rewardFace`) only while the AI's end line is the one shown. A stock line never takes the AI's face.
- **A face outside the four, or none,** leaves the line standing with no face, and that does not count as a bad field. The screen's rule picks the face (the report's `TALK_MOOD`, the homecoming rule), or neutral.
- **The moment call is unchanged.** Its line is narration with no speaker ("Bryn burned the stew again, and Tomas ate it anyway"), so there is no face to ask for.
- **No call was added.**

**A merc does not recite its ties** (D-1103 point 651). The designer, verbatim: "very werid bug i think in end of week. mercs saying things like "vegetables are gone, and i'm maelor's friend"????"
- **The cause.** The week report's call gave each speaker "To the others: friend of Maelor Vane." as a sentence of its own (D-1123). The cheap model stitched that fact into the remark.
- **The report now gives a speaker's tie only to a speaker its subject names** ("saw Maelor Vane leave the company"). A shared subject such as a shortage is not enough. When it is given, the tie is background after the subject: "n1: Pell Fallow (plain), who saw Maelor Vane leave the company. Background: friend of Maelor Vane."
- **The quest-run calls** word a squadmate's tie the same way ("Background: good friend of Yuki Zhao.", in place of "Dmitri Horvat to the squad: ..."). The run's steps are shared by the whole squad, so the tie stays on every run call.
- **One sentence explains it.** Both calls carry this sentence, only when some merc has a tie: "Background is who a merc is to another; it only shapes how they speak of that merc." It is prompts/common.ts `TIES`, 17 words. The zero-context reader's check reworded it: "a line mentions it only if it bears on the line's subject" (the first wording) invited a literal model to name the tie ("my friend Taeyang came back hurt"); "shapes how they speak of" reads as care, teasing or a first name, never the tie said aloud. A second zero-context reader, on the report and squad-after prompts with ties, read the reworded sentence as tone only: the tie is never said ("I would never write "my friend Taeyang""), and a speaker with no Background, or one on another subject, never brings it up.
- **The moment call is unchanged.** Its "To the other:" tie is about the very pair whose moment the line tells, and the line is narration, not a remark.

## Consequences

`test/dialogue-faces.test.ts` checks four things:
- every run-call schema (the before, after and intro bubbles, and each end line) and the report schema carry the four-face enum;
- a good face lands on the bubble, the intro and the end line;
- an unknown face keeps the line with no face;
- the homecoming card takes the AI's face only with the AI's line;
- a report whose subjects name no tied merc carries no ties, even when two speakers share one subject (a shortage);
- a subject that names the friend carries the tie as background, with the one sentence;
- the run call words a tie as background and, with no tie, drops the sentence.

`test/gui/moment.mjs` now checks that each Paper comment is the face portrait at the item's face, and that its image loaded. The new `test/gui/faces.mjs` (its save from `faces-save.ts`) checks that the report's talk rows show each face at its line's AI face.

The zero-context reader parsed `face` correctly in all four rendered run prompts: the solo and squad versions of the before and departure calls. It read `face` as the expression, with values from the enum, and read the reward key as the speaker. Its open points are older than this change: who "actor" is in a check's line, "by first name", and when to write two bubbles. It also noted that the examples show no faces, so the choice is its own judgment, which is what is wanted.

Run on 2026-11-28: tsc 0; the full suite passed (112 files, 1202 tests). Both GUI checks passed on port 5199 with the AI off:
- **moment.mjs** (seed-7 week-14 save): the three headline comments show as 64 px faces, two happy and Market Closed's serious.
- **faces.mjs** (seed-7 week-3 report): the AI's shocked and serious faces, and the third speaker's rule face (a shortage: serious).

Not changed: the recruit call's greeting and card lines. These are stock voice lines that the merc card and the met panel show at the neutral face. Asking a face for each would grow the largest prompt for little gain.
