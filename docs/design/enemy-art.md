# Enemy art: the 36 types' sheets, and the handover for drawing and wiring them

Enemy splashes and sheets. Start with [art §2 and the OpenAI guide](art.md#before-changing-or-testing-a-style) (pt 1801).

Use [the core art guide](art.md) and [unit art](unit-art.md) for every new enemy draw (pts 1689, 1693). The designer approved the E-0578 enemy splashes (pt 1796). Keep those originals as the baseline. Use the same style wording as mercs for each finish (pt 1801). Keep enemy layout, poses and anatomy separate.

- **Concepts.** Keep two versions per enemy type × archetype. Use a man and a woman where that fits, otherwise two distinct versions (pt 1693). Each elite needs an independent concept and poses within its faction and role (D-1257).
- **Splashes.** Use the shared [Clean Cel B block](art.md#prompt-lines) with the full setting. Paint an opaque square edge to edge, without a portrait column, separator or vignette. Show danger through the enemy’s expression, action and setting (pts 1697, 1787, 1793–1794). A source splash establishes the look for its own sheet. Only bosses show their splash in play (D-1231).
- **Splash pose (v6, pt 2255).** Every enemy’s pose shows a combat enemy at once: fighting, or about to. Never at work or at rest, as a merc or thrall may be. Looming or intimidating is enough; no fixed share attacks (pt 2256).
- **Looks (v6, pt 2256).** Humanoid enemies are hot and follow the mercs' body mix. The others are cool, scary or cute. The weapon is out, the threat is aimed at the viewer, the place is where you would meet them, and the fighting role shows. A faction shares only a rough guide, such as one of three colour schemes; variety is fun.
- **The tables (v6, pts 2265, 2268).** Four, as for the units, each with one row an enemy (faction × archetype × rank × version):
  1. Concept: who in one plain sentence, member, man, woman or monster, body and face, expression, clothes, weapon, three colours. No personality, no forced recognition mark. The writer plans a faction side by side, drops one archetype of each class, drafts one line an enemy, checks repeats, then fills in.
  2. Splash: the merc method ([unit-art.md](unit-art.md) section 6) without faces: a pose of 12 to 22 words, a plain place of 6 to 14.
  3. Sprite concepts: six ideas of 3 to 8 words: idle, hurt, debuffed, battle cry, blow, defeated.
  4. Sprite art prompts: a sentence of 8 to 16 words each, blow split into wind-up and attack, with who, torn clothes and weapon hand (E-0646 is the model).
- **The mix (v6, pt 2261).** No quotas. Each faction has its own members, clothes and feel (E-0652 `mix.py`: `WEAR`, `FEEL`), and the writer picks what suits each enemy. Skeletons, Zombies, Golems and Constructs have 1 or 2 living masters. Every faction × archetype has a normal, an elite and a boss.
- **Archetypes (v6, pt 2262).** Twenty, five a class: the sixteen plus Berserker (hits hard, low defence, skimpy), Artillerist, Summoner and Monk; the Witch is the Witch / Shaman. Each faction keeps 16, leaving out one of each class, picked by the concept table's writer (pt 2265). v5 keeps its sixteen.
- **Sprite pictures (v6, pt 2257).** Seven: idle, hurt, debuffed, battle cry, wind-up, attack, defeated. A caster's wind-up and attack are its spell. Debuffed serves every debuff. Defeated varies by enemy: fallen, slumped, or remains as in Darkest Dungeon. The ten below are v5's.
- **Every enemy gets a splash (v6, pt 2273).** Normal, elite and boss: first the splash, then the sheet from it. In play only bosses show theirs.
- **Wind-up and attack are one movement (v6, pt 2273).** They are two key frames that Godot bends into each other, so they follow the mercs' rule: same spot, same weapon in the same hands or the same part of the body, coiled left, landing right.
- **The working model (v6): [E-0653](../../experiments/E-0653-enemy-pilot-twenty-enemies-through-the-four-tables-drawn/README.md).** The pilot of 20 ("they look fine"). `concept.md`, `splash.md`, `sprite.md`, `art.md` are the writers' briefs, `enemy.py` the prompts and the seven-cell layout.
- **Sprites.** Keep the enemy’s anatomy and pose layout. Draw its [Shaded Mini G sheet with the shared Idle B](art.md#prompt-lines) from its own splash (pts 1698, 1797, 1802, 1805, 1923). The rows are idle, idle B, hurt, cry / kneel, wind-up, attack / corpse, skill wind-up, skill. Keep the sprite ink line and opaque magenta template, key before cutting and add effects in game (D-1245).
- **Examples.** [E-0578](../../experiments/E-0578-clean-cel-enemy-splashes-and-chunky-mini-enemy-sheets-across/README.md) has the paired prompts and [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) examples for Bandits × Heavyweight and Insects × Rogue at all three ranks. Start the splash with text alone. Only the sheet receives the enemy template and its own splash, in that order. Keep all ten poses together in one draw. The source concepts came from E-0560 round 2. E-0560’s old rendering line predates Clean Cel B. E-0578’s sheets predate Shaded Mini and the quiet idle.
- **Approved examples (pt 1802).** [E-0587](../../experiments/E-0587-shared-clean-cel-and-shaded-mini-f-for-six-enemies/README.md) pairs each baseline with the approved Clean Cel wording and the Shaded Mini F sheet. The examples predate the more visible breath in pt 1805. The three bandits use the exact merc F line. The mantis, dragonfly and arachne keep their own anatomy with the same rendering.

## Historical v5 handover

The sections below document the earlier v76 setup and its scripts. For new work the rules above and [current production checks](art.md#7-how-art-is-made-and-checked) replace the older instructions on style strips, transparency, ink on splashes, vision reads and retries. Hold refusals. The old batch sizes and phase list describe the earlier run only.

**Status (2026-12-02).**
- **Tested:** E-0431 ran three rounds of four sheets on the template. The setup below is the one that passed: round 3 drew 40 of 40 frames clear, with no painted effects and every corpse inside its cell.
- **Done (E-0433, D-1223):** the 208 normal sheets of the 13 new types drawn on Batch ($3.13, no refusals), cut on the v76 layout (canvases 960 / 1,600, body on x 480) and wired into `foe-arch.json`; the engine's 36 types built. Open: section 7.
- **Not drawn yet:** boss art, the first 22 types' redraw and the 13 new types' LOCATIONs. Decided (D-1228): drawn on Codex, section 0.
- **Designer redraws:** `zombies--shooter--boss`, The Plague Fountain (D-1103 point 1295): redesigned and redrawn on the OpenAI API (the designer: "art use openai api key instead"), E-0480; installed into the `.enemy-art-run/game-arch` overlay with the other installs.

## 0. The original Codex run (D-1228, 2026-12-02)

**Elite concept notice (D-1257):** each elite gets an entirely different concept within its enemy type and archetype, with its own visual identity and poses. Shared faction and combat-role cues remain coherent. More equipment, ornaments, size or a new palette on the normal enemy is insufficient. The existing `build-enemy-elites.py` is a legacy reproducer: its default copies a normal concept and layers role details onto it. Before future elite drawing or redrawing, independently author and review the concepts against their normal counterparts; passing the existing structural checks does not establish this distinction. This notice preserves all current images and does not enqueue redraws.

Codex owns project image work (D-1231). Enemy art goes through the Codex CLI's image tool on the designer's ChatGPT login. The designer approved E-0436's five demo bosses ("ok looks good, i think its usable") and said "we already did pilot earlier. so just go ahead and do the work." Reuse its `prompts.mjs`, `draw.mjs` and `cut.py` recipe. The [Enemy Concepts table](enemy-concepts.artifact.html) and [data](enemy-concepts-data.json) carry every normal, elite and boss concept, its sheet poses and the boss splash directions. Regenerate the data with `python3 tools/build-enemy-elites.py`.

The designer, verbatim: "i think with unlimited image generation, we can do (enemy type x archetype x [normal, elite, boss]). only boss has splash." This replaces D-1103 point 273's two visual ranks. Each elite sits between normal and boss height and carries its archetype's role through an independently authored concept (D-1257). [Elite profiles](enemy-elite-profiles.tsv) supply faction materials. [Elite variants](enemy-elite-variants.tsv) and [bespoke concepts and poses](enemy-elite-bespoke.json) retain the earlier designs; their inheritance is not approval for future concept authoring.

Run `python3 tools/build-enemy-elites.py --check` and `node tools/check-enemy-concepts.mjs` before drawing. The latter applies the original concept and pose checks across all three ranks, including the faction mix, persona and expression limits, palette distances, rank heights, held items, attack variety and boss splash poses. It increases the freely selectable member capacity from 32 to 48 for the larger table. Minor members still have at most five rows per type.

Codex runs use `gpt-6-luna` at medium effort for vision (`AIRAIDER_VISION=luna` for the cut, effects and particle scripts; auto-selected in Codex). Attach the image directly. Where the read-only Codex startup path blocks the nested CLI, send a contact sheet of installed assets to a Luna subagent for the batch check. E-0422 established the model choice. The historical experiments retain the model they measured.

**The work, in order** (one experiment record each, `node tools/rec.mjs experiment "..."`):

| Phase | What | Rows | Images |
|---|---|---|---|
| A | Boss art: a splash, then a sheet drawn from it | 352 boss rows in `E-0403/table` + 208 in `E-0432/table` | 1,120 |
| B | The first 22 types' normal sheets redrawn on v76c (they are on E-0403's older layout) | 352 normal rows in `E-0403/table` | 352 |
| C | Elite sheets on v76c | 560 elite rows in `enemy-concepts-data.json` | 560 |
| D | The 13 new types' own LOCATIONs, 10 each, plus two legacy sites with missing art | 132 | 2,380 rooms and curio sheets |

Do A first: boss art is what the game lacks. One pass is about 70 s a splash and 2 minutes a sheet, five at once, so A takes about 6 hours.

### 0.1 The Codex call (E-0436 `draw.mjs`)

- **The call:** `codex exec --skip-git-repo-check --sandbox workspace-write -c model_reasoning_effort="low" --json -`, in a fresh temp folder, with the ask on stdin. The ask says:
  - call the image tool once, with the prompt between `=====` lines passed exactly;
  - `transparent_background` true;
  - `referenced_image_paths` in order;
  - copy the PNG to `./out.png`.
- **Verbatim check:** read the prompt the tool actually got from the session rollout (`~/.codex/sessions/**/rollout-*<thread>*.jsonl`, the item with `kind: "image_gen.generation"`, field `revisedPrompt`). If it differs from ours, discard the image and redraw.
- **Size:** no setting exists; the tool sizes to the input's shape. Splashes come back 1024×1536 to 1328×1184. Sheets come back about 1402×1122 on the 1280×1008 template: scale them to 1280 wide, aspect kept, before cutting.
- **Ink and paint (D-1103 point 924):** use the exact E-0437 line from the unit art prompts immediately before the final Background line in every normal, elite and boss sheet, boss splash and recovery sprite prompt.
- **Five at once:** run calls 5 at a time (E-0436 ran 5 sheets together). Make the runner resumable: skip any image already on disk, and log every call to `runs.json` (id, kind, seconds, thread, verbatim).
- **Automatic redraws** (mechanical failures only; point 170 stands for taste):
  - no `out.png`, or a refusal: retry once; if refused again, reword the row plainly as E-0403's `fix-refused.mjs` did;
  - **the pale wash:** a sheet or splash under 10% fully clear pixels (alpha ≤ 8) came back under an opaque pale wash (2 of 7 sheet draws in E-0436). Redraw it, up to twice.
- For a persistent wash with an intact sprite layout, a transparency-only edit can recover the sheet. Supply the washed sheet as the sole reference and keep the silhouettes and separator lines in place. The Ghost Guardian recovery passed the alpha and cutter checks, then Luna confirmed that the cape and pale wisps survived in the installed frames.
- For sheets that still wash, draw an isolated idle from the accepted boss splash. Check its identity, use it as the reference for the other nine isolated poses, and assemble them in the v76c layout. Orc Rogue passed alpha on all ten poses, and Luna checked the complete game cut for pose identity, clarity and clean edges.
- **The meter:** every 50 images, read `rate_limits` from the latest rollout. Stop and tell the designer on any `usage_limit_reached` or `rate_limit_reached_type`, or if `used_percent` climbs past 50. E-0436 read 0.0% after 14 images; codex issue #49214 reports a hidden image cap.

### 0.2 Phase A: bosses

- **Prompts:** generalise E-0436 `prompts.mjs` from its five ids to every boss row. Add the ink line (AGENTS.md, D-1103 point 924) before the Background line of every splash and sheet prompt.
  - **Splash:** E-0401 `demo-splash.mjs` `bossSplashPrompt`, with the row's `splash.expression` and `splash.pose` (every boss row in both pose folders has them). The rim colour is the type's `cast`: E-0432 `quotas-g*.json`, or E-0403 `quotas.json` `.types[slug].cast`. The personality is the row's full line.
    - **Splash vignette (D-1103 points 1400-1401, E-0503; the designer: "remove the no scenery rule -- it can have some scenery", "its fine to even draw the room they are in", "the room is partially drawn, e.g., tokyo afterschool summoners do this a lot", "vignette is good and desired", "can be even larger though", "80%+ is also fine for variety"):** every splash has a vignette, a partial background of where the character is (up to the room they are in) behind the whole figure, large, filling most of the splash and fading out to transparent only near its edges, never a hard-edged rectangle; a boss splash has no faces column. The line goes right before the Background line, and the Background line lets the image hold it: "Vignette: behind the splash character, a partial background of <the vignette>, large, filling most of the splash part behind the whole figure, that fades out to transparent only near the edges of the splash part, never a hard-edged rectangle." / "Background: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects, the splash's vignette." The writer gives the vignette as its own line (the place and two or three things in it, 8-20 words; a mid-work splash's workplace); without one, "where they are (the place the pose names, else a place that fits them), up to the room they are in". E-0503: 6 of 6 draws kept the faces clean and passed the cut's edge check, the large line drawing 63-76% of the splash part, margins down to 3-7 px; 80% or more is fine for variety. The old "no scenery" rule is gone (it was there because a ledge or crates ran off the panel; the fade keeps the edges clear). For a boss: the vignette is its lair or battleground from the row (its quest's location type), drawn the same way; add the two lines to `bossSplashPrompt` before the next boss draw (not yet in E-0401's code).
  - **Sheet:** E-0433 `run.mjs` `prompt(slug, i)`, with E-0401's splash line naming the splash as the second input image (E-0436 `sheetOf`). Inputs, in order: the v76c template (`E-0431/templates/t-foe-v76c.png`), the boss's splash, then E-0393's `style-ref.png`.
  - **For E-0403 rows:** `prompt()` reads E-0432's tables, so give it a table-folder parameter in your own copy. Assert that the 13 E-0432 types still render byte for byte as E-0433's do.
  - **Wolves:** E-0433's wolf assert must exempt the Beasts type (point 288).
  - **Titles:** a boss's name is a title ("The Grinning Debt"), so both prompts name the plain noun where the title stands (E-0436 `unTitle`: race and gender, or the monster's race).
- **Before any draw** (D-1214, section 3.5): render every prompt, and have zero-context readers on Opus list contradictions on one boss row a type, splash and sheet (35 types). Fix shared lines at the source, by cutting words first.
- **Cut:**
  - `v5/scripts/cut-foe-sheets.py --layout v76` uses the game's 960 / 1,600 px canvases. Scale the input sheets to 1280 px wide and cache the Luna height reads in the run’s `raw/reads`.
  - Name the sheets `<type>--<archetype>--boss`.
  - Copy each splash full size (Steam: never shrink) as `<type>--<archetype>--boss-splash.webp` into `/home/irvan/airaider-assets/foes/arch`.
  - Then the effects reads (`tools/fx-read.py`, foe3 layout), as E-0433 `wire.sh`.
- **Wire:**
  - `foe-arch.json` gets the `--boss` keys.
  - `assets.ts` `foeArchSheet` takes the foe's `boss` flag and uses the `--boss` key when it exists, else the normal one.
  - `quest/beats.ts`: the fight's actor (line ~297, `f.boss`), and `bossView`'s `img` is the splash when it exists.
  - Remove the "until boss art is drawn" comments.
  - Add a test, then typecheck and the full suite (a small rule change).
- **Checks to report** (never re-roll on them): code first (clear share, lines matched, frames touching, edge pixels on splashes), then one Luna read a sheet (questions from E-0431 `cut.py` `Q`) and one a splash (questions from E-0436 `splash-read.py`).
  - **Watch:** the corpse reads (2 of 5 face-down "knocked out" in E-0436), splashes touching the edge, and the outline Codex draws round every sheet (the cutter's fringe mask strips it; confirm on the game cutter).

### 0.3 Phase B: the first 22 types on v76c

- **Prompts:** the same sheet prompt as phase A, without the splash: template and style strip, as E-0433 did for the 13 new types. Rows come from `E-0403/table` and `poses` (`rank: "normal"`).
- **Pose check:** E-0432's `pose-check.mjs` already covers all 35 types. Run it again first.
- **Cut and wire:** as E-0433 `wire.sh`, with the same keys `<type>--<archetype>`.
  - Move the old E-0403 frames to `/home/irvan/airaider-assets/foes/arch-e0403` first; never delete them.
  - The new entries carry `drawnCm`.

### 0.4 Phase C: elites

- Read rows with `rank: "elite"` from the concept data. Each carries its held items and nine pose directions. Render the v76c sheet prompt with the template and the style strip.
- Cut and wire as for normal sheets, with keys `<type>--<archetype>--elite` and the existing foe rank selecting the art in battle. Use the normal sheet when an elite sheet is missing.

### 0.5 Phase D: the 13 new types' LOCATIONs

- **The system:** E-0398 (README, versions 21-34, `curios/BRIEF.md`, `check.mjs`, `prompts3.mjs`, `bulk.mjs`, `bulk.py`, `bulk-drive.mjs`). Hosts follow E-0404; the data is `v5/src/engine/data/locations.json`, ported by `v5/scripts/port-locations.mjs`. Images go in `/home/irvan/airaider-assets/locations`.
- **Rules since then:** real transparency, never a magenta sky key (the cutters read alpha); the room's standing floor runs to the image's bottom edge (E-0425).
- [The coverage matrix](location-coverage.md) lists all 360 cells. [The image plan](location-image-plan.artifact.html) gives art directions for the 130 new sites and two legacy restorations. `node tools/check-location-concepts.mjs` checks the E-0398 placement and variety rules across the new sites. The designer delegated concept and image review to Codex.
- Generate the queue with `node tools/location-art-plan.mjs`. Sol draws through the built-in image tool. Check wide full-bleed rooms and square curio sheets in the pilot. Give scenes with a view of the sky true alpha at those openings. Draw fully enclosed rooms opaque across the full frame. Check the walking ground's opacity and composite the sky before the vision read.
- `tools/install-location-art.py` cuts and publishes complete sites. `v5/scripts/port-locations.mjs` activates a founder's ten sites when their art is present and makes it eligible as a secondary host. Run `v5/scripts/port-worldmap.mjs` at the same boundary to place the new territories on the finer ownership grid of the existing painting.

### 0.6 Records

Each phase:
- opens its experiment before the first draw;
- writes its lesson with `rec.mjs finding`;
- updates this page's status and section 7;
- names in its folder's `docs/now/<n>.md` what is left;
- shows the designer a page of samples with the counts and failures.

Commit the records and code, never `raw/`.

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

- **Blood (D-1103 point 1674, all art):** cool-looking, dark-fantasy blood is fine: on blades, clothes, the ground, splashed on a fighter, on a wound or a lash mark. Never "eww" (gaping, gushing, gory), no dismemberment, and **never a beaten face** (no split lip, black eye or bruised face on a prisoner).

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
  - Luna reads the skull top and the feet bottom of the **idle cell only**, on a px ruler (E-0429 `free.py` `ruler` and `ASK`; D-1214, the designer's "leftmost sprite"). Then px per cm = (feet − head) / the row's `height_cm`.
  - No height line is drawn anywhere (point 882).
- **The game's frame format** (what `foeArchSheet` in `v5/src/web/stage/assets.ts` loads):
  - Files: `<type-slug>--<archetype-slug>-<pose>.webp` for idle, idle-b, hurt, cry, kneel, windup, attack, corpse, cast-windup, cast, plus `-face.webp` and `.fx.json`.
  - Canvas 640 × 768, 1280 wide for attack and cast, at 2.2773 px a cm (`PPC = 501 / 220`), feet on row 757, the body centred on the narrow canvas. In a wide cell the body keeps that place and the reach runs right.
  - The face is a square cut from the idle's head.
  - The cm go into `foe-arch.json` as `{type, cm}`.
  - E-0431 `cut.py` writes 800 × 800 demo canvases. Use the game's format instead.
- **Effects points:** `tools/fx-read.py` on Luna. Use the foe3 layout and the row's name, archetype, gear and item as the hint.
- **Wiring:** follow E-0403 `wire.sh`.
  1. Name each sheet `<type>--<archetype>`.
  2. Cut into `/home/irvan/airaider-assets/foes/arch`.
  3. Copy `foe-art.json` to `v5/src/web/foe-arch.json`, merging with the 352 existing entries.
  4. Run the fx reads.
- **Checks to report:** frames clear, lines matched, border, row heights, idle head-to-feet against the cell, effects and the corpse. Use code first, then one Luna read per sheet with the E-0431 `cut.py` `Q` questions.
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

- **Boss art:** bosses wear their archetype's normal sheet today. Decided (D-1228): drawn on Codex, section 0 phase A.
- **Corpse reading:** in round 3 most corpses came out face-down. Haiku called 1 of 4 "clearly dead": a hidden face reads as knocked out. The designer allowed "cadaver ish" (point 884), so the run goes ahead on it. If the face-down heap reads wrong in play, the corpse clause is the one line to change.
- **The first 22 types** stay on their E-0403 art until phase B (D-1228) redraws them.
