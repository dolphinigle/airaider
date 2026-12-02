---
id: E-0433
title: Enemy sheets for the 13 new types: 208 normal rows on Batch (v76c)
date: 2026-12-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the 13 new enemy types' 208 normal sheets, drawn on E-0431's tested v76c setup on Batch, cut cleanly into the game's frames?
verdict:
decisions: [D-1218, D-1222]
commit:
---

## Question

The handover `docs/design/enemy-art.md` (D-1103 points 885, 886): draw the 208 `rank: "normal"` rows of E-0432's tables (13 types × 16 archetypes) on the setup E-0431 round 3 passed (40 of 40 frames clear, no painted effects, every curled corpse inside its cell), cut them with the v76 layout added to the game's cutter, and wire them into the game beside E-0403's 352. No re-rolls (point 170); a refused sheet is reworded and drawn direct (point 314). Expected cost about $3.15 for the images on Batch, plus the Haiku reads; no cap on an image task the designer instructs.

## Setup

- `run.mjs prompts|submit|poll`. The prompt is E-0431 `sheet.mjs` at ROUND=3, built row by row from E-0432's tables. It reproduces the four round-3 demo prompts byte for byte: golems, wolfkin-tribes, western-kingdom and southern-isles. The demo rows' own fixes (`rows2`, `rows3`) apply only to the row with the demo row's name.
- Prompts are 1,067 to 1,323 words. They are in `prompts/<slug>-<i>.txt`, with the Background line last.
- **Asserts:**
  - no "slave", no empty field;
  - no dog, hound or wolf as an animal (point 288): wolfkin's wolf head, ears, tail and fur, and a wolf skull, are allowed;
  - every fix must apply.
  - E-0431's two outfit fixes apply only where the outfit line is present: unclothed monsters have none.
- Model: gpt-image-2.5-sunburst, images/edits, 1280x1008, medium, transparent background. Inputs are the v76c template (`E-0431 templates/t-foe-v76c.png`) and E-0393's style strip. One batch per type.
- **Audit (D-1214):** 13 zero-context Opus readers, one per type, each on a different archetype's row:
  - catfolk-bazaar-0, celestials-2, devils-4, dragon-throne-6, eastern-empire-8, elven-woods-10, golems-12;
  - northern-jarldom-14, orc-horde-16, southern-isles-18, western-kingdom-20, wolfkin-tribes-22, zombies-24.
  - Shared-line findings are fixed for every row. Row findings go to `fixes.json` `rows`.
  - **The result:** 81 findings in `audit-1.json`.
  - **Shared lines fixed in `run.mjs`, mostly by cutting or moving words:**
    - "no fire, glows, rings, ..." loses "rings". Three readers took it to ban worn rings.
    - "Every layer ... torn only in the damaged cell, X included" moves "X included" before "is drawn". Three readers read it as "tear X".
    - "turned on the heroes to the right" adds "(a head bowed or thrown back still faces right)". Four readers flagged cells with a bowed or raised head.
    - The expression fallback becomes "idle B keeps idle A's". Idle B's face flickered.
    - The monster hurt line loses its "(a crack, a dent, ... shell, bark or scales)". It pulled the wrong surface onto a furred or dead body.
    - A monster is "the same creature", not "the same person".
    - "In the wide cells the body is in the left half and the reach runs into the right half." Two readers read the reach as kept in the left half.
  - **The curl, widened (point 884):** round 3's regex left 23 of 208 corpse lines with their own posture (toppled, flat on the back, face down, a mound where it stood), against the cadaver clause. Now the leading posture up to the first comma becomes "curled dead on <his/her/its> side". Limbless shapes keep theirs: a serpent's coils (celestials-20) and a round body legs-up (zombies-10). For these two the cadaver clause's "knees drawn up into the stand-in's curled shape" becomes "heaped low in the stand-in's place".
  - **Row fixes** (`fixes.json` `rows`, the 13 audited rows):
    - effect words cut ("snorting", "ringing", "shooting", "a drop of ink flung", "tracing a mark in the air");
    - "leaping" becomes "lunging" (feet on the ground);
    - turned-away bodies face right;
    - a long weapon raised to head height is held at the chest;
    - the golem's lump is one lump;
    - a second ring description is cut;
    - the pistol finger becomes the blade hand;
    - a satchel set down stays at the hip;
    - a cord belt both torn and fastened loses the tear.
  - **Left as set,** by the designer or earlier records (handover section 3.5; E-0431):
    - the generic garment list on the hurt line (8 readers named garments a row lacks);
    - the chunky proportions against a slender or thin build (4);
    - opaque layers;
    - clean hems against a fringe or a mouldering coat;
    - the skirt rule against a slit skirt;
    - the "cast" labels on a physical second move;
    - "vivid saturated colors" on a drab palette;
    - a hat fallen with the cadaver;
    - the wind-up and attack wording on a gun.
  - All 208 prompts render with every fix applying: 1,051 to 1,340 words.
- **Submitted** 2026-12-02 as 13 batches of 16 (`raw/state.json`).
- **The cut:** the v76 layout is added to `v5/scripts/cut-foe-sheets.py` (`--layout v76 --reads <dir> --poses <file>`). It uses `server/unitart/cut.py` for the masks, the figure, the ruler and the checked Haiku height read.
  - Haiku's ruler read varies: on E-0431's four round-3 sheets, 2 of 4 first reads fell outside the idle's alpha box. So it asks up to three times and keeps the first good read, else it uses the alpha box.
  - Frames are cut at 2.2773 px a cm with no cap. The tallest normal row is 235 cm.
  - `foe-arch.json` gets `drawnCm`, so the game scales by the read (as a regenerated merc set does, D-1215), not by the alpha box.
  - Tested on the four round-3 sheets: 9 of 9 lines matched on each, and all four reads were Haiku's after the retries.
  - The golem's drawn border reads as 5 row lines. Its attack frame's back swing runs 68 px past the canvas's left edge.
- `name.py` links each sheet as `raw/arch/<type>--<archetype>-sheet.png` and writes `specs.json`, `poses.json` and `hints.json`. It follows E-0403 `wire.sh` step 1.

## Result

## Verdict

## Next
