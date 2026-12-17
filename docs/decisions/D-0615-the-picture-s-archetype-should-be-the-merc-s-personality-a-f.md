---
id: D-0615
title: The picture's archetype should be the merc's personality: a finding and a proposal
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0208, E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-14, reading the hand-written ideal greetings (E-0215), verbatim:

> in particular really missing mean responses. dont we have the archetypes / personas? btw i was wondering if the archetype / persona is WRITTEN into the characters, or if our persona writing is bad. for example, see the table used to generate the charcter images (find the artifact), it has personas there which i think are pretty good. says directly like tsundere etc.

**What the code does (checked 2026-11-14):**

- The unit art table (E-0208, 540 rows: 45 a race and gender) gives every picture an `archetype_family` (63 kinds: genki 36, stoic warrior 32, gentle giant 22, kuudere 22, tsundere 17, bad boy 16, onee-san 14, ojou-sama 14, sadist 7, heartless sellsword 8, gruff grump 8, delinquent 10 and more), a `personality` line ("prickly, brave, a bit clumsy; guards what she means to beat"), a `twist` ("rival knight who swears she stays only until she beats the captain in a duel"), an `expression` and a `body`.
- **The game uses that table for the picture only.** A merc's picture is picked by race, gender and top skill or fighting style (`artKey`). Its personality is rolled apart: two or three of the 24 personality traits (12 pairs of opposites) and a mood; the recruit AI call writes the Persona, the speech tone and now the greeting from those rolled traits. Nothing of the row's archetype, personality or twist reaches the merc. No engine file reads them.
- So a merc drawn as the tsundere tower guard can be rolled Gregarious and Kind, and its Persona and lines follow the roll, not the picture.

**So, to the designer's question:** the archetype is not written into the characters, and the persona writing is not the weak part. The prompt is given thin input (two virtue or vice words) while the rich character (archetype, personality, twist) sits unused in the art table.

## Decision

**Proposed, waiting for the designer:** the picture's row becomes the merc's character.

- When a recruit is made, its picture's row gives it an archetype, the personality words and the twist, stored on the merc and fixed for life (the picture can change with the top skill today; the character must not).
- The recruit AI call writes the Persona, the tone, the greeting and the card line from them, and the quest and end-of-week dialogue read them, so a tsundere reads as a tsundere everywhere and matches its face.
- **Open with the designer:** (1) the rolled personality traits (they move attributes and Morale): keep them rolled apart (the chips can then contradict the character), or derive them from the archetype (one small table, archetype to one or two traits; coherent, and the trait roll stops being random); the proposal leans to deriving them. (2) Whether the picture should also stop changing when another skill overtakes (a face that changes is its own oddity). (3) FT-008, body type as a trait, is the same question for the row's `body`.
- Not built. The hand-written ideal set gets a third part written from 36 table rows (archetype, personality, twist) so the designer can read what this gives before ruling.

**Rejected by the designer, 2026-11-14, verbatim:** "no what im asking is, what fields do mercs in the game currently have? eg persona? examples entenes? what AI GENERATED fields they have? for image not matching ist because were using \"template\" images. in real game the images will be ai generated."

So the picture is not the source of the character: the pictures are templates for now, and in the real game a merc's picture will be generated from the merc. The question that stays open is the other way round: whether a merc should carry an archetype and a twist of its own (the art table's persona format, which the designer called pretty good), written at recruit time, from which the lines and later the generated picture both follow.

## Consequences

- If accepted: a rule change at recruit creation (the golden changes), the recruit prompt reworked around the archetype, and the mismatch between a merc's face and voice goes.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
