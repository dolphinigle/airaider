---
id: E-0214
title: Relic Type icons: eight Types and a plain relic in the icon style
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does one direct low call of E-0212's keyed 3x3 icon recipe give the eight relic Types and a plain relic a picture that reads as the Type at 20 to 40 px, faint in an empty slot and full in a filled one?
verdict: Yes. One sheet ($0.00787, direct call) gave all nine icons clean and readable; no re-roll. Restraint (dark iron) is the weakest on the dark surface; the bottom row needed a shifted cut because two icons crossed the sheet's third line.
decisions: [D-0589]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0589 (designer, 2026-11-14): a relic slot asks exactly one Type, "so that we can put an IMAGE there (eg furniture image) thats clearly indicate what it should be". The Types were emoji (`TYPE_GLYPH`). An icon fails if it does not read as its Type at 20 px, keeps a magenta fringe, is cut off, or looks like another icon in the same family.

## Setup

- `gen-icons.mjs [tag]`: ONE direct synchronous `/v1/images/generations` call (D-0587: a single sheet is trial-sized, no Batch API), `gpt-image-2.5-sunburst`, 1024x1024, quality low, PNG. The prompt is E-0212's word for word except the "Use" line (the kinds of relics a building or a mercenary can hold, shown small on an item slot) and "distinct colours from the other icons". It is saved as `prompts/prompt-a.txt`. The cost goes to `cost.json` (at the sync price, the batch half does not apply).
- The nine cells (file: picture): furniture (carved armchair, red velvet), decor (landscape painting, thick gold frame), tool (steel hammer crossed over a wrench), literature (blue leather book, gold corners, red ribbon), baubles (gold ring with a big blue gem), restraint (dark iron shackles with a chain), equipment (steel breastplate, gold trim, leather straps), provision (wicker basket with bread, cheese and an apple), relic (golden urn with two handles and a teal gem: the plain relic, for where the GUI draws a relic without a Type).
- `cut.py` and `measure.py`: E-0212's, unchanged. `recut-shifted.py`: cuts the sheet again moved down 24 px, for the bottom row (see Result). `contact.py`: the contact sheet.
- The GUI look: v5's own `test/gui/forge.mjs` on `test/gui/forge-save.ts` (seed 11, the Smithy built, building relic slots open, a loose relic), on the test Vite (5199, AI proxy 5198, AI off, `/ai/` aborted).

## Result

- **Call and cost:** one call, 15.6 s, 397 text tokens in and 196 image tokens out: **$0.00787** (`cost.json`; the brief's "about $0.004" was the batch price). No re-roll.
- **Samples:** `samples/sheet-a.jpg` is the raw keyed sheet. `samples/relic-type-icons.png` shows the nine shipped icons at 256 px, then at 40, 28 and 20 px and at 40 px faint (opacity 0.45, the empty slot's hint) on the game's dark surface (`--dark`) and its panel (`--panel`). `samples/icons-small.png` is `measure.py`'s 20 and 40 px sheet on dark, cream and checker.
- **One cut fix:** the urn's lid knob and the breastplate's shoulder tops cross the sheet's lower third line by up to 14 px, so the fixed grid clipped them (the knob's tip landed in the shackles' cell, where the 3% island rule dropped it). `recut-shifted.py` cut the sheet again moved down 24 px (no pixel of the bottom row is below y 1000) and the bottom row (equipment, provision, relic) ships from that cut. The ring's small sparkle is a separate island under 3% and is dropped, as `cut.py` does.
- **Measured** (`measure.json`, the nine shipped files): every file is 256x256, all corners and the whole border at alpha 0, every bounding box centred within 0.4%, no leftover key colour (at most 3 stray pink pixels, an antialiased edge). Coverage 0.36 (restraint) to 0.76 (decor). Before the shifted cut, no other icon touched its cell edge.
- **Read of each icon** (`v5/public/img/relics/`):
  - furniture (armchair): good at every size.
  - decor (gold-framed painting): good; the frame is the read at 20 px.
  - tool (hammer and wrench): good. Close to the goods' iron tools (a hammer and pliers), in a different place on screen.
  - literature (blue book): good.
  - baubles (gold ring, blue gem): good. Close to the goods' jewelry (a ring and pearls).
  - restraint (shackles): readable on the light panel; the weakest on the dark surface (dark iron on dark brown), and very faint at 20 px when faded.
  - equipment (breastplate): good.
  - provision (basket of food): good.
  - relic (golden urn): good.
- **GUI** (`gui.mjs` on `v5/test/gui/forge-save.ts`'s save; `samples/gui-<shot>.png`, with a `-zoom` close-up of each slot):
  - `building-empty`: the Work Yard's slot (a loose Provision relic fits) shows the basket at 45 px, opacity 0.5, in the dashed slot.
  - `building-ghost`: the Smithy's slot (no loose relic fits) shows the ring at 0.42, slightly greyed.
  - `building-filled`: the placed relic's basket at full strength (36 px) over its stars, the fit gauge beside it.
  - `merc-empty` / `merc-filled`: the room slot is locked (no Dormitory relic upgrade): the armchair at 0.28 with the 🔒 in the corner. The equipped slot shows the book faint when empty, the placed relic's book with its stars when filled.
  - `forge`: the eight Type picks draw the pictures at 36 px; the Material's Type lean chip and the draft's Type cost chip draw the tool at 21 px.
  - `stock`: a relic card's big picture is its Type (the corner Type token is gone: it repeated the picture).
  - Every relic image loaded; no page errors. v5's own `test/gui/forge.mjs` ran through the forge, Stock and merc steps with the pictures, then timed out on the Unknowns door (a modal's backdrop over it), a step this change does not touch.

## Verdict

E-0212's keyed recipe works as a single direct call: one sheet at $0.008 gave the eight Type pictures and a plain relic, in the family of the goods, attribute and skill icons, readable at 20 px. Check every cut for icons that cross the third lines, not only for leftover key colour; a shifted cut saves a re-roll.

## Next

Re-rolls worth proposing (none is broken):
- Restraint, if the dark surfaces matter: shackles of lighter, bright steel with a gold lock, so they read on dark and faint.
- Tool and Baubles, only if the designer finds them too close to the iron tools and jewelry goods: a saw and square, or a gem brooch.
