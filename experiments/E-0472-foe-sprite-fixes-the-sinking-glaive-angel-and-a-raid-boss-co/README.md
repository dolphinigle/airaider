---
id: E-0472
title: Foe sprite fixes: the sinking glaive angel and a raid boss corpse with three hands
date: 2026-12-07
status: done
type: lab
question: Why does the halberd angel sink into the ground, which raid-at-home boss corpse has three arms, and can both be fixed in place on the shared foe art?
verdict: "The Glaive angel's (celestials--frontline-mage) top row was cut at its waist because the drawn sheet had no first row line; the Bandit King's corpse (bandits--balanced-fighter--boss) had a third fist. Both are fixed in the shared game-arch store for $0.12; the same cut fault also broke the Nodachi palace guard, redrawn too."
decisions: [D-1103]
commit:
---

## Question

The designer, playing (D-1103 points 1197, 1198): "btw pls fix the angel with halberd sprite, the guy is sinking on the ground. and one of the "raid at home" bosses have three arms on his corpse". Find the sets, the cause (the art, the cut or the fx.json ground point), fix them the way the pipeline supports, and count the class.

## Setup

- Placement: `v5/src/web/stage/actor.ts` puts each frame's fx.json `points.ground` on the stage floor (`P`, `applyT`), so a figure sinks when its frame ends above its feet or its ground point sits above them.
- Measures in code: per-frame alpha bounding boxes and bottom-row widths over every game-arch frame (13,416 frames); the cutters' reports (E-0433 `cut-report.json`, E-0439 `checked/*.json`) for row lines the model did not draw.
- Image reads: Haiku only (frames converted to PNG/JPG, enlarged crops, idle-against-corpse pairs).
- Redraw (the normal sets, whose E-0433 source sheets no longer exist): each set's E-0433 prompt (`/tmp/airaider-v6-music-work/.../E-0433.../prompts/<slug>-<i>.txt`) brought to the current sprite rule by `make-prompt.py` (opaque on the magenta template, `INK_SHEET`, the Effects line, the magenta Background line last; E-0439's held-item line), `draw.mjs` (images/edits, gpt-image-2.5-sunburst, 1280x1008, medium, opaque; inputs `t-foe-v76c-mag.png`, E-0431's v76c template with its clear px made #FF00FF, and E-0393's style strip), keyed by `magenta_key.key_sheet`, cut by `v5/scripts/cut-foe-sheets.py --layout v76` (specs and poses from E-0433), read by `tools/fx-read.py` (foe3, Haiku).
- Corpse repair: `edit.mjs` (images/edits, one frame, medium, opaque) on the corpse frame enlarged x2 on flat magenta (1536x1024), keyed by `magenta_key.key`, scaled back into the same bounding box.
- Prompts: `angel-sheet-prompt.txt` (1,354 words), `nodachi-sheet-prompt.txt` (1,401), `corpse-edit-prompt.txt`. Costs in `cost.jsonl`.
- Backups of every replaced game-arch file: `/home/irvan/.claude/jobs/8f3b2ebd/tmp/art-backup/<set>/` (with the old symlink targets in `links.txt`).

## Result

**The angel.** "Glaive angel, celestial" (celestials--frontline-mage, normal, E-0433). Its sheet's first row line was never drawn (E-0433 cut report: row line at 332 `drawn: null`, rows 332/390/273), so the cutter used the template's line and cut idle, idle B, hurt and battle cry at the waist: Haiku, "the frame ends at the waist/upper thigh, so no legs or feet are visible". The game stands the cut edge on the floor, so he looked sunk to the waist. Its elite (feet visible) and the Host paladin were fine. Not a ground-point fault: the fx.json ground points sat 5 px above the alpha bottom, as in 90% of sets.

- Redraw r1: 9 of 9 lines matched, Haiku's height read, standing frames 91-103% of idle. Haiku: full body with sandals in every standing frame. Two cell crossings: the cast wind-up's glaive ran over the line into the cast cell, so the blade was clipped and its tip sat as a stray piece in the cast frame. `blade-fix.py` re-cuts the cast wind-up exactly as `cut_v76` does with the blade's crossing part added (1,922 sheet px) and deletes the stray piece from the cast frame; Haiku: "the glaive is whole ... no stray floating blade".
- A re-roll r2 was worse (standing frames at 81-83% of idle, the same blade crossing) and was not used.
- The fx-read's ground points for the standing frames were set to y 752.6 (the 0.98 line most sets use): the read had given 745 on idle and 758 on attack, a 13 px hop.

**The class.** The same undrawn-row-line fault: 2 of E-0433's 208 normal sets (the angel and the Nodachi palace guard, eastern-empire--heavyweight, whose idle, hurt, kneel and wind-up had no legs and stray pieces of the next row; both rows undrawn). Both are redrawn; the Nodachi r1: 9 of 9 lines, Haiku full body in every frame (the kneel's planted blade touches the floor). In E-0439's 1,469 sets, 3 have an undrawn row line; Haiku sees whole bodies in zombies--balanced-fighter--elite and slimes--paladin--boss, and feet clipped flat at the bottom in eldritch--animal-master (feet still there; not redrawn). A looser measure (a flat bottom row, width over 150 px, on a top-row frame) hits 358 sets: figures drawn standing on the cell's bottom edge, soles cut flat; Haiku read feet visible on the samples, so this is not the sinking fault.

**The corpse.** A raid at home (`makeThreatQuest`, `quest/board.ts`) fights Bandits; a debtor's raid fights the debtor faction's type (the nine faction types). Haiku read all 160 boss corpses of these ten types, one at a time, enlarged: 21 counted over two hands; a second "own hands only" pass and an idle-against-corpse pass agreed only on the Bandit King (bandits--balanced-fighter--boss): a fist on the sword, a hand on the ground and a third fist beside it with its own cuff (5 of 5 reads three hands). The Anvil Wall (dragon-throne--guardian--boss) read three once and ambiguous otherwise; not changed.

- The edit removed the third fist and its cuff (7,280 px); the figure stayed in place (IoU 0.958 with the input at zero shift; mean colour change 11/255 on the shared pixels). Haiku after: "DESIGN ARMS: 2, CORPSE ARMS: 2"; against the old frame, "about the same ... no clear new" blemishes. The corpse frame's box and its front-hand point moved to the new figure.

**Cost:** $0.117 at list price (three sheets at $0.031, one frame edit at $0.025) plus about $0.013 of Haiku effects reads.

## Verdict

Both reported faults are fixed in the shared store (`~/airaider/2/.enemy-art-run/game-arch`, which every folder's `v5/public/img/units/foes/arch` links to, and the same files in `~/airaider-assets/foes/arch`), with the Nodachi palace guard fixed as the one other case of the same cut fault. The cut's signature, a row line the model did not draw, is in both cutters' reports and finds this fault without image reads.

## Next

- eldritch--animal-master (feet clipped flat, undrawn row lines) and the Anvil Wall's corpse (one read of three hands) are left for the designer to look at.
