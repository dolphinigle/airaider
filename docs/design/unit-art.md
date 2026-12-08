# Unit art: per-merc looks and the in-game regenerate

The build handover for v5's regenerate button (D-1215) and the spec the real game reuses for offline merc art and the missing enemy and boss images: what a unit stores, what the player edits, how one regenerate draws, cuts, reads and checks its images, and what is still open.

**Start gate: open (2026-12-02).** Every pose source follows D-1103 point 864 (attack and wind-up effects at most a short burst at the hand or weapon; point 865): the E-0206 writer rules, examples and `prompt-final.mjs` attack wording, E-0429 `write.py` and `pose-archetypes.json`, and the stored lines of the E-0354 merc table (479 attack lines rewritten), the E-0359 thrall table (261) and the E-0213 pose chart. Enemy pose lines are not yet fixed (section 8).

## 1. Scope (D-1215)

- **v5:** a unit's image can be regenerated in the game: splash, faces and sprites together, then its particles (D-1103 point 792). Art already in the game stays until a unit is regenerated (FT-063); a unit never regenerated keeps today's shared sheet by race, gender and top skill (`artKey`).
- **v5 also builds** the edits that feed it (point 792): the player can change a unit's name, height, archetype, bio (D-1103 point 1047: was never rewritten, D-1216) and image generation instructions (D-1103 point 1039: was "lore"; read only by a redraw's look writer, as "The player's image generation instructions (follow them)"). **The written look is shown and editable (D-1103 point 1044):** the merc card (both UIs) shows Body (build, fur or skin), Face and Details as its art was drawn: its own kept redraw's spec, else its shared art's (the art server reads the spec, `GET /ai/art/look`; the text UI reads it directly). Each line takes a pencil edit (`Merc.lookEdits`, `edit <unit> lookBody|lookFace|lookDetails`; empty undoes it; D-1103 point 1083: every line the splash reads, and Look only, section 3). A fourth redraw, **Redraw splash only** (`regen <unit> splash`, part 'splash'), draws the splash and faces again from that written look with the edits on it and no writer call, and keeps the sprites; the sprites redraw draws the edits too. Keeping new art clears the edits (the kept look holds them). The deal at recruit (section 2) and the trait change (D-1212) come with it.
- **Offline mercs (D-1235):** the primary personality archetype selects a shared look for the merc’s race, gender and highest-star skill. There are five looks for each work skill and seven for each battle skill. Each has a splash, four expressions and 14 sprite poses. E-0450 derives the catalog from E-0354. Codex draws new art on the subscription and uses Luna for visual checks (D-1231).

## 2. What a merc stores, and when it is filled

| Field | Filled | By | Player edit |
|---|---|---|---|
| Name, race, gender, skills, archetype(s), persona, bio | At recruit (today's recruit call) | Engine and the recruit AI (D-0619, D-1186) | Name, archetype, lore: stored as typed, no AI call, the bio is never rewritten (D-1216); archetype and lore steer the next regenerate |
| **Body** | At recruit | Engine: the art table's body quota for the race and gender (E-0354 `quotas-v4.json`, 45 a table) (D-1211) | No (Claude's reading) |
| **Height (cm)** | At recruit | Engine: a height from that table's rows with the dealt body; all its rows if none has it (D-1211, Claude's reading flagged there) | Yes: rescales the shown sprite at once, no redraw (Claude's) |
| **Work job** | At recruit | Engine: the work pose's trade (D-1211) | No |
| **Bulge** (men) | At recruit, with the body | Engine: D-0838's shares; part of the body (D-1216) | No |
| **Fur** (kin men) | At recruit, with the race | Engine: the art table's furry share for the race (D-1216; the share is Claude's reading) | No |
| **Body type trait; Tall, Short** | At recruit | Body type = the dealt body; Tall = top fifth of the race and gender's table heights, Short = bottom fifth (D-1212; the fifths are Claude's) | Follows height edits |
| Look family, clothes, gear, colours, 14 pose lines, 4 face lines | **Only on regenerate** (D-1211) | Engine suggests several, one AI call picks or writes its own (D-1209, point 849) | Stored; each field keeps its source (dealt idea number or own) |
| Art: splash, 4 faces, 14 frames, scale, effects points | On regenerate | Section 4 | Regenerate again |

- **Fat and Skinny are removed** with their CON and food effects (`content.ts` traits and pairs, `params.ts` traitFood, icons, trait text); Tall and Short stop being dealt traits (D-1212). Body type carries no stat (Claude's, flagged).
- No save migration (prototype rule): older saves may simply lack the new fields.

## 3. The regenerate: what the player sees

- **Two buttons on the merc card, the redraw in two parts (D-1103 point 915; the designer: "image generation should have two buttons, one that generates the concept and splash,a nd one that generates the poses and psrites. so that if player doesnt like the splash they DONT have to do the sprites, and vice versa can just refresh the sprites"):**
  - **Redraw look and splash:** the look write as today (look, clothes, colours, gear and the pose lines) and the splash with faces (section 4 steps 1-4, the splash part of 6-7). No sprite sheet: the merc's current sprite files are copied into the new run folder, so the new set is whole and Keep new swaps only the look, splash and faces. The stored pose lines change with the new look; the sprites show the old poses until the second button is pressed. About a minute, about $0.02.
  - **Redraw poses and sprites:** keeps the current look and splash. The pose write (section 4 step 2b) writes new pose lines for the sheet on the stored look, then the sheet is drawn from the current splash.png and cut and read (steps 5-9); the current splash and faces are copied into the new run folder. About two minutes, about $0.04.
  - A merc never redrawn (on the shared sheet) keeps the shared sheet's sprites on Redraw look and splash: only the splash and faces are drawn, and the set's 14 frames and effects are copied into the new run folder at the set's drawn height (D-1103 point 927; the designer: "all i want is for user to be able to ONLY ask ai to re-draw the splash/faces"). A unit with no sprites to keep (no sheet of its own and no shared v3 set: a thrall, a unit whose shared look has no full frames) still draws only the look, splash and faces: its new set is splash-only and it goes on showing the sprites it showed before (the shared sheet by its art key) until Redraw poses and sprites draws its own from that splash; the card says so. No redraw draws the splash and the sprites in one run (D-1103 point 1242; the designer: "make the image generator only gnerate splash at first, not both splash and sprite at the same time."). Its Redraw poses and sprites is on too (D-1103 point 923; the designer: "it should be availble even if i havent make the sprites yet right"): the shared set's own spec (E-0354's tables, the rows the shared pictures were drawn from) stands as the stored look, and the sheet's reference is composed from the set's cut splash and four faces in a redraw's splash.png layout (`v5/server/unitart/setref.py`); the set's splash and faces are copied into the new run folder, so Keep new gives the merc its own set with the shared look and new sprites.
  - The check flags follow the halves: a part's new flags, plus the kept half's flags from the current set (Claude's).
  - **Every text the splash is drawn from is editable; Look only (D-1103 points 1083, 1084; the designer: "generate look and splash", or "generate look only", or they generate look, edit everything, then "generate splash"):** the card's **Edit the look** fold (a closed list under the look line; it opens itself while edits wait) lists every line the splash prompt reads: Concept (the spec's name), Body, Face, Expression, Personality, Details, Clothes, Gear, Colours (names, comma-separated), Splash pose and the four faces (Calm, Happy, Serious, Shocked; a face the look lacks shows the default the prompt draws), each with its pencil (`edit <unit> lookName|lookBody|...|lookShocked <text>`, empty undoes one). **Look only** (`regen <unit> lookonly`, part 'lookonly') runs the look writer alone, no image (a few seconds, about $0.002): its whole new look lands in those lines as edits and the art stays; the player rewrites any line, then **Redraw splash only** draws the splash and faces from them (on a shared set too: the set's spec under the edits, its sprites kept). The edited lines stand as typed in the splash (the spec check's fallbacks never rewrite them); the sprites redraw reads the edited name, body, face, personality, clothes and gear too. A merc that never redrew keeps its art's own lines (the persona, the carried noun and the sheet's poses) under the edits.
- The text UI's commands: `regen <unit> look`, `regen <unit> lookonly`, `regen <unit> sprites` and `regen <unit> splash`.
- **Every AI call of a redraw is in the AI log** (D-1103 point 915; the designer: "btw also make ai calls by iamge gens and the like to also be in ai log"): the look write (`art-look`), the pose write (`art-poses`), the splash and the sheet (`art-splash`, `art-sheet`: the image prompt and the saved file's path, never the image), and the cut's Haiku calls (`art-read` the height read, `art-check` the image checks, `art-fx` the effects read). Each row: the run folder's name, model, time, tokens, cost (USD; Haiku on the subscription with its list price), ok or fallback with the error.
- **Only the regenerate calls the AI;** edits never do (D-1216).
- What is kept: who the merc is (race, gender, skills, archetype, persona, bio and lore) and the dealt body, bulge, fur, height and work job. What is dealt again: the suggestions and the pose ideas, with a new seed each time (E-0429's Nozomi demo, `regen.py`).
- **Claude's proposal, flagged (on the Unit Art Pipeline page, not ruled by the designer):** the new art shows beside the old with Keep new / Keep old.

## 4. The pipeline, step by step

Every step has a working reference in E-0429 (`experiments/E-0429-merc-look-suggested-ai-picked-pose-archetypes-trial/`); the setup is D-1214's v76 round.

1. **Deal the suggestions** (`deal.py`, seeded; its body, bulge, fur and height part moves to recruit): 4 look families (archetype family and a twist, toward the merc's temperaments), 4 outfits (toward the body), 9 single named colours with hex spread over the table's colours (point 849), 4 gear lines (the fight style's rows, the merc's race first; a non-fighter gets its trade's tool), 3 pose ideas per slot from `pose-archetypes.json` (the merc's temperaments first, spread apart, filtered by kit). The pools are E-0354's art table (`table/<race>-<gender>.json`, 810 rows) and `pose-archetypes.json`; both become game data. D-1103 point 1008: also 3 written appearances (the table row's body text and face: fur or skin colours, markings, hair, eyes), from the rows of the merc's own fur (furry, ears, scales, horns; never another's), only its body type's rows when the table has three; the writer adapts one for "body" and "face", the build to the dealt body type.
2. **Write the look** (`write.py`): one gpt-6-luna call, reasoning medium, JSON mode, about 4,200 tokens in. It gets the game facts, the dealt fields, the numbered suggestions and pose ideas, 14 short pose rules and the answer shape; each field comes back as an idea number or its own text, colours as three entries. `build()` turns it into the stored look and an E-0206 spec and tidies every field for mid-sentence use (lower-case leading article, no trailing full stop; `tidy.mjs` is the same rule).
   - **2b. The pose write** (Redraw poses and sprites; D-1103 point 915, Claude's form): the same call with the look already drawn. In place of the suggestions it gets the stored look, body, clothes and gear as given, the pose ideas and rules for the sheet's nine slots only (no splash, no faces, no splash rule), and answers `{"poses": {...}}`. The splash pose and the faces stay as drawn; the spec check's fallbacks never change them.
3. **Check the spec** (`check.py`, E-0354's `spec-check.mjs`): a failing pose slot falls back to its first dealt idea's line, the wind-up and faces to the template's own lines.
4. **Splash and faces** (`sep.mjs`, VARIANT=v76): `images/generations` 1024x1024, no template. The splash prompt as accepted (point 861); one cyan vertical line between the splash and the faces column; four square chest-up faces stacked with clear empty gaps and no lines (D-1213).
5. **Sprite sheet** (`sepsheet.mjs`, VARIANT=v76; D-1245): `images/edits` 1280x1008, opaque, on the template `t-v76-mag.png` (t-v76 with its clear px flat magenta), with the step-4 image as the look reference. The prompt ends with an Effects line (no drawn effect) and the magenta Background line, which asks for a near-black outline round every figure.
   - The template is one file for every unit: separators only, edge to edge, no border, equal rows, no head line; E-0211's stand-ins at one scale with a standing one's hair top at 75% of the cell and the feet on the cell bottom; a short burst at the attack stand-in's fist (`make-sep2-template.py 177 v76`; the height argument no longer changes it). Point 852's "built on demand" was for a template that carried the unit's height; this one does not (Claude's reading).
   - The prompt names no size: the character is drawn at the stand-in's scale, one size throughout. The bottom row's feet stand on the image's bottom edge and no line is drawn there. No sprite draws an effect: the attack and wind-up are the pose and the weapon alone, and the game adds every effect as particles (D-1245, replacing point 864's short burst; the stand-in's burst only marks the reach).
6. **Cut** (`free.py`; live `cut.py`): an opaque sheet is first keyed (E-0462's magenta key with pocket clearing, rim un-mix and despill; D-1245); cells by the cyan lines as drawn, matched to the template's within 40 px (the model moves them by up to 26 px); faces by the alpha gaps; the splash by its alpha box.
7. **Check, in code first** (`sep3.py`, `free.py`): no border or stray line; no part touching its edges (a touch is more than 3 px of alpha on the outer 2 px; feet on the bottom allowed); faces clear; standing frames within a few percent of the idle. Then one cheap vision read of the same images against the same list (`haiku-sep3-read.py`). The thresholds are Claude's (D-1214).
8. **Height read** (`free.py`, the `ASK` prompt): the idle cell (leftmost, standing) at 700 px tall on a pixel ruler; the model answers the top of the head (hair counted, not horns or ears) and the bottom of the feet. px per cm = (feet - head) / height; one scale for the whole sheet. E-0429: head 0 px off, feet 2-4 px.
9. **Particles:** the unit effects read on the cut frames (`tools/fx-read.py`, layout `merc`; D-1208: in the same read pass), saved with the art.
10. **Store and show:** the look, the spec, the frames, faces, splash, scale and effects points on the merc; display strips as `strip-tall.py` does (one shared px-per-cm ground).

**Before any change to a prompt's wording:** a zero-context reader lists every contradiction, unclear and misleading line in the full rendered prompt, and the fix is made at the source by removing words first (D-1214). E-0429's `spec-fixes-v76.json` were hand fixes for two mercs' specs; the game has no hand step, so those classes of fault (spliced articles, effects in attack lines, garments contradicting the hurt line) are fixed in the writer prompt, `build()` and the pose sources.

## 5. Models and where the calls run

- **Images:** `gpt-image-2.5-sunburst`, quality medium, called directly in play (D-0581, D-0565). No re-rolls. The splash asks for `background: transparent`; the sprite sheet for `opaque`, drawn on magenta and keyed by the cut (D-1245).
- **The look write:** gpt-6-luna, medium.
- **The height and effects read:** D-1208 says gpt-6-luna medium for art drawn in play and Haiku for art made ahead for offline play. The v76 read was tested on Haiku only: run it once on Luna on E-0429's two v76 sheets before the online path ships (Claude's flag).
- v5's AI proxy (`v5/server/main.ts`, `/ai/chat`) has no image route yet; the OpenAI key lives there.

## 6. Cost of one regenerate (E-0429, direct prices)

| Call | Cost |
|---|---|
| Look write (Luna) | $0.0016-0.0030 |
| Splash and faces (1024x1024, medium) | about $0.018 |
| Sprite sheet (1280x1008 edit, medium) | about $0.036 |
| Reads (height, effects, checks) | about $0.002-0.003 on Luna; Haiku in the prototype |
| **Total (both buttons)** | **about $0.06** |
| Redraw look and splash (look write and splash) | about $0.02 |
| Redraw poses and sprites (pose write and sheet) | about $0.04 |

## 7. Still open

Settled by the designer (D-1216): edits never call the AI and never rewrite the bio; the suggestions stay inspiration; bulge is dealt with the body, fur with the race. D-1103 point 1093: a look the player generates in game carries no bulge instruction (no bulge-friendly outfits, no lower-garment line, no fixed phrase): only the table's art has it, and a player who wants one writes it in the look.

For the builder (Claude's, flagged):
- A failed height read (no answer, or head or feet off the idle's own alpha box by more than about 20 px): fall back to the idle's alpha box. The first live run (2026-12-02) showed the check too strict: a halberd held up stood 57 px above the skull, so a right read was thrown away and the merc came out 18% short. The head may now also lie within 20 px of the idle's first head-wide row (10% of its alpha height; cut.py `wide_top`).
- Hedran's bottom row stood 10-12 px above the image bottom in all four of his sheets; the cutter and the read tolerate it, the ground comes from the pixels.
- A frame that fails the edge check is shown anyway (no re-rolls); the player can regenerate.

## 8. Later, in the real game (FT-063)

- **Offline merc art:** the same pipeline, run outside the game on the Batch API at half price (D-0581), Haiku reading (D-1208), shipped as the offline set.
- **Enemies and bosses:** first fix their pose lines to point 864 as the unit tables were (E-0388 `specs.json` casts such as "a jet of orange flame right across the box"; E-0403: 14 of 1,419 attack or cast lines use a large-effect word). Then the same image rules (D-1210, D-1213, D-1214: separators only, the stand-in template, short effects, the idle read). An enemy has no recruit deal or look write: its spec comes from its enemy type (E-0388's sheets, `cut-foe-sheets.py`). Bosses wear their type's sheet today; only bosses get splash art (presentation.md), so a boss needs a splash and a sheet. Its height comes from its type.
- **All unit art redrawn:** mercs, thralls and enemies on this setup; until then the existing art stays (FT-063).
