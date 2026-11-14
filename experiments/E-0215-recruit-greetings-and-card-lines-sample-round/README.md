---
id: E-0215
title: Recruit greetings and card lines: sample round
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the recruit call's new greeting (D-0594) and reworked first speech example (D-0598) give short, in-character lines spoken to the leader, a captive's as a captive's, on the Sonnet stand-in?
verdict: "Automatic bar passed on both rounds: 16/16 greetings pass the check (mean 13 words, max 16), 16/16 card lines and remarks kept, every card line addressed to the leader, captives defiant, pleading or sullen by their traits. Round 2 (three card-line examples) cut the copied 'Checking on me?' from 6 to 4 of 16 but 4 now open 'Back again?'; mood traits (Pessimist, Depressive) make many lines gloomy. Tone is the designer's read of sheet.md (pending)."
decisions: [D-0594, D-0598]
commit:                   # the code/dialogue-lines commit of Job 1
---

## Question

D-0594 adds a `greeting` field to the recruit (reveal) call: the unit's first words to the leader on meeting, by its traits, perhaps nodding to how it was met; a captive greets as a captive. D-0598 makes the first speech example the merc card's line to the leader looking in on it (the designer's "Hey cutie, checking up on me?"), the second a plain remark. The tone is the designer's to judge; this round gives them samples.

Automatic bar, fixed before running: every greeting passes `greetingUtterance` (22 words, 140 characters, no digits or markup); every card line is spoken to the leader; captives read as captives. One prompt fix round at most.

## Setup

- **Build:** branch `code/dialogue-lines` (Job 1 of the brief), the game's own `recruitPrompt` and `checkReply`.
- **Run:** `PREFIX=r2 v5/node_modules/.bin/tsx experiments/E-0215-…/lab.mts` (`--dry` prints the prompts). Answers cached in `raw/<PREFIX>-sonnet-*.json` (gitignored), single-shot, never re-rolled.
- **Model:** Sonnet (medium effort) through `claude -p --json-schema` (`v5/src/ai/claude.ts`, the game's transport, 180 s timeout). No OpenAI, not the game's proxy.
- **Units (hard-coded in `lab.mts`):** 12 recruits and 4 captives made with `newMerc` from seed 2151, each given one lead personality trait (Lustful, Proud, Cruel, Greedy, Craven, Zealous, Cynical, Gregarious, Quiet, Kind, Lazy, Reckless; captives Wrathful, Craven, Deceitful, Lazy) beside one of its rolled ones, and a hand-written ticket line ("a fighter pulled from a burning wagon", "a bound bandit spitting curses"), then the reveal's own `recruitRequest`.
- **Rounds:** r1, the first prompt (one card-line example; the captive state in the card's opening line). r2, the fix round and the shipped prompt: three card-line examples ("Hey cutie, checking up on me?", "Boss! Got work for me?", "Back again? I'm fine.") and the captive state said only in the greeting line (D-0340 keeps it out of the card's introduction).
- **Prompts:** rendered in full in `v5/test/prompts/recruit.txt` and `recruit-captive.txt`.

## Result

| | r1 | r2 (shipped) |
|---|---|---|
| greetings passing the check | 16/16 | 16/16 |
| greeting words, mean / max | 12.5 / 16 | 13.1 / 16 |
| card line words, mean | 6.7 | 6.1 |
| card lines opening "Checking on me?" | 6/16 | 4/16 |
| card lines opening "Back again?" | 0 | 4/16 |
| remarks about soup or stew (the remark example's "soup again") | 7/16 | 8/16 |
| fields rejected | none | none |

- **Greetings** read in character and spoken to the leader; most nod to how they were met: "You pulled me out? Good eye. Don't expect me to say thanks twice." (Proud), "Please don't tell anyone about the hayloft. I'll be useful, I promise... probably." (Craven), "Got coin? Then I'll follow. Just don't expect me to smile about it." (Greedy, Depressive), "Hm. You didn't ask my name. Fabian. I'll go where you go." (Quiet).
- **Captives** are captives: "Untie me, you filth! ...Wait, no, don't hit me. I'll talk." (Wrathful, Craven), "Irons suit me fine. They'll suit you better when I'm done." (Deceitful, Cruel), "Take your time with the knots. I've nowhere better to be." (Lazy, Patient).
- **Card lines** are all to the leader: "Come in. Are you hurt anywhere?" (Kind), "Oh. It's you. Is it payday?" (Greedy), "Well, hello there, boss. Come keep me company?" (Lustful). The model copies an example opener: r1 "Checking on me?" 6 of 16; r2 spread it over three examples and the copies split between "Checking on me?" and "Back again?" (8 of 16 together). Left at that: one fix round, and the designer's own line is the anchor.
- **Weak spots:** mood traits darken many lines (5 of 12 recruits carry Pessimist or Depressive: "Back again? We're all doomed anyway."); r03 (Cruel, Sanguine) speaks of itself by name and reads oddly ("Sit down, friend. Isrun likes company, and you look sturdy enough to last."); the second remark still leans on "soup again" (as before this change, E-0195).
- **Stock lines (AI off):** every personality trait has two greetings and two card lines, the plain unit three, captives three defiant, three pleading, three sullen, and four card lines; all in `v5/src/engine/quest/dialogue.ts`, each sample's own stock line under it on the sheet.

The designer's sheet: `sheet.md` (round 2, each unit's traits, how it was met, tone, greeting, card line, second remark and its stock lines); round 1 in `samples/r1-sheet.md`. Data: `samples/cards.json`, `samples/r1-cards.json`.

## Verdict

The fields work on the stand-in and the check passes everything; whether the tone is right (gloomy moods, the copied openers) is the designer's read of `sheet.md`.

## Next

On the designer's marks: if the copied openers bother them, deal one card-line example by hash per recruit (variety from dealt inputs, the E-0195 lesson) rather than adding words.
