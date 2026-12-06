---
id: E-0465
title: Thralls in the week report: Haiku stand-in lines and cold reads
date: 2026-12-06
status: done
type: lab
question: Does the week report's call, with a thrall speaker named as one and its disposition in the tone, read clearly cold and give lines that fit the disposition on a cheap model?
verdict: Yes. Two cold reads (the second clean on the thrall line); Haiku's thrall lines change with the disposition; the GUI shows the thrall's comment and edits its disposition.
decisions: [D-1103]
commit: 518764252
---

## Question

D-1103 points 1140 and 1141: thralls comment at the end of the week, the AI is told they are thralls, and a thrall's disposition (the thrall table's temperament) goes to the AI for flavor. Does the speaker line read clearly to a zero-context reader, and does a cheap model's line follow the disposition?

## Setup

- Prompt: `v5/test/prompts/report-thrall.txt` (`npm run -s cli -- prompts`; a sample thrall at the Farm, Defiant). User message 144 words (the report prompt's speaker line gains ", a thrall" and the disposition in its tone brackets; no new instruction line).
- Cold reads: a fresh Opus agent with the full rendered prompt, asked for its reply and what each field means.
- Haiku stand-in (never OpenAI): `run.mts` (from v5/: `npx tsx ../experiments/E-0465-*/run.mts`): seed 6, its last merc made a thrall who levelled up, one call per disposition (Defiant, Docile, Cheerful survivor, Captured noble). Output in `raw/run.txt`.
- GUI: `gui-save.ts` writes a seed 7 game at its week 3 report with a Docile thrall speaking; `gui.mjs` on a scratch Vite (port 5198, /ai/ aborted, AI off) checks in code that the thrall's comment shows and that its card's Disposition pencil changes it to Defiant; the crops (`raw/g0*.png`) read by Haiku.

## Result

Cold read 1 (speaker line "Plancina Latinius, a defiant thrall (plain), who worked at the Farm."): the reader took her as a captive or slave doing farm work, but read "defiant" and "(plain)" as two things and had to guess whether the line should show the defiance. Fix: the disposition goes in the tone brackets, no second tone: "Plancina Latinius, a thrall (defiant), who worked at the Farm."

Cold read 2: clean on the thrall: "a thrall, an unfree captive ... the words in brackets: the voice of the line ... defiant pushes back", reply "Your fields, not mine. I'll not bow." Its other notes are the report prompt's own (no defiant face; "won the job"), not this change.

Haiku (n1 the thrall, who levelled up):
- Defiant: "I levelled up. Try stopping me." (serious)
- Docile: "I levelled up, Captain. As you wish." (neutral)
- Cheerful survivor: "I levelled up! Still alive, too." (happy)
- Captured noble: "Each level brings me closer to freedom." (happy)

GUI: the thrall's comment shows with its face and line in the report (Needs section); the card shows "Disposition: Docile", the pencil's pick changes it to "Disposition: Defiant" (code check and Haiku transcription).

## Verdict

The thrall speaks in plain, fitting lines, told apart by its disposition; no new prompt line was needed. Built as D-1103 points 1140, 1141.
