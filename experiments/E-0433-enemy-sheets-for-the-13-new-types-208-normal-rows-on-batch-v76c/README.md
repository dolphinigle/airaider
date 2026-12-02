---
id: E-0433
title: Enemy sheets for the 13 new types: 208 normal rows on Batch (v76c)
date: 2026-12-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the 13 new enemy types' 208 normal sheets, drawn on E-0431's tested v76c setup on Batch, cut cleanly into the game's frames?
verdict: "Yes: all 208 sheets drew (no refusals, $3.13 on Batch) and cut into the game on the v76 layout; 134 with all ten frames clear of their cells, 195 scaled by Haiku's head-and-feet read; the corpse reads knocked out more than dead on 149 of 208 (the open question in the handover)"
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

- **Drawn:** 208 of 208 sheets in 13 batches, no refusals, $3.134 (the handover estimated about $3.15). Every batch landed within its 24-hour window; the last three types (Celestials, Elven Woods, Zombies) took longest in OpenAI's queue.
- **Cut** (`wire.sh`: `name.py`, then `cut-foe-sheets.py --layout v76`): 208 of 208.
  - Lines: 206 of 208 matched all nine of the template's lines within 60 px.
  - Cells: 134 have all ten frames clear of their cells. Touches by frame, in the drawn sheet: cast wind-up, wind-up, cast, corpse and battle cry about 12-19 each.
  - Rows: the model drew them unequal on most sheets (row heights such as 352 / 315 / 341). The cutter follows the drawn lines, so this costs nothing.
  - A drawn border or extra row line on 27 sheets: read as line, not figure.
- **The height read:** 195 of 208 sheets are Haiku's (up to three asks); 13 fall back to the idle's alpha box. Their px per cm runs 1.16 to 2.95: small creatures are drawn large and scaled down.
- **The canvases, widened:** on the first cut, 59 of 160 sheets had a frame past the game canvas's left edge (82 of 1,600 frames, median 86 px). The causes were a back swing, a tail or a companion more than 140 cm behind the body on E-0403's canvas (640 / 1280, body on x 320). The v76 canvases are now 960 / 1,600 with the body on x 480; the actor aligns frames by the idle's own ground point, so a sheet's canvas size is its own. After the re-cut: 1 sheet, 1 frame.
- **Effects reads** (`tools/fx-read.py`, foe3): all 208, about $1.5 in all (the first 160 read twice, once per canvas). Every idle's ground point sits at x 394-528 (median 480).
- **One Haiku read a sheet** (`sheet-read.py`, $0.36): "no" answers to the layout questions:
  - rows equal: 166 (true, and harmless, as above);
  - the corpse clearly dead, two moves: 149. Most say the body lies with its eyes open and reads knocked out. This is the handover's open question (section 7, point 884);
  - inside its cell: 84;
  - no effects: 54 (small sparks or bursts painted despite the no-effects line);
  - on the ground: 36;
  - one character, one size: 20;
  - separators only: 8.
- **A check at game scale:** seven new and old sheets (idle and attack each) laid out by the actor's rule and read by Haiku. All 14 frames whole, feet on one line, no misaligned pair; sizes plausible 7, new against old style 7.
- **Wired:** `v5/src/web/foe-arch.json` holds 560 entries (352 + 208). The 208 carry `drawnCm`, so the game scales them by the read. The 13 new types now show their own sheets, not their stand-ins' (D-1223).
- **No results page:** the designer, on the hold art, "no need gallery page, its never rea" (point 899). `page.py` is kept for when one is wanted.

## Verdict

The v76c setup held at full scale: 208 sheets on Batch at the handover's price, no refusals, every sheet cut and in the game. The cutter's 60 px line match and the checked height read carried the drawn variance. One thing is unsettled: most corpses read knocked out rather than dead (eyes open), as round 3 warned. If it reads wrong in play, the corpse clause is the one line to change and the 208 corpse cells the ones to redraw.

## Next

- The designer judges the corpse in play (handover section 7).
- Boss art and the first 22 types' redraw stay open (FT-063).
