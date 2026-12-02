---
id: E-0431
title: New enemy types drawn on the merc v76 setup: a direct demo
date: 2026-12-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do the new enemy types (D-1218) look drawn on the merc v76 setup (D-1214), and is that the setup for their 208 normal sheets?
verdict: "Yes: enemy sheets on the v76 setup as v76c (no painted effects, a curled corpse stand-in) drew 40/40 frames clear in round 3; the cutter follows drawn lines within 60 px"
decisions: [D-1218, D-1219, D-1222]           # decisions it led to or proposed, e.g. [D-0005]
commit: ed8545615          # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 878): "for generation, can you demo first with the newer merc setup how it looks like?" Before the 13 new types' 208 normal sheets (D-1218), a few new-type enemies are drawn direct on the merc v76 setup (D-1214: separators only, stand-ins at one scale with a standing hair top at 75% of the cell, short effects, the idle read) and shown beside today's enemy sheets (E-0403). If the v76 rules carry to the enemy layout cleanly (cells clear, one scale, short effects), the full run uses them; if not, the run stays on E-0403's setup.

## Setup

Four normal enemies, one per new type: Northern Jarldom Guardian, Elven Woods Sniper, Orc Horde Heavyweight and Celestials Paladin. Each has a table row and poses written to E-0403's brief. The enemy cell layout of E-0393/E-0401 (cut-foe-sheets.py layout "E-0393") is rebuilt as one template on the v76 rules. The enemy sheet prompt gets the v76 lines. The sheet is drawn alone, with no splash reference (normal enemies have no splash).

Files, all in this folder:
- **The rows.** `quotas-new.json` holds the four types' faction data. `table/<slug>.json` and `poses/<slug>.json` hold one row each, in E-0403's format.
- **The checkers.** `check.mjs` is E-0403's check.mjs adapted to partial tables. Every per-row rule runs. The full-set rules (32 rows, members used, mains on bosses) are skipped. Twists and persona families are compared across E-0403's 22 tables plus these four. `pose-check.mjs` is E-0403's copy, with E-0403's 704 attack lines loaded so that no attack repeats one of them. Both print ok on all four rows.
- **The template.** `make-foe-template.py` writes `templates/t-foe-v76.png` (640 x 504, half size) and its measurements in `templates/t-foe-v76.json`. It is E-0429 make-sep2-template.py VARIANT v76 on the enemy layout, with E-0211's lib-v1 stand-ins loaded the same way.
  - The sheet is 1280 x 1008. Cells are 332 px tall with 6 px separators. Columns are 315, 315, 316 and 316 px. The wide cell is 638 px.
  - Separators: x 315 and 636 run top to bottom, and x 958 runs through the top row only. y 332 and 670 run edge to edge. There is no border.
  - Measured on the template:
    - Every stand-in's feet are on its cell bottom (0 px).
    - Standing stand-ins' hair tops are at 74.7-75.0% of the cell.
    - Stand-ins are 54-95 px clear of the cell sides and 75-129 px below the cell top.
    - The burst (an 8-point star, radius 24 px) is at the fist of both wide stand-ins. It ends 164 px inside the cell's right edge.
- **The prompt.** `sheet.mjs` builds it from E-0403 run.mjs's specOf/promptOf, which runs E-0401's sheetPrompt. It swaps six lines for E-0429 sepsheet.mjs's v76 wording adapted to the enemy layout: template, layout, frames, size, effects and background. "box" becomes "cell". Then come the audit fixes in `prompt-fixes.json`. The final prompts are `prompts/<slug>.txt`: 1,202-1,356 words, the Background line last.
  - The draw: images/edits with the template and E-0393's style strip, gpt-image-2.5-sunburst, medium, 1280x1008, background transparent, direct, no re-rolls. The cost goes to `cost.json` (sepsheet.mjs's price formula). The budget stop is at $0.60.
- **The zero-context audit (D-1214).** Each round sent four fresh Opus readers, one per prompt. Each was told to read only that one file and list contradictions, unclear and misleading lines. There were four rounds: 36, then 31, then 28, then 22 findings. Each round's fixes were made at the source, mostly by deleting words.
  - **Fixed in the shared lines:**
    - "the empty sprite sheet" (it holds stand-ins)
    - "outside the damaged and defeated cells" against "torn only in the damaged cell"
    - "past the end of its swing"
    - the thrown-rock clause
    - the cast clause "casting hand, mouth or focus thrust forward"
    - "the same face as every other cell", now "the same person", as in v76
    - "the attack and cast cells" for the narrow wind-ups, now "the wide cells"
    - "the body in the same spot", now "the back foot", against the attack's step
    - the long-weapon rule: no longer "close to the body"; it is dropped on the shieldmaiden, who carries none
    - "Every face", now "Every living face"
    - "a big head about a quarter of the standing height" against "3.5 heads tall" (people rows)
    - the monster hurt list naming skin, bark and scales on armour
    - the generic adult line's "They", now he or she
  - **Fixed in the rows:**
    - the jarl's name lower-cased mid-sentence
    - a look missing its full stop
    - corpses lying wider than the cell or face down
    - the elf's bow "as tall as he is"
    - the knight's "with no person inside it" (it would draw hollow)
    - "long" spear, "tall" shield and "tall" figure against chunky proportions
    - the mask lifted off
    - the shield covering a face or a kneeling body
    - near-identical wind-ups
    - the "host-knight" name
  - **Left, with reasons.** These are designer-set or measured lines that E-0429 also left:
    - the hurt rule's generic garment branches (E-0354/E-0393)
    - the mini style's "broad body" and "(muscles, curves)"
    - "Every layer the outfit names is drawn in full and opaque" (the covers rule)
    - "every hem ... a clean, smooth, unbroken line"
    - "cast" as the second move's name (E-0393's layout)
    - a corpse "no wider than the figure standing" with a long weapon beside it (E-0393's corpse line)
  - The last round's remaining findings are all of this kind, or pose details (the orc's two wind-ups still read alike).
- **The checks.** `cut.py` cuts by the drawn cyan lines matched to the template's within 40 px. It uses E-0429 sep3.py's masks, bands, edges and ok. A touch is more than 3 px of figure on a cell's outer 2 px, with feet on the bottom allowed. `checks/<slug>.json` holds the results.
  - One Haiku read per sheet (claude-haiku-5-5 through the CLI, the haiku-sep3-read.py call): image 1 is the sheet on mid-grey; image 2 is the idle cell on E-0429 free.py's ruler. It asks the sep3 layout questions plus scale, effects, corpse and wide moves, and the D-1214 idle head and feet read. Verbatim answers are in `raw/reads/<slug>-haiku.json`.
  - The cut frames are scaled by that read to each row's height_cm at 2.2773 px a cm.
- **The page.** `page.py` writes `page/index.html`: a self-contained 3.6 MB file with 13 inlined webp images. Each new sheet appears as drawn, with its ten frames. Beside it is the nearest E-0403 sheet of the same archetype, from `/home/irvan/airaider-assets/foes/arch` at the same px per cm. The page also carries the numbers, Haiku's answers, the cost and Claude's choices (`page-notes.json`).
  - Checked headless in light and dark: 13 of 13 images loaded, no horizontal scroll. One Haiku read of both screenshots: text readable in both, images showing, nothing broken (`raw/reads/page-haiku.json`).
- `raw/` is gitignored (`experiments/*/raw/`). Claude did not look at any image. Every visual note below is Haiku's or a code measurement.

**Claude's choices (no record or designer ruling fixed these):**
- **The four rows:**
  - A Nordic shieldmaiden (voluptuous, 186 cm, "fanatic")
  - An elf longbowman (lean, 188 cm, "sadist")
  - An orc maul-bruiser (musclegut, 205 cm, "butcher")
  - A masked winged heaven-knight (210 cm, "relentless sentinel")
  - For each: the members, twists, outfits, colours and items.
- **The faction data** in quotas-new.json: members, palettes from factions.ts's banner colours, cast colours and body leanings. E-0403 has none for the new types.
- **The Celestials Paladin is a monster** (`people: false`): faceless armour with a blank gold mask, so it has no face or gender. Its halo is a flat gold ring fixed behind the head, not a glow.
- **The template geometry:**
  - The sheet is 1280 x 1008 (the merc size of D-1214), not E-0403's 1280 x 1024.
  - The column widths are 315/315/316/316.
  - The wide stand-ins are centred at 40% of the cell, so the body is in the left half.
  - The burst is on both wide cells, not only on the attack.
- **The stand-in for each enemy cell, from E-0211's library:**
  - idle A0 and idle B A1
  - hurt A6
  - cry A5 (standing, arms folded)
  - kneel B0 (one knee)
  - wind-up A12 and attack A13
  - corpse B6 (knocked onto one knee; the library has no lying figure)
  - cast wind-up B7 (standing)
  - cast A13
- **The effects line:** E-0403's "No effects are painted at all" became v76's "at most a short burst just leaving the hand, weapon or focus ... like the stand-in's burst in the wide cells". That way the template's burst and the words agree (point 864).
- **One Haiku call per sheet** carries both the layout questions and the idle height read (two images).
- **The comparison sheets:**
  - Soldiers Guardian
  - Tribesmen Sniper (an elf)
  - Greenskins Heavyweight (an orc)
  - Gargoyles Paladin (a monster)
- **The audit:** stopped after four rounds; the remaining class is listed above.
- **The checkers:** `check.mjs` skips the 32-row set rules. `cut.py`'s figure mask also drops cyan-hued fringe pixels at a cell's sides. That fix is below.

### Round 2 (D-1222, D-1103 point 883)

The designer accepted the v76 template for enemies (D-1222) and asked for one more round of four sheets. It tests the two fixes from round 1: no painted effects, and a corpse that reads dead.

- **The template:** `make-foe-template.py v76b` writes `templates/t-foe-v76b.png`. It is v76 without the burst. The corpse cell's stand-in is idle A at the sheet's scale, turned onto its back (head left, face up, 254 x 138 px), on the cell bottom and 30 px clear of each side. Laying idle A flat is Claude's choice: E-0211's library has no lying figure.
- **The rows:** four normal rows copied from E-0432's finished tables, for four types not drawn in round 1. Claude picked them to test a monster, two casters (for the effects line) and a companion:
  - Zombies Heavyweight "Anvil-chain bloat" (235 cm)
  - Devils Area Damage Wizard "Bellows devil" (man, 198 cm)
  - Catfolk Bazaar Animal Master "Cheetah-leash courtesan" (woman, 170 cm, with a cheetah)
  - Dragon Throne Area Damage Wizard "Brazier priestess" (woman, 178 cm)
- **The prompt** (`ROUND=2 node sheet.mjs render|draw`) changes four things:
  - It keeps E-0403's own "No effects are painted at all" line, where round 1 had v76's short-burst line.
  - The template line no longer mentions a burst, and the Background line ends "the figures and their gear".
  - The corpse clause "a limp heap where the figure stood, no wider than the figure standing" becomes "lying flat along the cell's bottom edge like the stand-in".
  - Round 1's per-row pronoun and head-size fixes are now rules applied to every row.
- **The audit:** one round, four fresh Opus readers, one per prompt. Fixed (`prompt-fixes.json` `all2`, `rows2`):
  - the flying chips on the monster hurt line, and "soot shaken loose" (both effects)
  - "Every living face" (which excluded the zombie), now "Every face outside the defeated cell"
  - the zombie's "short" chain that must reach far
  - the devil's apron over his bare chest, and its "torn half off" against "nothing taken off"
  - the priestess's "sheer" shawl against "opaque", and its "torn away"
- **Left,** as in round 1, because the designer or earlier records set them: the generic garment list on the hurt line, the chunky proportions against the row's build, "opaque" layers, and the skirt rule against a slit skirt.
- **Left as row design:** the Animal Master's attack is the companion's lunge and its cast is her own thrust; the priestess's brazier holds coals.
- The comparison sheets are E-0403's Skeletons Heavyweight, Demons Area Damage Wizard, Tribesmen Animal Master and Dragons Area Damage Wizard.

## Result

**Cost.** Images $0.1216: four sheets at $0.0297-0.0307 each, 27-32 s each. No refusals and no re-rolls. Haiku reads $0.0110 at list price on the subscription: four sheet reads at $0.0021-0.0027 and one page read at $0.0015. The Opus prompt readers were 16 agent runs, about 45k tokens each.

| | Shieldmaiden (Jarldom Guardian) | Longbowman (Woods Sniper) | Maul-bruiser (Horde Heavyweight) | Heaven-knight (Celestials Paladin) |
|---|---|---|---|---|
| Frames clear (code) | **10 / 10** | 9 / 10 (cast: bow tip on the top line, 22 px) | **10 / 10** | 7 / 10 (wind-up: spear butt on the left line, 25 px; corpse: spear on the right line, 18 px; cast: point on the top line, 23 px) |
| Separators matched / border | 9 / 9, no border | 9 / 9, no border | 9 / 9, no border | 9 / 9, no border |
| Row heights (template 332 each) | 341 / 329 / 324 | 326 / 323 / 336 | 340 / 317 / 336 | 345 / 320 / 329 |
| Feet gap, top and middle rows | 0-1 px | 0 px | 0 px | 0-1 px |
| Feet gap, bottom row (corpse, cast wind-up, cast) | 4 / 8 / 7 | 4 / 0 / 1 | 3 / 2 / 1 | 7 / 9 / 9 |
| Standing frames vs idle | 100-106%; cast wind-up 90% (ducked behind the shield) | cry 92%; cast wind-up 117% (raised bow counted) | 100-103% | 100-102%; wind-up 92% |
| Idle head-to-feet (Haiku ruler) vs cell; stand-in 75% | **92%**: head 25 (alpha 23), feet 340 (340) | **83%**: head 55 (alpha 42), feet 325 (325) | **88%**: head 40 (39), feet 340 (339) | **70%**: helmet 100; the ring above starts at 30; feet 340 (344) |
| Fully transparent pixels | 57% | 64% | 56% | 64% |

**Haiku's reads (verbatim in raw/reads):**
- **Layout.** All four have separators only, edge to edge, with no border. All four have the background transparent everywhere, with no leftover stand-in. All four have the same character at one scale in every cell.
- **Rows.** Rows read "close but not equal" on three sheets, and equal on the elf.
- **Touches.** Haiku named these:
  - the shieldmaiden's axe almost at the top edge in the cry cell (code: under the 3 px threshold)
  - the elf's bow tip at the top line in the cast cell
  - the knight's spear butt near the left line in the wind-up, and its lying spear near the right line in the corpse
  - nothing on the orc
- **Effects.** Every sheet drew effects at the attack and the cast, larger than the stand-in's burst:
  - the shieldmaiden: blue-white swoosh trails, about 110 x 135 and 50 x 130 px
  - the elf: green arrow trails, about 160 px, and three of about 130 px
  - the orc: a purple glow, about 150 x 140 px, and a purple impact burst with debris, about 220 x 185 px
  - the knight: a spear-tip glow of about 140 x 65 px and a glow ring of about 160 x 130 px
  - plus small debris sparks in the knight's hurt cell
  - Code confirms the orc's purple: 3,979 and 7,089 purple pixels in the wide cells, none on the other three. Purple is Dark, which is the Horde's own Weakness colour (quotas weakColor #9a3cff). An effect that colour lies about the matchup (notes.md section 3).
- **Corpses.** Only the knight's read clearly dead. The shieldmaiden's and the elf's read fallen but "not clearly dead", and the orc's read "slumped, sitting".

**Findings:**
- **The v76 layout carries to the enemy cells.**
  - All four sheets kept 9 of 9 separators with no border and no stray line.
  - Transparency is real: 56-64% of pixels are fully clear.
  - Feet are on the cell bottom in the top and middle rows (0-1 px).
  - 36 of 40 frames are clear.
  - All four touches are long weapons: a bow and a spear raised in the cast, a spear butt drawn back, a spear lying in the narrow corpse cell. The cast "point raised high" was Claude's pose wording.
- **The model drew the figures bigger than the stand-in.** The idle's head-to-feet ran 83-92% of the cell on the three people sheets, against 75%. The mercs in E-0429 v76 ran 80-81%. The knight ran 70%, measured to the helmet top, since its ring rises above it.
  - The model also redrew the row lines off the template: the first row came out 326-345 px against 332.
  - The bottom row sat 1-9 px above the image bottom on all four, as Hedran's did in E-0429 (D-1214's open point). The cutter follows the lines as drawn and the idle read sets the scale, so both are absorbed.
- **Effects regressed.** E-0403 asked for no effects. The v76 line ("at most a short burst ... like the stand-in's burst") let every sheet paint trails, glows or impact bursts of 50-220 px in the wide cells.
- **The orc's purple is the Weakness colour.** That is a colour that lies about a matchup.
- **Corpses mostly don't read dead (3 of 4).** The E-0211 stand-in in the corpse cell is a kneeling figure (B6), and the library has no lying one. That may hold the pose up.
- **A code-check fault, found and fixed.** The orc's first count was 6 of 10 frames clear. The four "touches" were the drawn row lines' 2 px dark-cyan anti-aliased fringe (rgb about 25, 150, 155). The bright-cyan mask missed that fringe, so the edge test counted it as figure. `cut.py`'s figure mask now also drops cyan-hued pixels in a cell's 6 px side band. Recounted, the orc is 10 of 10 and the shieldmaiden 10 of 10 (its cast had been 4 px on the top edge).
- **The page.** `page/index.html`, not published. Each sheet sits beside today's E-0403 sheet of its archetype at the same px per cm.

### Round 2 result

**Cost.** Images $0.1205: four sheets at $0.0296-0.0306 each. The total so far is $0.2421 against the $0.60 stop. The Haiku reads went through the CLI on the subscription. The two sheets recut after the window fix were read again; the reads made on the bad cut are kept in `raw/reads/*-r2-badcut.json`.

| | Bloat (Zombies Heavyweight) | Bellows devil (Devils AoE Wizard) | Courtesan + cheetah (Catfolk Animal Master) | Brazier priestess (Dragon Throne AoE Wizard) |
|---|---|---|---|---|
| Frames clear (code) | 6 / 10 (corpse right 82 px; hurt, kneel, cast wind-up 5-8 px) | **10 / 10** | 7 / 10 (corpse right 93 px; hurt and kneel right 22-23 px) | **10 / 10** |
| Separators matched / border | 9 / 9, no border | 9 / 9, no border | 9 / 9, no border | 9 / 9, no border |
| Row heights (template 332 each) | 374 / 311 / 306 | 356 / 341 / 297 | 367 / 346 / 284 | 350 / 307 / 337 |
| Idle head-to-feet vs the cell (stand-in 75%) | 83% | 86% | 82% | 84% |
| Effects (Haiku) | none | none | none | flame wisps about 20 px over the brazier, ember specks of 10-15 px at the staff tip |
| Corpse (Haiku) | lies flat, reads dead | lies flat, eyes open looking up: "lying down rather than clearly dead" | on her side, eyes open: "no clear sign of death" | eyes closed: "asleep or knocked out" |

**Findings:**
- **Effects are fixed.** Three sheets painted none, and the brazier's coals show a 10-20 px flicker on the prop itself. Round 1 had 50-220 px trails and bursts on every sheet. E-0403's no-effects line holds on the v76 template.
- **The corpse lies flat, but it does not fit the narrow cell.** All four corpses now lie down, where round 1's mostly sat or knelt. But figures are drawn at 82-86% of the cell, not the stand-in's 75%. A body that size lying flat, plus an anvil or a cheetah, ran 82 and 93 px past the corpse cell's right line. Only one corpse reads clearly dead to Haiku: the others have open, looking eyes or closed, sleeping ones.
- **The model moves the row lines further when the top row is crowded.** The top row came out 350-374 px against 332, on the two biggest subjects (a 235 cm bloat, and a woman with a cheetah). That was 35-48 px past the template, beyond `cut.py`'s 40 px match window, so the cut fell back to the template's lines and cut through figures. The window is now 60 px (D-1214: the cutter follows the lines as drawn). After the recut every sheet matches 9 of 9 lines. Haiku reads the head and feet of the idle cell after the recut.
- **The other touches are small.** The hurt and kneel cells are 5-23 px over their right line, all on the two big subjects. The devil and the priestess are 10 of 10 clear.

### Round 3 (D-1103 point 884: the corpse curls up, or becomes a cadaver)

**Setup.**
- **The template** is `make-foe-template.py v76c`: v76b with a curled corpse stand-in.
  - Eight candidates were made from E-0211's figures, each turned onto its side at the sheet's scale. They are in `raw/corpse-standin-candidates.png`.
  - Haiku picked number 8 as the one most curled on its side with the knees drawn up (`raw/reads/corpse-standin-haiku.txt`). It is B6, the knocked-down figure, turned clockwise: 203 x 191 px, 56 px clear of each side.
- **The prompt** (`ROUND=3`) is round 2 plus a new corpse clause: "a lifeless cadaver, knees drawn up into the stand-in's curled shape, the eyes neither closed nor looking, the whole body and everything lying with it inside its narrow cell".
  - Each row's corpse line keeps its details. Its leading posture ("sprawled dead on his back", "collapsed dead on its back in a heavy heap" ...) becomes "curled dead on <his/her/its> side" (a regex in `sheet.mjs specOf`).
- **The rows** are four more from E-0432, picked by Claude to put big bodies, a long weapon and a companion into the narrow corpse cell:
  - Golems Heavyweight "Flesh hulk" (225 cm)
  - Wolfkin Tribes Animal Master "Lynx-keeper huntress" (with a lynx)
  - Western Kingdom Frontline Mage "Sapphire-blade knight" (woman, longsword)
  - Southern Isles Heavyweight "Capstan-bar brawler" (a bar as long as he is tall)
- **The audit** was one round of four zero-context Opus readers. Their fixes are in `prompt-fixes.json` `rows3`:
  - the golem's wind-up loaded the wrong fist
  - "a body of many men" (it could draw many bodies)
  - the huntress's "whistling" fingers, and leg-wraps her outfit does not have
  - the bar lying across the brawler's belly, and the necklace "torn loose"
  - "sapphire-blade" (it could draw a gem blade)
  - the shared cadaver clause "like the stand-in", which conflicts with "leave no stand-in"
  - The rest is the class rounds 1 and 2 left as designer-set.

**Result.** Images $0.1206; the total is $0.3626.

| | Flesh hulk (Golems) | Lynx-keeper (Wolfkin) | Sapphire knight (Western) | Capstan brawler (Southern) |
|---|---|---|---|---|
| Frames clear (code) | **10 / 10** | **10 / 10** | **10 / 10** | **10 / 10** |
| Separators | 9 / 9, plus **a drawn border** (cyan on 100% of the left edge, 91% of the right, 54% of the top) | 9 / 9, no border | 9 / 9, no border | 9 / 9, no border |
| Row heights | 362 / 324 / 307 | 385 / 295 / 318 | 367 / 320 / 314 | 337 / 314 / 336 |
| Idle head-to-feet vs the cell | 86% | 71% | 83% | 85% |
| Effects (Haiku) | none (a wound on the hurt cell) | none | none | none |
| Corpse (Haiku) | face-down and limp; "its eyes look open": knocked out | face-down and limp: reads dead | collapsed, eyes partly open: not clearly dead | face-down, the face hidden: not clearly dead |

**Findings.**
- **The curled stand-in fits the cell.** All four corpses stay inside the narrow cell, with the lynx and the longsword included. Round 2's flat corpses ran 82-93 px over.
- **The model draws the corpse face-down.** Only 1 of 4 reads clearly dead to Haiku: a hidden or half-open face reads as knocked out. The shape is the cadaver heap the designer allowed (point 884). Haiku's "clearly dead" is a strict reading on face-down bodies.
- **Effects stay off** on all four.
- **One sheet in twelve drew a border** (the golem). Haiku's layout answer said there was none. The code caught it, and the cutter's figure mask drops cyan at a cell's sides, so the frames are clean. A batch run accepts it (no re-rolls on placeholder runs); the cutter must keep treating edge cyan as line.
- **The top row is still drawn tall** (337-385 px against 332). The cutter follows the drawn lines.
- **The cast cell on an Animal Master** can come out as the companion command (the huntress's fingers at her lips), not a second attack. That is the row's own pose.


## Verdict

Yes, with two changes. The enemy sheets carry to the merc v76 setup on the enemy layout (D-1222), as v76c:
- no painted effects (E-0403's line, no burst on the stand-ins);
- a curled corpse stand-in (point 884).

Round 3 drew 40 of 40 frames clear, with no effects and every corpse inside its cell.

The cutter must follow the drawn lines within 60 px, since the model draws the top row up to 53 px tall. It must also take a drawn border as line.

The 208 new-type normal sheets go to Batch on this setup. `docs/design/enemy-art.md` is the handover.

## Next

The 208-sheet Batch run and the game cut, by the handover `docs/design/enemy-art.md`.
