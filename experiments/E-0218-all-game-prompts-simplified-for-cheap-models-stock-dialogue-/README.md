---
id: E-0218
title: All game prompts simplified for cheap models, stock dialogue made plain
date: 2026-11-14
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the game's AI calls still give usable, in-character output when every prompt is cut to short, plain instructions?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0624]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-14, verbatim: "in general prompts should be SIMPLE. if you over put things in prompt for CHEAP AI MODELS you are doing it wrong.", "i think you want to look at all prompts then and apply this rule. fix all.", "the key thing is cheap ai models need clear concise instruction. long complex bad". The recruit prompt was cut from 659 to 387 words in E-0215 and its lines got better, not worse (23 yes / 7 close / 0 no against the gold lines, from 19 / 9 / 2). Does the same hold for the other nine prompts, and do the plain stock lines read right? A cut that makes a call's replies fail the engine's checks, or lose the facts the game shows, would change our minds for that prompt.

## Setup

- `prompt-audit.md` (this folder): a read-only Opus audit of every prompt but recruit (quest, run before and after, report, abilities x2, forge, material, theme, `common.ts`): a KEEP / CUT / MERGE / SHORTEN table per rendered line, a full proposed text, risks. Words now 1,686 → proposed 1,289.
- The build (D-0624): an Opus builder in the worktree `/home/irvan/airaider-prompts`, branch `code/simple-prompts`, applies the audit with the coordinator's rulings, the recruit call's leftovers, and the plain rewrite of the stock lines (E-0215 `dialogue-inventory.md`: 345 lines, 89 fail).
- Proof: full suite, typecheck, prompt snapshots; a small stand-in (Sonnet) sample per call type before and after, kept in `samples/`.

## Result

(running)

## Verdict

(running)
