# Enemy art: the 36 types' sheets, and the handover for drawing and wiring them

The build handover for the enemy images on the v76 setup (D-1222). It covers what is drawn, how one sheet is drawn, cut, read and checked, how it reaches the game, and what the engine still needs for the 36 types (D-1218). The other session starts here. The merc side of the same setup is [unit-art.md](unit-art.md). Its section 8 names enemies as later work; this page is that work, for the normal enemies.

**Status (2026-12-02).**
- **Tested:** E-0431 ran three rounds of four sheets on the template. The setup below is the one that passed: round 3 drew 40 of 40 frames clear, with no painted effects and every corpse inside its cell.
- **Done (E-0433, D-1223):** the 208 normal sheets of the 13 new types drawn on Batch ($3.13, no refusals), cut on the v76 layout (canvases 960 / 1,600, body on x 480) and wired into `foe-arch.json`; the engine's 36 types built. Open: section 7.
- **Not drawn:** no boss art, and no redraw of the first 22 types. Neither is decided.

## 1. What is drawn

- **The rows:** the 13 new types' tables in `experiments/E-0432-*/table/<slug>.json` and `poses/<slug>.json`. That is 32 rows a type (16 archetypes × normal and boss), and only the 208 `rank: "normal"` rows are drawn (D-1218, D-1103 points 170, 307).
  - The types: northern-jarldom, western-kingdom, eastern-empire, southern-isles, wolfkin-tribes, catfolk-bazaar, elven-woods, dragon-throne, orc-horde, zombies, devils, celestials, golems.
  - Each type's members, palette and cast colour are in `quotas-g1/g2/g3.json` there.
  - The tables pass `node check.mjs` and `node pose-check.mjs` in that folder, over all 35 drawn types.
- **Already drawn:** the first 22 types' 352 normal sheets (E-0403, Slavers included). They are in the game at `/home/irvan/airaider-assets/foes/arch`, behind the gitignored link `v5/public/img/units/foes/arch`, indexed by `v5/src/web/foe-arch.json`.
- **The nine faction types** are their faction's own forces: every row is a person of that one race (points 875, 882). `check.mjs` enforces it.
- **Never in any image wording:** the word "slave"; dogs, hounds or wolves outside the Beasts type (point 288).

## 2. One sheet (D-1222)

| Part | What | Source |
|---|---|---|
| Layout | 1280 × 1008. Three rows of 332 px with 6 px cyan separators. Row 1 is four narrow cells: idle, idle-b, hurt, cry. Row 2 is kneel, windup, attack (wide). Row 3 is corpse, cast-windup, cast (wide). Separators only, each edge to edge or to the line it meets; no border (D-1210). | `experiments/E-0431-*/make-foe-template.py` |
| Template | `experiments/E-0431-*/templates/t-foe-v76c.png`, sent at half size (640 × 504) with transparent cells. E-0211's stand-ins are at one scale, with a standing hair top at 75% of the cell (point 860), feet on the cell bottom, and no head or height line. The corpse stand-in is curled on its side (point 884). There is no burst (D-1222). | `python3 make-foe-template.py v76c` |
| Style input | `experiments/E-0393-*/style-ref.png`, the second input image | E-0403 |
| Prompt | E-0403's sheet prompt (E-0401 `sheetPrompt`, E-0403 `specOf` and `promptOf`) with the v76 lines swapped in, built by E-0431 `sheet.mjs` with `ROUND=3`. See section 3. | `ROUND=3 node sheet.mjs render <slug>` |
| Model | gpt-image-2.5-sunburst, `images/edits`, 1280x1008, **medium** (D-1203), transparent background, PNG. No re-rolls (point 170). | |
| Cost | $0.0295-0.0307 a sheet direct (E-0431). Batch is half that, so 208 sheets come to about $3.15, plus the Haiku reads. | E-0431 `cost.json` |

## 3. The prompt rules the run must keep

E-0431's `sheet.mjs` builds one demo row a type (`table/<slug>.json` holds a single row). For the full run, build the same prompt from the E-0432 tables row by row. Keep these rules; they are the tested setup:

1. **The v76 lines** (the `V76` map in `sheet.mjs`): the template line, the layout, the frames, the size and the background.
   - The template line names no burst (round 2).
   - The Background line ends "the figures and their gear". It does not say "small effects".
2. **No painted effects:** E-0403's own "No effects are painted at all" line stays (D-1222). v76's short-burst line made every round-1 sheet paint 50-220 px effects. The game adds effects as particles.
3. **The cadaver** (point 884): the shared corpse clause reads "a lifeless cadaver, knees drawn up into the stand-in's curled shape, the eyes neither closed nor looking, the whole body and everything lying with it inside its narrow cell".
   - Each row's corpse line keeps its details (a fallen weapon, the companion lying with it).
   - The row's leading posture becomes "curled dead on <his/her/its> side". That is the regex in `specOf` under `R3`.
4. **The audit fixes in `prompt-fixes.json`:**
   - `all` and `all2` apply to every row.
   - `rows`, `rows2` and `rows3` are fixes to specific demo rows. Do not apply them to a whole type; `sheet.mjs` throws when a fix does not match.
   - Round 1's per-row pronoun and head-size fixes are rules under `R2`: the gendered "He/She is a grown adult" line, and "big head, broad body".
5. **Checked before any spend (D-1214):** a zero-context reader lists contradictions in each full rendered prompt, and the fixes are made at the source, by cutting words first.
   - For 208 prompts, Claude suggests one reader per type on one row (13 readers). Shared-line findings are fixed for all rows; row-specific ones go into a new per-row fix list.
   - The class rounds 1-3 left on purpose, because the designer or earlier records set it: the generic garment list on the hurt line, the chunky proportions against a row's build, "opaque" layers, and the skirt rule against a slit skirt.
6. **Asserts that stay:** no "slave", no empty fields, and the Background line last (as in `sheet.mjs`).

## 4. The run (Batch, D-0581)

- **Submit and poll:** reuse E-0403 `run.mjs`'s `prompts`, `submit` and `poll`, with one batch a type so one type's error never stops the rest. Read rows from the E-0432 tables, use the section 3 prompt, and send the v76c template and the style strip as the two input images.
- **Refusals:** E-0403 had 2 of 352. Reword the row and draw it direct (E-0403 `fix-refused.mjs`).
- **No re-rolls and no per-image redraws** (point 170). Log costs as `cost.json` does.
- **Open a new experiment record** before submitting (records skill). The designer asked for the run to be handed to another session (D-1103 point 885), and D-1222 puts the Batch run after the confirmation round, which passed. Say the expected cost (about $3.15 plus reads) when starting; there is no cap on an image task the designer instructs.

## 5. The cut, the reads and the wiring

The game's cutter `v5/scripts/cut-foe-sheets.py` knows the E-0388, E-0391 and E-0393 layouts, which have a head line and fixed boxes. It **does not know the v76 layout yet**. Add it as a new layout, ported from E-0431 `cut.py` (itself a port of E-0429 `free.py` and `sep3.py`, as `v5/server/unitart/cut.py` is for mercs):

- **Cells from the drawn lines:**
  - Match each template line to the nearest drawn cyan band within **60 px**. The model drew the top row up to 53 px tall in E-0431.
  - The third column line runs through row 1 only.
  - A drawn border can occur (1 sheet in 12); it is line, not figure.
- **The figure in a cell:** alpha above 40, minus cyan and the cyan-hued anti-aliased fringe in the cell's 6 px side band (`figure()` in E-0431 `cut.py`).
  - A cell is touched when more than 3 px of figure lie on its outer 2 px; the bottom is allowed (D-1214).
- **One scale for the sheet:**
  - Haiku reads the skull top and the feet bottom of the **idle cell only**, on a px ruler (E-0429 `free.py` `ruler` and `ASK`; D-1214, the designer's "leftmost sprite"). Then px per cm = (feet − head) / the row's `height_cm`.
  - No height line is drawn anywhere (point 882).
- **The game's frame format** (what `foeArchSheet` in `v5/src/web/stage/assets.ts` loads):
  - Files: `<type-slug>--<archetype-slug>-<pose>.webp` for idle, idle-b, hurt, cry, kneel, windup, attack, corpse, cast-windup, cast, plus `-face.webp` and `.fx.json`.
  - Canvas 640 × 768, 1280 wide for attack and cast, at 2.2773 px a cm (`PPC = 501 / 220`), feet on row 757, the body centred on the narrow canvas. In a wide cell the body keeps that place and the reach runs right.
  - The face is a square cut from the idle's head.
  - The cm go into `foe-arch.json` as `{type, cm}`.
  - E-0431 `cut.py` writes 800 × 800 demo canvases. Use the game's format instead.
- **Effects points:** `tools/fx-read.py` on Haiku (the foe3 layout, the row's name, archetype, gear and item as the hint), as in E-0403 `wire.sh`.
- **Wiring:** follow E-0403 `wire.sh`.
  1. Name each sheet `<type>--<archetype>`.
  2. Cut into `/home/irvan/airaider-assets/foes/arch`.
  3. Copy `foe-art.json` to `v5/src/web/foe-arch.json`, merging with the 352 existing entries.
  4. Run the fx reads.
- **Checks to report, not re-roll:** frames clear, lines matched, border, row heights, idle head-to-feet against the cell, effects and the corpse. Use code first, then one Haiku read a sheet (E-0431 `cut.py` `Q`). Every image check goes to Haiku, never Opus or Sonnet (point 807).
- **The page:** follow E-0431 `page.py`. Show each image at its own edges, with grey only behind its pixels (point 882), and measure the page as shown before handing it over.

## 6. What the engine still needs for 36 types (D-1218, D-1219)

These are separate from the images. The game falls back to an enemy type's shared sheet until its archetype sheets exist.

- **`v5/src/engine/data/foes.json` `types`:** today the 22 old types. It becomes the 36 of the Foe Archetypes page source (`docs/design/foe-archetypes.artifact.html`, `const TYPES`): name, resist, weak, people, look and lean, with `faction: <race>` on the nine faction types.
  - The six neutral types have no Weak or Resist.
  - The old looks still name wolf riders on Greenskins; take the page's current text.
- **Spirit as a Weak and Resist element:**
  - `P.fight.typeWeak` (×2) and `P.fight.typeResist` (×0.5) apply to Spirit as to the other five (D-1218 amends point 144).
  - Check every place that lists the five elements: `quest/board.ts`, `fight/sim.ts`, `web/screens/parts.tsx` and `cli/screens/quest.ts`.
  - Spirit's colour is `#ffe7a0` (`v5/src/web/stage/fx.ts` `EL.Spirit`, flagged as Claude's pick).
- **The deal (D-1219):**
  - Faction types go above all to faction conflict quests, debt raids at favour −10 or below (the Debt Collectors, `P.factionDeals.debtLine`; D-1103 point 900), and favour-losing quests (FT-051).
  - They are also dealt on the ordinary board, rarely. Claude's flagged reading: a tenth of an ordinary type's draw weight.
  - Slavers join the deal.
- **Location art:** each new type needs its quest locations (the 130 LOCATION images of D-1218's consequences). This is not costed here.
- **Materials:** `FOE_MATERIAL` in `v5/src/web/stage/assets.ts` (hit sparks): golems are clay, flesh and iron, so `stone` is Claude's suggestion. The other new types stay `flesh`.

## 7. Open, for the designer

- **Boss art:** bosses wear their archetype's normal sheet today. Splash and sheet for bosses wait for a ruling (D-1215: bosses first in the real game).
- **Corpse reading:** in round 3 most corpses came out face-down. Haiku called 1 of 4 "clearly dead": a hidden face reads as knocked out. The designer allowed "cadaver ish" (point 884), so the run goes ahead on it. If the face-down heap reads wrong in play, the corpse clause is the one line to change.
- **The first 22 types** stay on their E-0403 art until a redraw is decided (FT-063).
