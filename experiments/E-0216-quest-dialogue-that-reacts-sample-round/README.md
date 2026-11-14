---
id: E-0216
title: Quest dialogue that reacts: sample round
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the run's lines written from the foreseen facts (D-0599) react to what happened (who went down, who carried the fight, a failed check, the ending), in each merc's tone, on the Sonnet stand-in; and does the new greeting (D-0610) say the unit's name and a skill it has?
verdict: "Automatic bar passed: 12/12 run calls landed with no field rejected, every after-line speaks of its node's facts, the end lines follow the real ending (costly, failed, wiped, a death); 16/16 greetings hold the unit's name and, after one wording fix, name a skill it has. The pair of run calls costs about the old single call. Tone is the designer's read of sheet.md and greetings-r4.md (pending)."
decisions: [D-0599, D-0612, D-0610]
commit:                   # the code/quest-reacts commit
---

## Question

D-0599: the engine foresees the run at departure and a second call writes the lines after each node and the way home from the facts; D-0610: the greeting is a gacha-style self-introduction. The tone is the designer's; this round gives samples. Automatic bar, fixed before running: every field passes the engine's checks; every after-line is about something its node's facts say; the end lines fit the real ending; each greeting holds the unit's first name and a skill the unit has.

## Setup

- **Build:** branch `code/quest-reacts`, the game's own `runPrompt`, `recruitPrompt`, `checkReply`, `applyAiText` and run engine.
- **Run:** `v5/node_modules/.bin/tsx experiments/E-0216-…/lab.mts` (`--dry` finds the quests and prints the departure prompts). Answers cached in `raw/` (gitignored), single-shot, never re-rolled.
- **Model:** Sonnet (medium effort) through `claude -p --json-schema` (`v5/src/ai/claude.ts`), never OpenAI, never the game's proxy.
- **Quests (found by `lab.mts` from fixed seeds and shapes):** new games, the first card made for the squad size and 0 to 7 levels harder, until the foreseen run has the shape: a clean win (3 mercs), a costly win (a merc down in the boss fight), an injury early (3 mercs), a failed check that ends the quest (2 mercs; the card's checks set to end the quest on a fail), a lost quest (3 mercs, one already carrying three injuries, so going down kills them), a solo merc. The starters wear E-0215's Sonnet-written names, tone words, personas and card lines, so the voices are real.
- **Per quest:** the before call and the departure call, applied to the game and the run played; the sheet shows what the stage and the Reward screen say, with the AI-off stock line beside each. Main's single run call (`old-run-prompt.ts`, a copy of main's `ai/prompts/run.ts`) was run on the same quests for the cost comparison.
- **Greetings:** E-0215's 16 units (12 recruits, 4 captives, one lead trait each), the new recruit prompt. Round 4a found one captive (c13, no combat skill) claiming a bow; the greeting line was reworded to "a way of fighting they have, else a skill they have (given or picked above)" and the 16 calls re-run (4a kept in `samples/greetings-r4a.md`).

## Result

- **Run calls:** 12/12 landed, no field rejected. The lines speak of their facts: "Fabian... no. Stay with me. Please." (Fabian died in a wipe), "Isolde, you're down. Please, stay still." (Isolde down in the boss fight), Kyrene: "Dario, you took every hit. Brave, or unlucky?" / Dario: "Unlucky. Oh, my head. It's burning." (Dario took the most hits and went down with a fever), "Lich is done. Does he carry coin?" (Greedy Livra landed the killing blow), "Wrong trail. The dead aren't where I said." (a failed Nature check ends the quest), "It's down. I'm... not far behind it." (the solo merc killed the boss, left badly hurt). End lines follow the ending: "We lived. Isolde, lean on me." (costly win), "Fabian should be walking with us." (the wipe, after the death).
- **Weak spots:** an injury name read literally ("Lovely woods. I'll dream of them, shaking." for the injury "Shaken"); a garbled line ("Wrong again, nobody. I wish I were."); persona and example words copied ("Grey day, isn't it?", "Wrong again" from a persona); a second downed merc not mentioned when two fell in one fight. Mood traits (Pessimist, Depressive) keep many lines gloomy, as in E-0215.
- **Stock lines (AI off):** keyed by the fact and its merc: "Get up, Isolde!" / "Just a scratch. Mostly." (down, then the downed merc), "Dario, save some for us!" (top damage), "And stay down!" (the boss's killer), "That's as far as we go." (a quest-ending fail); end lines "Get the healer ready." (costly), "Next time." (fail).
- **Cost** (`samples/tokens.txt`; the claude CLI adds about 1,600 input tokens of its own to every call, taken off here): the before call about 450 tokens in and 150 out; the departure call about 750 in and 320 out (median; one call 1,024 out); main's single call about 700 in and 660 out (median). A quest now sends about 1,200 tokens in and gets about 470 out, against about 700 and 660: at the Luna prices (USD 0.1 / 0.5 a million) about USD 0.00036 a quest against 0.00040. Prompts: before 1,400 to 2,000 characters, departure 2,300 to 3,400, main's 2,300 to 2,900.
- **Greetings (round 4):** 16/16 hold the unit's name and name a skill it has: "I'm Stovan. Nothing escapes my eye, and my bow never misses. You've hired the best." (Proud, Ranged), "Dario, here. I strike with spirit power, from well behind you, if that's all right." (Craven, Spirit), "Stonya. I can cook and sew... if that would help." (Quiet, Kind), "Guthral. I mend wounds and run fast, so untie me, damn you... please." (captive, Wrathful and Craven), "Noralie. I sew fine cloth and paint. Untie me, and perhaps I'll bother." (captive, Lazy). Some read the skill gloss literally ("I wield battle spells"); one speaks of itself in the third person ("Isolt fights up close") by its traits.

Sheets for the designer: `sheet.md` (the six quests: facts given, before, after, end and retreat lines, stock lines) and `greetings-r4.md` (traits, skills, greeting, card line, stock greeting).

## Verdict

The departure call reacts to the foreseen facts and the end lines follow the real ending, at about the old call's cost; the greeting introduces the unit by name and a real skill. Whether the tone is right is the designer's read of the two sheets.

## Next

On the designer's marks: injury names in words a merc would say ("shaken" read as trembling); the gloomy mood traits are a recruit-prompt matter, as E-0215 found.
