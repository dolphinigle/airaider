---
id: D-0622
title: The recruit prompt fitted to the plain register: stance and name dealt, Persona one archetype or a pair with tension
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0620 and D-0621 (designer) set the bar for every spoken line: in character and believable, "who says that?", Animal Crossing quality, no clever lines. The designer called eight plain greetings excellent ("Uh, hi. Torren. I'm good with a shield. That's about it."). An inventory of every spoken line (E-0215 `dialogue-inventory.md`) found the recruit prompt itself asks for a tagline ("like a character's first line in a gacha game", "as an offer"), 6 of 9 greeting samples fail the test, and the system line says "gritty". The Persona sample round (D-0619) showed the cheap model nearly always glues two archetypes (28 of 30), often near-synonyms, and stacks a third word on three-trait units. D-0614 (designer) already rules that the engine deals the stance and that the name check goes.

## Decision

How the recruit prompt is fitted (phase 1; the other dialogue prompts and the stock tables follow as phase 2):

- **Greeting:** the first thing the recruit says out loud to the leader, a stranger it has just met: plain everyday talk in very short sentences, fillers welcome; a hello or none, the name when dealt, what it does in plain words from its real facts, then one ordinary remark or question about something small and present. The Persona shows only in how it talks. 8 to 18 words. The gacha and "offer" wording goes.
- **Dealt inputs (variety comes from dealt inputs):** the engine deals a stance by hash, leaning on how the unit was met (a rescue leans "owes you"; "eager" is rare), each stance with a one-line plain gloss in the prompt, and deals whether the greeting gives the name (about half). The engine's check that rejects a greeting without the name (D-0610) is removed.
- **Samples:** the greeting and card-line sample tables become the designer-approved plain lines (the eight anchors and the designer's own "Name's Erik. Hear ya looking for someone good with plants?" and "Hey cutie, checking up on me?"), each with its Persona, one dealt per call as now (D-0611).
- **Card line and remark:** small talk about what they are doing right now or a question back, 3 to 9 words, the same bar.
- **Persona:** take ONE archetype, or two that pull against each other, never two that mean nearly the same; the Persona is two to four words; with one archetype, one plain word in front for a personality trait it does not show; no third stacked word, no "with a ..." tail beyond four words. Samples from the designer-approved list (Diligent klutz, Stoic sweetheart, Cynical miser, Genki femme fatale, Friendly blood knight, Cruel schemer).
- **System line:** "gritty" goes; "people talk plainly, as real people do" comes in.
- Proof: suite and typecheck, the prompt snapshots, a zero-context read, and the same 30 lab recruits rerun on the stand-in, shown to the designer beside the gold-standard lines.

## Consequences

- Phase 2 brings `quest/dialogue.ts` stock tables (HOOK, AFTER, END, REPORT_LINES, CARD), `atoms.ts` QUIRKS and the run and report prompt wording ("tease") to the same bar.
- New game needed on merge (the request shape changes).
