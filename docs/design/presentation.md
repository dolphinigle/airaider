# The quest's presentation

> How everything about a quest is shown: the board, places, the walk, checks, fights, effects, sound and the way home. Settled with the designer in D-1103 points 175-196; the mocks are below. **Nothing here is built yet.** The road to building it: [presentation-plan.md](presentation-plan.md).

## V6 concept art

[The Sky Isles](https://chatgpt.com/space/page_178235cf0b588191aea8365cabefa4b3) follows one squad through seven accepted concept paintings from travel to homecoming ([E-0601](../../experiments/E-0601-quest-concept-art-from-the-first-steps-to-the-boss-and-back/README.md), pts 1827, 1829). The paintings preview particles and trails. Use [the core art direction](art.md#2-the-finishes) for the separate production assets.

## Quest staging, from the concept art (pts 1918-1977)

Three quests drawn as final concept sets in the Shaded Mini G sprite style, accepted (pt 1959): [concept-art.md section 4](concept-art.md#4-three-quests-25-and-a-fight-at-the-fort-1), on the [Quest concept art](https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp) page ([E-0607](../../experiments/E-0607-quest-concept-art-a-curio-check-and-a-battle-in-the-necropol/README.md)). What they settle:
- **One attack at a time;** everyone else waits in their idle pose (pt 1919).
- **Every figure is a sprite in one of its own poses** (idle, attack, cast, work, serious, victory, rest, hurt, corpse): a picture never draws a pose the sprite set does not have (pts 1925, 1931).
- **A curio check plays an existing sprite, chosen by its skill:** a battle skill the attack frames, a work skill the work frames, a social skill the serious pose; a rest place puts every merc in their rest pose (pts 1925, 1926, 1952). Every curio says at a glance what it is and what the merc is doing (pt 1929); across a set, each curio uses a different skill (pt 1952). All curios will be rewritten for v6: take no counts from today's list (pt 2119). A recruit curio ends with the new merc's health bar fading in; a capture ends with the captive bound and ready for transport (pts 1952, 1957).
- **Rest sprites stand on their own:** nobody leans on, sits on or holds anything from the scene; the camp's things stand apart (pt 1931).
- **No foreground pieces** in front of the figures (pt 1927). **One weather per quest,** drawn over the whole stage (pts 1927, 1929).
- **Fights show three mercs,** big on the stage; foes vary in size and all face the squad (pts 1925, 1932, 1935).
- **Effects never change a sprite's drawing:** a spell or status is only laid over or around the unchanged figure (a see-through colour wash, a glow or aura behind, particles, a dome, a ring on the ground), as the stage already draws them (pt 1932); effects strong enough to read at a glance (pt 1932).
- **Statuses:** each an overlay plus a round marker by the health bar with a shape and no letters (pt 1931); bleeding a drippy red glow, attack up a full power aura, guarded the ward's hex dome, weakened a violet wash and wisps, burning see-through flames, stunned orbs round the head (pts 1931, 1935); two statuses layer on one figure in distinct colours and shapes, their markers side by side (pt 1937).
- **The quest's moments, each shown:** a faction quest opens with the faction's envoy giving the job; curios; fights; a merc taking damage (hurt pose, white flash, the lost health fading on the bar); the boss (its aura and a long gold-rimmed bar); after a fight the fallen stay where they lie; the reward opening at the end (pt 1952).
- **A fight at the fort** (a raid, D-1224) is staged in the hold room itself: only the room image and the room foreground show, no facade, walkway, decorations or rail; the fighters stand on the room's floor behind its foreground pieces, the same staging rules otherwise (pts 1974, 1977; [scene-art.md](scene-art.md) "Combat").
- **Open:** the faction marks in `factions.ts` include crosses (the Northern Jarldom's crossed axes), which the art cannot draw; the concept shows the faction's colours plain. The interface over it: [concept-art.md](concept-art.md#the-mid-quest-screen-7), "The mid-quest screen" (pts 2117-2128, E-0633).

## The mocks (approved)

| Mock | What it shows | Record |
|---|---|---|
| Quest Run Mock, https://claude.ai/artifact/CVL9wYfSEs6jniZ5W3NH2E | The quest flow: checks with stakes, loot from a fitting source, the boss guarding the hoard | E-0394, points 175-179 |
| Quest Presentation, https://claude.ai/artifact/5tFEAZjrZxVT2zbYNTSH8M | The goal, the board, places, the run with two real fights replayed, coming home | E-0395, points 181-191 |
| Effects Lab, https://claude.ai/artifact/JuQ8YnQjRfjeUWfyP55KMV | Effects placed by per-frame anchors; the proposal on anchors, sound and weather | E-0396, points 189-192 |
| Battle VFX, https://claude.ai/artifact/2GfFQAarbCSRSGRxsUZY1W | Particles and trails at shipped quality (WebGL, bloom, ribbons, auras, a mod's partial glow) | E-0397, points 193-195 |
| Sprite Effects (earlier), https://claude.ai/artifact/FNT6bBXKtDQQLYWU93E2VS | The sprite shader: flash, tint, element overlay, aura | E-0389, point 171 |

## The goal (D-1103 point 181)

The goal is a watched quest that is fun because it is **a show** and because **every merc visibly counts**.
- **A show:** every hit lands; there are many small beats and a few big ones; you can name the place from the picture; something moves every second or two.
- **Every merc counts:** the pick pays where it fires, each merc has a look, credit shows on screen, and growth shows.

## The board (E-0395)

- **A poster is a window onto its place:** the place's own layers at the hour the quest starts, the foe line with the boss glowing, and the prize in the background.
- **The briefing is the stage:** the picked mercs walk into their slots, Power fills toward the target (point 24), and each merc's matchup line shows.
- **The send-off:** the squad shouts, gives a battle cry and marches out, and the poster is stamped SENT. "adds a LOT to the soul of the game" (point 182).
- **The target Power** (point 24) is the Power of the squad the card is dealt for: its size × the balanced merc's Power at the card (D-1117).

## Places (points 182, 190, 192)

- **A place is a location archetype × the enemy type camped there,** and every combination is drawn (point 182).
- **Layers:** sky, far, mid with the camp, ground, and a foreground frame. The sky is its own layer; the land is painted in plain daylight.
- **Code adds the rest:** the time of day, weather (rain, storm, fog, wet ground) and parallax.
- **Weather** is set once per quest (point 192) and works indoors, through windows (point 192).

## The run (E-0394, E-0395)

- **The route is walked:** the layers scroll and the light moves from morning to dusk. Each stop is a set piece of its kind: a camp, a check place, or the lair with its hoard (points 176-178).
- **Advancing:** auto, or a click before each fight and on each claim (point 182).
- **Checks:**
  - the checker steps forward;
  - the stake shows before the roll, then the needle;
  - the outcome plays on the obstacle (points 13-15, 175);
  - loot pops from a source that fits its kind, then flies into the bag (points 176-177).
- **The fallen** stay where they fell, and the walk scrolls them away.

## Fights (points 182-187, 191)

- **Three tiers of beat, picked from the sim's own facts** (the hit's share of HP, its tags, kills); no new mechanics (point 12).
  - **Small:** the hit lands.
  - **Medium:** a word, a hit-stop and a shake.
  - **Big:** a fast cut-in (point 183), a zoom, slow motion on the kill.
- **WEAK and CRIT** are stamped badges over the number (point 183; v6's look: below). There is no matchup banner; the WEAK on the hit is enough (point 191).
- **The boss** opens on a full-screen intro: its splash art, name, ability and each mod with its effect (point 184). Only bosses get splash art.
- **Statuses show** (point 187):
  - Weakened, Poisoned and Stunned appear as pills over the HP bar.
  - A weakened or poisoned foe idles in its kneeling *injured* frame; *hurt* is the flinch when hit.
  - The foes give their battle cry as a fight opens.
- **Credit:** ability names on use, kills flying to the killer, and a live meter. The full stats show once, on the quest's reward screen (point 186).
- **The crit, accepted (point 3352; E-0716; live: https://claude.ai/artifact/8huQdz3czv4Az4CBvBLEuG, its code `live/page.html`):** big, thick comic lines over everybody but the attacker and the defender, and a slight loss of colour on everything but those two; never a change of the whole screen, which tires the eyes, and no border. The coloured lines, the number's edge, the trail, the burst and the sparks take the damage type's colour ([damage-types.md](damage-types.md)). The attack's ordinary Godot effects play on top, so no effect is made twice. The lines come from all around and are the same spikes for every damage type: black, white and some in the type's colour, made by code, no drawn border (point 3351). Everything on the enemy is Godot's.
- **Weak and resisted, accepted (point 3398; points 3373 to 3396; same live page, `MARK` and `plate` in its code; stills: [fight-guide](../img/concept-art/fight-guide/)):** a mark apart from the crit, so both can stand on one hit.
  - **The mark** is a ribbon at the number's top right corner, **straight since point 4335** ("put it non diagonal"; before, it ran down to the right at 22 degrees): a white and an ink edge like the health bar's, the crit's lettering. Green, an arrow up, WEAK; red, an arrow down, RESIST: the colours of the tabs on the merc's card. It covers a corner of the last digit, never the word CRIT or a health bar, and lands just after the number (0.07 s).
  - **CRIT keeps its place above the number** and alone brings the spikes, the outlines and the held blow.
  - **The number** is the same lettering for every hit, edged in the damage type's colour; its size follows the hit: a crit 205 (170 when resisted), weak 132, plain 104, resisted 84 on a 1600 x 900 stage.
  - **The foe:** weak throws it back further with more sparks; a plain resisted hit does not move it (*Claude's*, seen and accepted with it).
- **The health bar shows what a hit took (point 3325):** it drops to the new HP at once; the lost part stays lit in another colour, then drains away. The struck unit's bar lies on top of every effect, a crit's red screen too.
- **Foes are mirrored in the fight:** every v6 sheet is drawn facing right, the enemies' too, so the game turns the foes to face the squad (E-0716).

## Effects (points 189-196)

- **When, where, what:** an event on the pose says when, a point on the frame says where, and a shared recipe by element and move kind says what.
- **Each frame's points** (grip, tip, origin, head) are read once per image by a cheap vision model and checked by code. They are saved with the image, and the animation makes no AI calls (points 192, 194). This works for any image imported later, user-made or generated in-game (point 196).
- **One particle system, built once, for every image** (D-1103 point 229): rooms, curio images, merc sprites, and later building images all use it. It holds the particle types (each one code effect: flame, embers, window, magic, fungi, wisps, fireflies glow; smoke, leaves, motes, mist, water, ash don't), the cheap vision read (always a cheap model, never the quest-text one, point 233: Haiku reads each image once for each source's coordinates, type and colour, saved with the image, checked by code) and one renderer. The frame anchors above and the battle VFX below are part of it. The type list is the game's whole list, 29 types, and grows by a row when an image needs a new kind (point 236). The effects are stand-ins: when the real game is built, they are rebuilt at E-0397's quality, and the system (types, read, saved sources, emitters interface) is kept (point 236). An image's particles draw right above that image's own layer: a room's behind the units and curios (point 241). Images are not designed around particles: they are added after, from the image, where it has a source, and many images have none. Its page, in the docs map: the Particle System, https://claude.ai/artifact/LihtHssQDyXZNB1XMSwJkL (source `v5/src/web/stage/particles.js`; the read `tools/particles-read.mjs`). Curio images get particles too, read on each state (point 231).
- **Shipped quality** (E-0397, point 195): textured GPU particles under bloom, ribbon trails, heat haze, glow outlines.
- **Auras** mark buffs, debuffs and elites. A partial glow shows a mod on the weapon (Convert to Fire: the axe head smoulders, point 194).
- **Painted-in effects** clash with the code effects. New sprites are drawn without them, and the existing ones are redrawn after v5 (FT-030).

## Sound (points 185, 192)

**How it works now: [sound.md](sound.md)** (point 1990).

v5 uses free packs (Sonniss GDC, Kenney CC0); GPT makes no sound effects. The set is about 60 sounds, varied by pitch, volume and alternating takes.

## The full game

- Everything is full screen (point 188, FT-029).
- The engine must run the effects with graphics settings for integrated graphics (point 195, FT-031).
