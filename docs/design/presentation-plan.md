# The presentation: the plan

> The road from the approved mocks ([presentation.md](presentation.md), E-0394 to E-0397) to the presentation in the game. The designer's order (D-1103 points 197, 199): (1) quest locations, (2) skill-check nodes, (3) the effects system, tried on enemies before mercs. **Now: step 1**, the system and an image-method demo on the Quest Locations page (E-0398, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1). Claude's own gpt-image spend is capped at $2 (point 200). Each step is designed with the designer, then piloted small, then run in full. **No image run starts before the designer has settled its set** (points 157, 159), except the step-3 test the designer ordered.

## The working rules for these steps

- **Claude does not look at generated images** (point 197: reading images on Opus is expensive). Checks on images run in code or on a cheap vision model. The designer judges the results on a gallery page.
- **Image runs go on Batch at medium quality,** with no re-rolls and `cost.json` logged (the standing rules).
- **The cheap vision model** is Haiku through the `claude -p` CLI on the subscription. It is already the game's transport (`v5/src/ai/claude.ts`), so no new key is needed. The 50-frame trial compares it with Sonnet; an OpenAI mini model is the fallback.

## The build (D-1103 points 287-288): the presentation into v5

The designer (point 287): this is the last part of the presentation; build it all after a brief. The brief, checked by a fresh reader against points 157-288 and E-0394 to E-0402 (the list below carries every ruling it found). The designer's answers (point 289) are written in; **the build is delegated to agents, Claude coordinating (point 292).**

1. **Art into the game:**
   - the 230 LOCATIONs (rooms, curios, particle reads), lossless with their alpha, kept outside git in `/home/irvan/airaider-assets/` (git keeps the index files); the flagged ones (`flags.txt`: 1 room, 30 curios at the edge, 3 empty opened states) are used as drawn and fixed later (point 289: "nah just use all, we're low on openai tokens"). Done: the cut PNGs are served as they are (lossless, no conversion): `bulk/` moved to `/home/irvan/airaider-assets/locations` with symlinks at `experiments/E-0398-*/bulk` and `v5/public/loc` (and `v5/public/img/units/foes/arch` → `/home/irvan/airaider-assets/foes/arch`, E-0403's foe sheets, and `v5/public/sound`) (gitignored; the main checkout needs its own `v5/public/loc` link; likewise `v5/public/sound` → `/home/irvan/airaider-assets/sound/picked`, the sound set, D-1118);
   - the merc effect reads (E-0400); a Haiku read of today's in-game foe sheets (E-0388) until the new enemy art lands; a failed or missing read falls back to a body aura and centre hits (point 196);
   - **no enemy art run now** (point 289: "enemy art is asking for my perm, much later"): the table (E-0403) only; today's 21 foe type sheets (`v5/public/img/units/foes/type/`, E-0388, eight frames, no kneel or cry) stand in, with their effects read (fx-read foe1, run 2026-11-24 into the scratchpad, to copy beside the sheets); Slavers stay out of the engine's deal until they have sprites (point 245).
2. **The engine deals the place:**
   - a location type by the enemy type's leanings, so the LOCATION; ONE weather a quest, dealt evenly over the location type's kinds with clear among them; a quest mod's weather wins (point 248); the start hour, the light shifting gently room to room (point 289);
   - rooms dealt to the stops by what each room hosts (curio, fight, boss fight) and the curio types it takes (point 221);
   - the checks as ruled (points 206, 210-217): the prize first, then a curio of the LOCATION that holds it, then a skill from the curio's own list by the lean (point 217); hazards by curio type (Injure, Strengthen, Weaken, Gate, Wound, Healing) at h 0.5 / 0.75 / 1.0, Gate binary and dealt 15% on hard and up, Wound 15% (built now, point 289: "check effect yes ... build them");
   - the quest-card and run prompts get the LOCATION, room and curio so the AI's lines narrate them (points 155, 221), read by the context-free prompt reader; the text UI writes one log line a beat (check, loot, boss, status, homecoming; point 179).
3. **The quest player** (the Run screen rebuilt, **full screen like Darkest Dungeon on the quest screen only in v5**, everywhere in the real game, points 288-289; animation on most things to enliven the game, point 289):
   - **walk:** room to room, off the right and in from the left (point 201); the sky carries across rooms; sprites two fifths of the height (point 232); feet on the walking line; footsteps with dust and sound by ground; actors lit more softly than the room at night (point 232); indoor rooms shift a little with the hour (point 202); weather by cover: outdoor, sheltered (rain drips) and indoor (gloom, dust, smoke; windows) (point 249); something moves every second or two; the fallen stay where they fell;
   - **shadows** (points 253, 267): a contact shadow for every unit, companion and curio; a cast shadow toward the front by day outdoors, none indoors, sheltered, at night, in fog or storm; a faint firelight shadow at night; flyers hover;
   - **checks:** the curio faces left, forward on the walking line at the squad's right, at a merc's height (small 0.6, large 1.1; points 234-235); a gold aura until opened (point 239); a Gate's Barrier in the path (point 232); human curios breathe (point 238); the checker steps forward with face, skill, the attribute against the difficulty and the odds bar (point 13), the stake before the roll (a hazard's cost, the reward check's prize also on the path bar), then the needle with ticks; the check plays as a work beat (work pose, trail, impact by material, point 254), then the opened state on a pass; a fail plays on the unopened prop ("the lock holds", point 14; no failure state, point 231) and a lost prize is struck out in the bag and on the result (E-0394); loot pops from its source by kind, flies to the bag, the bag bumps, a chime by rarity;
   - **fights:** the battle cry as a fight opens; fights drop gold only, as coins from the fallen (point 154); three tiers of beat from the sim's facts (small: the hit; medium: a word, hit-stop and shake; big: a fast cut-in, about 0.72 s with a 0.48 s hold, a zoom, slow motion on the kill; points 183, 254), the six-phase beat on the play clock with D-0592's holds; WEAK and CRIT stamped badges, no matchup banner (point 191), no explaining sentences (point 183); statuses as pills over the HP bar, a weakened or poisoned foe idling in its kneeling frame and a weakened merc tinted (points 187, 250); credit: ability names on use (foe abilities by their generic names, point 165), kills flying to the killer, the live meter; only mercs speak (3-8 word bubbles); no result card after each fight (point 186); speed tabs, Pause and Skip kept (the telegraph never under 90 ms, the impact always plays; Skip plays none; point 254); auto or a click before fights and claims (point 182);
   - **the boss:** its glowing aura on the stage (points 16, 185); a full-screen intro with its splash, name, ability and each mod with its effect in small (point 184); the hoard on screen behind it through the fight; once it falls, the fallen fade and the hoard comes forward and opens (point 178);
   - **homecoming:** the squad walks home in front of the [Hold’s central gate](scene-art.md#for-the-rooms-when-they-are-redone) at its current Entrance tier (pt 1818, D-1225, D-1226), one card per merc (their part, badge, XP, level-up, line; point 182); the full stats once on the reward screen (point 186).
4. **Effects** (the Unit Effects System, E-0399, approved point 271; stand-ins rebuilt at E-0397's quality later, point 236):
   - an action is three parts: the animation, the projectile, the impact (points 268-270);
   - the swing: the full sweep band from the blade's base to the tip, white at the outer edge, the item turning as one rigid piece the front way round, about 0.9 s afterimage, only where the tip travels over 15% of the figure (points 260-263); elemental trails shed their element's particles, Physical none (point 264); an area swing one cleave band through the group (point 266);
   - casts by form (beam, orb, shards, stream, pillar, lightning) with defaults per element; arrows and bombs drawn solid (points 262, 265); an area cast follows its form, one big burst over the group (points 253, 266);
   - the item glow: soft circles over the whole blade or head, never a hand (points 258, 263, 270); emitters glide between frames, particles in world space (point 256);
   - states: damage over time one look per damage type; a state's arrival plays (poison, stun, weaken, mark); auras for buffs, debuffs, elites and the boss; a mod's partial glow (point 194); limits per unit (1 item glow, 1 aura, 1 ground mark, 2 timed states, 1 tint, the rest as pills); the death cue, a burst then a dark pool or scorch; linger decals (point 250);
   - element tones: three per element, Storm deep blue, Spirit pale gold (point 251);
   - room and curio particles from their reads, the strength scaling glow and rate (point 259), drawn right above their own layer, behind the actors (point 241);
   - **everywhere a pose plays** (point 255): the work frames' trail and impact in the base and the week report too, an enchanted item glowing in any sprite;
   - graphics settings Low, Medium, High (Claude's, for integrated graphics, point 195).
5. **Sound:** about 60 sounds from Kenney and Sonniss, varied by pitch, volume and alternating takes (point 185): hits by material and tier, crits, kills, cut-ins, casts by element, checks (pass chime, the lock holding), coins and loot by rarity, footsteps by ground, battle and creature cries, the boss-intro stinger, weather, ambience by place; and **the interface** (point 288); the designer listens on a sound board page first (point 199).
6. **The board:** posters as windows onto the place at the quest's hour, the foe line with the boss glowing and the prize behind; the briefing stage (the mercs walk into their slots, Power fills toward the target, each merc's matchup line; point 24); the send-off (the shout, the battle cry, the march out, SENT; point 182).
7. **Checks:** typecheck, tests, golden file, the GUI check with /ai/ aborted and the AI off, a few screenshots (never many images, point 242), then the designer's playtest.

### Who builds what (point 292: delegated to agents; at most two at a time, the machine's limit)

| Part | Agent | State (2026-11-24) |
|---|---|---|
| Engine: locations.json from E-0398, the deal (location type, LOCATION, weather, hour, rooms, curios), the ruled checks, R101, text UI, prompts; D-1114 | engine agent, own worktree | done, on main (`Quest.place`, node `room`/`curio`/`hazard`/`h`, `engine/index` helpers; D-1114) |
| Sound: about 70 picks from Kenney and Sonniss as ogg in `/home/irvan/airaider-assets/sound/picked/`, `sounds.json`, the Quest Sound Board page; E-0405 | sound agent | rounds 1-2 done (board published); round 3 the ambience (2 per LOCATION, 2 per weather, point 295) running; the re-picks wait for the one-shot library (point 296) |
| Foe effects reads (21 type sheets, foe1) | Claude | done: `v5/public/img/units/foes/type/<slug>.fx.json`, $0.12 (log: E-0403 `foe-reads-log.txt`) |
| The stage: E-0399's renderer (`experiments/E-0399-*/renderer/app.js`: units from fx reads, beats, sweep bands, casts, bursts, shadows, auras, states, work impacts) and `v5/src/web/stage/particles.js` (one source; every reader updated if it moves) and the E-0398 slice's room stage (`slice/slice.src.html`: sky by hour, weather by cover, curios with aura, the walk) as one canvas module in `v5/src/web/stage/`, with Low/Medium/High settings and a dev page | stage agent, own worktree | done (D-1115): `v5/src/web/stage/` (API in its README.md; dev page `stage.html`); particles.js moved there as the one source |
| The quest player: Run.tsx rebuilt full screen on the stage, driven by the sim's events and the engine's new fields (item 3) | quest-player agent, own worktree | done (D-1116): `v5/src/web/quest/beats.ts` (the translator, tested) and `screens/Run.tsx` (the full-screen player and its overlays); the sound as a hook (`quest/sound.ts`, a stand-in until the takes are wired); GUI check `test/gui/quest-player.mjs` |
| The board posters, briefing stage, send-off; the homecoming; the reward screen's recap (items 3, 6) | board agent, own worktree | done (D-1117): `v5/src/web/present/` (posters as cached stills, the live briefing with Power against `targetPower`, the send-off before Send, `Homecoming` on the Reward, `Recap`); `Run.tally`; text UI `sendOff`, `HOME` and `RECAP` lines; sounds through `present/sound.ts` |
| Work-pose effects in the base and the week report (point 255) | agent | after the stage and the sound board |
| Sounds wired into the stage and the UI | sound-wiring agent, own worktree | done (D-1118): `v5/src/web/audio/` (the player and the table, tested), plugged into the stage through `setStagePlayer` and into the shared UI parts (presses, overlays, toasts, drag, End week, XP ticks); sliders in ⚙ Settings; GUI check `test/gui/sound.mjs`. The audio is served through `v5/public/sound` (gitignored link to `/home/irvan/airaider-assets/sound/picked`; each checkout needs its own) |
| The enemy table (E-0403: writers by type group, then fresh critics, then an Enemies tab on the Unit Art Roster) | writer agents | after the /compact (point 292) |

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
  - **The sound library for combat and particle sounds** (D-1103 point 295: "we need sound effects for particles / combat later"). Whoever designs or builds the fight presentation, the particle effects (`v5/src/web/stage/particles.js`, its 39 types) or any later sound pass picks from here first:
    - **One-shots:** `/home/irvan/airaider-assets/sound/sonniss-lib/<year>/<pack>/<file>.wav`. About 2,200 game-useful one-shots, 7.3 GB, from every Sonniss GDC bundle 2015-2024: hits and impacts, swings, blades and armour, magic by element, creatures and monster cries, battle shouts, blasts, whooshes, foley, coins, UI. Its index is `INDEX.tsv` in that folder (year, pack, file, bytes). The cars, modern guns, cities and sci-fi were filtered out by name.
    - **Already picked:** `/home/irvan/airaider-assets/sound/picked/` with `experiments/E-0405-*/sounds.json` (event → takes, pitch and volume ranges) and the Quest Sound Board (https://claude.ai/artifact/KgcwReQzBf3sMGNfrhKf6L). The ambience is in `picked/amb/` with `ambience.json`: two loops per LOCATION, and two per weather as a layer over the place.
    - **More from Sonniss without a download:** `experiments/E-0405-*/fetch.py` pulls single files out of the zips by HTTP range. `sonniss-cd.tsv` in E-0405 indexes all 10,164 entries of the 73 zips (year, URL, method, sizes, offset, path).
    - **How to pick:** by file name and length; the designer listens on a board page and picks from three candidates where a take was rejected (points 199, 294). The game ships only the picks, as ogg at -16 LUFS for one-shots and -24 for loops. The library itself never ships. Licences: Kenney CC0; Sonniss free for commercial use with no attribution, but no resale as sounds and no AI training.
- **The quest player in v5:** the code that plays a quest on its location's layers (step 1's art): the walk, the checks, the fights, the effects and the sounds. WebGL (PixiJS, E-0389's suggestion), fed by the sim's events, in both UIs (the text UI keeps its log lines). It waits until the art above exists.
- **Graphics settings** (Low, Medium, High) from the start (point 195).
- **After v5:**
  - redraw the merc frames' painted effects (FT-030);
  - choose the engine (FT-031);
  - full screen (FT-029).

## The designer's to-do

- ~~Kenney's four sound packs; Sonniss GDC 2026~~: done and unpacked. The zips in `~/Downloads/kenney/` (about 7 GB) can be deleted.
- **Optional:** Kenney's Particle Pack (CC0) into `/home/irvan/airaider-assets/particles/`, to compare with the code-made textures.
