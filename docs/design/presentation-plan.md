# The presentation: the plan

> The road from the approved mocks ([presentation.md](presentation.md), E-0394 to E-0397) to the presentation in the game. The designer's order (D-1103 points 197, 199): (1) quest locations, (2) skill-check nodes, (3) the effects system, tried on enemies before mercs. **Now: step 1**, the system and an image-method demo on the Quest Locations page (E-0398, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1). Claude's own gpt-image spend is capped at $2 (point 200). Each step is designed with the designer, then piloted small, then run in full. **No image run starts before the designer has settled its set** (points 157, 159), except the step-3 test the designer ordered.

## The working rules for these steps

- **Claude does not look at generated images** (point 197: reading images on Opus is expensive). Checks on images run in code or on a cheap vision model. The designer judges the results on a gallery page.
- **Image runs go on Batch at medium quality,** with no re-rolls and `cost.json` logged (the standing rules).
- **The cheap vision model** is Haiku through the `claude -p` CLI on the subscription. It is already the game's transport (`v5/src/ai/claude.ts`), so no new key is needed. The 50-frame trial compares it with Sonnet; an OpenAI mini model is the fallback.

## Step 3 (last, point 199): the effects system, tried on enemies first: sheets without painted effects, and their anchor points

The test that gates the full enemy run (point 180). Claude's proposed order:

1. **The sheet prompt draws no effects.** E-0393's foe prompt today asks for "an effect is drawn short, a burst just leaving the hand or weapon"; that line goes. In its place: no swooshes, trails, motion lines, glows, sparks, magic or projectiles, and the weapon fully visible in every pose. Fold in E-0393's open corpse cue (a corpse must read as dead).
2. **A test batch:** 3-5 enemy types on the third layout (point 174), with weapons that differ (an axe, a staff, a bow, claws, a caster), on Batch.
3. **Cut the frames** with `v5/scripts/cut-foe-sheets.py`.
4. **The anchor reader** (new script):
   - each frame goes on a labelled grid to Haiku, which returns its points as JSON:
     - `grip` and `tip` on swing frames;
     - `origin` on shot and cast frames;
     - `head` on every frame that shows the weapon, for partial glows (point 194);
   - code checks each point: it sits on the silhouette, the tip is farther from the body than the grip, and the weapon length agrees between frames;
   - a failed frame is flagged for the aura fallback;
   - the points are saved beside the sheet.
5. **A gallery for the designer:** each frame with its points drawn on, plus the effects lab playing on the new enemies. Claude reads only the check numbers, never the images.
6. **The designer's verdict,** then any prompt fix, then the full run (step 3b).

### 3b. After the test: the full enemy set and the effects system

- **All enemy sheets** on the settled prompt, then the anchor reader over all of them. Boss splash art for the bosses only (point 184), **drawn first: a boss's splash art, then its sprite sheet drawn from it** (point 244; the mercs' order, splash then sheet, E-0206).
- **The effect recipes as data:**
  - by element × move kind (slash, thrust, shot, cast, beam, burst, status);
  - the foe abilities and mods mapped to them;
  - auras for buffs, debuffs and elites, and partial glows for mods (point 194).
- **The effect textures (optional):** the small images every particle is made of (a flame wisp, a spark, a smoke puff, a slash arc, a magic circle), shared by all units' effects. E-0397 makes them in code. Painting about 40-50 of them with gpt-image on magenta (about $1-2) would add a hand-drawn look; an option for the designer to judge against the code ones, not a step (point 198).

## Step 1: quest locations

Design, with the designer:
- **The archetype list:** the 8 place words today, all outdoors. Indoor archetypes for weather through windows (point 192), for example a crypt, a mine, a keep hall or a cave? Claude to propose the list.
- **How a quest gets its place:** the hash it uses today, or leaning by enemy type (the undead toward the chapel and the crypt)?
- **The layer spec for each archetype × enemy type** (point 182):
  - far, mid with the camp, and ground strips, painted in plain daylight on real transparency (the API's transparent background, D-1103 point 283), tiling sideways;
  - per archetype: the sky in 5 states and a foreground frame;
  - indoor: room layers with window openings onto the sky.
- **Weather, once per quest** (point 192): which states each archetype allows (no snow in the ash woods), the code grade for each, and the snow-on-ground strips.
- **The size and count:** 176 combinations × about 3 layers, plus the skies and foregrounds; a cost estimate. The pilot is 2 archetypes × 2 enemy types.
- **Reuse:** the board posters use the same layers.

## Step 2: skill-check nodes

Design, with the designer:
- **The 24 check places** (data/checks.ts: 15 reward places such as the Strongbox, Stranger in need and Old shrine; 9 hazards such as the Rope bridge and Rockslide). For each:
  - is it a prop or a person (NPCs drawn on the unit template)?
  - its states (shut and open, intact and broken, wary and won over).
- **Where it stands:** on the location's ground, drawn on real transparency so it fits any place (D-1103 point 283).
- **The reward on screen:**
  - the stake before the roll and the needle;
  - the pass or fail animation and sound on the prop;
  - loot popping from the source by kind (point 177), with a chime by rarity;
  - still open from E-0394: how a lost prize shows on the result card, and the roll's needle.
- **The image list and its count,** then a pilot of a few places.

## Also on the road (Claude's additions)

- **Sound:**
  - the four Kenney packs are in `/home/irvan/airaider-assets/sound/` (334 sounds, point 198): hits by material, footsteps by ground, cloth, blades, coins, doors, the interface;
  - Sonniss GDC 2026 is in `/home/irvan/airaider-assets/sound/sonniss-gdc2026/` (7.5 GB). It is a sampler, about 3 files from each of 125 packs, 347 WAVs: impacts, fire, magic, whooshes, rain, wind, storms, creature and fight voices, haunting and nature ambiences. Its median length is 6 s, and 64 files run over a minute (ambiences). Magic and monster cries are thin; a CC0 pack can fill them if the picks fall short;
  - Claude picks about 60 sounds and maps each to its event (hits by element and tier, casts, checks, loot, footsteps by ground, ambience by place, stingers).
- **The quest player in v5:** the code that plays a quest on its location's layers (step 1's art): the walk, the checks, the fights, the effects and the sounds. WebGL (PixiJS, E-0389's suggestion), fed by the sim's events, in both UIs (the text UI keeps its log lines). It waits until the art above exists.
- **Graphics settings** (Low, Medium, High) from the start (point 195).
- **After v5:**
  - redraw the merc frames' painted effects (FT-030);
  - choose the engine (FT-031);
  - full screen (FT-029).

## The designer's to-do

- ~~Kenney's four sound packs; Sonniss GDC 2026~~: done and unpacked. The zips in `~/Downloads/kenney/` (about 7 GB) can be deleted.
- **Optional:** Kenney's Particle Pack (CC0) into `/home/irvan/airaider-assets/particles/`, to compare with the code-made textures.
