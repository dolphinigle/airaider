---
id: D-0624
title: All prompts cut to the audit's proposals; the stock lines made plain; the recruit call's leftovers
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0218, E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer's general prompt rule (2026-11-14, in `AGENTS.md`, verbatim: "in general prompts should be SIMPLE. if you over put things in prompt for CHEAP AI MODELS you are doing it wrong.", "i think you want to look at all prompts then and apply this rule. fix all.", "the key thing is cheap ai models need clear concise instruction. long complex bad") and D-0620 / D-0621 (every spoken line in character and believable, no clever lines). E-0218's audit proposes a shorter text for each of the nine prompts besides recruit. The recruit prompt was merged at 387 words with three known faults (E-0215 round 6): pessimists talk doom, some lines echo a talk cue word for word, half the remark lines are about rain, and 5 of 14 mercs dealt no name say it anyway.

## Decision

The build, in this order:

1. **The nine prompts take the audit's proposed texts** (`experiments/E-0218-*/prompt-audit.md`), with these rulings: the quest hook keeps both crier samples, ONE dealt per quest by hash; the forge and material flavor lines keep "a little wry" (item flavor, not speech; a tone the designer set) and lose only padding; the abilities name line takes the short wording, and the sample round counts names over the length check; "tease" and "gritty" go everywhere; the dead `CALLOUT` block is deleted; the squad is shown as one plain line per merc.
2. **The recruit call's leftovers, by removing or by data, never by more instruction:** mood traits (Pessimist, Optimist, Sanguine and the like) are left out of the recruit prompt's Traits line (they are mechanics; the doom lines came from them); talk cues lose whole quoted phrases a model parrots ("you want me or what?", "asks what the catch is" becomes a manner), pet words stay; the unnamed greeting's instruction says where the greeting starts (with what they do) so the name is not asked for; the remark gets one dealt plain sample from a small table so it stops defaulting to the weather.
3. **The stock lines (AI off) and prompt samples that fail the test are rewritten plain** (`v5/src/engine/quest/dialogue.ts`: HOOK, AFTER, END, REPORT_LINES, CARD, OPENER; `atoms.ts` QUIRKS; the run sample "You owe me a rib."), with contractions, to the level of the designer-approved lines.
4. The stance deal's removal (D-0623) stands; `docs/design/ui-ai.md` follows every change.

## Consequences

- Prompt-only and stock-text changes: no save shape changes; the golden must not move.
- Word counts before and after go in E-0218 with the sample round.
