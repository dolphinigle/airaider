---
id: E-0498
title: Thrall lines call: the wired prompt on a Haiku stand-in for six dispositions
date: 2026-12-11
status: done
type: lab
question: Does the new thrall call (D-1103 point 1388) write plain, in-character thrall lines on a cheap model, with "master" kept rare and Brainwashed and Broken will in their ruled manner?
verdict: Yes, after one wording fix - six dispositions, 42 lines, every field passed the checks; "master" fell from 22 of 42 to 4 of 42 once the prompt said most lines use no title; about one line in eight still sits close to a dealt example (the SOP's 5% target is not met yet)
decisions: [D-1103]
commit:
---

## Question

The thrall call (D-1103 point 1388, `v5/src/ai/prompts/thrall.ts`) asks a cheap model for one thrall's greeting and two lines each for a job, a quest and a kindness, with two lines a moment dealt from its disposition's pool (E-0496, `v5/src/engine/data/pools/thrall-speech.json`). Does the reply read in character, pass the engine's checks, keep "master" rare (E-0496's pool: 7.7% of lines), and follow the designer's rulings for Brainwashed ("Go...ing.") and Broken will ("Y-yes...")? A reply that over-uses "master", copies the examples, or turns clever changes the prompt.

## Setup

- `lab.mts` (run from `v5`): six dispositions (Defiant, Brainwashed, Broken will, Content in slavery, Menacing, Shy), one captive each (seeds 7-12) made a thrall, `thrallRequest` as the game builds it, one call each through `aiCommands` on the Haiku stand-in (the `claude` CLI on the subscription; never OpenAI), the reply through the engine's `checkReply`. Output: `replies.json` (final), `replies-r1.json` and `replies-r2.json` (earlier rounds).
- Rounds: r1 the prompt after two zero-context Opus reads (their fixes: the looks out of the captivity glosses, tone words dropped when a ruled manner is given, "any work", "so they name neither"); r2 "They may call the leader \"master\" now and then."; r3 (final) "Most lines use no name or title for the leader; one now and then says \"master\"."
- Measures: fields rejected by the check; lines holding "master"; a copy = 70% or more of a line's words in one dealt example (samples.md section 5).
- Rendered prompt: 1,491 characters (`v5/test/prompts/thrall.txt`, Defiant with tone words), 1,460 (`thrall-brainwashed.txt`).

## Result

| round | rejected fields | "master" | copies |
|---|---|---|---|
| r1 ("They may call the leader \"master\".") | 0 | 22 of 42 | 2 of 42 |
| r2 ("now and then") | 0 | 19 of 42 | 4 of 42 |
| r3 (final) | 0 | 4 of 42 | 5 of 42 |

Final replies (r3):
- **Defiant:** "Checking the cage again? Go on, enjoy the view." · job "Fine. Hand it over. I'll sweat for you." · quest "Taking me out? Try not to die, master." · gift "Keep it. I still won't call you kind."
- **Brainwashed:** "Wel...come. Mas...ter. I wait. Glad." · job "What you say. I do." · quest "Lead. I fol...low. Yes." · gift "Kind...ness. I feel warm."
- **Broken will:** "I-is it time...?" · job "A-as you say..." · quest "T-take me... I'll come..." · gift "W-why... for me...?"
- **Content in slavery:** "Good to see you. I just ate, life's easy here." · gift "You're kind to spend that on me."
- **Menacing:** "Back again, then. I was watching your door." · gift "Kind of you. I still hate this chain."
- **Shy:** "Hello, master. Sorry, I was staring at the wall." · job "Yes. I will do it. Please don't stare."

Claude's read: every disposition reads as itself; Brainwashed and Broken will follow the rulings without being told the designer's own words; nothing asks to be freed or paid. Left: Content in slavery took three of its dealt lines almost whole in r3 (r1 one); Menacing named a chain once (the pool's filter drops restraint words, the call's check does not); r1 Brainwashed broke nearly every word ("Yes. Your... word. I... do... it.").

## Verdict

The call works on a cheap model at the designer's bar for a first wiring; "master" needs the prompt to say most lines carry no title (an instruction to allow it reads as an instruction to use it). The copy rate (5 of 42, about 12%) is over the SOP's 5% target, on a small sample; a log audit after the designer plays decides whether it needs one dealt line a moment instead of two.

A third zero-context read of the final prompt found it clear; it flagged dealt pool lines that say "one" ("I owe you one") beside the system line's no-numbers rule, and a dealt line naming a task ("you'll be the one scrubbing"): pool content, passed to E-0496's owner.

## Next

Audit the designer's `ai-calls.jsonl` for `thrall` calls after a playtest (copies, "master", restraint words).
