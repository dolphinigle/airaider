# The build menu and each building's upgrade screen

The build menu asks "which building do you want to build?" as a tree from the centre, a sector a specialisation, and pays a building's Prestige and its build in one purchase; each building's upgrades sit on its own one-view board, opened from the menu (D-1192, D-1103 point 797).


> Status: spec, built (D-1192, which amends D-0307, D-0453 and D-0491; FT-056). It replaces the global Research screen (a rail of every building, a research map, a Ready strip, "I want more" chips and an upkeep drawer) that D-0491 drew here. Sections marked **(Claude's reading)** are choices where no ruling exists. Every number comes from the engine.

## Goal

The designer, verbatim (D-1103 point 778): "(2) research menu needs to be reworked completely, specifically the buildings should instead be shown in the build menu, i.e., choosing "which building you want to build?" and it should immediately cost both prestige and the building cost. the upgrades should be found in each individual buildings. best if can be gamified so each building isnt scrolling either, atm its way too scrolley". And (point 796): "(btw spawn agent to do the research rework, where building stuffs should pay both prestige and mat cost from build menu instaed of research screen) (and that individual research screen should be clikcable directly from the building menu) (and gamified into one screen etc)".

The earlier complaints still hold (D-0491): "game ui should be gamified, not a spreadsheet simulator like it is now"; "the research screen not telling what the things do"; "it should increase the PROJECTED prestige". So each screen answers at a glance: what can I build or buy now, what does it do to my fort in numbers, and what does it cost.

Rulings it follows: D-1192 (one purchase; upgrades on the building's own screen), D-0307 (a tree of buildings, each with its own tree; Prestige is held, never spent, and Disable frees it), D-0491 (roleplaying step names, no "Tier", gamey wording), D-0492 (one key number per building, a gauge with a before and after), D-0317 (the base grid is show only: a plot changes no number), D-1157 (Buy & build when short only of stall goods), ui-language.md section 11 (gamified, one view, facts as chips).

## Games we learned from

- **Civilization VI and VII:** one node template for every node, a hollow "after" segment on a gauge, a small tree per building rather than one huge web.
- **Old World, Slay the Spire's shop:** choices as a hand of cards with the effect and the price on the face; a price turns red when you are short.
- **Loop Hero, Anno 1800:** a building is a named, redrawn chain of steps; the step's picture is the reward.
- **RimWorld research tab:** pick a node to fill a panel (what it does, what it needs, what it costs), and a Buy that lists its reasons in words when it can't.
- **Kingdom Rush upgrades:** every column the same shape; locked nodes show their gate.
- **Vampire Survivors PowerUps, Factorio infinite techs:** an endless level as one coin with a level number.
- **Timberborn, Frostpunk:** you unlock a thing where you build it; a locked node still shows its effect.
- **Songs of Syx, Stronghold:** an effect shown in your own numbers ("12 -> 15"), a "why" list for the key number.

## The build menu (the Base screen's + plot): a tree from the centre

A wide window titled "Which building do you want to build?", fitting one view (D-1103 point 797: "the build menu for offering building should be a tree ish, eg kitchen locked behind farm, etc."; "best if gamified too, eg it stars in center and spread out"; "each area with tis own specializtion, e.g., "thralls", "rpestige", etc"):

- **The hub** in the middle is the company, with its count of buildings standing.
- **Six sectors** spread out from it, each one specialisation with its own name (drawn large on the tree), icon and colour: 🙂 Morale (the Dormitory and the six need buildings), 🌾 Farmland (the Farm's crops, food, cloth and remedies), ⚒️ Industry (the Work Yard's wood, stone, metal and tools), ◆ Prestige (the Library's fan and the Warehouse), 🗺️ Quests (the War Room, the Inn, the Reliquary, the Contracts Office and what follows them), ⛓️ Thralls (the Prison and the captive buildings). **In v6, seven (D-1103 point 2792):** Quests is the Map Room, the Contracts Office and the Arsenal; Others the Market, the Envoy's Office, the Inn, the Training Hall, the Relic Room and the Warehouse; and no build costs Prestige, its upgrades do (point 2793; mock E-0685). The Market and every Prestige building are open from the start (the Reading Room opens nothing), the Warehouse follows the Relic Room, the Contracts Office the Map Room (point 2798); the Studio is in Industry after the Work Yard, the Obedience Classroom follows the Captive Market, and all Prestige but the Gate is one group (point 2802); a vivid woodcut groups each family (point 2799). **(Claude's reading)** These are the research lanes named for what they are for, the Production lane split by its two roots, so a child never leaves its parent's sector.
- **A node a building**, behind the building it needs (its research parent: the Kitchen behind the Farm) and joined to it by a line in its sector's colour (dashed while locked); the roots sit nearest the hub, their children further out. Its look says its state: built (full colour, its ▲N buys ready), can build now (a glowing ring and 🔨), short (a red coin), behind its parent (grey, dashed, 🔒). The tip names it, what it is for and its gate.
- **Pressing a node selects it;** the bar under the tree carries its facts in the open: its picture, name, sector and "after the Farm", what it is for (one chip and its line, the materials of what it makes), and its **one price** (the Prestige its research holds plus its build's goods and gold) on the Build button, or the chips red where short with what it lacks; short only of goods the stall sells, "🛒 Buy & build +N g" (D-1157); and "Its upgrades" / "What it becomes", its own screen (below), its board greyed with Build first while unbuilt.
- **Build asks for a plot** (D-0317 show only); then the building stands and the Base tile plays its construction (FT-057).
- The layout places each sector's wedge by its leaves, a parent at the middle of its children, and moves nodes apart until none lies over another or over a sector's name, at the board's real size (nodes shrink a little in a 1024 x 768 window). A phone lists the sectors instead.

## A building's own screen (one board, one view)

Opened from the build menu, the building's card (🌳 Upgrades), a Base tile's ▲N, the Dormitory's and Prison's grids and the Morale and Terror screens' need drawers. Top to bottom:

1. **The head:** the building's name, the Prestige free, the ◆ held here (its drawer holds Switch off and on, D-0307's Disable), and ⋯ to its card.
2. **The hero:** the picture at its current step, the step's name and four pips (never "Tier"), the role line, who works it ("Server: Cooking" with who-can icons), the Dormitory's and Prison's limits, and the **one key number** on a gauge (D-0492: a need a merc, goods a week, the ◆ it holds, rooms or cells, a Quests building's own unit), with the picked buy's after as a hollow ghost and "<step>: full" under it.
3. **The board: four step columns.** Each column's head is that step's picture (grey until owned) with its name, its gain chip ("+10%") and its price, or its gate ("after Long Tables"). Under it, the extras that step opens, as compact tiles: the thing's icon or the good's picture, its roleplaying name, one gain chip ("+12.4", "+1"), and one state mark. An unbuilt building's first column head is **Build** at its one price.
4. **The gold levels:** coins under the columns (the good's picture, "Lv N" and "+10%"; a non-production building's one named coin). A production building also holds its own Auto tiles and Auto tiles II here (D-1103 point 1224).
5. **The picked node's bar:** what it is (icon, name, where it sits, its state, the flavour line), what it does (its effect line from data, the materials of a good it opens, and the engine's before and after: the key number's gauge, the goods, the work, Morale a merc, mercs reaching their next level, ◆ held "counts at End week", ◆ free), and what it needs (the step before it, its gate, "no meat yet" with where the good comes from) with the button: the verb and its price ("Build ◆1 🪙16 🪵0.8", "Buy ◆3 🪙125 …"), or its reasons one a line in red ("Need 1 more ◆ free", "Need 0.8 more wood"), plus Buy & build or Buy & upgrade when only stall goods are short.

The board opens with the first buy that can be made now picked (Build on an unbuilt building). After a buy the node flips, the next buy is picked, and a named step or a new building plays a short reveal card ("Your Mess Hall is now a Long Tables!"). It fits the game's window (1280 x 900) for every building, the largest tree (the Tailor's 37 nodes) included; a 1024 x 768 window may still scroll a little on the larger boards (the prototype may, ui-language.md section 11 rule 8). On a phone the columns pair up and the bar becomes a bottom sheet.

**(Claude's reading)** Build pressed on a building's own screen places it on the next free plot, as the text UI always does; the build menu's Build asks for a plot.

### States

Every state is a mark plus an outline plus a colour, the same on every board, readable in greyscale, and matched in the text UI:

| State | Look | Text UI |
|---|---|---|
| Owned | warm gold fill, ✓ | `[v]` |
| Can buy now | green outline and glow, ▲ | `[^]` |
| Short | plain outline, a red-ringed coin mark; its price chips red where short | `[$]` |
| Locked | grey dashed tile, 🔒, the gate in words | `[#]` |
| Repeatable (gold level) | a coin with "Lv N" | `[oo LvN]` |
| Switched off | hatched, ⏸ | `[~]` |
| No source yet (a note) | an amber "!" | `! you make 0 meat` |

## Wording rules

1. Never show "Tier", "T1" to "T4", or "runs at T1". A step is its roleplaying name and picture; its place in the row of columns is its order.
2. Every node has a name plus one effect line made from data, always with a number in the building's own unit, and it says which half of work it raises (D-0503): "+2 base Food a merc", "+10% Food effectiveness", "+1 place (2 -> 3)".
3. Costs are icon chips in real units: "◆2 🪙60 🪵1.5". A gold-only price has no ◆ chip.
4. Prestige is held, never spent: "◆ held", "◆ free", "Switch off".
5. A gate names a thing the player knows: "after Long Tables", "after the Kitchen", "build a Prestige building first (the Library)".
6. Buttons are a verb plus the price: "Build ◆1 🪙16 🪵0.8", "Buy ◆3 🪙125 🪵1.5".
7. Lane names with icons, the same on the menu and in the text UI: Morale, Captives, Production, Prestige, Quests.
8. A flavour line is one sentence, in italics, and carries no fact.

## Engine (read helpers; no number of their own)

- `buildable(s)`: the buildings not built whose research parents stand or that the start researched; `buildPrice(s, b)`: the build's goods and gold plus, until researched, its research's Prestige; `buildGate(s, b)`: why it can't be built before its price. The one `build` command pays both and holds the Prestige in the building's entry (base/actions.ts). The `research` command builds nothing now (Auto tiles is each building's own `autoTiles` buy, D-1103 point 1224).
- `buildMenu(s)`: the six sectors (`SECTORS`, `sectorOf`), each building's card in tree order (`after` the building it needs, its `depth`, its one price, its build choice, its gate or reasons, its door). `buildBuy(s, b)`: the Build node's state, chips, choice and reasons (week/research.ts).
- `buildingTree(s, b)`: one building's board in rows (Build, each named step with its extras, the gold row), every node with its name, effect line, state, chips, choice id and gate; for a building not built too.
- `previewBuy(s, node)`: the state stepped by the node's command on its building's own screen, the End-week projection read before and after (the UI does no maths).
- `upkeep(s)`: the Prestige entries newest first with their switches; each building's screen shows its own.

## Choice ids (both UIs)

- Base screen: `bd<n>` builds (its ledger place), `bd<n>buy` Buy & build, `rs<n>` opens a building's own screen (its research-tree place), built or not.
- A building's own screen: `bd<n>` (unbuilt), `ru<n>n<k>` its tree's buys, `bo<n>g<k>` a good's gold level, `gb<n>` a building's gold level, `at1` / `at2` its Auto tiles and Auto tiles II (production), `dis<k>` / `en<k>` its Prestige switches, `card` its card.
- A building card, the Dormitory's and the Prison's grids: `research` opens its own screen.

## Text UI

The Base screen prints the same tree: each sector, then each building indented under the one it needs (built ones with their ▲N; one to build with its one price, what it is for and its ids, or what it lacks; one behind its parent with its gate), every one with its door:

```
BUILD MENU, a tree from the centre (one purchase pays its ◆ and its build · do <bd id> builds · do <rs id> opens a building's upgrades, built or not)
  🙂 MORALE
    [v] Dormitory [rs1]
      └ [v] Mess Hall ▲5 [rs2]
  🌾 FARMLAND
    [v] Farm [rs16]
      └ [$] Kitchen ◆1 · 🪙 16 · 🪵 wood 0.8 (have 0) (Makes gruel · Cook: Cooking · gruel from grain + water or vegetables + water) · Need 0.8 more wood · or Buy 0.8 wood (12 g) and build Kitchen [bd19buy] [rs18]
  ⚒️ INDUSTRY
    [v] Work Yard [rs26]
      └ [#] Shrine · after the Work Yard [rs20]
      └ [$] Mine ◆1 · 🪙 16 · 🪵 wood 0.8 (have 0) (Makes stone · Miner: Mining) · … [bd13buy] [rs31]
        └ [#] Smithy · after the Mine [rs28]
          └ [#] Laboratory · after the Smithy [rs29]
```

`show research <building>` opens that building's own screen (`do rs<n>` from the Base screen, `do research` from its card); its lines follow the board: the head, "STEP 1 … STEP 4" each with its extras, "GOLD LEVELS", "PRESTIGE HELD HERE" with `[dis<k>] switch off`, then `show research look <id>` for one node in full (the bar's lines: name and place, flavour, effect, "After: …" from the engine, Needs, Costs, `Build: do bd<n>` / `Buy: do ru…n…` or the reasons, `Or: … do …buy`). Its numbered list keeps only the choices it does not print inline.

## Open questions

1. **Build from a building's own screen** places on the next free plot (Claude's reading). Should it hand over to the Base's plot pick instead?
2. **Gold that buys Prestige** (from D-0491): a Prestige building's gold levels stay capped at 5 a named step.
