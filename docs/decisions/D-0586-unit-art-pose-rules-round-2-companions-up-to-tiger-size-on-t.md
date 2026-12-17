---
id: D-0586
title: "Unit art pose rules round 2: companions up to tiger size on the character sheet, beast form shown two-in-one, work trade on the sheet, leisure from what the merc likes"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0041, E-0206, E-0208]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Before writing poses for the 540-row E-0208 table, Claude traced the old pose rules (E-0206 `pose-writer-rules.md`) and the re-roll lessons of E-0041 and E-0206, and found clashes with the new table: 21 rows with a companion or a big summoned spirit "in every pose" (a bear, a stag, a boar, an ancestor dragon rising behind him) that cannot fit one narrow sprite cell; 28 fight-style keys per table with no work trade; Beast form written into `gear`, which goes into every box of the sprite prompt; 14 shoulder carries and 30 worn-out outfits in the table text; tongue-out faces the designer had disliked. Claude listed the consolidated guidelines and the designer ruled on them.

## Decision

The designer, verbatim:

- Companions: "depends on the compion for the ones that fits like dogs, eagle, it can fit. for the big ones, probably just change to a smaller animal. i think limit is like tiger?" Then: "one cell, weapon/animals included. 'the only extra figure is a companion no bigger than a tiger' is NOT poser guide, its the one that wrote the character sheets. (pls fix the sheets)."
- "A bulge, cleaveage or thigh window is fine". "remove the 'at most one seductive cue' what for?"
- "'no tongue out' is like limit tongue out to at most one pose, and only if its absolutely appropriate to the character."
- "also later for posing we want varying splash poses too."
- "leisure: doesnt have to hold exaclty one small item? i think should just say this should vary and should be based on what the merc likes or probably likes based on their profile."
- "rest: put 'etc' there."
- "'fighters get a trade that fits their persona' -> should be character sheet duty, fix it in the table earlier first."
- "natural weapons: they fight with their own clawns, fangs, tail, or innate abilities like dragon breath, etc."
- On worn-out outfits: "torn ragged scorched is fine though? like ragged clothing or rugged on some? its a 'clothing choice'? actually its missing from list of clothing? you probably want to add a little like 1 per combination or something?"
- "Beast form: for the splash, should be merc in the 'human' form front and center, and his beast form 'mirroring' him on his back. so like two-in-one pose. for the sprite, the beast form should appear in the wind-up and attacking. it CAN (optional if appropriate) appear in defending, victory, damaged, rest, work."

So:

1. **The character sheet (table) owns who is in the picture.** A companion or summoned spirit is at most tiger-sized (dogs, wolves, big cats, eagles, hawks fit); bigger ones become a smaller animal. Every pose fits one cell, weapon and animal included.
2. **The character sheet owns the work trade.** Every row gets a `work` skill: its own key for a work-skill row, a work skill that fits the persona for a fight-style row.
3. **Art rules:** a bulge, cleavage or a thigh window is fine. There is no cap on seductive cues. Tongue-out appears in at most one pose, and only when it is absolutely in character.
4. **Natural weapons** fight with their own claws, fangs, tail, or an innate ability (dragon breath and the like).
5. **Beast form:** the splash is two-in-one: the merc in their own form front and center, the beast form mirroring them behind. In the sprites the beast form shows in the wind-up and the attack, and may show in idle (the guard), hurt, victory, rest and work where it fits.
6. **Leisure** varies and comes from what this merc likes, or probably likes, from their profile; it is not limited to one small item. **Rest** lists examples and ends with "etc."
7. **Ragged clothing is a clothing choice:** about one row per table (1, at most 2) wears a deliberately ragged, torn or scorched outfit (`clothing_subtype` "ragged"); it keeps that wear in every box and hurt adds the new tears. Every other outfit is whole.
8. **Splash poses vary** across the set; the E-0041 Fire Emblem Heroes and Live A Hero pose research is the pool.

## Consequences

- E-0206 `pose-writer-rules.md` is rewritten to these rules; the companion size, the work trade and the beast-form look move to the table brief (E-0208 `brief.md`), and `table-check.mjs` checks the new `work` and `transform` fields.
- The E-0208 table gets a fix pass: `work` on every row, `transform` split out of `gear` on Beast form rows, big companions shrunk, shoulder carries reworded, and worn-out outfits reworded to whole except one ragged row per table.
- `prompt-final.mjs` gains a wind-up slot for Beast form and a two-in-one splash for it.
- Memory `character-art-appeal.md` carries rule 3.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
