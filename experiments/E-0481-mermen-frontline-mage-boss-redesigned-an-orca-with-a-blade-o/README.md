---
id: E-0481
title: Mermen frontline mage boss redesigned (an orca with a blade of living seawater) and redrawn on the OpenAI API
date: 2026-12-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a new concept fix the Mermen Frontline Mage boss the designer called bad, drawn on the API with the production prompts and installer?
verdict: Yes on the reads. The Tiger of the Reef (a brown tiger-shark brute with a sawfish greatsword) became The Maelstrom Blade, an orca man with a greatsword of living seawater. One splash and one sheet at medium for $0.056; the cut was 9/9 lines and 10/10 clear cells; Haiku reads it as appealing, the sword as water or ice magic, nothing explicit or bloody. Waiting on the designer's eye.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "mermen frontline mage boss art is bad i think, pls redo the concept". A Haiku read of the old art: it reads as a heavy melee brute, not a mage (no glow, water or spell anywhere); brown on brown and muddy; cluttered with straps, buckles and rope; more monster than hot; the sawfish bill reads as bone or a spine, not an elemental blade. It was also the second sharkfolk man brute among the Mermen bosses (The Great White, the Heavyweight). The fix is the row, as in E-0480, never a prompt patch.

## Setup

- **Design:** the row in `docs/design/enemy-concepts-data.json` (production's source; the old row is in git before this commit). The new row is The Maelstrom Blade, an orcafolk man, hunk, 240 cm: sleek black and white, a bare chest, one white nautilus-shell pauldron, a sea-green sash, black breeches; a great two-handed sword whose blade is a torrent of living seawater from a sunken-gold hilt (item: the water blade glows tide aqua); colours orca black, orca white, sunken gold; calm, cold, focused. New poses: the water blade's spray in the attack, a jet of seawater from its point in the cast. An orca is new to the Mermen bosses (four merfolk men, two sharkfolk men before), and it is a popular archetype for a hot sea anthro.
- **Prompts:** `tools/foe-art-prompts.mjs`'s own jobs for `mermen--frontline-mage--boss` (`prompts/`, `jobs.json`).
- **Drawing:** `draw.mjs splash|sheet` (E-0480's script): gpt-image-2.5-sunburst, medium, transparent. Cost in `cost.json`.
- **Checks:** Haiku reads (`read.py`).
- **Install:** `AIRAIDER_VISION=haiku python3 tools/install-foe-art.py --run <this folder> mermen--frontline-mage--boss`. Then `node v5/scripts/port-foe-looks.mjs` (the game's text reads "The Maelstrom Blade, orcafolk").

## Result

- **Splash ($0.017):** Haiku: an anthro orca warrior, black and white, teal sash, nautilus pauldron, a gold-hilted blade with water ribbons swirling off it ("reads as a water-based magic weapon"), "the design is appealing", nothing explicit or bloody. Faults: the blade itself reads as steel inside the water rather than made of water; the tail tip touches the right edge; the left hand's grip is half hidden.
- **Sheet ($0.040):** cut 9/9 lines, 10/10 clear cells; effects read 10 frames, 79 points, 5 flags ($0.009). Haiku on the idle: "a glowing blue crystal greatsword ... reads as ice or water-crystal magic rather than plain metal", nothing cut off; on the cast: the full figure, tail and effect in frame.
- Total $0.065 with the effects read.

## Verdict

A frontline mage needs its magic in the design itself: a blade that is an element, not a glowing edge on a plain weapon. The old row named only "the saw glows", and the art showed none of it. The new row draws as an appealing water swordsman. The designer's eye is the last check.

## Next

If the designer wants a re-roll, draw the splash again (the blade fully liquid, the tail inside the frame) at the same cost.
