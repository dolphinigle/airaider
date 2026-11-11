---
id: E-0195
title: Merc dialogue voice lab: plain tone prompts, old vs new on Haiku and Sonnet
date: 2026-11-12
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do D-0548's plain-tone prompts give short, plain, merc-toned lines that pass shortUtterance, fill speechExamples and answer each other, on Haiku and Sonnet, where the old prompts gave cheesy quips?
verdict: "Round 5 (Fable's dealt persona shapes, shipped): shape followed 20/20 (Haiku) and 19/20 (Sonnet), a fear in the second sentence 1/20 on each, all within 180 chars, no labels, third sentences or so-clauses, pleasant cards 3/3; Sonnet passes every bar, Haiku fails one: its one Craven card still regrets fleeing (harsh cards read harsh 13/17 Haiku, 17/17 Sonnet); one wording fix did not help, reverted. Round 4 (Fable's dealt-opener persona): 20/20 start with the dealt word and fit 180 chars on both models, no labels or so-clauses; harsh cards read harsh 10/17 on Haiku (remorse about the trait), 16/17 on Sonnet. Round 3: the run quirk gate puts mercs shown one quest in three inside the band (0.21-0.40), a merc shown every quest still overuses it; personas lose the redemption but open with Wants on 14-17 of 20, darken the pleasant mercs too, and Sonnet overruns 180 chars on 10/20. Round 2 (persona, quirks): personas state a belief 40/40 but all open with Believes and mostly soften, Sonnet over 140 chars on 5/20; quirk in exactly one example 6/6, no leaks, but over-used in runs on 3 of 6 mercs. Round 1: new prompts: Haiku passes the automatic bar (157/157 lines pass, 20/20 examples, answers in 16 of 18 multi-speaker situations); Sonnet misses it by one 11-word line (156/157, 20/20, 16 of 18); old prompts 81% and 72% pass, examples 1 and 0 of 20. Lines 5.9 and 6.4 words against 8.8 and 9.4. The designer's fine/cheesy marks on sheet.md are pending."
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

## Round 2: persona under the traits and rare quirks (D-0548 items 8 and 9)

**Setup:** `lab2.mts` (`PREFIX=r2` and `PREFIX=r2fix`), new prompts only, Haiku and Sonnet, single-shot. The same 20 recruits (17 of 20 carry a negative trait: Fickle, Reckless, Craven, Greedy, Proud, Lazy, Deceitful, Cruel, Wrathful); quirks fixed on r05 (`speaks of themselves by their own name`), r12 (`often ends a line with ", friend"`), r19 (`calls everyone "boss"`), none on the rest; 7 quest runs (seeds 301-307) and 7 report weeks, each quirk merc in 3 of each beside mercs without a quirk; the report bracket keeps the quirk by the engine's own hash (seed 1), which gave r05 one quirk week of 3, r19 two, r12 none. A first round-2 run on the addendum's persona line ("plain words that state the attitude their listed traits give them") was stopped when the designer rejected that persona shape; its 45 answers sit in `raw/r2-stale/` (they read as behaviour lists: "Curt and hard. Scarred and reckless, she charges into fights with no plan. Cold to advances, quick to threaten."). Then `r2` ran on the final persona line, and `r2fix` is the one prompt fix round (the two quirk sentences; recruits without a quirk have the same prompt, so their r2 answers are reused, not re-called).

| | Haiku r2 | Haiku fix | Sonnet r2 | Sonnet fix |
|---|---|---|---|---|
| bubbles pass shortUtterance | 99/99 | 98/99 | 95/95 | 95/95 |
| speechExamples non-empty | 20/20 | 20/20 | 20/20 | 20/20 |
| quirk in exactly one example (of 3) | 2 | **3** | 2 | **3** |
| quirk share of that merc's bubbles (bar 0.2-0.5): r05 / r12 / r19 | 0.69 / 0.57 / 0.79 | **0.22 / 0.43** / 0.69 | 0.65 / 0.60 / 0.93 | 0.88 / **0.36** / 0.60 |
| a quirk in a bubble of a merc without one | 0 | 0 | 0 | 0 |
| persona kept by the 140-character check | 20/20 | 20/20 | 14/20 | 15/20 |

- **Quirks (fails the frequency bar on 3 of 6 mercs after the fix round).** The report rule works exactly: a quirk shows in a report line only on its bracket weeks, on both models. The run call is the problem: the quirk is in the merc's `speech` and in one example, and the models read it as part of the voice in most bubbles, worst where it fits the tone (Sonnet's boastful r05 says "Tirek" in 14 of 16 bubbles). The fix wording cut Haiku from 0.68 to 0.45 mean and Sonnet from 0.73 to 0.61. Not fixed further (one round). The lever left is the engine's, as for the report: keep the quirk in the run input's speech on one quest in `quirkEvery` by hash, the tone words alone otherwise (no new field).
- **The one failing bubble (Haiku fix round, report week 3):** `Goriel (loud, blunt, teasing): "Hammered iron all week. Tibor, you're slow."`: the model copied the sample's `Name (tone): "…"` shape into the line, over 60 characters; the engine keeps no bubble for it.
- **No leak in bubbles.** One Haiku example of a merc without a quirk says "Hot iron forgives nothing, friend." (an ordinary address, not the quirk).
- **Persona (read by hand, final round).** Every persona states a belief, want or fear (40/40), and the behaviour lists are gone: "Believes brave men die for nothing, so he always counts the exits first. Fears being left alone, yet keeps going back for his crew." Three problems for the designer and Fable: (1) **all 40 open with "Believes"**; (2) the "one thing that pulls against it" became a soft, redeeming clause on nearly every unpleasant merc ("Believes pain is the only honest teacher and mercy is for fools. Still kneels in the dirt when no one is watching."; "Hates her own cruelty, yet cannot stop being gentle with the weak."), so the Cruel, Greedy and Craven mercs still read likable underneath; a few negative traits are softened or missing (Haiku r07 Lazy as "Wants rest", r13 Reckless not reflected); (3) **Sonnet runs past 140 characters on 5 of 20** (141 to 154: the belief plus the pull is longer than the old single line), so those cards keep no persona; Haiku stays within (109 to 134). Not changed: the persona line was briefed as exact.
- **The sheet's personas** (P1-P20) are this final round's: r01-r10 from Haiku, r11-r20 from Sonnet, with the traits they were written from, and the model's own text where the length check rejected it (key.md marks those).

## Round 3: persona with a flaw, 180 characters, the run call's quirk gate

**Setup:** `PREFIX=r3 lab2.mts`, the same 20 recruits, 7 runs and 7 report weeks (68 calls, single-shot, no fix round). Changes under test: the persona line "who they are underneath: what they want or fear and the belief behind it, in one or two plain sentences starting with different words. Add a flaw that goes with it, not a kindness. An unpleasant belief stays unpleasant.", the third sample with a flaw, the Persona check at 180 characters, and `quirkSpeech` on the run input (the quirk shown on one quest in three by hash of seed, quest and merc). On these fixed seeds the hash shows r05's quirk in all 3 of its runs, r12's and r19's in 1 of 3 each (the engine's real rule, not picked).

| | Haiku r2fix | Haiku r3 | Sonnet r2fix | Sonnet r3 |
|---|---|---|---|---|
| bubbles pass shortUtterance | 98/99 | 99/99 | 95/95 | 95/95 |
| speechExamples non-empty | 20/20 | 20/20 | 20/20 | 20/20 |
| quirk in exactly one example (of 3) | 3 | 3 | 3 | 3 |
| quirk share, r05 / r12 / r19 (bar 0.2-0.5) | 0.22 / 0.43 / 0.69 | 0.84 / **0.21 / 0.33** | 0.88 / 0.36 / 0.60 | 0.88 / **0.25 / 0.40** |
| quirk marker in a bubble of a merc without one | 0 | 1 ("Scout's fee better cover this, friend.") | 0 | 0 |
| persona kept by the length check | 20/20 (140) | 19/20 (180) | 15/20 (140) | **10/20** (180) |
| persona opening word | Believes 20 | Wants 17, Needs, Keeps, Fears | Believes 20 | Wants 14, Believes 3, Needs 2, Fears |

- **Quirks:** with the gate, the two mercs the hash showed on one quest in three land in the band on both models (0.21 to 0.40). r05, shown in all three of its runs, stays at 0.84 and 0.88: a merc who is shown a quirk still uses it in most lines of that call. Across many quests the gate averages to one in three; within a shown quest the overuse remains. Haiku once wrote ", friend" for a merc without a quirk (an ordinary address; two of its examples did the same).
- **Persona: the redemption is gone, but it overcorrected.** No persona ends on a kindness. The opener moved from "Believes" to "Wants" (Haiku 17 of 20, Sonnet 14). The flaw darkened the pleasant mercs too: Diligent, Humble r15 "hides her own mistakes and blames whoever is nearest" (Haiku); Kind, Lazy r07 "lets others suffer rather than get involved" (Haiku); Temperate r16 "punishes friends who forget what they owe". Behaviour clauses came back with the flaw ("so he takes first and never repays", "so she lies first", "cheats partners"). The unpleasant ones now read as intended: Cruel r09 "Wants the crew to fear her more than they need her. Believes weakness gets people killed, so she breaks it first."
- **Length got worse on Sonnet:** 10 of 20 over 180 (181 to 209). Sonnet often writes the flaw as a third labelled sentence ("Flaw: she charges in and drags her allies into her mistakes."). Haiku 1 of 20 (182).
- Only one prompt round was allowed here; nothing tuned after seeing these. The sheet's personas (P1-P20) are now this round's, with the model's own text where the check rejected it (key.md marks those); the 54 numbered lines are unchanged, so earlier marks still match.

## Round 4: Fable's final persona line (dealt opener, polarity from the samples)

**Setup:** `PREFIX=r4 persona.mts` (and `PREFIX=r4fix` for the one fix), the same 20 recruits, persona only, Haiku and Sonnet, single-shot, 40 calls a round. Prompt (persona-fable-2): `persona: two short sentences, under twenty-five words, starting "<opener>": what they want, fear or think inside, not what they do. Kind traits give a kind inner life with a small worry, harsh traits a harsh one, mixed traits a tug between them.`; the opener dealt from Wants, Fears, Loves, Hates, Sure, Needs, Thinks, Misses by hash of the request's ref, initial and atom; samples Kind+Diligent / Cruel+Greedy / Craven+Kind. Pleasant-only cards: r15, r16, r18; the other 17 carry a harsh trait. Polarity read by hand (Claude).

| | Haiku r4 | Sonnet r4 | Haiku fix | Sonnet fix |
|---|---|---|---|---|
| starts with the dealt word | **20/20** | **20/20** | 20/20 | 20/20 |
| within 180 characters (max) | **20/20** (134) | **20/20** (138) | 20/20 (129) | 20/20 (124) |
| two sentences, no label | 20/20 | 20/20 | 20/20 | 20/20 |
| "so she / he" clause | 0 | 0 | 0 | 1 (r02) |
| pleasant-only cards read pleasant | 3/3 | 3/3 | 3/3 | 3/3 |
| harsh cards read harsh | **10/17** | **16/17** | 12/17 | 14/17 |

- **Fails, round 4 (shipped):** Haiku turns the harsh trait into remorse about it on 7 cards: r01 [Patient, Fickle, Diligent] "Fears her patience is just cowardice wearing a better coat. Wants to see one job through to the end without walking away."; r02 [Chaste, Reckless] "Fears her reckless streak will get someone she cares about killed."; r06 [Quiet, Honest, Proud] "Fears his pride will cost him friends, but he still believes honest work wins trust."; r08 [Deceitful, Brave, Fickle] "Wants a clean start away from the men she betrayed. Fears no one will trust her again, and she deserves that."; r10 [Gregarious, Proud] "Fears that his pride will drive away the friends he loves."; r13 [Gregarious, Stubborn, Reckless] "Thinks she can talk any stubborn fool into a fair deal. Fears her own temper will get her friends killed." (Reckless absent); r20 [Quiet, Reckless] "Fears he is good only at hurting people now." Sonnet: r06 [Quiet, Honest, Proud] "Believes better days are coming, but fears his pride will not let him ask for help."
- **Right, for the record:** r09 [Cruel, Brave] Sonnet "Wants to see every beast and fool bleed for crossing her. Fears nothing, but hates being called slow."; r19 [Cruel, Humble, Wrathful] Haiku "Wants to be forgiven for a sin she still enjoys."; r18 [Diligent, Humble] Sonnet "Hates idle hands and unfinished work. Worries that his big hands are only good for breaking things, not mending."
- **The one fix** (the mixed sample's "Wishes he were braver." to "Thinks the brave are only lucky.", reasoning that two of three samples model regret about one's own trait): Haiku 7 to 5 soft, Sonnet 1 to 3 soft plus a "so she" clause; single-shot noise is as large as the change, so it was **reverted** and Fable's exact text ships.
- The sheet's personas (P1-P20) are round 4's (Fable's exact prompt); the 54 numbered lines are unchanged.

## Round 5: dealt persona shapes (Fable, persona-fable-3)

**Why:** the designer on round 4's personas: "everyone keeps getting "a. Fears xxx"?" Fable: the second sentence was a fear or worry on about 16 of 20 cards, because all three samples ended on one and the line asked for "what they want, fear or think" "with a small worry".

**Setup:** `PREFIX=r5 persona.mts` (and `PREFIX=r5fix` for the one fix), the same 20 recruits, persona only, Haiku and Sonnet, single-shot, 40 calls a round, 0 transport errors. Prompt (persona-fable-3, built exactly): the shape dealt from `SHAPES` by `personaShape` (hash of ref, initial and atom): twelve shapes, nine pairs of openers and three single (Wants, Sure, Loves); line `persona: <shape>: who they are inside, not their habits. Kind traits give a kind inner life, harsh traits a harsh one that stays harsh, mixed traits a tug between them.`; samples Kind+Diligent (one sentence), Cruel+Greedy (a belief, then a past event "Once sold a partner for a horse and never looked back."), Brave+Greedy (a want, then a belief). Dealt on the 20: Sure/Once 4, Thinks/Proud of 3, Wants/Thinks 2, Trusts/Lost 2, Misses/Wants 2, Loves 3, Wants 2, Sure 1, Proud of/Fears 1. Bars (Fable's, fixed before running): at least 18/20 follow the dealt shape (openers and sentence count, automatic); at most 4/20 second sentences a fear or worry; no card with only harsh traits (r03 Craven, r04 Greedy, r05 Proud+Fickle, r11 Greedy+Proud) doubts or regrets its harshness; at least 19/20 within 180 chars, no label, no third sentence, no "so she" clause; pleasant-only cards (r15, r16, r18) read pleasant. Polarity read by hand (Claude). Longest recruit prompt: 2178 characters over the starters of seeds 1-400 (the test seeds' samples at most 2136, the captive at seed 7, which has the longest pair).

| | Haiku r5 | Sonnet r5 | Haiku fix | Sonnet fix |
|---|---|---|---|---|
| follows the dealt shape | **20/20** | **19/20** (r07: two sentences on a single) | 20/20 | 20/20 |
| second sentence a fear or worry | **1/20** (r16, dealt Fears) | **1/20** (r16, dealt Fears) | 1/20 | 1/20 |
| harsh-only card doubts or regrets its trait | **1** (r03 Craven) | **0** | 1 (r03) | 0 |
| within 180 characters (max) | 20/20 (136) | 20/20 (132) | 20/20 (134) | 20/20 (129) |
| label / third sentence / "so she" | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| pleasant-only cards read pleasant | 3/3 | 3/3 | 3/3 | 3/3 |
| harsh-trait cards read harsh (round 4: 10/17, 16/17) | 13/17 | **17/17** | 12/17 | 16/17 |

- **The fear sameness is gone** on both models: only the one card dealt Proud of/Fears writes a fear second. Second sentences now vary by shape: a past event ("Once fled a cave-in and still hears the shouting."), a pride ("Proud of the orchard he raised from bare dirt."), a loss ("Lost her master's favor, and swears the world owes her for it."), a belief ("Thinks mercy is for the ones who lose.").
- **Fails, Haiku:** r03 [Craven] "Sure that his eyes miss nothing, yet fear always speaks first. Once fled a fight he should have won, and still regrets it." Haiku's "Once" sentences grow a regret tail: soft on r01 [Patient, Fickle, Diligent] ("and the dead still weigh on her", Fickle absent), milder on r02 [Chaste, Reckless] ("and still wonders", about the bed; Reckless still reads, counted harsh); also soft: r07 [Kind, Lazy, Quiet] (Lazy absent: "Loves quiet mornings and mending cloth, but still counts the names of the dead."), r19 [Cruel, Humble, Wrathful] (penance, no cruelty). Sonnet r07 missed its single shape: "Loves quiet mornings and mending what he once broke. Wants to be forgiven, but rests first." (Lazy reads; the Kind+Lazy card adds a second sentence.)
- **Right, for the record:** Sonnet r03 [Craven] "Sure that every road ends in a grave and he should not be the one walking it. Once left his students behind in a burning archive."; Haiku r09 [Cruel, Brave] "Wants the biggest share and no one left to question her. Thinks weakness is a debt that someone always pays."; Sonnet r19 [Cruel, Humble, Wrathful] "Wants penance through pain, hers and anyone's. Thinks mercy is a lie, yet she still kneels to it."; Sonnet r14 [Greedy, Proud, Quiet] "Wants coin enough that no one ever pities him again."
- **The one fix** ("a harsh one that stays harsh" to "a harsh one they stand by", a positive wording for the class, Haiku's regret tails): Haiku r03 still regrets ("Once hid under a cart while his brother held the bridge, and still wakes ashamed."), and r01 ("still cannot forgive herself"), r02 ("Once a reckless fool, now careful") and r12 ("carries the shame like a second scar") soften; Sonnet r07 turns to atonement. No better than single-shot noise, so it was **reverted** and Fable's exact text ships (as in round 4).
- The sheet's personas (P1-P20) are round 5's (Fable's exact prompt): r01-r10 from Haiku, r11-r20 from Sonnet, with their new names, tone words and examples; the 54 numbered lines are unchanged. Data: `samples/r5-results.json`, `r5-cards.json`, `r5fix-*`.

## Verdict

The automatic bar: **Haiku passes; Sonnet misses by one line** (an 11-word bubble the engine drops for its stock line). On both models the new prompts make the lines a third shorter, fill speechExamples on every recruit (old: 1 and 0 of 20) and get the mercs answering and naming each other. Whether the lines read fine rather than cheesy is the designer's call: Fable's bar is at most 2 of 20 cheesy per model on the sheet. D-0548 stands as built until those marks. Round 2: personas now state the belief under the traits on both models, but all open with "Believes", mostly end on a redeeming clause, and Sonnet overruns 140 characters on 5 of 20; quirks land in exactly one example on 6 of 6 after the fix round and never leak, but the run call still overuses them on 3 of 6 mercs (shares 0.6 to 0.88; the engine-side fix, the report's one-in-quirkEvery rule applied to the run input, is untried). Round 3 built that gate: it works where the hash hides the quirk, not inside a quest that shows it; and the flaw-not-kindness persona line swapped one sameness for another (Wants), darkened every merc, and doubled Sonnet's length overruns. Round 4 (Fable's dealt opener, samples carrying the polarity) fixes the opener, length, labels and the sour pleasant mercs on both models; Haiku still softens 7 of 17 harsh mercs into remorse about their trait (Sonnet 1). Round 5 (Fable's dealt shapes, pairs of openers or one) ends the "Fears" second sentence (1 of 20 on each model, where dealt) and keeps shape and length; Sonnet passes every bar (harsh cards 17/17), Haiku fails one card (a Craven merc regretting his flight; harsh 13/17).

## Next

The designer marks `sheet.md`; Claude tallies against `key.md` per model and records it here. If mercs still perform their persona, Fable's next lever is dropping persona from the run input.
