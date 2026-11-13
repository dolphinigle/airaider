---
id: D-0551
title: Production tiles: how the engine builds D-0549 (one plan in buildingWp, ticks removed, toggles on the workers' work, Auto planner, bot habits)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0549 (accepted) gives production buildings paid tiles that the workers' WP fills. The builder had to place the rule in the engine
and pick the details D-0549 leaves open. Implementation choices only; the design is D-0549's.

## Decision

1. **One plan, inside buildingWp.** `engine/base/tiles.ts planTiles` is the only tile logic. `buildingWp` runs it for every gatherer
   and workshop (after the Effectiveness sum, before Base), so Base WP = the work the tiles took, and returns it as `Wp.tiles`.
   `runHomeWork` applies that plan (`applyTiles`), the projection stores it, `tileView` (week/views.ts) reads the projection's plan for
   both UIs, and the auto-player reads `weekTiles` / `autoPaint`. The old `produce` (lowest stock first) is gone.
2. **Yield.** A tile's units = its share × E × Prestige efficiency × the week's Output event (D-0406: goods only, never WP) / the good's
   unit work (D-0302) × its boost. Inputs: one unit of each input of the first recipe whose inputs are all in stock, a unit made; a tile
   that cannot start any recipe is skipped; one recipe a tile. A good with no make-until target is never "at target".
3. **States.** worked, part (the work ran out, or an input did: `needs`), target (stopped at its target part way), idle (no work left),
   skip (winter / target / input / locked: a painted good whose yield upgrade went dark), empty. A skipped or empty tile costs nothing.
4. **The production checklist (`ticks`, the `tick` command) is removed** in favour of `tiles` (D-0549 supersedes D-0461's tick split in
   Manual). Buying a yield paints nothing (the player paints). Setting a target no longer ticks a good. The make-until targets (D-0324) stay.
5. **Starting tiles** (P.base.tile.start, 3) are painted with the building's starting goods in turn (a building with none, the Smithy,
   starts empty). A bought tile copies the last painted tile's good. `paint` is outside choices (any tile, any good, plan phase only,
   refused in Auto); `buyTile` is the listed `tb` choice on the building card only.
6. **Toggles stay on the workers' work** (raw), drawn before the plan as before; a toggle still draws its inputs when the tiles cap the
   work (as it already did when every good sat at its target). Kept: the smallest change.
7. **"No tile" part.** When the tiles cap the work, the WP parts list a negative base line "No tile" (the work no tile could take), so the
   sum still reads base = workers − unused.
8. **Worker slot price** compounds: × `P.base.slotCopyGrowth` (1.5) a copy, replacing the linear `slotCopyStep` (the room and cell
   copies keep their linear step: D-0549 names worker slots and tiles only).
9. **Auto planner** (`autoPaint`): today's lowest-stock-first rule a tile at a time: each tile the work reaches gets the good lowest in
   stock (counting the tiles before it), among goods below their target that can work now; tiles past the work keep their paint.
10. **Auto-player.** Paints with the same `autoPaint`, given its wanted goods (the old `wantedTicks` set), on the tiles the work reaches;
    buys a tile (`tileAct`) when 0.5 WP or more goes unused this week and one more tile would take work, keeping the gold reserve and the
    ration base's gold. The habit "a building whose every good is at what is enough idles its hands" (a target rule, not a tile rule) is
    kept: no habit in the bot avoided staffing a hand for want of tiles (tiles are new), so nothing there needed dropping.

11. **Auto tiles node** (slice 2): `s.base.autoTiles`, bought as the Research choice `rsauto` (`{ t: 'research', building: 'Auto tiles' }`),
    gold only (P.base.tile.autoGold), no Prestige entry, open once any gatherer or workshop stands at tier 2 (and the Library, as all
    Research). It sits in the Production lane beside the relic slots' node in the Prestige lane (`globalNodes`). The switch is the
    listed `ta` choice (`tileMode`); on Auto, `buildingWp` paints with `autoPaint` before the plan and the week writes that paint onto
    the tiles. The bot buys the node when its gold is past the reserve and the ration base's, then switches every building to Auto.
12. **Boosts** (slice 3): each copy is a Prestige entry of a new kind `boost` (node `boost:<good>#<copy>`, so it dims newest first and has
    Disable/Enable like any entry, and adds no upkeep Prestige as an upgrade would). A good's boost Effectiveness = pct × Σ its copies'
    entry efficiencies, added to the building's Effectiveness (× Prestige efficiency × the Output event) for that good's tiles only.
    `boostView`'s gain reads last week's stored tile plan: the units on tiles the work bound (worked, or part-worked with the work run
    out) grow by pct / (E + the good's boosts); a tile its target or an input stopped gains none. `madePlain`/`madeMore` are gone.
    The bot buys a boost only with Prestige to spare (free less the top goal's and its margin) and within its payback habit (30 weeks):
    at 400 g a copy it buys late, if at all; the balancer tunes it.

13. **UI notes from the designer (2026-11-13, relayed by the coordinator), built:**
    - Goods icons (verbatim): "the same icons should be used as the goods icon too. In particular, i think you want to create the ICONS
      with transparent backgrounds. THEN, you can manuallya dd the bakcgrounds when neeeded and not have when not needed." So one
      transparent 256 px PNG a good (`v5/public/img/goods/<good>.png`, spaces as hyphens, plus `empty.png`) is the goods icon wherever
      the GUI draws one (`GoodIcon`: the rail, the stock list, chips, the report, contracts, reward, board drops, toasts, the needs tab,
      the building card); tooltips and the text UI keep the emoji. On a tile it is the corner chip on a per-good ground (`goodBg`, a
      light hue from the good's name), and for a building with no top view the tile's art (the icon centred on that ground). The old
      Farm and Kitchen icon jpgs are gone; their top views stay.
    - Tile card (verbatim): "the "no hands" one should probably use the same as the partial greyed out thing. with the icons the previous
      visibility issue hould be gone. the top right "zzz" or "warning" thing should be larger too its too small not visible". So a
      no-hands tile gets the part-worked tile's grey shade over its whole face (neutral border and caption); at target, winter and needs-X
      tiles keep their colour; the status badge is about a third of the tile, white on a dark ring.
    - Building card (verbatim): "remove that dot beside farm then." The step pips (and their hover strip of step pictures) beside the
      building's name are removed, with no replacement; the crop cards' tile-state pips stay.

## Consequences

- The `tick` command, `BuildingState.ticks`, `produce` and `slotCopyStep` are gone; `BuildingState.tiles` (and `auto`) are new; saves
  from before do not load correctly (D-0498: no save compatibility).
- Tests: test/tiles.test.ts covers the plan, prices, paint and buyTile; base/views/boosts tests now paint tiles.
