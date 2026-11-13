---
id: E-0212
title: Skill icons: 21 skills in the goods and attribute icon style
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the E-0205 keyed-sheet recipe on gpt-image-2.5-sunburst, through the Batch API, give all 21 skills an icon that sits beside the attribute and goods icons and reads at 20 and 40 px?
verdict: Yes. One batch of three low sheets ($0.01184) gave all 21 skill icons in the attribute and goods style, clean on any ground and readable at 20 px; no re-roll was needed.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-13, verbatim: "also use gpt 2.5 to generate good looking icons for the skills"

Skills are shown as emoji glyphs today (`SKILL_GLYPH`, `BATTLE_GLYPH`), except the four combat classes, which have E-0205 pictures under their old names. The attributes and goods already have keyed PNG icons (E-0205, E-0198). An icon fails if it is unreadable at 20 px, draws the wrong thing, keeps a magenta fringe after the cut, or clashes with an attribute or goods icon (the same picture for two meanings).

## Setup

- `gen-icons.mjs submit a,b,c`: one Batch API job (D-0581) with three `/v1/images/generations` requests, `gpt-image-2.5-sunburst` at low, 1024x1024, PNG. Each request is E-0205's icon prompt word for word (pure magenta ground, 3x3 grid, thick dark outline, chunky shapes, cel shading, no text), with nine icon lines. The prompts are saved as `prompts/prompt-<sheet>.txt`.
- Sheet a: Melee, Ranged, Magic, Spirit, Nature, Athletics, Mining, Cooking, Crafting. Sheet b: Tailoring, Survival, Artistry, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery. Sheet c: Animal Handling, Doctor, Alchemy, then six second takes with a different picture (Magic, Spirit, Negotiation, Lore, Intimidation, Roguery), so the hard ones have a choice at no extra call.
- Pictures were picked to stay clear of the attribute icons (STR arm, DEX dagger, CON heart and shield, INT open book, CHA mask) and the goods (parchment scroll, red potion, iron tools): Artistry is a palette (its emoji is a mask, CHA's picture), Lore an owl on a closed tome, Alchemy a green flask on a burner, Crafting a saw (no hammer, Smithing has it).
- `gen-icons.mjs poll <tag>` saves the sheets, logs each request's usage and cost (half the sync price) to `cost.json`, and cuts each sheet with `cut.py` (E-0205's, unchanged) to 256 px transparent PNGs.
- `measure.py` checks every cut icon (size, corner and border alpha, leftover magenta, bounding-box centre) and draws `samples/icons-small.png`: each icon at 20 and 40 px on dark, cream and checker.
- `drop-stray.py`: drops a neighbour's stray piece that the 3% island rule in `cut.py` kept, then trims and centres again.
- `gui.mjs`: the GUI look on the test Vite (5199, AI off, `/ai/` aborted), on the `goods-save.ts` save (seed 7, week 31).

## Result

- **Calls and cost:** one batch, `batch_6af73fc1e0008190bb1cbccd12028296`, with three requests. It came back after 48.4 minutes; the 45-minute wait had already stopped, and the coordinator ran the poll. Each sheet used about 400 text tokens in and 196 image tokens out. Cost: $0.00398 + $0.00392 + $0.00394 = **$0.01184** at the batch price (`cost.json`). No re-roll.
- **Samples:** `samples/sheet-a.jpg`, `sheet-b.jpg` and `sheet-c.jpg` are the raw keyed sheets. `samples/skill-icons-final.png` shows the 21 shipped icons at 80, 40 and 20 px on cream and dark grounds. `samples/icons-small.png` shows them at 20 and 40 px on dark, cream and checker.
- **Measured** (`measure.json`, all 21 shipped files):
  - Every file is 256x256. All corners and the whole border are at alpha 0, and every bounding box is centred within 0.6%.
  - No leftover key colour, with one exception: Magic has 599 pink-violet pixels. They are its violet crystal, as drawn, not a fringe.
  - Coverage runs from 0.15 (Melee, a thin sword) to 0.59 (Artistry).
- **One fix:** Negotiation's cut kept the tips of the owl's ears from the cell below (a 1442 px piece). `drop-stray.py` removed it. The other multi-piece icons are as drawn: the Athletics speed lines, the Magic sparks and the Spirit halo.
- **Picks from the second takes:**
  - **Magic:** the staff with fire, frost and lightning. The orb over an open book reads like INT's open book.
  - **Spirit:** the dove with a halo. The white-gold wisp looks like a fire essence.
  - **Negotiation:** the handshake, which reads faster than the scales.
  - **Lore:** the rune stone. The owl on a tome is a brown blob at 20 px and sits close to INT's book.
  - **Intimidation:** the horned skull, the clearer threat at 20 px. The horned helmet reads as armour.
  - **Roguery:** the hooded thief over lockpicks, more iconic than the coin pouch.
- **Read of each shipped icon** (`v5/public/img/skills/`):
  - Melee (sword): good, thin at 20 px like the old class icon.
  - Ranged (bow): good, thin at 20 px.
  - Magic (staff): good at 40 px. At 20 px it reads as a purple tip on a stick. Weakest of the four classes.
  - Spirit (dove): good.
  - Nature (seedling): good.
  - Athletics (winged sandal): good.
  - Mining (pickaxe and ore): good.
  - Cooking (pot and steam): good.
  - Crafting (saw and plank): good.
  - Tailoring (spool and needle): good.
  - Survival (tent and fire): good.
  - Artistry (palette): good.
  - Negotiation (handshake): good after the fix.
  - Leadership (banner): good.
  - Intimidation (horned skull): good.
  - Lore (rune stone): good.
  - Smithing (anvil and sparks): good.
  - Roguery (hooded thief): good on light grounds. Dark on dark grounds, but the outline and eyes still show.
  - Animal Handling (horse head): good.
  - Doctor (bag with a cross): good.
  - Alchemy (green flask): good. It is small in its box (coverage 0.37).
- **GUI** (`samples/gui-base.png`, `gui-roster.png`, `gui-roster-card.png`, `gui-merc.png`, `gui-merc-skills.png`, `gui-merc-class.png`):
  - The merc card's skill list and class chip draw the pictures, at 26 px and 32 px.
  - The roster's skill chips show the class sword.
  - No failed image loads and no page errors.
  - All four `CLASS_IMG` paths serve a PNG.

## Verdict

The keyed 3x3 recipe carries over to `gpt-image-2.5-sunburst` through the Batch API: three sheets at about $0.004 each gave a full family that sits beside the attribute and goods icons. Plan for a batch to take about 50 minutes. Check every cut for pieces of a neighbouring icon, not only for leftover key colour.

## Next

Re-rolls worth proposing (none is broken):
- Magic, for a chunkier picture that reads at 20 px, such as a fat crystal orb crackling with three elements.
- Roguery, if dark grounds matter: give the hood a lighter cloth colour.
- Alchemy, for a bigger flask that fills its box.
