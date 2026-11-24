---
id: E-0399
title: Unit effects trial: the sheet read, a stand-in renderer, and the painted-arc question
date: 2026-11-24
status: running
type: lab
question: Does one cheap read per sprite sheet give the points the Unit Effects System needs (body points, held items with shapes, swing points, the ground point), well enough for code checks to pass, and do the effects drawn from them look right to the designer?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (D-1103 point 255): "ok go ahead and trial." The trial is part 13 of the Unit Effects System (docs/design/unit-effects-system.artifact.html, https://claude.ai/artifact/TNVFvjzDNunAumXZtJTQWR; D-1103 points 250-255).

## Method

1. **The read** (`tools/fx-read.mjs`): each frame set is laid out as one montage, every cell labelled with its role and a 0-10 grid; one lean Haiku call (the particles-read call) answers JSON for every cell: the body points, up to two held items (shape and its points, the swing point on attack and work-b), and the sprite's own particle sources. Code checks every point against the frame's alpha mask and the rules of part 2, with fallbacks; the result is `<set>.fx.json`.
   - Foes, third layout (E-0393 samples): greenskins (haft), dragons (natural, breath), slimes (the whole body), beasts (natural), skeletons.
   - Foes, first layout (v5 per-type frames): cultists (magic focus), mermen, constructs, plants (flexible), soldiers.
   - Mercs (v5 v3 frames): weapon-and-shield, bow, fire-magic, animal-companion, mining, two-handed-heavy.
2. **The overlays**: the points drawn on the frames in a contact sheet, for the designer (Claude never inspects the set image by image; a few while building the tool).
3. **The stand-in renderer**: a page with every delivery, trail, projectile, impact and a work loop, drawn from the reads.
4. **The painted-arc question**: a few sheets drawn with a slight painted arc and with none, side by side.

## Result

**Step 1, the read** (`tools/fx-read.py`, 2026-11-24): 16 sets (10 foes, 6 mercs) and the 6 painted-arc sets, 22 in all, $0.149 (about $0.0066 a set: two montage calls of about $0.003, four times the estimate; 1,104 foe sheets would cost about $7).
- **Held weapons read reliably.** Axes (haft), swords with shields, spears (point), bows and the construct's cannon (launcher) are found in nearly every frame, and every attack swing of a held weapon got the three-point arc (wind-up tip, the read swing point, attack tip). Greenskins checked on its overlay (one image, while building the tool): the body points, the axe's grip-to-head line in every frame and the swing arc are where they belong; the cast frames are a bomb throw, read as a thrown item and then the throwing hand.
- **Natural attackers are weak.** Slimes got no arc, the dragons' claws are named in only 3 of 10 frames in one painted set, and the plants' vines in 4 of 8: the striking part is named in some frames only.
- **Some merc sets were confused.** The animal companion was read as a magic focus in 12 frames and a companion in 1; the fire mage's hand flame as a thrown item.
- **Checks.** The first version's flags were mostly false (a bomb in the other hand counted as a different slot; foreshortened poses tripped the length check); items are now known by shape across frames and lengths are checked on upright poses only.
- **The fix, tried: the archetype hint.** The game knows each set's archetype or fight style at import, so `fx-read.py` takes it as a hint (`name=frames:layout|hint`), and the prompt asks a creature for its natural striker in every frame. The six weak sets re-read ($0.037; the first reads kept in `reads-v1/`): dragons' claws in 10 of 10 frames (was 8) with both arcs; the clean dragon sheet 10 of 10 (was 3); slimes 10 of 10 with arcs (was none); plants' vines in 6 frames (was 2); the animal companion in 8 frames with an arc (was 1); the fire mage's open hand in 8 frames with an arc (was read as thrown). The shipped read takes the hint from the foe's archetype and type, and the merc's fight style.

**Step 3, the painted-arc sheets** (`painted.mjs`, direct, $0.179): Greenskins, Skeletons and Dragons, each drawn "slight" (one faint plain arc on the attack) and "clean" (no painted effect), with the four sprite-prompt lines and E-0393's effect clauses reworded; cut with `v5/scripts/cut-foe-sheets.py painted --exp E-0399 --out frames` (the dragons' attack and cast touch the canvas edge).

**Step 2, the stand-in renderer** (built by an Opus agent; `renderer/build.py` → `renderer/`, 3.9 MB, 22 sets): Unit Effects Trial, https://claude.ai/artifact/7iJN9y8dsnLMtoyLLDE2gM. Five sections: a fight beat between any two sets (element, outcome, applies, area, weight, attack or cast; the delivery from the item's shape; the six phases; lunge to the front edge; ribbons through the read arcs; arrow, bomb, bolt, instant Storm, stream; one burst for an area hit; impacts by element, outcome and material; the death cue), attachments on every set idling (glows, auras, DoT, stun, weak with the kneel, mark, ground ring, the sprite's own sources; point 256's gliding emitter with a 0.25× option), work and walking, shadows by the hour, and the painted-arc pairs; a "show points" overlay. Checked headless at 1200 and 400 px, no errors.
- **The data problems it surfaced, and what was done:** the slight dragon sheet had no striker on idle and wind-up (re-read with the hint: 10 items, 2 arcs); a 0.59 × 0.55 "flame" on the greenskins' painted swoosh (the read now drops sources over 12% of the frame and colours that are not hex; greenskins re-read); colour names in 20+ sources (now asked as hex). Still open: ground x moves between frames by up to half a figure height (the renderer places every frame by the idle frame's ground x plus the canvases' shared registration); the miner's attack item read as a blade reaching over its head; the companion's main item read as a focus; the constructs' cast emit behind the body; launcher kinds (bow, gun) are not told apart, so every launcher shoots an arrow (the read could add a kind); thread, self and curse deliveries, firelight shadows, skins, drain and the camera cut-in are not drawn yet.

**Step 2b, casters added (point 257):** nine ranged casters read with hints ($0.062): mercs m-frost (catkin-woman/frost-magic), m-lightning (westerner-man/lightning-magic), m-dark (elf-man/dark-magic), m-holy (easterner-woman/holy), m-nature (northerner-woman/nature), m-elemental (dragonkin-woman/elemental-magic); foes inquisitors, demons, ghosts. Frost, dark, nature and elemental give a focus with an emit point on the wind-up and attack; the lightning merc wields a crackling mace (haft) and the holy merc a golden mirror held like a shield (both overlays checked): their casts leave from the item's end.

**Step 4, the item glow as circles (points 257-259, 2026-11-24):**
- **The read** (`tools/fx-read.py`): every item gives `glow: [[x, y, r], ...]`, its glowing part as circles (an axe, hammer or mace one big circle on the head; a sword a row of dots along the blade; a trident one on each prong and one where they meet; never the handle, the shaft, the hilt or the hand). Code drops a circle off the figure or on the handle (before 12% of the grip-to-end line on a blade, the middle on a haft or spear), shrinks one reaching the grip, widens a blade's dot to the blade's own width there (the first read's dots covered half a sword's width, so thin blades barely lit), and with none left makes them from the grip and the end (`glowFrom: read | code`).
- **Re-read** the 14 sets with a held weapon (axes, swords, the trident, hammers, the mace; $0.11, then the 10 blade sets again after the widening, $0.08): the read gave circles for nearly every item (code made them for 3 of about 150), and the checks dropped 16 circles on a handle or off the figure.
- **Drawn by the central particle system** (`docs/design/particles.js` `itemGlow`, shown on the Particle System page as the designer asked, point 259): the sprite's own pixels inside the circles (neighbouring circles joined, so a row of dots is one line), in two looks for the designer to pick: **aura** (a hot core and a wide soft halo around the part only) and **lit** (the part tinted, a white shimmer running from the grip side to the end), or both; the element's particles rise from inside the circles. Checked on a few frames while building (Fire and Frost): the axe heads, swords, the trident's prongs and the hammer glow, and no handle does.
- **The renderer**: the glow look picker (aura, lit, both, the old line), the circles in the "show points" overlay (magenta read, yellow code), casts with no focus and no open hand leave from the held item's end (point 257), the nine casters added (31 sets; ghosts hit as spirit, pale wisps). Republished, version 2 of https://claude.ai/artifact/7iJN9y8dsnLMtoyLLDE2gM.

**Brightness (point 259):** every particle source now has a strength (1 faint, 2 normal, 3 bright), asked in the same read (`READ_PROMPT`, and `fx-read.py`'s sources), checked (a missing or odd strength is normal) and drawn (`STRENGTH` scales the glow's opacity and reach, the particle rate and size). Ten rooms read as a trial: 23 normal, 14 faint, 1 bright (a meltwater torrent). Every LOCATION room and curio sheet is being read again for it: E-0398 v35 (`restrength.mjs`).

## Still to do

1. **The designer picks the glow look** (aura, lit or both) on the trial page, and gives the painted-arc feedback (slight arc or none).
2. **Then** whether the enemy sprite run (type × archetype × rank, a boss's splash first) comes next.
