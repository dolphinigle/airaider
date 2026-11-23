---
id: E-0396
title: Effects on few-frame sprites: anchor points, particles and sound
date: 2026-11-23
status: done
type: research
question: How do we put real effects (sword slashes, casts, flame hits, projectiles) and sound on our few-frame AI sprites, where do the per-frame anchor points come from (the image model, a vision model, code or a skeleton), and how is weather done on AI-drawn backdrops?
verdict: "Approved (D-1103 point 192): effects are drawn in code from a few anchor points per action frame (grip, tip, origin), read by a cheap vision model and checked by code; auras mark buffs, debuffs and elites; v5's sound comes from free packs (GPT makes none); weather once per quest, working indoors through windows; the painted-in effects are redrawn after v5 (FT-030), and the sprite generator then draws none."
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (D-1103 point 189): "can gpt be used to generate sounds effects like sword slashes etc? can you try mocking particle effects / auras / etc? eg for sword slashes, for magic casts, basically ANIMATIONs eg for attacking foe with flame? in particular, you might need to figure out sword position or projectile positiosn etc right. pls propose how you plan to do that for the sprites, probably just need "settings" for each -- for the settings, is it better to use gpt-2.5 again to find the positions, make gpt2.5 generate the projectile, do it from code, use cheaper ai models (eg sonnet or yourself) to figure out the "spine", etc? pls propose for this, i have no idea about animtaion so youll have to figure out how ppl usually do this. in general fights in your mock are missing these "effects" and sound, anything else? same for skill checks, i think we also want sound and effects right? how about walking, do we want? what others want? what do you think?" And (point 190): "weather is also a good idea but unclear how to do it with ai generated images. do we ask them to generate sky and foreground separately or what?"

This builds on two earlier experiments:
- **E-0389** (the decoration system): one sprite shader, particles, trails, hit-stop. It used hand-placed blade anchors and found that no game derives weapon anchors from flat images.
- **E-0395** (the approved presentation).

## Setup

- `research.md`: an Opus agent's survey, games list first, of five areas:
  - how games attach effects to sprite frames;
  - getting anchor points from flat AI images, by cost and accuracy;
  - sound-effect generation and libraries;
  - weather on AI backdrops;
  - what else in a run gets effects and sound.
- An anchor trial on the game's own attack frames: a vision model reading the coordinates, checked by overlaying the points on the frames.
- A mock of the effects on the E-0395 stage.

## Result

**The anchor trial (Claude reading coordinates off a gridded frame).**
- **The set:** 10 frames: Brann's wind-up and attack (a sword), Lyse's wind-up and attack (a bow), Mira's wind-up and attack (a holy staff), a fire mage's attack, a dual-wield orc's attack, and the third-layout Greenskins' wind-up and attack (an axe).
- **The method:** each frame gets a labelled 64 px grid. Claude reads the grip and the tip, or the shot or cast origin.
- **The check:** the points are drawn back on the frames (scratch `overlay.png`). All 10 land on the right spot: blade tips, the bow hand, the arrow tip, the staff head, the fire nozzle, the axe head.
- **The output:** the per-frame "settings" are a grip and a tip for a swing frame, an origin for a shot or a cast, kept in `anchors.json` in frame pixels.
- **Not tested:** a cheaper model (Haiku or Sonnet over the API).

**The painted-in effects.**
- **What the frames carry:** most attack frames already have an effect drawn in, in a random colour (E-0389 saw this too): Brann's pink swoosh, Lyse's pink arrow trail, Mira's pink and gold rings, the fire mage's whole fire wave, the orc's orange swoosh. Over code effects they double up or clash (Brann's pink swoosh on a Fire sword; Mira's rings swamp the beam).
- **Stripping them by colour half-works.** Brann's swoosh came off; Lyse's arrow lost its shaft with the trail (cut past the bow instead, since the arrow is a code projectile). Mira's rings and the fire wave cannot be keyed out.
- **The fix belongs in the sheet prompt:** attack frames drawn with no effects, the effects drawn in code.

**The effects lab** (`lab.html`, built by `build-lab.py`; checked in headless Chrome at ¼ speed with the anchors shown, no console errors). Effects drawn in code from the anchors:
- a blade that lights along grip → tip at the wind-up and sheds embers;
- a swing smear swept from the wind-up blade to the attack blade, taken after the lunge and the short way round;
- an arrow fired from the bow's origin with a trail;
- light gathering at a staff head, then a beam;
- a ward bubble;
- a fire burst with the target left burning;
- falling chevrons, the kneeling injured frame and a pill for Weakened;
- a foe's mirrored anchors for its chop;
- a reward check with needle ticks, a pass chime and coins;
- footsteps with dust puffs.

Each effect has a synthesized stand-in sound.

**The research** (`research.md`, about 25 games and tools, sourced):
- **How games attach effects:** an event on the pose (when), a named point on the frame (where), and one shared effect per move kind (what).
- **No GPT sound:** OpenAI's audio is speech only. ElevenLabs Sound Effects allows commercial game use; the Sonniss GDC bundles and Kenney CC0 are free. About 60 sounds, 150-200 files with variants.
- **The points:** a cheap vision model plus code checks, with a fallback to an aura. About $0.30 with Haiku for ~2,400 action frames.
- **Rejected for the points:** gpt-image finding them (it drifts 30-80 px), pose estimation, Spine skeletons.
- **gpt-image's job** is the shared effect library, about $1-2.
- **Weather:** the sky as its own layer (8 × 5 = 40 skies), the land painted in plain light, the rest done in code; only lying snow needs extra strips.

**Artifact:** https://claude.ai/artifact/JuQ8YnQjRfjeUWfyP55KMV, with the proposal and three questions under the lab.

## Verdict

**The designer approved the lab** (D-1103 point 192): "the effects lab looks excellent. in aprticular, this can make two mercs that are the same feels slightly different."

What is settled:
- **Sound:** free packs for v5 (Sonniss, Kenney); no ElevenLabs.
- **The anchors:** a cheap vision model, checked by code.
- **Weather:** works indoors too (through windows), once per quest.
- **Painted-in effects:** redrawn after v5. Once settled, the sprite generator draws none (FT-030).
- **Auras:** for buffs, debuffs and elites.

**Claude's answer on the orc:** its big orange arc is painted in the frame. The lunge, the white trail edge, the hit-stop, sparks, shake and flash are code.

## Next

- A 50-frame anchor trial: Haiku against Sonnet, with the code checks, when the effects are built.
- The shared effect library (gpt-image sheets on magenta), when images are allowed (points 157, 159).
- Indoor kits: window openings onto the sky layer.
