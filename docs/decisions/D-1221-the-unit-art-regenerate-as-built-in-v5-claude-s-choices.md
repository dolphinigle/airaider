---
id: D-1221
title: The unit art regenerate as built in v5 (Claude's choices)
status: accepted
date: 2026-12-02
decided-by: claude
supersedes: []
amends: [D-1212]
superseded-by:
evidence: [E-0429]
sources: [design/unit-redraw.md]
---

## Context

D-1103 point 873 asked for the in-game unit art regenerate (D-1215), following the handover design/unit-redraw.md (then unit-art.md) and D-1209 to D-1216. It was built on branch `build/unit-art` in five packages:
1. the engine deal, traits and edits;
2. the pure TypeScript core;
3. the server pipeline;
4. the web UI;
5. the text UI.

Each package was verified by a second agent. One live regenerate ran in the browser: Petur Toft, $0.055 of OpenAI, about 3 minutes.

## Decision

**Where each part runs**
- The deal, the writer prompt, build() with tidy, the spec check and the v76 prompts are pure TypeScript in `v5/src/unitart/`.
- The OpenAI calls (the Luna look write, the image generation and the edit) run in the AI server, `v5/server/unitart.ts`, at medium quality with a transparent background.
- The cut, the code checks, the Haiku height and check reads and `tools/fx-read.py` run as a Python subprocess. That is a prototype shortcut; the real game ports it to our server (FT-064).
- The CLI runs the same regenerate in process.

**Storage**
- Each regenerate writes a new folder, `img/gen/<merc>-<time>/`, a gitignored link to `/home/irvan/airaider-assets/gen`.
- The merc stores paths only (`artSet`).
- The new art waits in `artNew` until Keep new or Keep old.
- Keep old leaves the folder on disk.
- No second redraw starts while new art waits.

**The recruit deal** (every unit, thralls and captives too; only a merc gets Redraw):
- Body comes from the art table's quota for the race and gender.
- Height is one of the table's heights with that body.
- Bulge: 1 in 3 for bara, musclegut and bear; for hunk, min(1, 2 ÷ the hunk count) (D-0838).
- Fur: kin men are furry by the table's share, otherwise ears only; dragonkin men have scales.
- Work job is the top work skill.
- The deal runs on its own hashed random stream.

**Traits** (amends D-1212):
- Body type is a new trait kind with no stat.
- Tall and Short come from the height: the top and bottom fifth of the race and gender's 45 table heights. They are re-derived when the height is edited, and keep their fight effects.

**Edits** (D-1216: no AI):
- Name: 1-24 characters.
- Height: whole cm, clamped to the table's range.
- Archetype: one or two known names; it never rewrites the persona or the bio.
- Lore: up to 300 characters.

**Scale**
- A merc shows at its stored height. A height edit rescales at once.
- A regenerated set uses the cut canvas's scale, 501 px for 220 cm.
- The height read accepts a head within 20 px of the first head-wide row, so a raised weapon is not read as height. It falls back to the idle's alpha box.

**Checks and reads**
- Frames failing the edge or standing checks are shown with a short note; there are no re-rolls.
- Reads run on Haiku in the prototype. The Luna online read (D-1208) is not built.
- The effects read is a separate pass.

## Consequences

- Still open:
  - test the Luna read once on E-0429's two v76 sheets;
  - shared sheets (not yet redrawn) holding a weapon up still stand short in battle (older than this build);
  - beast-form mercs get the ordinary prompts.
- Fat and Skinny are gone with their CON and food effects; older saves may carry them as unknown traits until a new game.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
