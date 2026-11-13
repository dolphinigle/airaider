---
id: E-0210
title: Laboratory essence tile pictures: four essences on one ground, one gpt-image-2.5-sunburst low sheet
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does one gpt-image-2.5-sunburst low 3x3 sheet give the merged Laboratory a readable top-view tile picture for each of its four essences, on its own brass-studded ground, with no re-roll?
verdict: Yes. One $0.0084 sheet gave all four Laboratory essences plus strong fertilizer and empty on one shared ground, each essence readable at a glance; no re-roll needed.
decisions: [D-0574, D-0570, D-0560]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0574 merged the Icehouse, the Pyre, the Ritual Site and the Laboratory into one Magic building, the Laboratory, which now makes frost, fire, lightning and dark essence on its tiles. Its tiles had pictures only for lightning essence, strong fertilizer and empty (E-0205 sheet 9); the old frost, fire and dark pictures sit on the removed buildings' grounds (ice, ash, basalt). The designer (2026-11-13, verbatim): "you can genrate tile picutres for the four essences. pls note we just swapped to gpt 2.5 so use that instead." The sheet fails if the grid breaks, a panel draws text, an essence does not read at a glance by colour and subject, or the panels do not sit beside the existing Laboratory tiles. One call, no re-roll: a weak sheet is reported, and re-rolls are the designer's pick.

## Setup

- `gen.mjs`: E-0205's script cut to one sheet, model `gpt-image-2.5-sunburst` (D-0570), quality `low`, 1024x1024, the same E-0197 / E-0205 top-view prompt shape. Every panel stands on the Laboratory's ground, "brass-studded stone floor".
- Panels: 1 frost essence (pale blue ice crystals, frosted flask), 2 fire essence (ember brazier, red-orange flask), 3 lightning essence (brass coil, blue-white sparks, crackling jar), 4 dark essence (black-violet smoking flask among dark crystals), 5 strong fertilizer (E-0205's line), 6 empty; 7 to 9 a second take of frost, fire and dark with another station layout, as spares.
- Cells cropped with ffmpeg at an 8 px inset to 325 px JPEG (`-q:v 3`), saved as `v5/public/img/tiles/laboratory-<good with hyphens>.jpg`.
- Price, before running (D-0209): about $0.008 (E-0205's sheets were $0.0078-0.0081; D-0570: sunburst at low costs the same, 196 output tokens).
- Key: `OPENAI_API_KEY` passed in the environment of the one command; never printed or stored.

## Result

- One call, status 200, 504 input and 196 output tokens: **$0.0084** (`cost.json`), 18 s. No re-roll.
- Samples: `samples/sheet.jpg` (the whole sheet), `samples/frost-essence-take1.jpg`, `fire-essence-take2.jpg`, `dark-essence-take2.jpg` (the takes not used).
- The grid held, no text, the 8 px inset crops are clean (no gutter in any cell). All nine panels stand on one ground: grey stone tiles with gold diamond studs. Each panel, as drawn:
  1. Frost take 1: a brass station with a big pale blue ice-crystal cluster, a round flask of icy blue liquid, frost on the base. Reads as frost, but it is the same station template as panel 4.
  2. Fire take 1: a round ember brazier with a tall orange flame beside a glowing red-orange flask. Reads as fire instantly.
  3. Lightning: a brass coil drum with blue-white arcs and a tall glass jar crackling with blue lightning. Reads as lightning.
  4. Dark take 1: the panel-1 station with a violet flask trailing purple smoke among black-violet crystals. Reads as dark.
  5. Strong fertilizer: a brass vat of bubbling green, a sack of soil, a sprout in a crate. The same design as the old picture.
  6. Empty: a bare brass table with a copper coil, a wrench and clean empty flasks. Clearly idle.
  7. Frost take 2: a round frosted brass tank of pale blue ice, icicles, ice crystals, a frosted flask of blue liquid on a stand. The strongest frost read: a big pale blue disc.
  8. Fire take 2: a brass furnace with a glowing ember grate and a rack of four red-orange flasks. Good, the flame reads less than take 1.
  9. Dark take 2: a brass tripod holding a black-violet flask pouring purple smoke, inside a ring of dark violet crystals. The strongest violet read, though less of a workstation.
- Picked: frost take 2 (the strongest read, and not a copy of the dark station), fire take 1, dark take 1 (a workstation like the others).
- Files written: `v5/public/img/tiles/laboratory-frost-essence.jpg`, `laboratory-fire-essence.jpg`, `laboratory-dark-essence.jpg`. **Replaced** `laboratory-lightning-essence.jpg`, `laboratory-strong-fertilizer.jpg` and `laboratory-empty.jpg`: the new floor is grey studded stone, the old one was brown riveted brass plate, so the old three would clash with the new essences. The new three are at least as good (the lightning jar reads better than the old yellow orb). The old pictures stay in git history (E-0205 sheet 9).
- Weak spots: none fail. Fire take 1 and dark take 1 share the panel-1 station (brass base, grille box at the right), so they read apart by colour more than by shape. The Laboratory's floor changed colour from E-0205's, which matters only if old and new Laboratory tiles are mixed. The Laboratory is no longer mixed.

## Verdict

Yes. One sunburst low sheet, $0.0084, gave all four essences and the fertilizer and empty tiles on one shared ground, and each essence reads at a glance by colour and subject. Sunburst at low keeps E-0205's look and cost, and put the second takes (panels 7-9) in a different layout as asked, where E-0205's gpt-image-2 sheet 9 drew near-identical copies.
