---
id: E-0206
title: sprite art style test: animatable sprites (walk frames, work on tiles) in several styles, splash kept
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which sprite style, drawn by gpt-image-2 from a merc's kept splash, gives animatable frames (3-frame walk, 2-frame work, attack wind-up and strike) that read at fight and tile size?
verdict: One gpt-image-2 call draws the splash plus nine boxed sprites ($0.0086 at 3072x1024); cyan boxes stop clipping (35/36 frames clear) and chest-and-feet anchors stop walk jitter; hi-bit pixel or mini anime, the designer picks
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

## Round 2 (designer, 2026-11-13)

The designer, verbatim: "(1) try walking only use two animations. (2) these are generatable in one query right? i.e., the query should ask for the splash, and all the sprites? (3) need a mechanism to prevent the "clipping" issues. id suggest asking the ai to clearly demarcate the spries or something. need a mechanism to allow wide sprites especially for strike, work, etc -- the choice is between hi bit pixel or mini anime." Then: "the issue right now is the characters doesnt "stand still" when walking since they have diff offsets i think / probably cropping issues honestly", and "dont make from existing splash. thats too expensive".

**Setup:** `node gen2.mjs one <hibit|mini> <wolf|alch>`: one generations call, gpt-image-2 low, 3072x1024. The left third holds the splash, using E-0041's splash lines, `subject()`, STYLE and RENDER_C verbatim. The right two thirds hold nine sprites, each inside a cyan-outlined box on magenta: six narrow boxes on top (idle, walk A, walk B, hurt, cheer, wind-up) and three double-width boxes below (strike, work A, work B). `python3 cut2.py` finds the boxes (cyan components with a thin fill), walks inward past the line and its fringe, keys the magenta, drops specks and flags any figure pixel within 4 px of the box edge. It records each frame's ground row and torso x (the median opaque x in a band 55-85% of the idle height up from the feet). `python3 build2.py <out.html>` builds `page2.html`. n=1 per style and merc, 4 calls, $0.0085-0.0086 each. Four `ref` (from-splash edits) calls were started and killed at the designer's word; they may still bill up to ~$0.05, and no image was saved. `gen2.mjs ref` stays in the script but is not to be used.

**Result:**
- **One call is enough.** The splash comes out in today's style and the sprites in the asked style, clearly separated, all four on the first try. It costs less than round 1's from-splash edits ($0.0086 against $0.012), because there is no input image and the output token count is about the same. The new splashes are new drawings from the same spec (the wolf's harness and colours differ from today's), at about the same quality (`samples/r2-sheet-*.jpg`).
- **The boxes work.** The model drew exactly nine boxes in the asked 6 + 3 layout on all four sheets (one sheet added a stray partial line, which the size filter ignores). 35 of 36 frames are clear of their box edge; the one touch is a small potion bottle beside the mini alchemist's cauldron in work A. The wide boxes hold the full strike reach and the rock or cauldron.
- **Anchors fix the walk jitter.** Lined up by feet and chest, the body holds still across walk A and walk B, and the wind-up and strike pivot on the body (`samples/r2-frames-aligned.png`; the page's "As cut" toggle shows the old jitter).
- Leftovers: the hi-bit wolf's hurt pose shows a bare skin chest (finding: name a furry chest); the mini wolf's bulge reads strongly at sprite size; the hi-bit alchemist's two walk frames differ only a little.

## Verdict

Round 1: every style is cheap and consistent enough to make the full roster (384 sheets, about $4.70 at low). Proposed pick: **hi-bit pixel** (adult proportions keep the builds, the pixel grid hides frame drift, cleanup is automatic); runner-up clean flat anime (`flat2`). The designer chooses; no decision until then.

## Next

Round 2: the format is settled (one call, boxed 6 + 3 cells, two-frame walk, anchors); the style (hi-bit pixel or mini anime) is the designer's. Then: a medium-quality sample of the pick, a foe sheet in the same style, and the fight stage and tiles wired to frame loops.
