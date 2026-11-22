---
id: E-0384
title: Trait icons: 113 unit traits as painted icons in the skill icon style
date: 2026-11-22
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does E-0212's 3x3 icon recipe give every unit trait (race, gender, background, body, mark, personality, mood, fight style) a painted icon that sits beside the skill icons and reads at 20 px, in one pass with no re-roll?
verdict: Yes, with the API's transparent background in place of the magenta key (the model ignored the key on three test sheets). 13 sheets ($0.079) gave all 113 traits a clean icon that reads at 20 px; no re-roll, eight cells proposed.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-22, verbatim: "you can use openai api key to generate images for the icons to make them look a lot nicer, as usual 3x3. as this is for v5 dont reroll."

Traits are emoji glyphs today (`traitGlyph`: `RACE_GLYPH`, `GENDER_GLYPH`, `TRAIT_GLYPH`; a background and a fight style show only their kind's glyph). An icon fails if it is unreadable at 20 px, draws the wrong thing, is not cleanly transparent, or reads like a skill, attribute or goods icon. One pass: a bad cell is proposed for a re-roll, not regenerated.

## Setup

- `gen.mjs`: `gpt-image-2.5-sunburst` (D-0570), low, 1024x1024, PNG, **`background: "transparent"`**. Each prompt is E-0212's icon prompt word for word, with a new Use line ("the traits a mercenary can have ...") and one added Background line, nine icon lines a sheet. Prompts verbatim: `prompts/prompt-<sheet>.txt` (the failed tests: `prompt-a-test1.txt` to `-test3.txt`).
- 13 sheets, 117 cells: the 113 traits the game deals (race 9, gender 2, background 28, body 18 counting the six Looks steps, mark 2, personality 24, mood 4, fight style 26 unique names) plus four second takes (Scarred, Dim, Humble, Unorthodox). Sheet a was the direct test; sheets b to m went as one Batch job (D-0581), `batch_6b01d68e7950819089ae7b7bf87e56b7`.
- Injuries were left out: they are not traits on a unit (`m.injuries`, one shared ✚ glyph), so they keep the glyph.
- `cut-alpha.py` replaces E-0212's magenta `cut.py`. It finds the gutters from the alpha profile, gives each connected piece of the sheet whole to the cell holding its centre (so a horn or a curl of smoke crossing a cut line keeps its tip), drops islands under 3% of the cell's largest piece, then trims and centres at 256 px with an 8% margin, the same output as `cut.py`. `measure.py` (E-0212's, unchanged) checks every cut icon and draws `samples/icons-small.png`. `contact.py` draws `samples/trait-icons-final.png`. `gui.mjs` is the GUI look on the test Vite.
- Wiring: `v5/src/web/TraitArt.tsx` draws `img/traits/<kind>-<name>.png` and falls back to the emoji (`traitGlyph`) when there is no picture or the file fails to load. It is used by `TraitIcon` and the icon key (`icons.tsx`), the race chip on the merc screen (`Merc.tsx`), the named-trait chips (`common.tsx`), the pens (`Pens.tsx`) and the contract requests (`Contracts.tsx`). The text UI and the tooltips keep the glyphs. `v5/test/trait-art.test.ts` checks that every trait with a picture has a file that ships, and that every trait a rolled merc carries has a picture.

## Result

- **The key failed, then transparency worked.** Three direct tests of sheet a came back on a dark vignette with no magenta at all (`samples/sheet-a-test1..3-no-key.jpg`). Test 1 framed every icon in a round badge, because four of the race lines said "a round badge". Test 2 dropped the badge wording. Test 3 added an explicit background line. The fourth call added the API's `background: "transparent"` and came back with real alpha: 54% of the sheet clear, clean edges. That sheet shipped, and the batch used the same settings.
- **Cost:** 4 direct calls, $0.03213 (three failed tests plus the shipped sheet a). 12 batch sheets, $0.04710 at half price. **Total $0.07923** (`cost.json`). The batch sat queued for about 4.5 hours (269 minutes), against E-0212's 48.
- **Measured** (`measure.json`, all 117 cuts): every file is 256x256, the whole border is at alpha 0, there is no key colour left, and every bounding box is centred within 0.4% (Merchant 2%: its coin stack). Coverage runs from 0.14 (Apprentice's thin wand) to 0.67.
- **Crossings:** four row cuts crossed opaque pixels (sheets a, e, f, l: the wolf's chin, the shaman's horns, the lantern's smoke, the lightning bolt's tip). The whole-piece rule kept every one intact.
- **Picks from the second takes:** Dim is the sleepy rock (the dark lantern is a dark blob at 20 px). Scarred is the stitched disc (the cheek take has a hard crop edge). Humble is the bowing bellflower (the bread bowl reads as food). Unorthodox is the frying pan (the umbrella is a dark stick at 20 px). The unused takes are in `samples/unused/`.
- **Samples:** `samples/trait-icons-final.png` shows all 113 shipped icons by kind, at 64 px on cream and 24 px on dark. `samples/sheet-a.jpg` to `sheet-m.jpg` are the raw sheets on cream. `samples/icons-small.png` shows every cut at 20 and 40 px on dark, cream and checker.
- **GUI** (`gui.mjs`, test Vite on 5199 with AI off, the seed 7 save at week 31; `samples/gui-merc-traits.png`, `gui-merc.png`, `gui-roster.png`): the merc screen's trait row draws seven pictures at 21 px (race chip, gender, background, mark, two personalities, fight style), with no emoji left, no failed image loads and no page errors.
- **Read at 20 px:** every icon draws its trait and none repeats a skill, attribute or goods picture. The weak ones are listed under Next.

## Verdict

The 3x3 recipe still works on `gpt-image-2.5-sunburst`, but the magenta key is no longer reliable. Ask the API for a transparent background and cut on alpha. A full set of 113 trait icons came out of 13 calls for $0.08, one pass, with no regeneration.

## Next

Proposed re-rolls (the designer picks; none is broken):
- Apprentice (thin wand), Two-handed graceful, Single weapon and Polearm: thin at 20 px, like the Melee sword. A chunkier picture, or the weapon drawn diagonally and larger.
- Strong (black kettlebell), Freed Thrall (dark iron shackle), Cynical (black crow) and Cruel (black bramble): dark on dark grounds; the outline still shows. Lighter metal, or a coloured highlight.
