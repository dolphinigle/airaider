# E-0396 research: effects on few-frame sprites (anchor points, particles, sound, weather)

Research only (web, decompiled code and our own files, 2026-11-23; an Opus research agent). It builds on three earlier records and does not repeat them:
- **E-0389** covers sprite decoration (flash, tint, aura, dissolve, particles from the silhouette, trails, numbers) and the engines. It also has the probe that found the sword tip by shape alone in about 10 of 27 frames, and it proposed a SAM 3 trial.
- **E-0385** covers what makes a watched fight satisfying: tiered hit-stop, hit words, Break.
- **E-0395** covers places, unit credit, the board and timing juice.

**Tags.** **[E]** means a cited source says it. For Slay the Spire the source is the decompiled shipped code. **[R]** is my own reading or estimate. "Ours" means a fact read from this repo.

**The designer's questions, answered in brief:**
1. **Can GPT make sound effects?** No.
   - OpenAI's audio API today is speech only: text to speech, transcription and realtime voice.
   - Sora 2 could make video with matching sound, but its API was shut down on 24 September 2026.
   - Use ElevenLabs Sound Effects (a paid plan allows commercial use, and games are named) plus free libraries: Sonniss GDC and Kenney CC0.
2. **How do people place effects on sprites?** Three pieces, everywhere:
   - **events on a frame** ("when this pose shows, play the swing sound and spawn the trail");
   - **named points on that frame** (tip, hand, muzzle);
   - **shared effects**, made once per move kind and reused by every character.
   
   Our case is easy on the first and third, because every unit has the same pose list. So the events are one global table, written once, and the effects are one library. Only the points differ per frame.
3. **How do we get the points?**
   - Not from the image model: a second draw does not line up with the first.
   - Not from code alone: about 1 in 3 is right.
   - A cheap vision model gives a point per frame (Claude Haiku 5.5 costs about $0.0001 a frame, or about $0.30 for all 2,400 of our wind-up and attack frames). Code then snaps that point to the silhouette and checks it.
   - A frame that fails the checks falls back to a body-edge point. No frame is fixed by hand.
   - SAM 3 is an optional upgrade, for the blade mask only.
4. **Projectiles and effects** are shared library sprites (element × kind), never drawn per unit. Code spawns them at the point.
5. **Weather:**
   - Ask the image model for the **sky as its own layer**, and for the land layers in **plain, even daylight**.
   - Code adds time of day (a colour grade), rain and snow (particles in 2-3 depth layers), fog (scrolling layers between the parallax layers), lightning (a flash), and wet ground (darken plus a sheen strip).
   - Extra AI images are needed only for skies (a few per place) and for snow lying on the ground.

---

## 1. Games and tools list

| Game / tool | Informs |
|---|---|
| Slay the Spire (decompiled) | A: impact stamp at the target's hitbox centre, sound per attack type; C: 368 sound keys, round-robin variants, pitch variation |
| Darkest Dungeon | A: Spine animation per skill, shared fx per skill, effects on the target's chest or head [R]; E: the resolve-check splash, quiet UI sound |
| Spine (Esoteric) runtimes: Arknights, Cult of the Lamb, StS2 | A: timed events carrying sound path, volume and balance; point attachments for particles and gun muzzles |
| Aseprite | A: slices with per-frame keys, a pivot and JSON export (the pixel-art way to store frame points) |
| Unity Animation Events, Godot AnimationPlayer | A: call a function or play a sound on a given frame |
| Unreal AnimNotify | A: play particles at a named socket, with an offset |
| M.U.G.E.N / fighting games | A: effects placed relative to p1, p2, the front edge or the back edge, bound for N ticks; per-frame hitboxes |
| RPG Maker MV/MZ | A: a battle animation placed at the target's Head, Center or Feet, or full Screen. The classic no-data fallback |
| Pokémon, Fire Emblem GBA | A: move effects kept apart from the sprites and started from fixed points (E-0385) |
| Library of Ruina | A: a pivot and head point stored by hand per motion (E-0389) |
| Hades | A, C: per-weapon presentation data (E-0389) |
| Octopath Traveler | D: a point light fires with each effect (E-0389) |
| Disco Elysium | D: painted backgrounds with three baked times of day, colour grading, weather from curves |
| Kingdom Two Crowns | D: day-night grading, rain, fog, reflections on a side-view strip [R] |
| Unity "Happy Harvest" 2D sample | D: rain split behind objects and in front, with no splashes on the near layer |
| Emberglass, Rainswept (devlogs) | D: rain as drawn drops, fog as recoloured scrolling clouds, light as blend-mode layers |
| Baldur's Gate 3, Disco Elysium | E: the skill-check roll as a sound event |
| Balatro | E: rising pitch per trigger (secondary source, E-0385) |
| Wandersong | C: random footstep from a pool, with random pitch and volume |
| Backpack Battles, Pokémon, Legend of Keepers | E: simple sounds per hit type, the effectiveness sound, the embark laugh (E-0385, E-0395) |

---

## 2. A. How effects attach to animations in practice

### What the tools store
- **Spine events (timed triggers). [E]** Spine calls an event "a trigger for something to happen during an animation": a particle effect, damage, a door opening. Each key can carry an int, a float, a string, an **audio path, a volume and a balance (pan)**. The runtimes do not play audio themselves; your code handles the event ([Spine events](https://esotericsoftware.com/spine-events)).
- **Spine point attachments (a position on the rig). [E]** A point attachment "can be used to spawn particles or anything else that involves a position and/or rotation". The docs' example is guns that fire from different places. The point itself cannot be keyed: you key its bone ([Spine points](https://esotericsoftware.com/spine-points)). Spine users note that events carry no position, so the usual pattern is: the event fires, and the code reads a point attachment's world position ([forum](https://eu.esotericsoftware.com/forum/d/27984-event-position)). Defold's Spine extension lists particle spawning as a use of timed events ([Defold](https://defold.com/extension-spine)).
- **Aseprite slices (the pixel-art version). [E]** A slice is a named rectangle with a pivot. Its JSON export has a `keys` array with a `frame` and `bounds` for each frame. Animators store "hand", "muzzle" or "hitbox" this way, per frame, for sprite-sheet games ([Aseprite slices](https://www.aseprite.org/docs/slices/)).
- **Unity Animation Events. [E]** An event calls a script function at a set time in a clip, with one argument. Unity's own example is "a slashing sound synchronized with the animation", with a float for loudness ([Unity AnimationEvent](https://docs.unity3d.com/ScriptReference/AnimationEvent.html)). A cookbook recipe plays a landing sound and a dust puff from an event ([Packt](https://subscription.packtpub.com/book/game-development/9781785883910/7/ch07lvl1sec71/using-animation-events-to-trigger-sound-and-visual-effects)). Known pitfall: blending can skip the frame that holds the event ([Unity forum](https://discussions.unity.com/t/animation-events-not-firing/119132)).
- **Godot. [E]** AnimationPlayer has a Call Method track ("play a sound effect, spawn a single projectile") and an Audio track ([Godot track types](https://docs.godotengine.org/en/stable/tutorials/animation/animation_track_types.html), [guide](https://uhiyama-lab.com/en/notes/godot/animation-player-advanced/)). [R] A child Marker2D is the usual muzzle point: the callback spawns the bullet at the marker's global position.
- **Unreal. [E]** The PlayParticleEffect notify takes a socket name plus location and scale offsets ([Unreal API](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UAnimNotify_PlayParticleEffect)).
- **Fighting games (M.U.G.E.N). [E]** The `Explod` controller (a spawned effect) takes a `postype`:
  - `p1` or `p2`: relative to the attacker's or the target's axis, with +x toward their front;
  - `front` or `back`: the character's edge;
  - `left` or `right`: the screen corners.
  
  It also takes a `pos` offset, and a `bindtime` to follow the character for N ticks ([summary of the sctrl docs](https://mugenguild.com/forum/topics/let-explod-ignore-camera-182029.0.html), [JMugen Postype](https://mugen-net.sourceforge.net/JMugenJavadoc/org/lee/mugen/sprite/entity/Postype.html)). [R] Fighting games also store per-frame hitboxes (Clsn boxes) by hand for every frame. That is a lot of authoring, and the reason their frame data is famous.
- **RPG Maker. [E]** A battle animation is placed at the target's **Head, Center or Feet**, or over the whole **Screen**. An area skill plays it on each target ([MV help](https://rpgmakerofficial.com/product/MV_Help/page/01_08_09.html)). [R] This is the classic no-data system: hundreds of hobby games ship with only these four anchors.

### How effects are reused across characters
- **Slay the Spire (decompiled). [E]** The effect (`FlashAtkImgEffect`) takes the target's position (its hitbox centre) and an `AttackEffect` type:
  - slash diagonal, horizontal or vertical, slash heavy, blunt light or heavy, fire, poison, shield or none;
  - each type picks an image, and blunt hits get a random rotation;
  - each type also plays a sound: `ATTACK_HEAVY`, `BLUNT_FAST`, `BLUNT_HEAVY`, `ATTACK_FIRE`, `ATTACK_POISON`, else `ATTACK_FAST`;
  - it lasts 0.6 s, and a shield effect sits 80 px higher ([FlashAtkImgEffect.java](https://github.com/Li-Binghui/MySlayTheSpire/blob/master/src/main/java/com/megacrit/cardcrawl/vfx/combat/FlashAtkImgEffect.java)).
  
  **No attacker point is needed at all.** Effect and sound are keyed by the move type and placed on the target.
- **Darkest Dungeon. [R]** Each hero skill names an animation, an fx, and effects for the target's chest or head in the hero's art data file. Shared fx folders (for example blood splatter) serve every class (E-0389). This is my memory of the mod files; I could not fetch a source.
- **Pokémon and GBA Fire Emblem. [E, via E-0385]** Move effects are generic overlays. Before Gen VI they started from fixed screen points. FE's spell effects are stored apart from the class animations and assigned per item.
- **Library of Ruina. [E, via E-0389]** It stores one foot pivot and one head point and rotation per motion, set by hand in the custom-appearance tool. That is the minimum a few-frame system with real anchors needs.
- **Hades. [E, via E-0389]** Presentation is data per weapon (hit-stop, flash, shake), not per character art.

### The weapon trail from points
- **[E]** The standard trail stores **base and tip each frame** in a ring buffer and joins the history into a ribbon, smoothed with a Catmull-Rom spline through the sampled points ([gamedev.net](https://gamedev.net/forums/topic/552258-trail-implement/), [Stride docs](https://doc.stride3d.net/4.2/en/manual/particles/ribbons-and-trails.html), [Catmull-Rom](https://en.wikipedia.org/wiki/Catmull%E2%80%93Rom_spline)).
- **[R]** We have only two key poses (wind-up, then attack), so a straight line between the two tip positions looks wrong. Sweep the tip along an arc instead, around a pivot (the grip, or the shoulder at chest height), from the wind-up angle to the attack angle, over 60-100 ms. Draw it as a tapered additive ribbon. Fighting-game "smear" frames and anime swooshes show the same shape.

### What recurs (A)
1. **Events live on the pose, and positions live in named points.** Every tool splits "when" (an event or notify) from "where" (a bone, a socket, a slice or a marker).
2. **Effects are authored once per move type and placed on named anchors** (StS, RPG Maker, Pokémon, FE GBA, DD's shared fx). Per-character data is limited to a few points.
3. **The target side needs no attacker data.** StS and RPG Maker place every impact on the target's centre or head, from its box.
4. **Fallback anchors are coarse and universal:** Head, Center, Feet, Screen (RPG Maker); front edge and back edge (M.U.G.E.N).

### Minimum per-frame data for our few-frame sprites
| Effect | Frames | Points needed | Fallback |
|---|---|---|---|
| Slash trail | windup + attack | `tip`, `grip` | arc in front of the body, sized by the box |
| Blade glow (fire sword) | windup + attack | `tip`, `grip` (capsule mask, E-0389) | aura on the whole silhouette |
| Cast glow at hand or staff | cast-windup (foes), windup (mercs) | `focus` (staff head or open hand) | front edge at chest height |
| Projectile from bow, gun or hand | attack (bow: windup too) | `muzzle` (arrow nock, gun muzzle, throwing hand) | front edge at chest height |
| Hit point on the target | target's hurt frame | none: `chest` from alpha and height (E-0389) | box centre |
| Feet dust, footsteps | walk, walk-b, kneel, corpse | `ground` pivot (alpha) | box bottom centre |
| Over-head (stun, buff, bark) | any | `head` (alpha) | box top |

So the AI-derived set is at most **three points (`grip`, `tip`, `focus` or `muzzle`)** on the 2-3 action frames of each unit. Everything else already comes free from the cutter (E-0389 section 2).

---

## 3. B. Getting the points from flat AI images

### 1. Vision LLMs asked for a point
- **Claude. [E]** Claude returns absolute pixel coordinates and "works best with absolute pixel coordinates". It does not work well with normalised 0-1000 ones. Ask for pixel coordinates and use structured output for JSON. Accuracy is "approximate"; spot-check before scaling. Small targets lose precision, so **crop the region of interest and send the crop** ([coordinates guide](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates), [vision limits](https://platform.claude.com/docs/en/build-with-claude/vision)).
  - **Cost:** an image costs ⌈w/28⌉ × ⌈h/28⌉ tokens. Our 640×512 wind-up frame is 23 × 19 = 437 tokens, and the 1280×512 attack frame is 874. Both fit under the standard 1,568-token cap without resizing, so the coordinates map one-to-one.
  - **Prices per million input/output tokens:** Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20 (Anthropic list prices).
- **Gemini. [E]** Gemini returns boxes as `[ymin, xmin, ymax, xmax]` and points as `[y, x]`, normalised to 0-1000 ([image understanding](https://ai.google.dev/gemini-api/docs/image-understanding), [robotics pointing](https://ai.google.dev/gemini-api/docs/robotics-spatial)).
- **Published pointing accuracy. [E]** PointArena's Point-Bench scores a point as correct if it falls inside the target mask (photos and everyday scenes):

  | Model | Point-Bench average |
  |---|---|
  | GPT-4o | 29.5% |
  | Gemini 2.5 Flash | 46.8% |
  | Molmo-72B | top, level with Gemini 2.5 Pro (0.43 points apart) |
  | Qwen2.5-VL-7B | 52.3% |
  | MolmoPoint-8B (later, open weights) | 70.7% |

  - The paper says Claude "consistently underperforms" there, with no number given.
  - Chain-of-thought *reduced* pointing accuracy ([PointArena](https://arxiv.org/html/2505.09990v2), [MolmoPoint](https://allenai.org/blog/molmopoint)).
  - Those are older models. **No benchmark covers anime sprites or weapon tips.**
- **Our own evidence. [ours]** In E-0389, Claude placed the hilt and tip points for the demo's five swordsman frames by reading the frames. With a metal-colour filter, those points isolated the blade cleanly on all five. That is five frames, not a measurement.
- **[R] What to expect.** A tip on a long blade held clear of the body is a large, distinctive target, so a point within about 10-20 px is likely. Grips hidden in a fist and staffs crossing the body are harder. Pointing is good at saying *which part* is the weapon, which is exactly what geometry lacks (E-0389: geometry can't choose the part).

### 2. Open detectors and segmenters
- **SAM 3 [E]** segments every instance of a short noun phrase. It is hosted on fal at **$0.005 an image** ([fal SAM 3](https://fal.ai/models/fal-ai/sam-3/image)), about $0.023 a run on Replicate ([Replicate](https://replicate.com/vufinder/sam3)), or runs locally on open weights (request form).
- **Grounding DINO and Florence-2. [E]** These are open-vocabulary box finders. Roboflow's guidance is that they suit pre-labelling, and a fine-tuned detector beats them on a fixed class list ([Roboflow](https://playground.roboflow.com/models/compare/florence-2-vs-grounding-dino)).
- **No benchmark on anime or weapons exists** (E-0389 found none, and neither did this search). [R] A mask gives the blade's shape, which only the glow needs. The points alone come cheaper from a pointer plus geometry.

### 3. Asking the image generator
- **Markers or a separate weapon layer: no. [E, via E-0389, ours]**
  - gpt-image edits redraw the whole image; masks act on blocks of about 16×16.
  - Our sheets drift 30-80 px between draws, so a second "weapon only" draw does not line up.
  - [R] Asking the *same* call to paint a coloured dot on the tip either changes the art or comes out inconsistent, and the dot would then need painting out.
- **What does work in the same call. [R, after E-0198]**
  - Draw the baked swing arc in one key colour (or draw no arc). This is E-0389's open question 1.
  - Draw effects and projectiles as **separate library sheets** on the magenta key we already cut (E-0198).
  - gpt-image-2 refuses `background: transparent` (E-0198). A forum post says the gpt-image-2.5 family has better transparency support ([OpenAI forum](https://community.openai.com/t/is-transparent-background-support-broken-in-gpt-image-2/1402707/5)). Test it before dropping magenta.
- **Generating the projectile per unit: no. [R]** Every source above shares effects across characters. An arrow, a fireball or a dagger is one library sprite per element and kind, tinted and scaled by code. A unit's own projectile art only matters for signature weapons, and is a later option.

### 4. Pose estimation on anime art
- **[E, via E-0389]** OpenPose scores 0.49 OKS@50 on illustrations out of the box. The best model fine-tuned on illustrations reaches 0.90 ([Chen and Zwicker](https://arxiv.org/abs/2108.01819)), and **wrists stay the weakest joint even after fine-tuning**.
- **[E]** A Danbooru labeller reports that hands "have long been a weak point, with hands often holding items" ([lxj616 via gwern](https://gwern.net/doc/www/lxj616.github.io/0cea12d5472e495a7c229cba3731ff92e6d38eef.html)).
- **[R]** The designer asked about the "spine". A skeleton (Spine or Live2D) is for *deforming* art cut into layered parts, and our frames are single flat drawings. The only skeleton points we need are the hand and the weapon, and pose models are weakest exactly there. Skip pose estimation.

### 5. Code heuristics
- **[ours, E-0389]** The thin-protrusion test finds the tip in about 10 of 27 frames. It fails on hammers, on baked arcs and on tassels, hair and tails.
- **[R]** Heuristics are excellent as a *check and a snap*, not as a finder:
  - move a point to the nearest silhouette edge;
  - measure the weapon's length;
  - compare the wind-up with the attack.

### Recommended pipeline (offline, in the cutter; never at runtime)
1. **The move kind comes from data, not AI.** The merc's top skill row already says sword, polearm, bow, crossbow, firearm, throwing, unarmed, fire, frost and so on (ours: 41 skill folders). Map each to a kind (`swing`, `thrust`, `smash`, `bow`, `gun`, `throw`, `punch`, `cast-hand`, `cast-staff`, `breath`) and to the points it needs. Non-combat skills (cooking, mining) use their work tool or the punch kind.
2. **One pointing call per action frame.**
   - Send the frame (no resize needed) to Claude Haiku 5.5 with a short prompt: the kind, the facing, and "return `grip` and `tip` as [x, y] pixels, or null if not visible", as a JSON schema.
   - Single shot, no re-roll.
   - About 2,400 wind-up and attack frames (ours: 1,200 attack and 1,188 wind-up across 18 race-gender sets) cost about **$0.30** with Haiku, **$6** with Sonnet 5.5 and **$12** with Opus 5.5. The Batch API halves each.
3. **Code checks every point (the confidence):**
   - (a) the point lies on or within 6 px of opaque pixels;
   - (b) `tip` is farther from the body centre than `grip`;
   - (c) the weapon length |tip−grip| on the wind-up and the attack agree within about 25%, since a sword doesn't change length;
   - (d) the tip is in front of the body on the attack frame, for the facing;
   - (e) for swords and spears, a thin-protrusion end lies within about 20 px of the AI tip; snap to it if so. Two independent signals agreeing gives high confidence.
   - Each point gets a confidence of high, low or none.
4. **Fallback below the bar:** use the `front` edge at chest height, and turn the blade glow into a whole-body aura (E-0389's no-data versions). Never fix a frame by hand.
5. **Optional SAM 3** ($12 for 2,400 frames on fal), only if the designer wants the true blade glow. Prompt it with the weapon noun plus the AI tip point, and keep the mask inside the grip-tip capsule.
6. **Measure first:** 50 frames across kinds, with points placed by hand. Score the pixel error and the pass rate for Haiku, Sonnet and Opus, plus the checks. If Haiku's checked pass rate is within a few points of Sonnet's, use Haiku. This is the E-0389 trial with the cheaper finder first.

---

## 4. C. Sound effects

### Can OpenAI models make them?
- **No. [E]** OpenAI's audio guide lists GPT-Live, the Realtime API, voice agents, transcription, translation, text to speech and audio in Chat Completions. **All of it is speech**; nothing makes non-speech sound or music ([OpenAI audio guide](https://developers.openai.com/api/docs/guides/audio)).
- Sora 2 made video "with synced audio", but "the Sora 2 models and Videos API were shut down on September 24, 2026", with no replacement ([OpenAI model page](https://developers.openai.com/api/docs/models/sora-2)).

### Generators

| Option | What it is | Price | Licence for a Steam game |
|---|---|---|---|
| **ElevenLabs Sound Effects** (v2 default, v3) | Text to SFX, 0.5-30 s, `loop: true` for seamless loops, `prompt_influence` 0-1, WAV up to 48 kHz ([API ref](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert.md)) [E] | API $0.12 per minute of audio. Plans include about 150 generations (Starter, $6 a month), 605 (Creator, $22) or 3,000 (Pro, $99) ([pricing](https://elevenlabs.io/pricing/api)) [E]; the row-to-plan matching is inferred | **Paid plans: commercial use; "games" named**, for output "combined with other material". No standalone resale, no sound libraries. **The free plan has no commercial licence** ([SFX terms](https://elevenlabs.io/sound-effects-terms), [help](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)) [E] |
| **Stable Audio 2.5** | Text to audio, enterprise "sound production" ([Stability](https://stability.ai/news/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale)) [E] | About $0.20 a generation (fal and aggregators; unconfirmed officially) [E] | Paid creator or enterprise plans for commercial use; free plan is personal only [E] |
| **Stable Audio 3 Small SFX** | 459M open weights for SFX, May 2026 ([the-decoder](https://the-decoder.com/stability-ai-launches-stable-audio-3-0-with-up-to-six-minute-tracks-and-open-weights/)) [E] | Free, local; runs on a laptop | Licence not confirmed; check the model card |
| **Stable Audio Open 1.0** | Up to 47 s, 44.1 kHz stereo [E] | Free, local | Stability Community License; a secondary source says it is free for commercial use under $1M yearly revenue [E] |
| Meta AudioGen (AudioCraft) | Text to sound | Free | **Weights CC-BY-NC 4.0: no commercial use** [E] |
| Sony Woosh (2026) | SFX foundation model | Free | **CC-BY-NC: no commercial use**; the better commercial model is private ([Sony AI](https://ai.sony/blog/introducing-woosh-sony-ais-sound-effect-foundation-model)) [E] |
| Google | No SFX endpoint found. Lyria 3.5 is music; Veo 3.1 makes audio only alongside video [E] | — | — |
| Mirelo SFX 2.0 (fal) | Text to audio, priced per second [E] | — | Terms not checked |

### Libraries
- **Sonniss #GameAudioGDC bundles. [E]** Free, "for personal and commercial projects", with "games" named and no attribution. You may not redistribute or sell the sounds as sounds, and **you may not use them to train AI** ([licence v2.0](https://sonniss.com/gdc-bundle-license)). The 2026 bundle has 347+ WAVs (7.47 GB) ([rekkerd](https://rekkerd.org/sonniss-releases-gdc-2026-game-audio-bundle/)); the past bundles together run to many GB more. [R] It has professional swords, impacts, magic, foley and ambience, enough for most of our list.
- **Kenney. [E]** CC0: Interface Sounds (100 files), RPG Audio (50), plus impact, casino and other packs ([Kenney](https://kenney.nl/assets/interface-sounds), [RPG Audio](https://kenney.nl/assets/rpg-audio)). Kenney's Particle Pack (80 sprites) and Smoke Particles (70) are CC0 VFX textures too ([Particle Pack](https://kenney.nl/assets/particle-pack)).
- **Freesound. [R]** Licences are per file. Use only CC0 (or CC-BY with credits) and skip anything NC.

### How many SFX, and how games vary them
- **Slay the Spire (decompiled). [E]** `SoundMaster` loads **368 keys**. Many are round-robin sets:
  - `ATTACK_IRON_1/2/3`, `BLOCK_GAIN_1/2/3` and six dagger throws;
  - `ATTACK_MAGIC_FAST_1/2/3` and `ATTACK_MAGIC_SLOW_1/2`.
  
  `play(key, pitchVariation)` plays at `1 + random(-v, v)` pitch, and `playAV` adjusts pitch and volume ([SoundMaster.java](https://github.com/Li-Binghui/MySlayTheSpire/blob/master/src/main/java/com/megacrit/cardcrawl/audio/SoundMaster.java)). The core combat set behind all its impacts is about a dozen keys: fast, heavy, blunt fast, blunt heavy, fire, poison, block, block break, whiff and magic.
- **Engines have this built in. [E]**
  - Godot's `AudioStreamRandomizer` picks from a pool, randomises pitch (as a multiplier or in semitones) and volume (in dB), and avoids playing the same sound twice in a row ([Godot](https://docs.godotengine.org/en/latest/classes/class_audiostreamrandomizer.html)).
  - Unity's Audio Random Container offers shuffle and "avoid repeating last" ([Unity](https://docs.unity.com/en-us/engine/6000.3/manual/audio/random-container/ui)).
  - Wandersong plays one of any number of grass footsteps "with randomized pitch and volume" ([itch](https://itch.io/post/16753198)).
- **[R] Usual practice:**
  - 3-5 variants per frequent sound (hits, footsteps, coins);
  - ±5-10% pitch and ±2-3 dB volume;
  - one or two variants for rare sounds (boss stinger, level up).
  
  Layer a big hit from parts: a whoosh on the swing frame, then the impact plus an element sweetener (sizzle, crack, chime) on contact, plus a low thump on Weak hits and crits. Layering means about 30 base sounds cover hundreds of combinations.
- **[E]** Darkest Dungeon's audio studio kept mouse clicks from dominating the soundscape, so "players heard more of the world and less of their mouse" ([Game Developer](https://www.gamedeveloper.com/audio/road-to-the-igf-red-hook-studios-i-darkest-dungeon-i-)). Pokémon uses separate sounds for super-effective and not-very-effective hits, and silence for no effect (E-0385).

### What recurs (C)
1. A small core set, varied by round-robin, pitch and volume (StS, Godot, Unity, Wandersong).
2. Sound is keyed by **move type and outcome**, not by character (StS `AttackEffect`, Pokémon effectiveness).
3. Layers: swing, then impact, then element sweetener.
4. UI stays quiet. The world is louder than the clicks (DD).

---

## 5. D. Weather and time of day on painted, AI-made backdrops

### How games do it
- **Disco Elysium (painted backgrounds). [E]** It squeezes "as much visual variation out of as little pre-rendered pixels" as possible:
  - shadows are baked for morning, noon and night, and their channels are multiplied into the painting;
  - "time manipulation and weather trickery" (overcast clouds) hide the switches;
  - colour grading goes on top;
  - interiors have one shadow map, with intensity and warmth driven by time;
  - weather comes from summed sine curves: rain above 0 °C, snow below, fog on its own curve;
  - wet ground was planned as a mask plus specular light ([devblog](https://discoelysium.com/devblog/2016/02/10/weather-duty)).
- **Darkest Dungeon. [E, via E-0395]** Torchlight is one grade over every room. A mod adds animated clouds to the middle layer and fog to the foreground.
- **Slay the Spire. [E, via E-0395]** A random faint colour tint per room, plus fog and dust particles between layers.
- **Pokémon Gen 4+. [E, via E-0395]** Time of day swaps the battle backdrop variant.
- **Unity "Happy Harvest" 2D sample. [E]** Rain is split into a layer behind some objects and a foreground layer. The foreground rain has **no ground splashes**, because it reads as near the lens. Rain is lit by the 2D lights ([Unity how-to](https://unity.com/how-to/2d-special-effects-vfx-graph-shader-graph)).
- **Emberglass devlog. [E]** Rain is a drawn drop animation scattered across the screen; heavier storms add drops, with no particle system. Fog is cloud art recoloured blue-grey and scrolled over the foreground. Night adds stars ([devlog](https://riddlefoxgames.itch.io/emberglass/devlog/161914/the-skybox-effect-and-changing-of-the-hours)).
- **Rainswept. [E]** Stacked blend-mode light layers with parallax make overcast and sunset states ([ModDB](https://www.moddb.com/news/9-how-simple-2d-lighting-is-being-done-using-blend-modes-in-rainswept)).
- **Kingdom Two Crowns. [R]** A day-night grade, rain, fog and a mirrored water reflection carry the mood of one side-view strip.

### What recurs (D)
1. **One painting, many states by grade.** Multiply or LUT colour, light layers in blend modes, desaturation for overcast (Disco, DD, Kingdom, Rainswept).
2. **Weather is overlays in depth:** particles behind the action, at the action and in front; scrolling fog sheets between parallax layers; lightning as a screen flash plus a brightened sky (Happy Harvest, Emberglass, DD mod).
3. **Only the sky changes as art.** Clouds, stars, storm skies and sunset bands are swapped or scrolled. Disco hides the switches with clouds.
4. **Wet or snowy ground is the expensive part.** Disco planned masks for it. Most 2D games just darken the ground and add a sheen, or bake snow into a biome.

### What to ask the image model for
- **Sky as its own image** per place archetype, in a few states: clear, overcast, storm, dusk, night. 8 archetypes × 5 = **40 skies**, shared by all 22 enemy variants of an archetype. [R]
- **Land layers** (far, mid, ground strip, foreground) on the magenta key, with the sky area left magenta (E-0198 recipe). Prompt for **"even, soft daylight, no strong cast shadows, no sunset or night colour, clear weather, no rain, no fog"**. A neutral painting grades well; a sunset painting cannot be turned into noon. [R]
- **Light sources drawn so code can find them:** torches, windows and braziers as warm saturated spots. Code picks them by colour and adds a glow that rises at night. Alternatively, ask for them as a small separate prop sprite. [R]
- **Image-edit variants per weather: avoid for land layers.** Edits redraw and drift 30-80 px (E-0389), so the layers would no longer line up. The one exception is **snow lying on the ground**: one snowy ground strip per archetype where snow fits (mountain, tundra, forest), about 3-4 extra images. [R]

### What code adds per weather (all free at runtime)
| State | Code |
|---|---|
| Time of day | Grade each layer: multiply plus a lift, darker and bluer at night, warm at dusk; far layers fade toward the sky colour. Sky swapped per state; stars at night; glow on light spots |
| Overcast | Desaturate about 25%, flatten contrast, grey sky |
| Rain | Streaks in three depth bands (behind units, at units, in front and blurred), splashes only on the ground band, ground darkened 10-15% with a sheen strip, puddle ripples as decals, a cooler grade, rain loop sound |
| Storm | Rain plus wind lean, lightning (a 2-frame white flash on the sky, a brighter screen for 80 ms, thunder 0.5-2 s later) |
| Snow | Slow flakes in three bands, the snowy ground strip, a cold grade, a muffled ambience |
| Fog | 2-3 scrolling soft-noise sheets between the parallax layers, distant layers faded more |
| Dust or ash (desert, volcanic) | Drifting particles plus a warm haze sheet |

---

## 6. E. What else gets effects and sound in a watched quest

### What recurs in games [E/R]
- **Skill checks are drama beats.**
  - Darkest Dungeon announces the test with a banner, waits "a very tense moment", then shows the result in a full-screen splash (E-0395).
  - Baldur's Gate 3's roll sounds "more like a slot machine than a die clattering on a table" ([Game Developer](https://www.gamedeveloper.com/design/what-works-and-doesn-t-work-about-baldur-s-gate-3-s-use-of-d-d-systems)).
  - Disco Elysium shows the odds, rolls 2d6, and makes snake eyes and double sixes automatic results ([Screen Rant](https://screenrant.com/disco-elysium-dice-guide-uses/)).
  - Balatro reportedly raises the pitch per trigger (E-0385, not confirmed by the developer).
  - [R] Common elements: a ticking build-up, a pause, then a success stinger (rising) or a fail stinger (falling or a dull thud), plus a crit version for a big success.
- **Walking.** Footsteps on the walk frames (Unity's dust-on-landing example; Wandersong's random footsteps). [R] In a party of 5-8, play one footstep stream for the squad, not one per unit, quietly. The surface comes from the place. Dust puffs at the feet on the contact frame. A walk scroll between nodes is mostly carried by ambience and music.
- **Loot.**
  - [R] Coin sounds scale with the amount: one clink, then a handful, then a pour.
  - The rarity reveal is colour plus a rising chime; rare items get a beam or burst.
  - An item gets a pop as it flies into the bag (the E-0394 flow).
  - Darkest Dungeon's debrief pays out in steps (E-0395).
- **UI.** Click, confirm, cancel, hover (very quiet or none), gold spent, level up. Keep it light (DD).
- **Ambience.** One loop per place archetype, plus weather loops on top. ElevenLabs makes seamless loops with `loop: true` [E].
- **Music.** [R]
  - One track per mood: travel, fight, boss, town.
  - Layered stems where possible, so the fight layer fades in over the travel layer.
  - Stingers for boss appear, victory, defeat and level up.
  - StS silences the music for the boss's death (E-0395).
  - AI music is out of scope here. ElevenLabs' music terms exclude "studio games" [E], so music needs its own licence check.
- **Signature moments.** Legend of Keepers' embark laugh is "the most iconic sound of the game" (E-0395). One good departure sound is worth more than many small ones.

### Prioritised list for us (sound and effect together)
1. **Hit package per move kind × outcome:** a whoosh on the attack frame, the impact on contact, and Weak, Resist and crit variants (Pokémon, StS). This is the biggest gain.
2. **Element impact sweeteners and flipbooks** (6 elements), placed at the target's chest.
3. **Swing trail and projectiles from the points**, with the fallbacks.
4. **Cast package:** wind-up glow at `focus` with a charge hum, then a release burst.
5. **Skill check:** tick-up, a pause, then a success or fail stinger, and the obstacle reacts (the gate swings open, sparks on a fail).
6. **Loot:** coins by amount, a rarity chime and glow, the pop into the bag.
7. **Deaths, kneels and Break:** a thud with dust; a dissolve with an element tail; the Break crack.
8. **Ambience per archetype plus weather loops.**
9. **Footsteps and dust on the walk scroll**, one stream for the squad.
10. **Music:** travel, fight, boss, plus 4-5 stingers.
11. **UI sounds:** few and quiet.
12. **Barks:** text, not voice (E-0385).

---

## 7. Fits airaider

### The "settings" the designer asked about: three small tables
1. **The pose event table (global, written once by hand, about 15 rows).** Every unit has the same poses (ours: idle, idle-b, walk, walk-b, windup, attack, hurt, celebrate; foes add kneel, battle cry, cast-windup, cast and corpse), so the events are not per unit:
   - `walk`, `walk-b` shown: footstep on the place's surface, dust at `ground`;
   - `windup` shown: charge sound by kind; glint at `tip` or glow at `focus`; element aura if enchanted;
   - `attack` shown: whoosh; trail along the `tip` arc, or projectile from `muzzle`; lunge;
   - impact: the target's hurt frame, flash, the impact flipbook at its `chest`, the impact sound by outcome, hit-stop by tier;
   - `cast-windup` and `cast`: glow at `focus`, then a burst and the projectile;
   - `kneel`, `corpse`: thud with dust; dissolve with the element;
   - `celebrate`: sparkle and the win sting.
2. **The kind table (data, about 10 rows).** Each move kind gives the points it needs, the trail or projectile shape, the sound set and the fallback. It comes from the skill row, with no AI.
3. **The frame points (generated, one small JSON per action frame).** `grip`, `tip`, `focus` or `muzzle`, each with a confidence, from the pipeline in section 3, next to the alpha data the cutter already makes (`ground`, `chest`, `head`, `front`, box, emission points).

The effects themselves are E-0389's library: element material × shape choreography. The sim's event stream drives everything (E-0389 section 5.4). [R] This matches how StS, RPG Maker and Spine games split the work, so it carries over to any engine: a Godot Call Method track or Marker2D, a Unity event, or our own TypeScript timeline.

### Answers to "which method for the points?"
- **gpt-image-2.5 finding the points:** not possible. It is an image generator, not a pointer.
- **gpt-image-2.5 drawing markers or projectiles per unit:** no. Draws don't line up, and markers spoil the art. Do use it for the **shared effect library**: about 6 elements × 6-8 effect kinds (impact, projectile, cast burst, aura texture, status loop, ground decal), drawn as 3×3 sheets on magenta (the D-0550 recipe). That is about 40-50 sheets for **about $1-2**. Fill any gaps with Kenney's CC0 particle textures and code-drawn shapes (rings, ribbons, sparks).
- **Code:** use it for all the free anchors and as the checker and snapper. It is not enough as the finder.
- **A cheap AI (Claude Haiku 5.5, or Sonnet 5.5):** use it as the finder of 2-3 points per action frame. About $0.30 (Haiku) to $6 (Sonnet) for every frame we have today, and about a tenth of a cent per new merc on demand. Measure on 50 frames first.
- **"Spine" or skeletons:** not needed. A skeleton only pays off for deforming layered art. A hand or weapon point is all our effects use, and pose models fail on hands.
- **SAM 3:** optional, only for the true blade glow; about $12 for every frame we have.

### Costs at our scale
| Item | Count | Rough cost |
|---|---|---|
| Points, Claude Haiku 5.5 (Sonnet 5.5) | about 2,400 merc action frames + about 60 foe frames | about $0.30 ($6); half with Batch |
| Optional SAM 3 blade masks | about 1,200 sword, axe and spear frames | about $6-12 |
| Effect library sheets (gpt-image-2.5, 3×3 on magenta) | about 40-50 sheets | about $1-2 |
| Skies per archetype × state | 8 × 5 = 40 | about $1-2 at low or medium [R, at D-0563 prices] |
| Snowy ground strips | 3-4 | cents |
| Per-weather land variants | **0** (code grades) | $0, against about 700 images if we edited 176 × 4 |
| SFX: about 60 distinct sounds, 3-4 variants of the frequent ones (about 150-200 files) | Sonniss and Kenney first; ElevenLabs for the gaps (element casts, foe voices, the 8 ambience loops, stingers), generating 3-4 takes per sound to pick from | one ElevenLabs Creator month ($22, about 600 generations) is enough |
| Music | 4 tracks + stingers | separate decision; licence check needed |

### Proposed SFX list (about 60 distinct sounds) [R]
- **Swings (6):** light blade, heavy blade, blunt, thrust, unarmed, whiff.
- **Impacts (8):** flesh, armour, blunt, pierce, block, Weak thump, Resist clink, crit crack.
- **Ranged (5):** bow release, crossbow, gunshot, throw, arrow hit.
- **Elements (12):** for each of 6 elements, a cast or charge and an impact sweetener.
- **Statuses (4):** burn tick, freeze, shock, poison.
- **Deaths and bodies (4):** kneel thud, death fall, dissolve, Break.
- **Foe voices (6):** one battle cry or hurt grunt per family set, shared.
- **Skill check (4):** tick, success, fail, crit success.
- **Loot (5):** coin small, coin pile, item pop, rarity chime, rare reveal.
- **Walking (4 surfaces):** dirt or grass, stone, sand or snow, wood.
- **UI (5):** click, confirm, cancel, gold, level up.
- **Ambience (8 archetype loops + 4 weather loops):** rain, storm, wind, snow.
- **Stingers (4):** embark, boss appear, victory, defeat.

### Weather recommendation
- Generate the **sky separately** (5 states per archetype) and the **land layers in neutral daylight** on magenta.
- Do time of day, rain, storm, fog and overcast in code. Draw snow lying on the ground only where a place needs it.
- Weather is per quest (E-0395). A night or dusk grade near the boss is the danger signal at no art cost.

### What the next mock should show (to answer "can you try mocking")
On the E-0395 stage with real frames:
1. A sword merc: wind-up glint at `tip`; an arc trail around the grip on the attack frame; the impact flipbook and sound on the target; the Fire variant with a blade glow.
2. An archer and a gunner: a projectile from `muzzle` on a fixed-time arc.
3. A caster: glow at `focus`, then a burst and a bolt.
4. A frame with no confident point, showing the fallback.
5. A skill check with tick, pause and stinger, and the obstacle reacting.
6. Loot coins and the rarity chime.
7. The walk scroll with footsteps and dust.
8. Rain, then night.

Use library sounds as placeholders. Run the 50-frame pointing trial first, so the mock uses real AI points, not hand-placed ones.

### Open points for the designer (core design only)
1. **Baked swing arcs:** keep them with a key colour, or ban them so the game draws every arc? This is still open from E-0389, and the trail design depends on it.
2. **Sound source:** is AI-generated SFX (ElevenLabs, a paid month) fine alongside library sounds, or library only?
3. **Weather:** only per quest, or can it change mid-quest (rain starts at the boss)? The code handles either; it is a design choice.
