---
id: D-0569
title: Unit art recipe: the refined base template (prompt-final.mjs) with the accepted splash wording, per-character slots and the pose-writer rules; amends D-0565
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0565]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0565 fixed the unit art design and left the prompt wording open: "the prompt itself can be improved as needed". The designer asked for Fable to refine it, with a goal: "the prompt should serve as the BASE for when we later decide to finally allow making images 'on hte fly' instead of precreating images for all character combinations. by BASE i mean ofc itll have to write new stuffs, but it has the fundamnetal parts". They also gave priorities: "the most important aspsect is IMAGE QUALITY, not the 'oh no it crosses border' etc.", and "if its shortest prompt that maximize quality then do that."

Fable's pass (E-0206, 91 test calls, $2.20) split the two prompts into fixed parts and per-character slots, and tested them on the two test mercs and four new characters. Measured gains on the sprite sheet: clothes stay whole outside hurt, and the weapon stays in hand on the walk. Rendering did not improve with wording. The designer judged Fable's splash worse than the accepted one, and the wolf's blade over the shoulder wrong on the sheet.

## Decision

The designer, verbatim:
- "for splash art, going out of border is fine. the before one is better than the new one."
- "the sprite sheet for the wolf has very very off looking blade. i think its the pose maker fault, they should pose it so the pose can fit in one cell. holding a blade horizontally over his shoulder does not fit."
- "anyways in general looks good! save and record first."

**The unit art recipe is E-0206 `prompt-final.mjs`.** The design of D-0565 to D-0568 is unchanged.

1. **A base template.** The fixed parts (layout, grid, style, scale and framing, frame rules, art rules, background) are written once for any character. The slots (`SPEC_FIELDS`: who the character is, the splash pose, the expression, idle, attack, hurt, victory, serious, leisure, rest {pose, a, b}, work {trade, pose, a, b}, optional faces) are filled per character. They come from the reviewed specs for the fixed set, and from an AI spec writer on the fly later.
2. **Splash and faces (call 1):** the accepted round 9 draw c wording, minus only its "fit inside the panel with room to spare" clause. A splash may run past its border. Fable's splash rewording is dropped.
3. **Sprite sheet (call 2):** Fable's refined wording, which keeps the clothes whole outside hurt, names the weapon in the walk, and uses pixel sizes in the layout.
4. **The pose-writer rules** (E-0206 `pose-writer-rules.md`) bind whoever writes the slots. Every narrow-box pose fits its one cell, weapon included. A long weapon stands upright close to the body (planted, held upright at the side or in front, or slung on the back), and goes level only in the wide attack box. Also: serious per merc and held (D-0566), leisure held (D-0567), compact rest and work (D-0568), minimal props, tears only on hurt, the art appeal rules.
5. **Unchanged:** the model, both calls at medium, the cutter, the 20 px row re-roll rule, and the uses (D-0565).

## Consequences

- **Cost:** about $0.043 a merc.
- **Confirm round:** the wolf's sheet with his sword upright (idle, hurt, carried on the back in the walk) fits every narrow box. The wind-up still raises the sword overhead past the line; it is left as is ("fine ish"). The alchemist re-rolled once for row heights.
- **Samples:** E-0206 `samples/recipe-*`.
- **Next:** put the two test mercs' art into the game before the full set. The full set needs specs rewritten for the current skills (the combat overhaul moved weapons to styles), to these rules.
- **For the designer's eye, still open:**
  - chibi women read cute;
  - "chuunibyou" as a persona word may pull a face younger;
  - the wolf's splash shows nipples on his furry chest.
- **Design page:** ui-ai.md (Images) is updated.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
