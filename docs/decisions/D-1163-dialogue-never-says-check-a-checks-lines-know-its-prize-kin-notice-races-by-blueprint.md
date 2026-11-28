---
id: D-1163
title: Dialogue never says "check"; a check's lines know its prize; the Kin notice's races by blueprint
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's asks (D-1103 points 656-658); the wording is Claude's
supersedes: []
amends: [D-1114, D-1156, D-0599, D-1072, D-1122]
superseded-by:
evidence: []
sources: []
---

## Context

The designer heard mercs say things like "that combat check". The cause was the run calls' own wording, not the model (point 656):
- the step line read "Jammed winch, a Crafting check to get past it";
- the system rules read "For a check..." and "After a check...";
- the examples read the same way;
- the home-talk subject read "Umber pulling off the Roguery check on the way".

The designer also wanted the check's lines to know what happened, for example gold or lumber found (point 657).

Separately, the Kin notice still said "tick races" (point 658), but since D-1122 a race is ticked only once its faction's search blueprint is bought.

## Decision

- **In-world words, no new rule.** The prompts are for cheap models, so the fix rewrites the inputs rather than adding a rule.
  - The step line now reads `Jammed winch (needs Crafting) to get past it; a fail ends the quest. Odds: likely`.
  - The rules say "a step that needs a skill".
  - The home talk reads "Pell getting past the coins in a pitcher plant on the way". Without a curio name, it reads "the <skill> work".
  - The examples follow the same wording.
  - A test checks that no run prompt, before or after, contains "check" or "checks".
  - The Reward screen, the CLI and the quest board still say "check": that is UI, not dialogue.
- **The prize in words** (foresee.ts `prizeWords`, no numbers, as the model never sees one):
  - gold: "a purse of gold";
  - goods: "a haul of <good>";
  - an Unknown: "a fine recruit" or "an unidentified Material";
  - an item: its name, without stars;
  - a box: "a rare loot chest".
  - Before the step the line reads "to win <prize> there; a fail loses it".
  - After it the line reads "they won <prize>" or "<prize> is lost". The examples show the merc naming it.
- **The Kin notice.**
  - With no race search owned, the notice reads "Tick genders ... A race joins once its faction sends its search blueprint (the Embassy)."
  - The upgrade's description reads "tick genders, and a race once its faction sends its search blueprint".
  - The GUI's empty Races row says "none yet: a faction's search blueprint (the Embassy) adds its race".

## Consequences

- The text changes only. No rng is drawn, and the economy is unchanged.
- Prompts already cached for an old run do not match the new ones, so those runs make a fresh call.
