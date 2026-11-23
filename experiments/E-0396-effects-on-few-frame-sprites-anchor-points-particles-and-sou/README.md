---
id: E-0396
title: Effects on few-frame sprites: anchor points, particles and sound
date: 2026-11-23
status: running
type: research
question: How do we put real effects (sword slashes, casts, flame hits, projectiles) and sound on our few-frame AI sprites, where do the per-frame anchor points come from (the image model, a vision model, code or a skeleton), and how is weather done on AI-drawn backdrops?
verdict:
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

## Verdict
