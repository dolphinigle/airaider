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

## Rounds 2 and 3 (D-1103 points 813-814)

- **Round 2** (`gen.mjs` sheet2, $0.094): six tier sheets with a palette per tier (dark logs, honey wood and whitewash, blue-grey stone, marble and gold), the signature piece's shape named, four free spots kept; and a stage-style Kitchen view. Haiku: same room 7-9, tiers distinct 7-8 (was 7), the weakest step mostly T1 to T2.
- **Round 3** (`views4`, 2048x1536, $0.019 a call, four calls): the four tiers as four 1024x768 room views in one call. Haiku: same room 9 on all four, tiers distinct 8-9, floors to the bottom edge. One call per building and place gives pictures for both the hold and the zoom, so the room view needs no separate art: a full set about $0.90 on Batch.
- **The page:** The Hold, Near-Final, https://claude.ai/artifact/Roff3BsWLAKrMEbNzeop6i (`page/hold-source.html`): a clickable 1280x800 base screen (top bar, the hold with shared roofs, a timber frame, foreground ladders with handles, every room indicator: tier numeral, name, upgrades ready, alert, key number, slots, special cell, dig prices), mercs at work, rest and leisure in two-frame loops with an outline and shadow, a reassigned merc walking, particles and props; click a room to zoom into its view with its panel (workers, upgrades) and a moment's line. Haiku on the zoom: "the zoomed room reads as much richer and livelier than a tile".
- **Spend:** OpenAI $0.24 of $1 (16 calls); Haiku about $0.05.
- **Props per building** (engine trees, `tree.ts` treeOf): 3 tiers; 2-12 product unlocks on production buildings; 3-15 specials (Market and Arsenal 15); a few toggles. Proposed: products as goods icons on a display shelf, physical specials as props in four spots, toggles nothing.


## Round 4 (D-1103 point 817; D-1195)

- **The ruling:** three layers (room picture, a corridor in front of every floor as in Mind Over Magic, a decoration layer), stairs not ladders (ghosted unless in use or in Decorate mode), decorations a cosmetic item type with a foreground toggle, outline or glow on mercs, props shelved. Mind Over Magic's wiki says little on hallways or decorations (one page loaded, the rest 403 or 404), so the corridor follows the designer's description.
- **`gen4.mjs`, six calls, $0.066:** the Kitchen's four tiers as four separate 1024x768 calls ($0.0109 each, 301 output tokens); twelve decorations in one transparent 1536x1024 picture ($0.012); two stair flights, wood and stone, in one transparent picture ($0.011). `cut4.py` cuts by alpha; `check4.py` on Haiku ($0.005).
- **One sheet against four calls (Haiku):** the four singles are the same room only 5 of 10 (the pantry moves, the tables change), the sheet 9; tiers distinct 9 against 8-9; picture quality in blind A/B per tier (order swapped on alternate tiers) the singles win three of four by one point (8 to 7). Price per building and place $0.043 against $0.019 (2.2 times); a full set on Batch about $2.00 against $0.90. Keep the sheet.
- **Decorations:** all twelve match, whole and front-on; soft shadows under them. **Stairs:** a slight three-quarter view (tread tops show), whole, clean, walkable 8 of 10.
- **The page:** The Hold, Three Layers, same link https://claude.ai/artifact/Roff3BsWLAKrMEbNzeop6i (version 2; source `page/hold4-source.html`, assembled by `page/build4.py`, screens checked by `page/hk4.py` on Haiku). Six columns; each floor a room, its corridor and a beam; a merc walks from the Guild Hall down both stairs to the Smithy and each stair fades in while used; Decorate mode (drag decorations along corridors, drag new ones from the chest tray, slide stairs); Foreground solid, faded or hidden; Mercs outline or glow; Key numbers the indicators (larger now: the last page drew them at 11 px, about 6 px in the page); props removed; a layers figure; the sheet-versus-calls comparison.
- **Spend:** OpenAI $0.31 of $1 across the rounds (22 calls); Haiku about $0.06.

## Round 5 (D-1103 point 820)

- **Six tiers in one sheet** (`gen4.mjs` six-kitchen, six-smithy; `cut6.py`; `check6.py` on Haiku): a 3x2 grid of 4:3 panels at 3072x1536 ($0.0178 a call, 484 output tokens; each panel about 1015x759, the four-tier panel's size). Tiers 4-6 written rich, royal, legendary. Haiku: Kitchen same room 9, distinct 9, tiers 5-6 clearly richer 9, look good 8; Smithy 9, 7 (tiers 1-3 close below ground), 8, 7 (tier 6's blue glow a bit much); floors and cuts clean in both. Six tiers hold; tiers 5 and 6 need not fall back to minor upgrades. A 3840x1920 sheet works ($0.0235, panels 1269x951) but reads softer (blind A/B 7 against 8), so 3072x1536 is the size. Full set about $0.85 on Batch.
- **Battle rooms are a different picture:** quest stages are 1824x1024 (16:9) RGBA; hold panels are about 1015x759 (4:3) and solid. Proposed: a raid draws its room's stage at 1824x1024 on demand with the hold panel as the reference picture (about $0.02), preloaded like the quest rooms.
- **The page, version 3** (same link): free zoom (wheel, − / +, drag to pan; click a room to fly in), the graveyard removed (it was filler), outline only (glow dropped), a Labels toggle (all, titles, off), the six-tier rows and the size answer. Driven in a browser by `page/zt.mjs` (wheel, pan, +, back, room click, labels, a tray drag; no page errors); screens checked on Haiku.
- **Spend:** OpenAI $0.37 of $1 (25 calls).

## Round 6 (D-1103 point 822; D-1196)

- **The ruling:** six tiers (5 and 6 post-game, 6 almost never built), each tier's look themed by the scenario; view layers on the hold with workers moved by drag and drop; try the battle rooms' size; try a chibi mode with a toggle (Civilization's tile views).
- **Battle rooms checked:** the quest stages are 1824x1024 RGBA drawn with a transparent background, but only the sky is left out (E-0398 point 201); 0-25% of a sampled room is transparent, mostly the top. The battle canvas (`v5/src/web/stage/StageView.tsx`) is 1824/1024 on black.
- **`gen5.mjs`, three calls, $0.068:**
  - six 16:9 Kitchen tiers as a 2x3 grid. 3648x3072 was refused ("exceeds the current pixel budget"); 3072x2592 worked: panels about 1525x846, $0.039, windows' sky transparent.
  - eight chibi tiles, a 4x2 grid at 3072x1152, $0.011.
  - the vampire company's Crypt at six tiers, 3072x1536, $0.018.
  - `cutgrid.py` cuts any grid; `check7.py` runs on Haiku.
- **Haiku:**
  - 16:9 sheet: same room 9, distinct 8, tiers 5-6 richer 8. Both tier-2 pictures scaled to the battle width: the 16:9 panel 7 against the 4:3 panel 4 for sharpness.
  - Chibi: all eight read as their room; same room as the painted picture 7-9 of 10; cute 7, readable small 7.
  - Crypt: same room 9, distinct 8, tiers 5-6 richer only 6; tiers 3 and 4 are close too.
- **The page, version 4** (same link; source `page/hold6-source.html`, built by `page/build6.py`, driven by `page/zt6.mjs`):
  - rooms at 16:9 in five columns;
  - layers Rooms, Jobs and Decorate;
  - mercs dragged between rooms: free slot, swap (the dropped merc takes the slot and the worker goes idle) or rest, then the merc walks there by corridor and stairs, each stair lighting up in use;
  - Art Painted or Chibi: chibi tiles, round portrait tokens, decorations hidden;
  - a six-tier section (Kitchen 16:9, Kitchen 4:3, the vampire Crypt) and a raid stage (Kitchen tier 4 on the 1824x1024 canvas with mercs on its floor).
  - In the browser: drags, walks, layers, art, zoom, no page errors. Haiku checked the screens; the overlapping bottom bar, the hidden dig buttons and the bubble pointing at the wrong merc are fixed.
- **Spend:** OpenAI $0.43 of $1 (28 calls).

## Round 7 (D-1103 point 824; D-1197)

- **`gen6.mjs`, six calls, $0.161:**
  - the tuned ladders, one per place, each step a new wall, floor and light, with one line saying so: the Kitchen (above ground) and the Smithy (below ground) at the battle size, 3072x2592, $0.039 each; the Smithy a second time with a brighter tier 2;
  - square chibi icons, six tiers per building: twelve squares in one 2048x1536 sheet came out as an uneven grid, so one 1536x1024 sheet per building instead, $0.012 each.
  - `cutgrid.py` and `trimsq.py` cut them; `check8.py` runs on Haiku.
- **Haiku:**
  - Kitchen, tuned: tiers 1-5 look good 7, 8, 8, 8, 9 (round 6: 6, 7, 6, 8, 9); steps 8, 8, 8, 9; same room 9.
  - Smithy below ground: 7, 7, 7, 8, 8; steps 1-2 only 6 (5 before the brighter tier 2), then 7, 7, 9.
  - Chibi per building: reads as its room 9, the same room across tiers 8, tiers distinct 9, cute 8.
  - At button size (56 px) square beat wide: 8 and 8 against 6 and 7.
- **The page, version 5** (same link; source `page/hold7-source.html`, built by `page/build7.py`, driven by `page/zt7.mjs`):
  - Labels All, Titles or Off, with All showing each layer's own labels.
  - The Jobs layer shrinks the hold and puts the company's cards on the right (as in E-0427 v5): face, name, where they work, Lv of the cap, top skills, grouped Idle, Walking, Working.
  - Dragging a card shows every room's fit (level and added work, or "no Cooking"); a drop without the skill is refused.
  - Clicking a room opens its page: works here (click to bench), who fits (click to place).
  - The Kitchen and the Smithy use this round's pictures; Chibi mode shows their square icons on the room's colour.
  - In the browser: every control, drag and click works, with no page errors after one fix (the panel drew before its position was set). Haiku checked the screens.
- **Spend:** OpenAI $0.59 of $1 (34 calls).

## Round 8 (D-1103 point 825; D-1198)

- **No new pictures.** The game's own faces, skill and goods icons come from `v5/public/img`, as the jobs board's do (`page/build9.py`).
- **The frame:** the page is now the game's 1920x1080 grid like the jobs board: top bar, stock on the left, the hold in the middle, the company on the right in every layer, as the current game's tray (`v5/src/web/tray/Tray.tsx`). More dug rock fills the hold's cell, and the bottom bar sits under it.
- **The Jobs layer** is the jobs board v6 (E-0427):
  - the board's card on each room, its click-to-hold and drag, the green / gold / dim lighting, a lit seat with "+work";
  - its refusals (no skill, full, on the way), and its right panel (company rows, unit detail with "where they fit", room page with "works here" and "who fits"), with the board's own CSS.
- **Chibi mode** keeps 16:9 cells: the square icon on the left, the numbers and face tokens on the right, flat corridors, solid plain stairs, no decorations.
- **Checks:** driven in the browser (hold, drop, refusal, room page, click-to-place, fill, zoom, layers; no page errors). Haiku checked the screens and found three bugs, now fixed: Sael's level over the cap, card labels and level badges too small, the empty strip under the hold.
- **The page, version 6** (same link; source `page/hold9-source.html`).

## Round 9 (D-1103 point 826; D-1199)

- **Page versions 7 and 8** (same link; version 8 drops the Mine's ore vein too, D-1103 point 827):
  - chibi mode drops the stairs and the scenery (decorations were already gone);
  - the special-cell bonus chips (hot vent +10%, ore vein) and the spring cell are removed, and so are the key's "special cell" entry and badge;
  - the bottom bar's labels are fixed after Haiku found "Foreground" clipped.
  - Checked in the browser: in chibi, stairs and scenery are hidden, no bonus chips remain, no page errors. Haiku checked chibi in the Rooms and Jobs layers.

## Round 10 (D-1103 points 829-830; D-1200)

- **Foreground Full** (point 829): stairs solid too; page version 10.
- **The panorama:** `gen7.mjs pano4` drew one region's four seasons as four strips in one 3840x2048 call with a transparent sky ($0.025, 42 s). `cutpano.py` cuts the strips with their land bottoms aligned (each 3840x498).
  - Haiku scores:
    - same land in all four: 9;
    - each season reads: 8 (spring and summer the closest);
    - the sky cut cleanly: 7;
    - calm behind buildings: 7;
    - flat bottom edge: 5 (the river runs off the bottom; the hold's ground strip covers it; the next prompt puts the river in the middle distance);
    - the strip as a repeating tile: 5, not needed, because 3840 px covers the hold with slow scrolling for depth.
- **The page, version 11** (same link; source `page/hold10-source.html`, built by `page/p10.py`):
  - breaks to the Tavern (🍺) or to admire the Guild Hall (✨), one at a time;
  - the War Room with the quest squad (⚔; Riyuu keeps his Mine seat, shown away);
  - one Build mode: dig and frame slots with prices, + Build here, drag to move or swap rooms (the Mine refuses to go above ground), a new floor gets its stairs;
  - three Dormitories of 4 beds;
  - the gate at the ground floor's end;
  - season switch in the top bar: sky colours, panorama, petals, motes, leaves, snow, snow on roofs;
  - End week: goods fly to the stock, Morale and a level-up pop, then the week turns.
- **Checks:** Playwright over 11 states, no page errors; a break followed from start to return. Haiku read the screens (about $0.02 in all) and found four problems, now fixed:
  - the new floor's stairs covered "+ Build here" (the label now sits on top, the stairs at the room's edge);
  - the snowflakes were too faint;
  - the Morale pop sat on the room name;
  - the build tag covered the name.
- **Spend:** OpenAI $0.62 of $1 (36 calls, one refused).
