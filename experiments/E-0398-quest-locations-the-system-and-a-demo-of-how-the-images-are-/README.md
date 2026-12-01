---
id: E-0398
title: Quest locations: the system and a demo of how the images are made (one painted scene, a code-filled sky, layers)
date: 2026-11-23
status: running           # planned | running | done | abandoned  (the run is done; the verdict waits for the designer's look)
type: lab                 # sim | playtest | lab | judge | research
question: What is the quest location system (its concepts, list, leanings and scene pool), and which way of making the images (one whole painting, a magenta sky filled by code, separate layers) looks right?
verdict:                  # filled in after the designer's look
decisions: [D-1103]
commit:
---

## Question

Step 1 of [presentation-plan.md](../../docs/design/presentation-plan.md), asked by the designer (D-1103 points 199-200): propose the location SYSTEM on an artifact, in the enemy design's form, with its core concepts (do we want a quest node, etc.); one location for each (enemy type, location type) pair; repeat runs should feel different (a large pool, or weather and hours?); and demo the image methods, a whole painting versus a sky left for code to fill ("will it look weird?"). Claude's spend on gpt-image is capped at $2.

## Setup

- **The page:** Quest Locations, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1, built from `page.src.html` by `build-page.py` (inlines `assets.js` and `checks.json`; `page.html` is gitignored).
- **The system (Claude's draft):**
  - five concepts: location type, location (a pair), scene, quest node (the engine's), hour and weather;
  - 12 location types (8 outdoors, 4 indoors), each with 8 spots, place names and the weather it allows;
  - leanings of 22 enemy types × 12 location types (1-3, every weight at least 1), with each type's signs;
  - a pool of 10 scenes per location (8 road scenes from the spots, 2 lairs) dealt to the quest's nodes;
  - counts and cost; what other games do (from E-0395 research.md); five questions.
- **The images:** `prompts.mjs` and `gen.mjs`: gpt-image-2.5-sunburst, medium, 1824 × 1024, text only, direct (a trial), 13 images:
  - A, one whole painting: forest camp, trail and lair; keep hall and lair;
  - B, the sky left magenta: forest camp and keep hall;
  - C, layers: forest far, mid and ground;
  - three skies: day, dusk and storm.
  - `cost.json`: $0.128 in all.
- **The code checks:** `build.py` keys the magenta (a soft ramp and a despill), measures the keyed share by band, the pink left in the kept land, and the edge density by band, then packs the images and the E-0395 sprites. **Claude did not view any image** (point 197); the designer judges on the page.
- **The demo stage:** a canvas with the method, scene, hour, weather, the squad and a walk. Grades multiply the land; B and C draw the sky behind the keyed land, with far rain and lightning on the sky layer so indoors they show only through windows; C tiles mirrored layers with parallax.
- **The page check:** no console errors, no sideways scroll at 1200 or 400 px (a headless Chromium script, no screenshot).

## Result

The code checks (keyed share in the top 40% / middle / bottom 25%; the pink left in the kept land):

| Image | Keyed | Pink left |
|---|---|---|
| forest-camp-B | 23% / 0% / 0% (9% of the image) | 0.7% |
| keep-hall-B | 15% / 0.4% / 0% (6%, the windows) | 0.3% |
| forest-far-C | 100% / 49% / 0% | 0.4% |
| forest-mid-C | 40% / 15% / 100% | 2.0% |
| forest-ground-C | 100% / 45% / 0% | 0.4% |

So B kept the land and opened the sky gaps and windows, and C's layers left their bands open as asked. The mid layer is dense: only 15% of its middle band is open, so little of the far layer shows. Its fringe is the highest, at 2%. In every A image the bottom band has the least detail, so the walking ground reads as clear, in code.

### Round 2 (D-1103 point 201)

The designer's verdict on round 1: B and C look best, A is out, B is the pick, and the sky behind is great. The art style needs fixing. A LOCATION has ROOMS, walked through: fight, walk off the right edge, appear from the left. The location types must cover wide.

- **The setup:**
  - `prompts2.mjs` and `gen2.mjs`, method B only: 2 locations (Greenskins in the Forest; Vampires in the Castle, with an outdoor courtyard and three indoor rooms) × 4 rooms × 2 styles = 16 images.
  - **anime:** the mercs' style strip (E-0393 `style-ref.png`) as an input, asking for their line and cel shading, a little softer.
  - **film:** anime film background painting, text only.
  - Rooms 2-4 take room 1 as an input, so the rooms read as one place.
  - The prompts were checked by a zero-context reader first. Its fixes were applied: the ground fills the bottom quarter, the log bridge is the walking ground, statues are allowed, and the input images are named.
  - The first run's film room 1 failed: the edits endpoint needs an image, and that call has none. The rerun used the generations endpoint.
- **Cost:** about $0.027 an image with the style strip, $0.023 with room 1 alone, $0.011 text only. The experiment's total is $0.48 (`cost.json`), under the $2 cap.
- **The code checks** (`checks.json`):
  - every room keyed some sky: 3-10% of the image, the windows 3-10% indoors;
  - the pink left in the kept land is 0.1-1.3%;
  - the stream crossing has the busiest bottom band in both styles (the stream in front).
- **The demo:** the page's Round 2 section. The squad walks in from the left, fights two foes (a glowing boss in the lair), and walks off the right. The next room follows as a cut or a quick fade. The sky carries on across rooms; indoors, weather shows only through the windows. Page check: no errors, no sideways scroll.

### Round 2's verdict and the system, version 2 (D-1103 point 202)

- **The designer's verdict on round 2:**
  - the anime film painting style wins; the unit-matched style is too chibi for a background;
  - later, the room prompt says nothing stands on or in front of the walking ground;
  - indoor light shifts a little with the hour;
  - backgrounds get particles, such as candles.
- **The demo now:** it defaults to the film style, and indoor rooms take a smaller grade for every hour.
- **The system, version 2** (`system-v2.html`, spliced into the page; round 1's sections were replaced and its A/B/C demo kept as an appendix):
  - ten wide location types (Forest, Swamp, Mountains, Plains, Waterside, Wastes, Ruins, Caves, Settlement, Sanctum), each a family of places with eight room seeds, outdoor or indoor;
  - new leanings, 22 × 10;
  - one line per LOCATION on how its enemy holds the place, with six samples for the odd pairs;
  - ten rooms a LOCATION (eight road rooms and two lairs), rooms 2-10 drawn with room 1 as a reference;
  - one node, one room: a check brings its "thing", either a standing prop or person, or a ground piece over the walking ground for terrain hazards; the boss fight and the treasure share the lair;
  - ambient particles by location type, plus light points read once per room by the cheap model and checked by code;
  - the cost: about $24 on Batch for 2,200 rooms with the reference, $12 without;
  - five questions.

### The system, version 3 (D-1103 point 203)

- **The designer agreed** Location Type, Location, Room and Quest Node (renamed from Node).
- **What changed on the page:**
  - the check's "thing" becomes a **curio**, the designer's own word, and the quest node has the curio;
  - curios appear only for checks and loot, never as decoration;
  - **Stronghold** is added (11 types, 4 of them built; 242 LOCATIONS);
  - every enemy type has a **lair**, built into whichever location type it is in, and its LOCATIONS' two lair rooms show it;
  - a curio may pick a room that fits it, such as a prisoner in the dungeon cells, without changing the quest node;
  - rooms are drawn from text, with no reference image (about $13 for 2,420 rooms on Batch);
  - foreground silhouettes later;
  - factions after v5, with relationships (FT-006).
- **The rules recorded:**
  - never inspect images one by one at scale (AGENTS.md);
  - the room page's five new questions.
- `system-v2.html` is the version 2 text, kept as the record; the page itself holds version 3.

### The model, version 4-5 (D-1103 points 204-205)

- **The designer confirmed** curio and Stronghold, and asked for the links.
- **The model section** (`model-v4.html`, spliced in at the top of the page):
  - an ER diagram (Mermaid) of every concept and its links;
  - many curios, each leaning 0-3 on location types and on a few enemy types; 0 means never;
  - a curio's type is its role, the engine's prize kind or hazard;
  - the quest node owns the effect, and the curio owns the look and the skills; a trap is a hazard curio;
  - the one coupling to mechanics (the location type shifts a reward check's skills), guarded by a per-type coverage check;
  - the exact dealing rules, including "unused" and "fits" for rooms;
  - room tags;
  - eleven sample curios.
- **Then point 205:** eight location types: Plains is removed, Forest, Swamp and jungle become Wilderness, and Mountains take in Caves. The leanings were merged by the higher weight. There are 176 LOCATIONS, 1,760 rooms, about $10 on Batch.

### Rooms and curios, version 7 (D-1103 points 206-207)

- **The designer's direction:**
  - design rooms and curios together;
  - every room has a room type;
  - the curio's role is designed, not taken from the placeholder;
  - a curio for every (location, curio type) pair, themed to its place, with exceptions marked by hand afterwards;
  - strongbox and buried cache merge into one type.
- **The page** (`rooms-curios-v6.html` and `.js`, replacing the model section):
  - **two curio roles:** prize (the one reward check, and the hoard behind the boss) and hazard (a deterrent);
  - **12 room types:** each location type offers 8, always with a Path and a Camp, and each offered room is drawn per location type;
  - **26 curio types:** 15 prize, 11 hazard, each with its role, the loot kinds it holds and its skills;
  - **208 curios:** one per (location type, curio type) pair, each a look plus the room type it stands in;
  - **the dealing rules:** "fits" means the curio's own room type, and "unused" means no other node of the quest has taken the room.
- **The live coverage checks:**
  - every curio stands in an offered room type;
  - every loot kind and every one of the 17 skills is covered by both prize and hazard types;
  - every location type offers 8 room types including a Path and a Camp;
  - two rooms host no curio (the Waterside Path and the Settlement Camp; fights still use them).

### Every check effect, version 8 (D-1103 point 208)

- **The order:** effects, then curio types and roles, then curios, then room types.
- **The new top section** (`effects-v8.html`):
  - **effect families:** prize and hazard (decided), gate as a hazard's flag (decided), Edge as a candidate for after v5;
  - **every loot kind as a prize:** gold, box, the recruit, captive and material tickets, goods, and the seven items. Each kind's fitting sources give nine prize roles: Wealth, Rescue, Hire, Capture, Relic, Supplies, Knowledge, Healing, Blessing;
  - **a menu of hazard costs priced equal to today's:** Batter (today's), Injure, Sicken, Exhaust, Rob, giving five hazard roles;
  - **the mapping from effects to roles.**
- **Location type ideas:** Otherworld (Claude's pick), Undercity, Frozen North, At sea (skip).
- Version 7's curio and room sections are marked as drafts to be rebuilt.

### Check effects, version 9 (D-1103 points 209-211)

- **The designer's rulings:**
  - Edge is removed;
  - the prize roles are Wealth, Rescue, Hire, Capture, Supplies and Material (Knowledge and Healing are out);
  - the hazard effects are Healing (a boon: the fight before it gets extra budget), Injure, Rob, Gate, Weaken (a whole-combat debuff) and Strengthen (a whole-combat buff, paid for with more enemy budget);
  - ten location types: Otherworld is added, Caves / Undercity and Mountains / Frozen North split from the old Mountains;
  - curios pair with location types plus chosen LOCATIONS, added rather than multiplied.
- **The page** (`effects-v9.html`):
  - the prize table;
  - the seven consumables explained, with Claude's proposal that they are never the prize and ride in the hoard's chest;
  - the hazard table with pass, fail and pricing, plus Claude's ideas (Separated, Ambush, Wound, Spoil, Shortcut);
  - enemy-limited curios;
  - ten location types with new leanings (22 × 10), 220 LOCATIONS and 2,200 rooms, about $12.

### The reward list, version 10 (D-1103 point 212)

- **The designer's rulings:**
  - two roles per prize;
  - a hazard is a semi-random share of a neighbouring fight's budget, its potency set to match;
  - Rob, Separated, Ambush (more AI calls), Spoil and Shortcut are removed;
  - Gate is a special on hard and nightmare only;
  - Wound (an injury) is a special off the budget, and injuries get values (a rarity, the Infirmary fee being their value), folded into the rework;
  - items can be prizes, capped at 40% of the budget (noted in quests.md);
  - no curio types until the list is settled.
- **The page** (`effects-v10.html`):
  - **18 prize roles:** two per prize kind, one a thing you take and one a person you deal with;
  - **one hazard formula:** a bane costs what s more budget would; a boon raises its fight by s and a pass gives it back. Today's 15% deterrent equals s = 1. The share s by difficulty is a placeholder;
  - **the Gate and Wound specials;**
  - **a first sketch of injuries with values:** rarity, a penalty by rarity, the fee as the value, potions by rarity.

### The prize list, version 11 (D-1103 points 213-214)

- **The designer's rulings:**
  - Claude's forced thing-or-person roles are dropped;
  - the prize list is settled first, and the rest resumes after the compaction;
  - D-0305's "no buff or debuff carries to a later fight" is replaced (point 214).
- **The page now shows** the thirteen prizes (gold, loot box, the recruit, captive and material tickets, goods, and the seven items) under the 40% cap.

- **Version 12 (point 216):** the fourteen prize roles; the hazard maths derived (sections 2-3 of the page); the fractions in section 4 for the designer; the old version 11 section is kept as `effects-v11.html`.

- **Version 13 (point 217):** prize roles as ideas (the curio sets the skills, any skill; a curio can hold several prizes); the fractions accepted; Gate binary, its 15% a deal frequency.

- **Version 14 (point 218):** the 220 LOCATIONS matrix (`locations.js`, inlined by `build-page.py`): a name and a line per cell, ten cells with options A and B (230 drafted), the leaning in each cell, a filter by enemy type; the roles-are-ideas principle on the page.

- **Version 15 (point 219):** the Greenskins row general (no goblin or orc), Vampires × Mountains the ice palace; the general-place principle; four cells proposed to keep two options (Slimes × Caves; Tribesmen, Spirits, Beasts × Mountains / Frozen North). The general redo of all 220 is next.

- **Version 16 (point 220):** all 220 LOCATIONS one option, general place names; injuries with values off the task list.
- **Version 17 (point 221):** "role ideas" renamed curio types (a concept), with types for the six hazards too; a trial of one LOCATION's curios and rooms (Bandits in the Wilderness: 16 curios with 1-4 skills each, 10 rooms with curio types and hosts), by Claude; the brief for the other 219 (`curios/BRIEF.md`, one agent a location type) and the checker (`curios/check.mjs`), which places every longest quest in six different rooms. The two agents started were stopped for the trial, before writing anything.
- **Version 18 (point 222):** the trial revised: recruit and captive curios name the situation, never the person (looks draw the props, the ticket's unit art is the person); looks written as image prompts; at most two keys with two curios (Wound back to one); 12 rooms (Thorn thicket, Hilltop clearing added); the brief and checker enforce it.
- **Version 19 (point 223):** recruit and captive curios draw their person after all, kept unspecific (a silhouette, from behind, the face in shadow); point 222's props-only reading replaced.
- **Version 20 (point 224):** Stash is gold's own; Hidden treasure is wealth (a valuable item, or gold, sometimes a Material), placed in the item cell; the trial's buried box is that curio, next to the fence's trunk.
- **Version 21 (points 225-226):** each curio lists what it holds (point 225); a curio must stand in a room's picture (one still thing on the walking ground, no motion, nothing to hold it, nothing past its footprint): the trial's lookout, prisoner, blind, hut, tripwire, strongbox and cart redrawn.
- **Version 22 (point 227):** point 226 eased: a curio's own ground or campfire may clash; the bandit's campfire and the strongbox's leaf litter are back.
- **Version 23 (point 228):** rooms first, toward a vertical slice: each room lists its particle effects (13 types, 7 glowing; a type and its source, named in the look), read later by Haiku for coordinates and colour; the trial's 12 rooms have theirs (11 of 12 glow); the brief and checker enforce two in three rooms glowing and every boss room.
- **Version 24 (point 229):** one central particle system for every image (rooms, curios, sprites, buildings; types, Haiku read, renderer; noted in presentation.md); rooms are not designed around particles, so point 228's lists and quota are gone; the room looks are staged (the walking ground first, the rest behind), the boss rooms keep the hoard's patch, and the page shows each room's image prompt (`prompts3.mjs`).
- **Version 25 (points 230-231): the vertical slice,** the Quest Slice page (https://claude.ai/artifact/SxCRotzbcbDwAH4Us2Ab74): Bandits in the Wilderness drawn end to end, 12 rooms and 14 curios in two states, walked as a dealt quest with the hour, the weather and the particles.
  - **Round A (thrown away):** rooms 2-12 took room 1 as an input image and copied it (the same tents, banners and tower in every room); half the magenta skies blurred to violet; the curio sheets came back on black, semi-realistic.
  - **Round B:** text-only rooms with one shared palette line, one enemy sign per room and a firmer magenta line: all 12 keyed cleanly (6-13% sky), the rooms distinct. Curio sheets drawn with a transparent background (the API's `background: transparent`), four quadrants (point 231): both states match in all seven sheets; three curios touch their quadrant edge (the cart's shaft).
  - **Moderation:** the crossbow trap was refused twice (violence); the slice's Injure curio is a hornet nest (a new curio type, Vermin), and the brief says to draw traps without rigged weapons.
  - **The particle read** (`tools/particles-read.mjs`, Haiku on the subscription, a labelled grid): 40 images, 2 at a time. On the first room Haiku put a flame on sunlit leaves, so the code check now wants a bright warm pixel under a flame, ember or window; it dropped 5 such sources. Found: six torch flames at the hideout, embers and smoke on the charcoal mounds, the beacon's flame, leaves, mist, water; most curios have none. The overlay at night shows the torches glowing over the darkened painting (checked by screenshot).
  - **The central particle system** (point 229): `docs/design/particles.js` (13 types, the read prompt, a canvas renderer; non-glowing particles dim with the hour), its page the Particle System (https://claude.ai/artifact/LihtHssQDyXZNB1XMSwJkL), in the docs map.
  - **Still open in the slice:** the LOCATION line ("lean-tos and a lookout in the trees") still puts a lookout tower in most rooms; the style is painterly rather than anime-flat; the squad and the foe are the old demo's stand-ins.
  - **Cost:** 39 images, $0.71 (direct, a trial). Reads, prompts and the cut report: `slice/reads/`.
- **Version 26 (point 232): the slice's first feedback.** Actors (squad, foe, curios) on their own layer, tinted by the hour more softly than the room (night: a 40% blue over them only); an unopened curio has a pulsing gold aura; the Gate's Barrier stands in the path at the right; sprites two fifths of the screen (were a third); the wolfkin two-hander (two-handed-heavy) leads the squad; the room prompt gets a scale line (an adult two fifths of the picture) and the brief a bridge rule; the toll crossing redrawn with the deck filling the bottom quarter (the squad had stood on air). A Haiku read measured at $0.0037 at API rates. Checked by screenshot: the Gate at night, the bridge at noon.
- **Version 27 (point 233):** no ground curios (the fouled stream fought the room's ground; now a fouled water trough, and the brief says water, mud and spores come in a thing that holds them); the particle read is always a cheap model (noted in particles.js, its page, the read tool, presentation.md), and it drops ambient room effects found on a prop (Haiku put fireflies on the empty trough); round C: all seven curio sheets redrawn in the sprites' art style (the E-0393 style strip as the input image, transparent), the characters hot (the prisoner a bare-chested hunk; the two cloaked figures stay hidden under their cloaks); $0.18.
- **Version 28 (point 234):** curios face left, toward the squad: the slice mirrors them at build (image and particle x); the sheet prompt and the brief ask for the front to face left.
- **Version 29 (point 235):** curios stand on the side, forward on the walking line to the squad's right, at a merc's visible height (small 0.6, large 1.1); standing behind the squad at full size had made them look huge. The dozing lookout redrawn as a snoring guard with his face showing (one-curio sheet, $0.03). Checked by screenshot: the guard, the bandit, the chest.
- **Version 30 (points 236-237):** the particle list grown to the game's whole list (29 types) with stand-in effects, and the rule "rebuild the effects at E-0397's quality, keep the system"; a captive's opened state is the person tied up (the guard redrawn bound and gagged); sleep and breath types, read by Haiku on the guard's head and mouth; the hidden archer replaced by a jaw-trap; $0.05.
- **Version 31 (point 238):** human curios breathe: the read prompt gives every living person or creature a slight breath source (sleep too when asleep); the prisoner, the quitting bandit and the bound guard re-read, each got its breath.
- **Approved (point 239):** the designer: "i think theyre good now". The slice's pipeline stands; one more LOCATION is drawn through it next.
- **Version 32 (points 239-240): a second LOCATION, Vampires in the Stronghold ("the dark castle"),** designed by an Opus agent from the brief alone (a test of the brief for the other 218), drawn and read through the same pipeline: 14 rooms (gothic halls, chapel, crypt, dungeon, battlements, rose garden; boss rooms the great hall and the throne room), 14 curios (the caged prisoner, the charmed guard, the snoring steward tied to his chair when opened, the upright coffin with a clawed hand, staked when opened, the bat coffin). The agent's findings fixed in the prompt builder: one palette a location type (the woods' palette was hard-coded), no creature signs in rooms (bats broke "no creatures"), neutral scale words. Haiku found candles, braziers, rays through the windows and the steward's sleep; the code check dropped 22 false sources. The page holds both LOCATIONs (a picker), images shrunk to keep it under 16 MB. $0.34; the slice's total $1.33.
- **Version 33 (point 241):** the room's particles draw behind the actors (an image's particles right above its own layer); people in curios vary between men and women, hot by default (brief, curio prompt).

- **Version 34 (point 242): the overnight run.**
  - **Curios belong to one LOCATION.** The merge pass, the catalogue and point 211's pairing of curios with location types are dropped (brief rule 2, the page). A curio still holds several keys.
  - **Rule: never read many images.** Added to AGENTS.md. A few while testing is fine; Haiku is better.
  - **The run:**
    1. **Design:** one Opus agent a location type, two at a time, from `curios/BRIEF.md` with the two approved files as the bar. Each passes `check.mjs`. Claude spot-reads the text, then writes `bulk/<type>/approved`.
    2. **Draw:** `bulk.mjs` submits every room (text, 1824 × 1024) and curio sheet (two curios, four quadrants, the style strip by file_id, transparent) through the Batch API, 50 requests a batch, using the slice's prompts (`prompts3.mjs`). It saves into `bulk/<type>/<enemy>/raw/` and logs half the sync price in `cost.json`.
    3. **Cut:** `bulk.py cut` keys the rooms (the sky share, and a check that the walking band kept its ground) and cuts the sheets (shared crop boxes, empty or edge flags).
    4. **Read:** the lean Haiku read (`tools/particles-read.mjs`, now the image inline with no tools: ~$0.0013 and ~8 s, was ~49k tokens) reads every room, and every curio sheet once for its four cells. `bulk.py map` maps the sheet's sources onto each cut. A test on three castle sheets matched the per-cut reads to within 0.03.
    5. `bulk-drive.mjs` drives steps 2-4 in a loop and logs to `bulk/drive.log`.
  - `bulk/` is git-ignored: the images and their reads.
  - No game integration yet. The enemy presentation comes next, and Claude stops and asks.
  - **The result (2026-11-24 ~07:40 UTC).**
    - **Drawn:** all 230 LOCATIONs (22 enemy types and Slavers, × 10 location types): 4357 images on Batch, $35.34 (half the sync price; the slice's 72 trial images make it $36.67 in all). 2,778 rooms and 3,042 curios cut and read; the 3 last refusals (Waterside: a swimmer, a caged fisherman, a tied sailor) rewritten plainly, redrawn, cut and read: nothing is missing.
    - **Read:** every room and curio has its particle read (Haiku, about $0.0013 a read; the 39 types, glint and the new ones re-read where the looks name them); 0 reads failed in the final pass.
    - **Rooms marked** outdoor, sheltered or indoor (point 249): 1,377 / 634 / 793, none at odds with the drawn sky.
    - **The code checks** (never viewing images), for the designer's re-roll pick, none re-rolled: 1 room whose walking band keyed out (otherworld/eldritch "Plain of staring sky", 3.5%); 30 curios touching the sheet edge in one state (9 closed, 26 open; listed in `flags.txt`); 3 opened states drawn empty (stronghold/ensorcelled-thralls "Smiling footman", stronghold/ghosts "Headless armour", waterside/ghosts "Woman in a wet shawl"; a vanishing ghost may be meant).
    - **Samples page:** two caves LOCATIONs, the Slavers' thrall mines and the Dragons' hoard (glint), built by `SAMPLES=... python3 slice/build.py`: Quest Location Samples, https://claude.ai/artifact/St2DH29J34cKsr4B2bmDkW (11.2 MB).
    - **Lessons** (in docs/findings.md): the lean read; one sheet read mapped onto its cuts; cutting by shapes (about 40% of props crossed their quadrant's midline); the refusal patterns; Batch's 1M enqueued-token limit; one type's error must never stop the driver.

## Verdict

Version 12 (point 216): the fourteen prize roles (two per prize, all 17 check skills covered) and the hazard maths derived from the fight rules (R93, R95, R100): a fail is h of a normal fight's budget, exact as a damage ÷ (1 + h), a damage taken × (1 + h), or h × 15% of max HP; next to the boss it is converted to equal cost by the edge's closed form. The fractions are accepted (point 217): h 0.5 / 0.75 / 1.0 (medium / hard / nightmare, ±0.1), Gate 15% of hazard checks on hard+ (binary), Wound 15%. Version 13: the roles are ideas, and the curio sets the skills. Version 16: the 220 LOCATIONS are picked, one general place a cell (points 218-220). Injuries with values are off the task list (point 220). Then, in order:

1. curio types, curios, room types;
2. a pilot of 40 rooms.

Claude's own image spend so far: $0.48 of the $2 cap.

## Next

A pilot on the chosen method: 2 location types × 2 enemy types × 10 scenes (under $0.50), on a gallery page. Then step 2, the skill-check places.

**v35, brightness (D-1103 point 259, 2026-11-24):** the read prompt now asks each source's strength (1 faint, 2 normal, 3 bright); `restrength.mjs` reads every room and curio sheet of the 230 LOCATIONs again (2,778 rooms, 1,582 sheets, about $6 on the lean Haiku call, about two hours), keeping the old reads as `<image>.particles-v1.json`, and `bulk.py map` maps the sheets onto the cuts. Log: `bulk/restrength.log`. The slice pages' reads (slice/) keep the old reads (a missing strength draws as normal). **Done** 2026-11-24, 0 failed, about $6.36: 15,933 sources over 10,456 reads (rooms, sheets and their mapped cuts): 9,088 faint (57%), 6,606 normal (41%), 239 bright (1.5%). Faint is mostly breath (2,577 of 2,585) and the quiet ambient kinds (water, leaves, drips); flame reads normal (2,080 of 2,472); bright is rare, as meant (25 flames, 26 smokes).

**v36, the walking ground (D-1103 point 806, 2026-12-01):** units floated in 1,086 of the 2,778 rooms (39%) because the ground was drawn as a thin top surface with its front face under the stage's walking line; `prompts3.mjs` now makes the bottom quarter one flat top surface running on toward the viewer, with drops, water and walls behind, restated after each room's look. The check, the gallery and the redraw price: E-0425.
