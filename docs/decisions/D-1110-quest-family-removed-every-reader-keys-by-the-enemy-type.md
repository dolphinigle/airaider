---
id: D-1110
title: "Quest.family removed: every reader keys by the enemy type"
status: accepted
date: 2026-11-23
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0387, E-0388]
sources: []
---

## Context

The designer, verbatim (D-1103 point 170): "enemy type = family isnt it??? its just renamed?" Yes: the 22 enemy types (`Quest.foeType`,
`data/foes.json` types) replace D-0310's six families (point 146). The code still carried `Quest.family`, the type's nearest old family
(`artFamily`), read by the placeholder art, the fallback boss names, the Unknown checks and two prompt lines. This record is the
cleanup's engine choices; it changes no rule and no dice.

## Decision

- **`Quest.family` is gone**, with `FAMILIES`, `Family` and the dead `FAMILY_TYPES` (data/content.ts) and `artFamily` (data/foes.ts).
  The Unknown checks read `foeType === 'Unknown'`.
- **Fallback names:** the foes stay `defaultFoeName(type, arch)` ("Slime Thrower"). The boss is its type's singular plus the card's boss
  word, the word the quest card call is dealt to build the boss name on (`bossWord`, same hash key): "Skeleton Widow", "Bandit Captain".
  Hash-dealt, so no rng draw moves.
- **Prompt words:** the quest card and run requests carry `foeType` (the field was `family`). Both prompts print the type's name and its
  `look` line from foes.json: "Foes: Slimes (oozes and jellies: engulfing blobs, acid spitters)." Unknown's look line is a rule note, so
  it prints "Unknown (something nobody can name)", the old Unknown words. One helper, `foeWords` in ai/prompts/common.ts; the old
  `FAMILY` gloss map is gone. About eight more words a prompt.
- **Art:** the old family sheets stay only as the fallback for a type with no sheet of its own (today Spirits). `web/look.ts` derives
  that family from the type (its own `ART_FAMILY` map, moved from data/foes.ts), and the poster's icon is that family's icon (`foeIcon`).

## Consequences

The art map is display-only now and lives in the GUI. Once Spirits has a sheet, the map serves only the poster icon. design/ quests.md,
combat.md, ui-ai.md and preload.md say enemy type where they said family.
