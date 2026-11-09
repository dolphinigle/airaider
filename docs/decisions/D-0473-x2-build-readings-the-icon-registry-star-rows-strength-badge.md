---
id: D-0473
title: X2 build readings: the icon registry, star rows, strength badges, the pull result screen and careful reveal, the Market's pull, the quest call's find leans split
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0127, E-0130] # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage X2 builds the GUI of the ticket puller the designer approved as a playable mock (E-0127), on top of X1's engine (D-0464, D-0466, D-0467; readings D-0472). The designer's feedback on the mock, verbatim: "for the traits, IMAGES (icons) instead of texts. texts bad. same for skills, IMAGES (icons) better that i can hover. for the star, '4star) is not very exciting? give it color, make it four adjacent stars or something? same for the 'probably' things, should be icons. text bad. skip the word FLAVOR." and "you can 'pull' several tickets at once. it should go to the 'result' screen, similar to gacha 'pull' results so its exciting." and "the flip should ALSO indicate what the ticket was so unit know the pull is from which ticket". These are the implementation readings where the mock and the decisions leave a detail open. No new rule and no number changed.

## Decision

1. **One icon registry, engine-side data** (`v5/src/engine/data/icons.ts`): the E-0127 mock's glyphs for every skill, battle skill, race, gender, body trait, mark, Material Type, Element, Style and Attribute (Doctor for the mock's Doctoring); personality and mood traits get glyphs too; a background or injury shows its kind's glyph. The GUI's skill, trait and attribute icons read it (one table). No two names a lean can carry share a glyph (a test).
2. **Text-UI parity:** the CLI prints the same facts with the name, the strength word and the glyph: strength glyphs ● Guaranteed, ◕ Probably, ◔ Maybe (shapes, not colours, as the GUI's badges), the icon glyph after the name ("● Guaranteed 4★ Doctor 🩺"); stars stay ★ text in the CLI. The Unknowns screen prints the strength key line (the GUI's Icon key in words). The AI never gets the glyphs (`leanText` stays words-only for the prompts and the forge lines).
3. **Star rows everywhere a star shows in the GUI:** `Stars` is the star row, so every existing star (unit star, skill stars, relic and Material stars, Craftsmanship, quest stars, Contracts lines) is a row; the expected Craftsmanship on the forge shows its nearest half star as a row with the exact number in the tooltip. Select menu options (the forge's star pick) keep text, since an option cannot hold an image.
4. **A Material ticket's star is its base star chip** (the gold double ring, "real: it becomes Craftsmanship"); a unit ticket shows its computed star as a row labelled in the tooltip "a label computed from the leans".
5. **The flavor line** is the ticket text after its kind and star prefix (`ticketFlavor`), italic and unlabelled, under the chips.
6. **The multi-pull opens on any step that reveals two or more Unknowns** (Meet and identify all on Unknowns, the Reward's drops, and the Market). The Market lists the reveal too (`rvall` with two or more Unknowns, else that one's `rv`), since bought tickets otherwise wait for the Unknowns screen; the met Strangers then wait on Unknowns as after any reveal, and the Market links there.
7. **Keep closes the result.** The mock's rating buttons, log and "pull again" were mock tools and are not built. Hiring, keeping and letting go stay on Unknowns and the Reward. The careful reveal for one ticket uses the mock's steps; the engine stores no strength roll number, so a lean's step shows its chance and whether it applied, and a Material's ladder steps are retold from its base and final star with the stop chances (`P.roster.ladderStop`).
8. **The cards are read live by `ref`**, so an AI name that lands while the screen is open shows; a card whose unit has gone keeps the engine's line.
9. **The quest card call splits a find's Guaranteed leans** into `leans` (skills and qualities: "known for") and `is` (race, body, gender, a Material's Type: what the find is), and finds are separated by semicolons: the zero-context prompt check (E-0130) read "known for Doctor, wolfkin" as a skill and as a third find.
10. **Skill Star-up (D-0308, D-0468) is not built in X2**: its price and whether it is built now are open in D-0464.

## Consequences

- ARCHITECTURE.md (X2) and ui-ai.md (Icons, the Unknowns row) updated. Test `test/pull.test.ts`; GUI check `test/gui/pull.mjs`. The GUI scripts `week.mjs` and `finds.mjs` close the pull screen after a reveal.
