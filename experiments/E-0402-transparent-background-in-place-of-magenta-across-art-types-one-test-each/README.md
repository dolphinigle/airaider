---
id: E-0402
title: Transparent background in place of magenta, across art types (one test each)
date: 2026-11-24
status: done
type: lab
question: Does gpt-image-2.5-sunburst's transparent background replace the magenta key on every art type that still asks for it?
verdict: "Yes: a location room's sky, goods icons, a merc splash with faces and a merc sheet all came back transparent with no magenta; a global rule (D-1103 point 282)"
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 282), verbatim: "wait this transparent instead of magenat is supported on 2.5 right? can you try a few, eg on location, curio, etc too? like 1 each. if they work then this should be a global rule."

E-0401 found that asked to keep a flat magenta key, the model sometimes repaints it as a backdrop (7 of 7 for a person boss drawn from its splash), and that the API's transparent background fixes it (4 of 4). E-0384 had met the same fault on trait icons. What would change our minds: a type that comes back opaque, with a painted backdrop, or with transparency eating into the subject (a room's land, a figure).

## Setup

- **The types still on a key colour:** a location room's sky (E-0398 `prompts3.mjs` roomPrompt, the saved `bulk/waterside/slimes/raw/room-sea-arch-prompt.txt`), a goods icon sheet (E-0379 `prompts/icons-1.txt`), a merc splash with its faces (E-0206 `splashFacesPrompt`, an E-0213 catkin woman) and a merc sprite sheet drawn from that splash (E-0206 `spritePrompt` with E-0213's stand-in template). Already transparent: E-0398's curios (the whole bulk run), E-0384's trait icons, E-0401's foe sheets. Building tiles have no key.
- **`run.mjs`:** each prompt is its builder's own with only the key-colour words changed (`clear()`: the sky "left fully transparent", the icons' "fully transparent background", "transparent inside" the boxes, the Background line saying transparent and moved last), sent with `background: 'transparent'`, PNG, at each type's own size and quality; direct calls.

## Result

| Test | Size, quality | Transparent | Opaque magenta | Note |
|---|---|---|---|---|
| Location room | 1824 x 1024, medium | 19% (top third 35%, bottom third 0%) | 0% | only the sky through the sea arch is cut out; the land is whole |
| Goods icons | 1024 x 1024, low | 56% | 0% | four clean cut-outs |
| Merc splash with faces | 1024 x 1024, medium | 42% | 0% | the cyan panel lines kept for the cutter |
| Merc sprite sheet | 1280 x 1024, medium | 54% | 0% | the box lines kept |

Cost $0.073 (`cost.json`). Claude looked at one checkerboard contact sheet of the four. Shown: https://claude.ai/artifact/A67nG82w1tVDvCW4AtbLqE

**Semi-transparency (the designer: "does it also support transparency? eg semi transparent?"):** `semi.mjs`, four see-through props in a 2 x 2 sheet (low, $0.006). Share of each subject's pixels with alpha 10-245: a ghost 79% (median alpha 200), smoke 50% (fading at the edges), a glass bottle 34% (the glass), a jelly slime 3% (drawn nearly opaque). In the merc tests, 4-7% of the image is partial alpha more than 3 px inside the figure (hair strands, fur tips, the glow). So partial alpha is real, where the subject reads as see-through.

## Verdict

Every type works: the transparent background is the global rule (AGENTS.md, D-1103 point 282; findings.md). The cutters flatten a transparent sheet onto magenta on load (`v5/scripts/cut-unit-sheets.py` `load_rgb`, used by the merc and foe cutters); E-0379's `cut.py` and E-0398's sky fill take the alpha when those types are next drawn.

**Every magenta removed (the designer, D-1103 point 283: "pls remove ALL MAGENTA THING and replace with real transprency"):**
- **Prompts:** E-0206 `prompt-final.mjs` (mercs, thralls, human races: the layouts "transparent inside", the reference lines, the Background lines), E-0393 `foe-prompt.mjs`, E-0398 `prompts3.mjs` (the room sky "left fully transparent"; curios already so), E-0379 and E-0384 icon prompts, E-0401's builders.
- **Calls:** every run script that draws again asks `background: 'transparent'`, PNG: E-0213, E-0354, E-0359 (splash and sheet, direct and Batch), E-0398 `bulk.mjs` rooms, E-0379 icons, E-0401 `run.mjs`, `sample-sheets.mjs`, `demo-splash.mjs`.
- **Templates:** E-0393 `make-template.py` and E-0211 `make-pose-template2.py` draw on transparency (cyan box lines, yellow head lines, the grey stand-ins); the merc runs cache them as `t-<cm>-clear.png` so the old magenta files are not reused. A foe sheet on the transparent template, drawn from a splash and without (E-0401 `TAG=z`): 49% and 55% transparent, no magenta, both cut cleanly.
- **Cutters read the alpha:** `cut-unit-sheets.py` `load_sheet` / `to_rgba` (the foe and merc cutters use them; the magenta keyer only for art drawn before); E-0384 `cut-alpha.py` takes a grid (E-0379's 2 x 2 goods icons: four clean 256 px icons from this experiment's sheet); E-0398 `bulk.py` keeps a room's own alpha.
- **Docs and tools:** AGENTS.md, `docs/design/presentation-plan.md`, `docs/design/ui-ai.md`, `tools/particles-read.mjs`.
- **Left as they are:** finished experiments' run scripts that nothing calls (E-0206's rounds, E-0211's trial makers, E-0398's rounds 1-2, E-0198, E-0212, E-0214 and older), the record of what ran; and the magenta keyer for the art already shipped.

## Next

- Each builder switches when its type is next drawn (no redraw of finished sets for this alone).
