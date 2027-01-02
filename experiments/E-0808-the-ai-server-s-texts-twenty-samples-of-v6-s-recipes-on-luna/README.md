---
id: E-0808
title: The AI server's texts: twenty samples of v6's recipes on Luna for the designer
date: 2027-01-02
status: planned           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do v6's nine recipes give texts on gpt-6-luna that the designer accepts?
verdict:                  # one line, filled in when done: the answer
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

Not run yet: the price is shown to the designer first.

## Verdict

Open.
