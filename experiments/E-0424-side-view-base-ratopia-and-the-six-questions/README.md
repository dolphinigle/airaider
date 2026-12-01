---
id: E-0424
title: The side-on base - Ratopia in depth, 30 more games, the designer's six questions, four mock screens (FT-061)
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How should a Ratopia-style side-on (x-z) base work for a weekly merc company with about 30 buildings, and what do decorations, paths, terrain cells, location, moving workers and the room view need, by the evidence?
verdict: A side-on slot grid on one screen (1 surface row and 4 dug rows, 7 columns, about 35 slots; a drawn shaft; soil, stone and a deep band; 2-4 special cells from the world map; digging by the slot for gold) takes Ratopia's look and leaves its tiles, ladders and walking, whose travel time is its top complaint. Decor comes from play (trophies, memorials, tier art), paths are drawn, location is yes/no gates and one flat bonus, workers stay put, and the room view is the same room zoomed and is the building's screen. Awaiting the designer's picks.
decisions: []
commit: 8e36b5d71         # main at the start; nothing in the game changed
---

## Question

D-1103 point 801, verbatim: "i think we want something like (A) yeah. but question remains, e.g., do we want to construct decorations between? pathways? is it grid like the world map where some are designated water, etc? do we want location to matter, e.g., mines near mountains etc? is it going to be annoying moving workers around with this? does it work with our plan to make a switch to room view? (note: we are going to rebuild all room images at some point anyways, the current ones are placeholder). in particular, if we do this, we follow Ratopia style of building (instead of x-y grid its x-z). you miss that??? can you research properly and suggest more?" E-0423 missed Ratopia; this round reads it first.

## Setup

Two Opus research agents in parallel (web): one on Ratopia in depth (its developer diaries #1-#37 in full, ratopia.wiki.gg, Steam reviews and discussions, guides) and the side-view genre; one on the six questions across top-down and side-view games. Limits they reported: Reddit unreachable (search blocked, fetch refused), NamuWiki, Nexus, Klei forums and some press 403, two big Ratopia guides 429 (kept as search excerpts); claims from memory are marked (recollection) in their reports. Claude built four SVG mock screens with the game's merc sprites (`page/source.html`; sprites inlined at publish).

## Result

**Ratopia (Cassel Games; Early Access 5 Nov 2023, 1.0 30 Apr 2025, about 87% positive of 1,074 English reviews).**
- A 1x1 tile world; rats 1x2 tiles on A* with jumps and ladders; buildings 2x2 (bed) to 8x3 (geothermal), mostly 3-5 wide and 2-3 tall (wiki Structures). No room system: the player walls areas with blocks and doors; beds replaced houses and walls and roofs left the art (DevDiary #3).
- Biomes stack by depth (Grassland on top, Volcanic always at the bottom, mining deep, a marine biome behind research); a giant tree in the middle of the surface; seasons repaint, rain floods, snow piles (DevDiary #6, #17, #25).
- Ladders, lifts (3x2 stations, rope; jam with more than two rats), rails; rats walk 0.5 squares a minute. Jobs by "Citizen Allocation" per workplace; priorities and auto-deployment came later.
- The developers: "our tiles sizes were too large and viewpoint was much close and limited" (DevDiary #6). Players: "the city takes a LOT of space", "turning 2 seconds into 2 minutes on a round trip", "constantly fighting against the user interface"; layout threads keep bases about one screen wide with a central lift. Decor is cosmetic ("purely for aesthetic purposes"). Workers are animated inside buildings split into front and back layers (DevDiary #4).

**The genre.** The bases that read at a glance are slot grids on one screen: XCOM (24 slots, digging dearer by depth, steam vents on the lowest rows), XCOM 2 (12 rooms, "the ant farm view, the side view"), Darkest Dungeon (about 10 buildings, weekly, heroes in slots), Tiny Tower (one floor one business, three workers, a dream job). Tile colonies (Ratopia, Oxygen Not Included, Terraria) show a slice; every game that simulated walking made travel its top complaint (ONI "the travel times ... kill my fun", Ratopia, Hammerting "feels like a chore", Sheltered "agonising amount of micromanagement"). This War of Mine: "the top-down view didn't really work for showing people living in a multi-storey building".

**The six questions:**
1. *Decorations:* loved when free to place and move with no gradient (Cult of the Lamb, Stardew, Hades); a chore with per-tile scores, upkeep or opaque ratings (ONI "a spectacularly pointless mechanic", Two Point, RimWorld "decor bombing", Animal Crossing stars, Graveyard Keeper). Lean forms: Against the Storm's counts per hearth level, Valheim's best-of-each-kind, Necesse's unique-type count. XCOM's memorial wall was kept so "losing soldiers hits harder".
2. *Paths:* add play only where travel is simulated (Banished, Anno, ONI); Frostpunk's required roads bred gaps and a reversal on demolition; Foundation's worn paths were loved; Spiritfarer places its own ladders.
3. *Terrain cells:* readable with few kinds, a fixed overall shape and details that vary (Kingdom's islands, Anno's hand-made islands with dealt fertility), shown when placing (Against the Storm's fertile soil); random decisive cells breed seed rerolls (ONI, Banished).
4. *Location:* yes/no gates read at a glance (Banished hillside mines, XCOM vents); adjacency grows calculators and mods (Civ VI "one of the most difficult aspects to balance", Anno Designer, Terraria happiness); free moving keeps a bad spot from being a trap.
5. *Moving workers:* the complaint is redoing it every cycle (Darkest Dungeon "I don't want to play HR director"), lists that don't scale (Fallout Shelter, RimWorld's work tab), overlapped sprites; staying put, a fit marker (Tiny Tower's dream job) and an auto-fill that leaves manual picks alone reduce it.
6. *Room view:* every continuous look into rooms is side-on (XCOM, Fallout Shelter, This War of Mine, Tiny Tower); it must hold a decision (PC Gamer on XCOM: "none of the ants in your farm express themselves"; Children of Morta's home "a bit of a chore").

**The page:** The Hold: Side-View Base, https://claude.ai/artifact/R55t15kEe5zF12GLJpH18m (four mocks: the late hold, the hold in week 3, Ratopia-style storeys with free widths, the room view of the Kitchen).

## Verdict

Proposed option 1, the Hold: a side-on slot grid on one screen (7 columns; a surface row and 4 dug rows; buildings 1 slot, a few 2), soil, stone and a deep band per biome, 2-4 special cells from the world map (ore vein, spring, hot vent, cave) with one flat bonus for the matching building, yes/no gates (fields and the gate need sky; the mine and prison go below), digging a slot for gold rising by depth, a drawn shaft and paths, workers that stay put and walk only as animation, decor from play, and the room view as the building's own screen. Option 2 keeps Ratopia's free widths along fixed storeys at the cost of fitting work and a tighter screen. Nothing built; the room art is to be redrawn side-on.

## Next

The designer's picks (slots or storeys; the special-cell bonus or gates only; digging by gold or by tier), then a design record and a build plan.

## Follow-ups (2026-12-01)

- **Both views mocked** (point 802-803; `page/views-source.html`): https://claude.ai/artifact/Cx9iUv2u4yNfKAyftYkdEd. The designer picked side-on (point 804, D-1193).
- **Point 805 answered** (`page/access-source.html`, https://claude.ai/artifact/RwPjaP5ygps6tyHqrBxrTh):
  - Four ways between floors without the ladder shaft: A, stairs inside each room through a hatch (This War of Mine; Claude's pick); B, built into a hillside with terraces and a ramp; C, a stair tower in the keep with the banner; D, a doll's house with doors only.
  - Where each building may stand (Claude's proposal): 14 ground floor (fields, yards, places visitors enter), 8 above ground, 3 below ground (Mine on an ore vein only, Torture Chamber, Reliquary), 23 anywhere (the Prison among them, two pictures a tier): 71 room pictures a tier. Special-cell bonuses: spring (Bathhouse, Brewery), hot vent (Smithy), cave (Prison, Torture Chamber).
  - Redrawing all building and room art on the Batch API (gpt-image-2.5-sunburst, our measured prices: low 1024 sheet $0.004 on Batch, E-0415; medium 1024 $0.0087, E-0213): 71 tier sheets for the hold, 45 roof sheets, 284 wide room-view pictures: about $2.20 at low quality and $4.70 at medium, about $2.80 and $5.90 with a quarter redrawn. High quality and the 2.6 models not priced.

