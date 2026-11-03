---
id: D-0335
title: Ability names come from the move's effect and the merc's personality
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends the abilities call's name line (ui-ai.md; D-0293's "the AI renames them")
superseded-by:
evidence: [E-0046]
sources: []
---

## Context

The designer (2026-11-03): "battle abilities name now doesnt feel like attack name. E.g., "whale's due" for greatsword". The old name line asked for a name "in X's voice, from their weapon or old trade", so names came from the trade (Whaler's Due, Open Ledger). E-0046 tried variants A–M on 24 logged prompts, with Haiku and Sonnet as the stand-ins.

The designer's steps:
- turned down dealt blow words: "i dont like you suggesting blow words";
- called the bio-flavored names "uncanny … kampungan";
- asked for names "named AFTER what the skill effect is, not necessarily the merc background, but among the name candidates think what the merc in his personality will name it";
- dropped the "Cleave of the Sea" example and the "sound cool" sentence: "write something like: "For example, humble people give standard names, etc"".

Variant M (the trade and backstory left out, personality in) won: "(1) is good!".

## Decision

1. **The name line** of the abilities call, for battle and weak abilities alike:

   > name: a fantasy-skill name for the move. Based on the move's effect and mods, think of a few names that tell what it does, then pick the one this merc, with their personality, would choose. For example, humble people give plain, standard names; proud people grand ones; cruel people menacing ones. It is a name, not a saying.

   "and mods" appears only when the move takes mods. The last sentence is Claude's fix for M's idiom misses (Off You Go, Pay Dirt); the designer approved M with it proposed.
2. **The call's input about the merc** is their name, race, gender and personality traits. Their trade and backstory are left out of this call; other calls keep them.

## Consequences

- ui-ai.md's abilities-call line changes. The prompt sample in `v5/test/prompts/` is regenerated.
- Names now follow the merc's temper: plain for the humble, menacing for the cruel and grand for the proud (E-0046 M).
