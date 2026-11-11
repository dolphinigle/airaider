---
id: E-0195
title: Merc dialogue voice lab: plain tone prompts, old vs new on Haiku and Sonnet
date: 2026-11-12
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do D-0548's plain-tone prompts give short, plain, merc-toned lines that pass shortUtterance, fill speechExamples and answer each other, on Haiku and Sonnet, where the old prompts gave cheesy quips?
verdict: "New prompts: Haiku passes the automatic bar (157/157 lines pass, 20/20 examples, answers in 16 of 18 multi-speaker situations); Sonnet misses it by one 11-word line (156/157, 20/20, 16 of 18); old prompts 81% and 72% pass, examples 1 and 0 of 20. Lines 5.9 and 6.4 words against 8.8 and 9.4. The designer's fine/cheesy marks on sheet.md are pending."
decisions: [D-0548]             # decisions it led to or proposed, e.g. [D-0005]
commit: bacf52eb         # new prompts; old = b53f0fb1
---

## Question

The designer called the merc dialogue "very cheesy" and "the most jarring issue with the game right now" (quotes in D-0548), and saw speechExamples empty. D-0548 rewrites the recruit, report and run prompts toward plain tone words and three-to-eight-word lines, and relaxes the validation.

Automatic pass bar per model, fixed before running (not tuned after the designer's marks): every new line passes the new shortUtterance; speechExamples non-empty on at least 18 of 20 recruits; at least one multi-speaker situation shows an answer (a later line answering, teasing or naming an earlier speaker). Fable's design bar adds: at most 2 of 20 lines marked cheesy by the designer on the blind sheet. A failed bar allows at most one prompt fix round, then a report.

## Setup

- **Build:** new prompts at `bacf52eb` (branch `code/ai-voice`, D-0548 plus the designer's "can mention each other"); old prompts at main `b53f0fb1`, extracted with `git archive b53f0fb1 v5/src | tar -x -C <dir>`.
- **Run:** `OLD=<dir> v5/node_modules/.bin/tsx experiments/E-0195-…/lab.mts` (`--dry` renders the prompts only), then `tsx …/sheet.mts` for the blind sheet. Finished calls are cached in `raw/` (gitignored) and never re-rolled.
- **Models:** Haiku and Sonnet (medium effort) through `claude -p --json-schema` (`v5/src/ai/claude.ts`, the game's own transport; timeout raised to 180 s for the lab queue). No OpenAI.
- **Situations (hard-coded, `samples/situations.json`):** 20 recruits = the three starters of seeds 101-107 (first 20, ids r01-r20); 10 report calls of 2-3 speakers from them (win, loss, hard fight, injury, level-up, quiet, retreat, hungry, level-up with a win, injury with quiet); 10 quest runs from seeds 201-210 (board quest by index, parties of 1-3, 8 of 10 multi-speaker). Each version's report and run calls use that version's own recruit cards (name, persona, speech, examples), so the new run calls test the new cards.
- **n:** 160 calls (20 recruit + 10 report + 10 run, x old/new, x 2 models), single-shot, 0 transport errors.
- **Measures:** every line through the NEW `shortUtterance`; speechExamples kept by each version's own check and by the new one; word counts; a later line naming another speaker (automatic); an answer (a later line responding to an earlier one) counted by hand from `samples/lines.json`.
- **Prompt check:** a zero-context Opus reader explained every field of the rendered recruit, report and run prompts (`v5/test/prompts/*.txt`); notes below.

## Result

| | Haiku old | Haiku new | Sonnet old | Sonnet new |
|---|---|---|---|---|
| lines pass new shortUtterance | 127/157 (81%) | **157/157** | 113/157 (72%) | **156/157** |
| words per line, mean / median / max | 8.8 / 8 / 19 | 5.9 / 6 / 8 | 9.4 / 9 / 19 | 6.4 / 6 / 11 |
| speechExamples non-empty, own check | 1/20 | **20/20** | 0/20 | **20/20** |
| (old examples through the new check) | 18/20 | | 18/20 | |
| example words, mean | 9.5 | 5.6 | 9.8 | 5.8 |
| multi-speaker situations with an answer (by hand) | | **16/18** | | **16/18** |
| ... a later line names another merc | 2 | 8 | 4 | 12 |

- **Why the examples were empty:** the old check failed the pair when either example had two sentences or ran past twelve words; the old prompt's examples average 9.5 to 9.8 words and usually hold two clauses. Under the new check the very same old examples would have filled 18 of 20.
- **The one failing new line** (Sonnet, run-s202 n3 before): "Three of them at the ford! Surely we could go around?", 11 words against the 10-word cap (the prompt asks 3-8). In play the engine keeps that bubble's stock line. It also says "Three": the run prompt carries no number rule (the other prompts' system line has one); this was so before D-0548 too.
- **No prompt fix round.** One line in 157 over the cap is a near miss the validator already handles; a rule against it would add words to a cheap-model prompt (D-0278) and re-rolling 80 calls to confirm would be tuning on noise. Reported as a miss, not fixed.
- **Answers:** both models answer in 8 of 10 reports and all 8 multi-speaker runs (16 of 18). Haiku: "Sunken chapel nearly killed me." / "Still here. Barely. Like you."; "He's down. Stop staring, Elka." / "Not staring. Checking he stays down."; reward "Hagur, you owe me a drink." Sonnet: "Ford's clear. Nobody drowned. Mostly." / "Mostly. Bury the rest. Then drink."; "Best week yet! I'm ready to get stronger!" / "Stronger? Bring me iron first, Lunaris."; "Get up, Warlord. Oh, you can't." Haiku names other mercs only in runs (0 of 10 reports), Sonnet in both.
- **Old report lines** (the designer's complaint, reproduced): "I'm the poisoner, and that chapel still managed to poison me."; "Rats at the Ford snapped my arm like a dry stick, and I'm still sore about it."; "I sold salt to lords for years, and the ash woods still would not haggle." The old trade in `who` is the joke, as Fable diagnosed.
- **Rough edges in the new lines:** Haiku sometimes echoes the engine's `about` text ("Good week! I'm ready to grow stronger.", "Dull job. I'm ready to grow stronger."); Haiku wraps some report lines in quotes (now stripped by shortUtterance); a few lines recite foe names ("Mimic, Shape, Lurker. Watch what moves.").
- **Personas** read plain and trait-built, e.g. "Quiet and kind. Slow to act, but helps anyone who asks and never forgets a debt." Tone: "Slow, soft, few words"; Haiku sometimes restates a trait word ("Chaste, and has no interest in company").
- **Zero-context reader (prompts):** every field explained. Its notes on the changed lines: "plain" as a tone is not defined (it is the fallback for an empty speech); the gapped sentence "speech and speechExamples set their tone, persona and traits their attitude" can misread as a list; the report's "this one" sits beside the system's "no numbers in words". Left as specified.
- **The designer's sheet:** `sheet.md` (54 numbered lines: 40 new, 20 per model at most 2 a situation; 8 old lines hashed from those failing the new check, the long class the designer called cheesy; 6 stock lines; shuffled with no source, each with only its moment; then the 20 new personas, r01-r10 from Haiku and r11-r20 from Sonnet, with tone words and examples). `key.md` maps each number to its source and is not shown first. Line 34 of the sheet is the failing Sonnet line, left in for honesty. Data: `samples/results.json`, `lines.json`, `cards.json`, `situations.json`.

## Verdict

The automatic bar: **Haiku passes; Sonnet misses by one line** (an 11-word bubble the engine drops for its stock line). On both models the new prompts make the lines a third shorter, fill speechExamples on every recruit (old: 1 and 0 of 20) and get the mercs answering and naming each other. Whether the lines read fine rather than cheesy is the designer's call: Fable's bar is at most 2 of 20 cheesy per model on the sheet. D-0548 stands as built until those marks.

## Next

The designer marks `sheet.md`; Claude tallies against `key.md` per model and records it here. If mercs still perform their persona, Fable's next lever is dropping persona from the run input.
