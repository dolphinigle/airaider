---
id: E-0397
title: "Particles and trails at shipped quality: a WebGL mock on the game's sprites"
date: 2026-11-23
status: done
type: playtest
question: What do the battle effects look like when drawn the way a shipped game draws them (textured particles, additive blending under bloom, ribbon trails), on our own sprites and anchors, and does that answer the designer's worry about particles and trails?
verdict: "Approved (D-1103 point 195): textured GPU particles under bloom, ribbon trails, haze, auras and a mod's partial glow on our own sprites and anchors is the battle look; it lagged on the designer's PC without a graphics card, so the engine must run it with graphics settings for integrated graphics (FT-031)."
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (D-1103 point 193): "ok are these demos teh real thing or did you just use simple ones for those?" then "ok im most worried about particles and trails. can you mock what it looks like for real?" And during the build (point 194): "we also want auras, partial glow (for example greenskin orc bruiser axe can have its head glow in the base animatino), etc, for example used when greenskin has the CONVER TO FIRE mod."

## Setup

- **`vfx.js`, `vfx.src.html`, `build.py`** build `vfx.html`. It uses PixiJS 7.4.2 (WebGL) and pixi-filters 5.3.0 (AdvancedBloom, Glow) from the allowed CDNs.
- **Textures are generated in code at load:** a soft glow, a hard core, a spark streak, 3 noise smoke puffs, a 16-frame flame flipbook, a shockwave ring, a star, an ice shard, a rock chunk, a droplet, the ribbon texture, a rune circle, a hex shield, and a displacement map. No images were made (points 157, 159), and no texture pack could be fetched (Kenney's site refused the download).
- **The scene:**
  - the game's own frames (Brann's and Lyse's attack frames with the painted swoosh removed, E-0396);
  - E-0396's anchors, plus a `head` point on the orc's idle, kneel, wind-up and attack frames for a partial glow;
  - E-0395's place module behind.
- **The rendering:**
  - Particles come from a small emitter: a texture or a flipbook, colour over life, size over life, stretch along the velocity, drag and gravity.
  - Additive layers go under a bloom pass.
  - Swing ribbons are triangle-strip meshes swept between the blade's inner point and its tip, from the wind-up pose to the attack pose, in three layers.
  - Lightning is a redrawn jagged polyline.
  - Plus heat haze (displacement), glow outlines, colour-matrix flashes, a desaturated debuff, a scorch decal, a screen flash and a bloom kick.
- **Eight demos:**
  - a fire slash;
  - a fire-converted axe (a mod: the axe head smoulders in the base and kneeling poses, then a fire chop);
  - a frost shot;
  - a spirit cast and ward;
  - a storm bolt;
  - a heavy physical chop;
  - a poison hit;
  - auras (an elite in violet fire, a Strength buff, a Weakened debuff).

  Controls: speed (1× or ¼×), light (day, dusk, night), bloom on or off, the particle count, and sound (browser stand-ins).
- **Checked in headless Chrome** (software WebGL, about 28 frames a second):
  - every demo screenshotted at ¼ speed, with a `#debug` overlay of the anchors;
  - Play all at 1366 and 400 px, plus demos interrupted mid-effect;
  - no console errors, no sideways scroll.

## Result

- **Artifact:** https://claude.ai/artifact/2GfFQAarbCSRSGRxsUZY1W
- **The anchors hold under real effects:** the wind-up fire hugs Brann's sword exactly, and the orc's axe head smoulders where the axe is, standing or kneeling.
- **Tuned along the way:**
  - The first flame texture drew sharp yellow spikes; a rounded tongue eroded by noise, with a red rim, replaced it.
  - The impact glows were cut to about a third, because the white core hid the target.
  - The bloom kick was lowered.
- **What reads best in the screenshots:**
  - the storm bolt;
  - the burning target (flame tongues, smoke and embers);
  - the blade on fire;
  - the frost shards with the chill tint;
  - the spirit beam and the hex ward.
- **Still weak:**
  - the steel ribbon under the orc's painted orange arc (FT-030);
  - the code-made flames are serviceable, but painted flipbooks (E-0396's effect library) would be better.

## Verdict

The designer: "looks good! laggy though, but probably because my pc doesnt have graphic card." and "ok just pls add a note for this when we later need to decide engine, has to support this. looks good!" (D-1103 point 195).

**What this means:**
- The look stands.
- The lag is most likely the browser drawing WebGL in software, or the bloom pass.
- The engine requirements are in FT-031.
