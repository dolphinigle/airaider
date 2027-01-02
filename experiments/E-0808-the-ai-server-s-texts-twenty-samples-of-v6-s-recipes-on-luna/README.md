---
id: E-0808
title: The AI server's texts: twenty samples of v6's recipes on Luna for the designer
date: 2027-01-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do v6's nine recipes give texts on gpt-6-luna that the designer accepts?
verdict: yes, after mends; recipes card 5, thrall-words 3, nickname 2, quest-talk 3
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Nine recipes (`v6/packages/generation`) were carried over from v5 and shortened. The designer reads about 20 answers (D-1103 point 4635). If a kind reads badly, its recipe changes before the game asks for it (S3).

## Setup

- `cases.json`: 20 cases, one call each, people made up from the game's own natures, places, epithets and homes. gpt-6-luna, effort low, through the server's own `openai.ts`.
- Run in `v6/services/ai`: `npm run samples -- <this folder>` says the most it can cost (2 January: $0.0252); with `--spend` it asks, and writes `answers.json` and `answers.md`.
- Before it, a reader who knows nothing of the game read all nine prompts whole (Opus, once). Taken from it: samples that match what is on offer are left out, an older line is to be said in new words, the list of jobs is shown, several unclear words.

## Result

Run on 2 January 2027 with every recipe at version 1: 20 answers, $0.0063 in all ($0.0003 each in the middle), 2 to 11 seconds, none refused, every field good. All of them: [answers.md](answers.md).

*Claude's reading:* plain and in character; quest lines fit what happened and give nothing away. Three faults, two mended in the recipes (card and thrall words, version 2), not asked anew:

- A thrall's "way of speaking" came as a spoken line ("Still yours to command."): it now asks for a description, with a short example.
- A captive's life said that the company bought him: it now asks how they were caught, by somebody else.
- "I gained a star in cooking" in a letter: the game must send such facts as people say them (S3; said in the contract's form).

### The ten asked anew (2 January 2027)

The designer allowed real calls up to $1 in all (told by folder 4). After folder 4's reading the recipes were changed (card 3, nickname 2, quest-talk 2), and five cards, three nicknames and two quests were asked anew: 10 answers, $0.0035, every field good. Given, first and new answer side by side: [second/to-read.md](second/to-read.md). Spent so far: $0.0098.

### After folder 4's second reading (2 January 2027)

Runs `third` (six cases, $0.0028) and `fourth` (three, $0.0013); spent in all: $0.0140 of $1. Side by side: [to-read-mended.md](to-read-mended.md).

- **Greetings** all began "I can": the recipe asked for "the work they can do". It now asks for what they want, have with them or see.
- **The scholar** spoke only of books. A share ("one line in three") changed nothing; saying for each line what it is about did.
- **How a foe was felled:** a sentence in the recipe changed nothing ("cut" for an archer). The input now says it ("shot both with her bow"): the game must send it so (S3; written in the contract).
- **The twenty years' nickname:** the years stay out of the input, by the designer's rule (D-1103 point 3281: the core name, never from long service). What was missing was her life story; the contract says now that it has to be there.
- Third run and fourth run both bear card 4: the card's recipe was changed again between them.

### Captives and thralls (2 January 2027)

Folder 4 judges the texts for the designer (D-1103 point 4715) and accepted card 4, nickname 2 and quest-talk 2. Three captives and three thralls asked with the mended recipes, $0.0017 ($0.0157 in all): [captives/to-read.md](captives/to-read.md).

All six accepted by folder 4. Two mends (thrall-words 3, card 5): a habit word at most twice in all of a person's lines, and the line on being given a job fits every job. Pim and Ragnild asked once more ($0.0006; $0.0163 in all): both take ([captives/again/answers.md](captives/again/answers.md)).

## Verdict

Yes. With the recipes as they are now (card 5, thrall-words 3, nickname 2, quest-talk 3; the others unchanged) the texts are accepted, by folder 4, to whom the designer gave it (D-1103 point 4715). What the game has to send for it stands in the contract.
