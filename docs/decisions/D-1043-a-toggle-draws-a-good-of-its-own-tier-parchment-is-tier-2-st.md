---
id: D-1043
title: "A toggle draws a good of its own tier; parchment is tier 2, steel tools tier 4"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1042, D-0901]
superseded-by:
evidence: []
sources: []
---

## Context

D-1042 gave five buildings one toggle a tier. It dropped two parchment toggles (the Workshop's Blueprints, the Training Ground's Manuals) because parchment was a tier-3 good and those buildings needed a tier-2 toggle. The designer then re-tiered parchment and ruled on toggles whose good sits a tier below them.

## Decision

The designer, verbatim, in order:
- "actually after reading all this, i think parchment should be moved to T2 instead."
- "supposing this propose the new fixes"
- "T2 on T3 is a mistake in general. for library make T2 use parchment instead of oil, T3 use magic scrolls. for common room, change parchment there to magic scrolls."
- "any other \"wrong tier\" toggles?"
- "https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq#goods update this thing too"

1. **Parchment is a tier-2 good** (hides or flax at the Workshop, as before).
2. **A toggle draws a good of its own tier.** A tier-2 good on a tier-3 toggle is a mistake in general (the designer); Claude reads the same for a tier-3 good on a tier-4 toggle.
3. **The Library:** T2 Copying (parchment) replaces Lamplight (oil); T3 draws magic scrolls (named Arcane Archive by Claude); T4 Annals (ink) stays.
4. **The Common Room's Reading draws magic scrolls,** not parchment.
5. **With parchment at tier 2** (Claude's table, shown to the designer, who corrected only the Library and the Common Room in it): the Workshop's T2 toggle is Blueprints (parchment), so Leather Aprons is not added; the Training Ground's T2 toggle is Manuals (parchment), so Training Dummies is not added.
6. **The other wrong-tier toggles** (Claude's proposals, shown to the designer as a table and taken as accepted with "update this thing too"; the designer may overrule any of them):
   - **Steel tools are a tier-4 good.** Nothing is made from them, so the Mine's, Workshop's, Tailor's and Training Ground's tier-4 steel toggles need no change. The Infirmary's Prosthetics and the Torture Chamber's Steel tools (both tier-4 items) fit too.
   - **Armory:** T3 Refitting (belts and clasps), moved down, replaces Scouring (soap); T4 Parade Dress (fine clothes), new.
   - **Work Yard:** T3 Work Gloves (gloves) replaces Work Boots (boots).
   - **Alchemy Lab:** T3 Crucibles (pottery) replaces Coal Burner (coal); T4 Catalysts (dark essence) replaces Glassware.
   - **Tailor:** T3 Iron Needles (iron tools) replaces Patterns (parchment).
   - **Smithy:** T3 Casting Molds (clay) replaces Whetstones (stone). The designer on stone there: "smithy is deifnitely misplaced stone, fix it."
   - **Museum:** T4 Jewel Cases (jewelry) replaces Vitrines (glassware).
   - **Market:** T4 Dyed Banners (dye) replaces Display Cases (glassware).
   - Glassware stays a tier-3 good: potion, a tier-3 good, is made from it.
7. **Left as they are** (Claude's recommendation, not yet ruled): the nine tier-2 toggles that draw a tier-1 good (linen, water, vegetables, wood). Toggles start at tier 2, so a tier-1 good has no toggle tier of its own. The Tavern's tier-4 Glassware item still draws a tier-3 good.

## Consequences

- `docs/production-chains.html` carries all of it; `v5/src/engine/data/ledger.json` is ported from it and the toggle draws and goods' values are re-derived (E-0376). The Production Chains artifact is republished.
- Oil loses the Library, soap the Armory, boots the Work Yard, coal the Alchemy Lab, stone the Smithy, glassware three tier-4 toggles; each keeps other consumers.
