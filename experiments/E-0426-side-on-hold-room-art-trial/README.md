---
id: E-0426
title: Side-on hold room art trial - four tiers per call, a room view, upgrade props, room particles (throwaway pictures)
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one call draw a building's four tiers as one recognisable side-on room, does a separate room view earn its place, how do rooms get particle effects, and how does a bought upgrade show in the room?
verdict: Yes to the tiers (Haiku: the same room 7-8/10, every piece in place; the Kitchen's hearth changed kind per tier, so the signature piece's shape must be named too); particles come from one Haiku source read per picture ($0.0014) drawn by the particle system; upgrades that are things become props (four a call on transparency) standing in a wall and a floor spot the room prompt keeps free and the same read finds; a room view picture is sharper at full screen and costs about $2.20 for the whole set on Batch, the designer to judge. $0.067 of OpenAI, $0.013 of Haiku.
decisions: []
commit: 94aad4fba         # main at the start; nothing in the game changed
---

## Question

D-1103 points 811-812 (verbatim there): under $1, a near-final mock of the hold from generated rooms, one building's T1-T4 as the quarters of one picture, whether a room view earns its place beside the room, a design so a room stays recognisable from tier to tier; then "just generate very few, this is a throwaay images" and "(1) rooms have particle effects? (2) do buying room upgrades change / add things to the room? Eg buying well adds a well into the work yard? how?"

## Setup

`gen.mjs` (direct gpt-image-2.5-sunburst, medium): Kitchen (above ground), Tavern (above), Mine (below) as 1536x1024 tier sheets, each quarter a 768x512 room; one 1536x1024 Kitchen room view at tier 2; one 1024x1024 transparent sheet of four props (Well, Spice Rack, Brick Oven, Smokehouse Rack). The prompt's recognisability block: three named pieces left, centre (the signature, a third of the width) and right, same places and size, nothing moves, a tier rebuilds them and adds small things; the room's cloth colour in every tier; one material ladder (timber, plank and brick, stone, grand; FT-055); E-0425's floor rule (the floor fills the bottom fifth to the bottom edge, the front strip clear); above ground with windows, below ground with rock, props and lanterns. `cut.py` cuts at the gutters and by alpha; `check.py` and `sources.py` run on Haiku (point 807), one call per sheet, prop and room; the mock's render was checked on Haiku too.

## Result

- **Spend:** OpenAI $0.067 (tier sheets $0.0133 each, the view $0.0121, the props $0.0146); Haiku $0.013.
- **Cuts and floors (Haiku):** every quarter one clean room; every floor runs to the bottom edge in all 12.
- **Same room across tiers (Haiku, 0-10):** Kitchen 7, Tavern 8, Mine 8. Pieces stayed in place; the Kitchen's hearth changed kind (open ring, brick, stone, marble fireplace) and a Tavern shield moved. Fix by class: name the signature piece's shape ("an arched stone hearth, the same arch in every tier") and keep small hung things off the list of what may move.
- **Props (Haiku):** all four whole and front-on; the oven came with a peel and a log bucket.
- **Room particles (Haiku read):** the Kitchen's hearth fire (tier 4 also its two wall lamps), the Tavern's fireplace and six lamps, the Mine's three lanterns and five ore glitters; plus one free wall spot and one free floor spot per room, where the mock stands the bought props.
- **Room view:** the dedicated 1536 px picture against the 768 px quarter zoomed; shown side by side for the designer.
- **The page:** Hold Room Art Trial, https://claude.ai/artifact/5NAnne1SckHZREWJZXd9qN (source `page/source.html`; the pictures are in `raw/` and `cut/`, throwaway).

## Verdict

The four-tiers-per-call sheet keeps a room recognisable when its three pieces are pinned, and needs the signature piece's shape named. Rooms get particles from a per-picture Haiku read, and bought things become props in two free spots each room keeps. A room view is a sharper picture for the room's own screen at about $2.20 for the set; the designer judges whether the zoomed quarter is enough.

## Next

The designer's call on the room view; the jobs menu redesign (research running).
