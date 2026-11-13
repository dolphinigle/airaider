---
id: E-0206
title: sprite art style test: animatable sprites (walk frames, work on tiles) in several styles, splash kept
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which sprite style, drawn by gpt-image-2 from a merc's kept splash, gives animatable frames (3-frame walk, 2-frame work, attack wind-up and strike) that read at fight and tile size?
verdict: All five styles keep the character from the splash reference on the first try (~$0.012 a sheet); hi-bit pixel (96 px, shared palette) is the proposed pick, waiting on the designer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 934089c9
---

## Question

The designer, 2026-11-13 (verbatim): "i want to do an experiment for arstyle of this game with u. ... i think our current sprie arstyle isnt good. I want u to create an artifact with several proposed arstyles. keep the SPLASH artstyle, its excellent. just the sprite. Goal: we want for example, for walking to have two (or three?) sprites so it looks animated. We want sprites of them working too so we can put it on the tiles. and others."

Today's sprites (E-0041) are the splash shrunk down: hatching and thin straps blur at fight size, and there is one drawing per pose, so nothing loops. Would change our minds: a style whose frames drift so much between cells that a loop jitters, or one that loses the character's identity against the splash.

## Setup

`node gen.mjs <style> <char>`: one gpt-image-2 `images/edits` call, quality low, 2048x1024, with the E-0041 splash (left third of the sheet, `raw/ref/`) as the reference image. The prompt (in `gen.mjs`, saved per run in `raw/*.txt`) asks for a 5x2 sheet: idle, walk 1-3 (left foot, passing, right foot), hurt / attack wind-up, strike, work 1-2, cheer, on magenta. Characters: wolfkin greatsword (E-0041 `wolfkin-man/two-handed`, works mining) and human alchemist (`human-woman/alchemy`, works brewing). Styles: `hibit`, `lobit`, `mini`, `flat` (dropped, came out as `mini`), `flat2` (flat at the splash's tall proportions), `topview` (asked for a top-down pawn, drew an SD chibi; shown as "SD chibi"). n=1 each, 12 calls, $0.147.

`python3 cut.py`: magenta key, equal 5x2 cells, every frame's feet put on one line. Pixel styles get true pixels: box-downscaled so the figure is 96 px (hibit) or 48 px (lobit) tall, then one k-means palette per sheet (48 or 20 colours) fitted on opaque pixels of all ten frames. `python3 build.py <out.html>` builds the review page from `page.html` (walk plays 1-2-3-2, work loops 7-8, on the fight backdrop and on Mine / Alchemy Lab tiles).

Artifact: https://claude.ai/artifact/YVGuumCNE1HQWyGABDnewu

## Result

- **All 12 sheets kept the character from the splash reference** (colours, gear, outfit, build), all 10 cells in the asked order, no extra limbs seen, no moderation blocks. $0.0122-0.0124 per sheet (the reference image adds ~$0.006 against a plain generation).
- **Walk frames differ mostly in the legs**: a readable stride at 6 frames a second; the upper body barely changes, so the loop reads as a march more than a bounce.
- **Pixel quantizing per frame with median cut tinted grey fur and brown leather red** (16-40 colours); one k-means palette per sheet on opaque pixels fixed it and keeps colours steady across frames (`samples/pixel-frames-true-pixels.png`). One leftover: the hi-bit alchemist's green steam took a pink palette entry.
- **Asking for "top-down pawn" while giving a side-view splash as reference gave a side-view SD chibi.** The side-view work frames stand on the top-view tiles and read fine, so no top-down sprite was chased.
- Sheets: `samples/sheets-<style>.jpg` (wolf on top, alchemist below).

## Verdict

Every style is cheap and consistent enough to make the full roster (384 sheets, about $4.70 at low). Proposed pick: **hi-bit pixel** (adult proportions keep the builds, the pixel grid hides frame drift, cleanup is automatic); runner-up clean flat anime (`flat2`). The designer chooses; no decision until then.

## Next

The designer's pick. Then: a medium-quality sample of the pick, a foe sheet in the same style, and the fight stage and tiles wired to frame loops.
