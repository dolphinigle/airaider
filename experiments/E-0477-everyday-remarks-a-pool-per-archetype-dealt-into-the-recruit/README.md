---
id: E-0477
title: Everyday remarks: a pool per archetype dealt into the recruit call
date: 2026-12-08
status: done
type: lab                 # sim | playtest | lab | judge | research
question: With the recruit call's one Remark (dealt from 8 fixed lines) replaced by a pool of about 100 everyday remarks per archetype, one dealt beside each archetype the call shows, do the cards' second small-talk lines stop copying one motif (the grey mule's bite) and keep the archetype's voice?
verdict: Yes. With 150 archetype pools of 75-100 remarks dealt one beside each archetype, Haiku's cards copy no common motif; near-copies of the dealt line 2 of 36, figurative words 0 (was 33 in 1,129 logged cards)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-09, verbatim: "pls check why ai really likes wording things like "mind the rope, it bites", like "bites" << this thing why??? it doesnt read well?"; then on the fix (a pool of about 150 remarks): "yup fix it." / "how bout 100 per archetype instead?"

The cause (the designer's ai-calls.jsonl, 9,974 calls): the recruit call's `speechExamples` asks for "an everyday remark like the Remark below", and the Remark is dealt from 8 fixed lines (`REMARKS`, D-0624), one of them "That grey mule bit me." It was dealt 183 times in 1,168 recruit calls; Haiku and gpt-6-luna copy its motif ("That mule looks ready to bite", "Mind the rope, it bites", "That mule's got a mean bite"). The card's speech examples then ride every later run and moment prompt as the unit's voice (the rope line in 31 run and 28 moment prompts, the mule lines in more), so the bite spreads ("Those blooms won't bite anyone now"). 96 "bite" lines in the log's outputs.

A pool per archetype (as E-0474's greetings) deals a different remark for each archetype shown, so no one line seeds an eighth of the company. It fails if the second speech example still copies the dealt line's motif or words, or if the card's two lines lose their archetype's voice.

## Setup

`run.mts` (from `v5`): `run` wrote 120 remarks per archetype, one Sonnet call each through the claude CLI (medium effort, JSON); `review` (Sonnet) read 91 of 150 pools and listed lines to drop before the designer cut the review pass ("just dont have reviews etc"); `merge` drops the review's lines, then for every pool the code filters (E-0478's figures of speech and forms of address), 3-9 words, at most 60 characters, no digit, no capital mid-sentence, once per archetype, the first 100 kept; `top` wrote a second round for the 13 under 100. The recruit prompt shows each dealt archetype as `- <name>: <talk>. Greeting: "…" Remark: "…"` and asks for "an everyday remark in the manner of the Remark shown for the voice you took, about a different small thing". Lab: `lab.mts`, 36 recruits (seeds 1-12 × 3 starters) on Haiku, single shot; `PREFIX=after` with the first wording ("shaped like the Remark shown …, in new words"), `PREFIX=after2` with the final one. Before: the designer's ai-calls.jsonl, `before.py`.

## Result

Pool: `v5/src/engine/data/small-talk.json`, 150 archetypes, 14,973 remarks (75-100 each; 2 under 100), from 18,482 written; the review dropped 1,358 of the 91 pools it read (about 12% at first, 6% once the writer prompt was fixed), the code filters and limits the rest.

| | before (designer's log, 1,129 cards) | after (36, first wording) | after2 (36, final wording) |
|---|---|---|---|
| the remark shares a content word with the dealt remark | 12% (one of 8 fixed lines, so one motif across the game) | 23 of 36 | 13 of 36 (each card a different dealt line) |
| 70%+ of its words from the dealt remark | 65 cards | 3 of 36 | 2 of 36 |
| a figurative word (bite, sting, howl…) | 33 | 1 of 36 | 0 of 36 |

Twenty dealt remarks, one archetype each: mad scientist "Honestly, the road gets longer every time." · earnest rookie "Is the hall floor supposed to creak?" · born leader "Whoever's hungry, the kitchen's open." · chuunibyou hero "Hall of Heroes! The hallway smells like soup." · tomboy "Bet I stack logs faster than you." · zen master "Scrubbing pots is quiet work. I like it." · bully "Mend this sleeve, or else." · stepford smiler "My belt's a notch tighter. Perfect!" · heartless sellsword "Road was quiet. Suits me." · blood knight "Washed the hall floor. Thrilling, truly." · reluctant hero "My socks have holes. All of them." · ice queen "These stairs are slick with frost." · two-faced "I do admire how patient you are."

Lab cards (after2) in `lab-after2.md`.

## Verdict

A pool per archetype, dealt one beside each archetype the call shows, ends the one-motif problem: every card sees a different line, and asked for "the manner of" it "about a different small thing", Haiku keeps the voice and changes the subject. The few near-copies left are one card each, not a motif across the company. Wired (D-1103 point 1281). The review pass bought little once the writer prompt was right; E-0478 drops it for code filters.

## Next

Optional. The follow-up it suggests.
