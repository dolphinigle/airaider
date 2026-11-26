---
id: D-1125
title: "The world map built: the accepted layout ported, the nine faction homes as LOCATIONs, a random base spot per seed, its biome's x1.1 / x0.9 on two gatherers' goods, each quest's biome and region, the map screen and the dispatch walk"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-27
decided-by: claude        # the design is the designer's (D-1103 points 335-338, 451-464; docs/design/world-map.artifact.html); how the engine does it, and the choices listed below, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0408]
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is the world map, as the World Map page (`docs/design/world-map.artifact.html`, section "In v5") and the World Map Grid mock settle it. The designer, verbatim: "(1) goal: its mainly for RP ing. (2) distance doesnot matter. (3) once per scenario. (4) player is fre to click a base spot,t hen HAIKU determines what biome it is. have a fixed set of biome list, e.g., "waterside", etc. plains have no effect. other biomes have bonus/penalty combination to certain production buildings. for example, forest can add +10% to hunting grounds but -10% to mines. Plains +10% to farms but -10% to hunting grounds, etc. (5) once player determines the location, ask haiku/sonnet to place the other 220 locations as points in the map, including the home locations of the factions (which should be LOCATIONs as well, need to be added later, used only for special quests from events such as a war asking u to raid another faction by another faction). (6) for v5 just pick the base location randomly, we dont have character creator in v5." / "the main goal is for visuals, looks nice. gameplay wise its minimal." (point 451). Point 462 accepted E-0408's painting `paint-4-high-v6-3072x2048.jpg`, painted from `layout-4.json`; point 464 approved Claude's 13 biomes with their effects and the homes' compass spots and landmark lines, and dropped the Haiku read (the layout's biomes and points stand).

## Decision

**Built** (engine `v5/src/engine/world/` and `data/worldmap.ts`, state `s.map`, `P.worldMap`; text `show map`; web `src/web/screens/Map.tsx`; tests `v5/test/world-map.test.ts`):

1. **The map data.** `v5/scripts/port-worldmap.mjs` ports E-0408's `layout-4.json` with `locations.json` into `src/engine/data/worldmap.json`: the 30 x 20 grid's biome per cell, each cell's owner (a LOCATION's `dir`, a home's `home/<faction id>`, or null for water) and the nine homes. A layout territory matches its LOCATION by name (without "The") and enemy type. The page's code fix-ups run in the script, deterministic: a territory whose LOCATION is gone, on a wrong-biome cell or split frees those cells (a split keeps its largest piece); a LOCATION with no cell takes a leftover cell of its biome, else one from the largest territory of its biome that stays in one piece without it; a leftover cell joins the neighbouring territory of its biome that shares most edges with it. Today the layout and locations.json agree: no fix-up, 370 land cells, 239 territories (230 LOCATIONs, 9 homes). Tried on a scratch copy with one LOCATION dropped and two added: each took a cell, the freed cell went to a newcomer.
2. **Faction homes as LOCATIONs** (`FACTION_HOMES`, `homeOf`, `homeAt`): one per faction of D-1122's roster, linked by race; its name is the faction's `home` (the roster's), with the layout's cell, biome, compass spot ("north-west"), city size and the painter's landmark line. They are kept apart from `LOCATIONS`, so the weekly board never deals one; an event quest can address one by its id later. No rooms or image yet (the page: made later).
3. **The base's spot** (`settleBase`, at `newGame`): a random land cell of a LOCATION's territory (never water, never a home), at least `P.worldMap.baseEdge` 3 cells from the edge (the mock's `randomBase`). The base takes the cell from its territory; a one-cell territory moves its LOCATION to the nearest cell of its biome in a territory with 2+ cells that stays in one piece without it (the mock's `settle`; with none of its biome, the nearest of any biome, the mock's fallback). `s.map = { base, moved }`; `ownerAt`, `territoryCells`, `placeCell` read the map with it applied.
4. **The biome effect** (`biomeMult`): the base's biome gives x(1 + `P.worldMap.bonus` 0.1) to its gatherer and x(1 − `P.worldMap.penalty` 0.1) to its other (the page's table of 13 land biomes, `BIOMES`; Plains none). One multiplier on the goods the tiles make, `goodsMult` = the week's Output event x the biome, read by the tile plan (`base/wp.ts`), the week's tiles, the Building card's tiles and the make-until read (`goodsWeek`). It is shown wherever the yield is explained: the building's tip and card ("×1.10 goods: the base's biome, Waterside (Work Yard +10%)", `BuildingKey.goodsWhy`), the Base screen's line in both UIs ("Base: Waterside (Work Yard +10%, Hunter's Lodge −10% goods)") and the map screen.
5. **Each quest's place** (`questPlace`, `questBiome`, `questRegion`, `placeOf`; for the events build, D-1126): a quest's LOCATION's name, biome, compass region (`REGIONS`: the map in thirds across and down, the homes' nine spots) and pin cell (its territory's middle). `wonPlaces` counts the chronicle's `quest_won` entries by place (D-1121).
6. **Screens.** Text: `show map` (from the board and the base) lists the base's biome and effect, this week's quests with region and biome (and "won here n×"), the faction homes with their landmark, the places won before and the biome table; the Base screen's first line is the biome and its effect. Web: the World map screen (the board's "🗺️ Map" button, the base's map door): the painting at its 3:2, faction lands tinted in each faction's banner colour around its home, the homes' names, the base, this week's quests as pins at their territory's middle with the enemy's face, a won mark on a place won before, the hovered territory outlined with its name and biome. The dispatch walk (`MapWalk`): after the briefing's send-off, a token walks a dotted path from the base to the pin in 2.6 seconds (a click skips), then the Send choice goes. The painting is copied to `v5/public/img/map/world.jpg` (3072 x 2048, 2.4 MB, tracked art).

**Claude's choices** (engine and screens, not design):
- The base's cell is picked by a hash of the seed, not drawn from `s.rng` (the brief said s.rng): deterministic per seed as asked, and every other draw of every seed stays where it was (D-1122's origin did the same), so the only change a seed sees is the biome's on its goods.
- The biome is a goods factor beside the Output event, not an Effectiveness part: the page says "a multiplier on that building's yield", and the Output event (D-0406) set the rule that a goods factor never moves the building's work output (so Skill XP and the work figures are unchanged). Its "why" is a line of its own, after the work's parts.
- The make-until read (`goodsWeek`, research.ts) now applies the goods factor too; it had missed the Output event before, so a building at its target showed its yield without it.
- Regions are the map's thirds; the homes' compass spots all fall in their own third (tested).
- A home's name is its faction's `home` line from the roster; the map draws the faction's name over it.
- The walk is a token, not the unit sheets' walk frames (the brief's "else a dot/token"); it plays only on the web's Send, the text UI's send-off line is unchanged.
- The faction lands are a fixed radius around each home (`P.worldMap.landRadius`), the nearest home's; they do not move with standing yet.

**Placeholders** (for the final paper balance pass): `P.worldMap.landRadius` 3.5 (presentation only, no formula). `bonus` / `penalty` are point 451's ±10%; `baseEdge` 3 is the mock's.

**Not built:** the player picking the base spot (no character creator in v5, point 451); the homes' rooms and images; the event quests at the homes (the Events stage); faction lands shifting with standing; the room images taking the biome's look; the walk with the unit sheets' frames, and the return walk before the homecoming.

## Consequences

- Every seed's economy moves a little when its base sits on a biome touching an early gatherer: the WP golden was regenerated after checking each seed's first differing week (seed 4, Forest, unchanged; seed 1 Waterside week 1 done, wood +0.1; seeds 2, 5, 6 week 2 done, vegetables down, the Farm x0.9; seed 3 week 2 done, vegetables up, the Farm x1.1); no seed stuck.
- `test/base.test.ts`'s fixture settles its base on Plains: its tile sums read the bare formula (the biome's own test is `world-map.test.ts`).
- A new LOCATION (FT-040's 100 new places) needs `node scripts/port-locations.mjs` then `node scripts/port-worldmap.mjs`; the fix-ups give it a cell of its biome, and the page warns the grid has room for about 370 territories.
- `Location` now types the `biome` and `mapLook` fields locations.json already had.

## Sample for the designer

Seed 1 (`npm run -s cli -- new --seed 1`, `do skip`, `do b2`, `do as1b2`, `show map`): a Waterside base; the Work Yard's wood is x1.1.

```
Base: Waterside (Work Yard +10%, Hunter's Lodge −10% goods) · `show map`: this week's quests by region and biome
Work Yard (Gatherers) ●○○○ · work 1.2: base 1.2 × effectiveness 1.00 this week (0 last week)
  this week 🪵 1.3 · last week 🪵 0 · +1.2 Pell Crane (Laborer work) · ×1.10 goods: the base's biome, Waterside (Work Yard +10%) · 1 of 1 working

World map (a picture in the GUI; distance never matters). Base: Waterside (Work Yard +10%, Hunter's Lodge −10% goods), at the south (cell 19, 15).
  The base took the only cell of The primordial sea, which moved to a cell taken from The tide pools.
This week's quests:
  easy · Hunt in the serpent cove · The serpent cove (south-west, Waterside)
  easy · Escort through the frozen fjord · The frozen fjord (north, Tundra)
  easy · Hunt in the dig site · The dig site (centre, Desert)
Faction homes (event quests only, never on the board):
  Wolfkin Tribes: The hunting camps of the deep forest (north-west, Taiga) · "a ring of fur-hung lodges around a great bonfire among snowy pines"
  Northern Jarldom: A snow city in the northern mountains (north, Tundra) · "a Nordic longhouse town of dark timber and snowy roofs beside a frozen fjord"
  Elven Woods: The city in the great trees (north-east, Forest) · "a city of pale towers grown into giant trees"
  Western Kingdom: The royal castle (west, Hills) · "a European walled city with a stone castle on a hill"
  Dragon Throne: The vaults inside the mountain (centre, Volcanic) · "a fortress carved into a volcano, with lava falls"
  Eastern Empire: The imperial palace (east, Riverlands) · "a Japanese castle town with curved tiled roofs beside a wide river"
  Orc Horde: The war camp, always on the move (south-west, Savanna) · "a sprawling war camp of hide tents and spiked palisades"
  Southern Isles: The great harbour city of the tropics (south, Waterside) · "a tropical harbour town of white domes and stilt houses, boats in the bay"
  Catfolk Bazaar: The market at the desert oasis (south-east, Desert) · "a domed oasis city of sandstone and silk awnings"
Biomes: Plains no effect · Forest Hunter's Lodge +10%, Mine −10% · Jungle Farm +10%, Pasture −10% · ... · Volcanic Mine +10%, Farm −10%.
```

The other seeds' bases (golden): seed 2 Volcanic (Mine +10%, Farm −10%), 3 Riverlands, 7 Plains. On the web (seed 1, checked on 5199 with the AI off): the map shows 3 pins, 9 homes and the base's biome line; Send plays the walk, then the base opens; no console errors.
