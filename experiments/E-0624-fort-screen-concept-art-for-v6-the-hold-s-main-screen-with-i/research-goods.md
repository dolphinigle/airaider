# How colony and management games show many goods on the main screen

Survey for the fort screen (about 120 goods in 17 building-named groups). Web research, 2026-12-23.

**How sure each claim is.** Each claim is marked with one of these:
- **[src]**: a cited page states it.
- **[code]**: read from RimWorld's decompiled source (the josh-m/RW-Decompile mirror, an older 1.0-era build; layout constants have been stable since, but treat the exact pixel numbers as approximate for 1.5/1.6).
- **[mem]**: my own knowledge of the game, which I could not confirm from a source in this pass. Check it in-game or in a screenshot before relying on it.
- **[est]**: my estimate of screen coverage, at 1920×1080 with UI scale 1.

Several wikis (Klei forums, hoodedhorse wiki, steamdb, polymorph wiki, DF wiki) blocked or rate-limited fetching, so some games are thinner than I wanted.

---

## 0. The designer's point: how much of the screen is "playable"

The designer noted: "most of the games have the vast majority of screen as the 'playable' screen."

Across every game below, the **default view gives the map about 85-95% of a 16:9 screen**. Goods take one of two shapes:
- **(a)** a narrow transparent column of icon+number with no panel behind it (RimWorld), or
- **(b)** one thin strip along the top edge (Timberborn, Farthest Frontier, Frostpunk, Anno, Manor Lords).

**No game surveyed keeps a full, framed goods list open over the map by default.** The full list always lives in one of three places:
- a **separate screen opened on demand** (ONI "See All", Farthest Frontier R, Dwarf Fortress k, Factorio P, Anno statistics, the Against the Storm warehouse/recipes), or
- **collapsed groups that you expand** (RimWorld categorized mode, Timberborn's group chips), or
- **a small user-picked watch list** (ONI pins, Against the Storm "Tracked Goods", Clanfolk bookmarks, RimWorld mod pins).

| Game | Default goods display | Est. share of a 16:9 screen | Background | Full list |
|---|---|---|---|---|
| RimWorld | top-left column, icon + number | 110-124 px wide (~6% of width); height grows with item count, cap ~873 px; ~2-5% of area | **none** (transparent, numbers drawn straight on the map) | same column, scrolls; categorized mode collapses it |
| RimWorld total HUD | readout + 35 px bottom bar + colonist bar + bottom-right clock/toggles | ~10% of area [est]; map ~90% | mostly transparent; only the bottom bar is solid | n/a |
| Oxygen Not Included | right-side pinned list under the diagnostics | ~12-15% of width, height = pinned rows [est] | light panel | "See All" full Resources screen (modal) |
| Timberborn | top-bar group counters (Materials, Ingredients, Food, Water, Science) | one strip, ~4-5% of height [est] | small chips | expand a group in place; hover for details |
| Against the Storm | top HUD goods categories + a "Tracked Goods" category | one strip [est] | HUD frame | warehouse building panel (list/grid view), Recipes summary panel |
| Farthest Frontier | right part of the top bar: 7 building resources | one strip, ~4% of height [est] | bar | Town Center "Resources in Storage" tab (hotkey R) |
| Frostpunk 1/2 | top bar, a handful of resources | one strip, ~5% of height [est] | bar | none needed (few resources); FP2 shows a demand bar under each icon |
| Anno 1800 | top-left strip: money, population, influence, workforce | one strip [est] | bar | Statistics screen (production/consumption per island) |
| Manor Lords | top panel: barrel icon (months of food and firewood) | tiny [est] | panel | building panels (storehouse, granary, trading post); Tab overlay on the map |
| Dwarf Fortress (Steam) | nothing on the main view | 0% | n/a | Stocks screen (k), left category list + right item list |
| Factorio | nothing for stock (the inventory is the player's) | 0% | n/a | Production statistics window (P) with graphs |

---

## 1. RimWorld (in depth)

### 1.1 Resource Readout (top-left)

**What it is.** The RimWorld wiki calls it "a transparent list of each resource and its quantity in stockpiles". It covers silver, food, clothing, weapons, metals and so on. [src: https://rimworldwiki.com/wiki/User_interface]

**What it counts.**
- Only items **in stockpiles** (and other storage) **on the current map**.
- It leaves out items worn or held by colonists, and resources not in a stockpile, such as loose items on the ground or items in caravans. [src: User_interface]
- Counting goes through `Find.CurrentMap.resourceCounter` [code].

**Which items show.**
- Simple mode shows a row only if `Value > 0 || thingDef.resourceReadoutAlwaysShow`. So **only goods you have show**, apart from a few flagged always-show defs. [code: https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/ResourceReadout.cs]
- In categorized mode, a category with count 0 returns early and is not drawn. Empty items are skipped the same way. [code: https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/Listing_ResourceReadout.cs]
- So the list **grows as the colony grows**. A new colony shows a handful of rows; a late colony shows dozens to 100+.

**Placement and size** [code]:
- Simple mode: `Rect(7, 7, 110, …)`, so a column **110 px wide** at the very top-left.
- Categorized mode: `Rect(2, 7, 124, …)`, **124 px wide**.
- Maximum height: `screenHeight − 7 − 200`. It stops 200 px above the bottom, clear of the bottom bar and the alerts. At 1080p that is ~873 px.
- Row height is **24 px**.

**What a row shows** [code]:
- **Simple mode:** a 27×27 thing icon, then the **number only**. **No name is printed**: the icon identifies the good. Hovering the icon gives a tooltip with "Label: description". No change/trend figure, no colour coding.
- **Categorized mode:**
  - Root categories (`resourceReadoutRoot`, e.g. Foodstuffs, Manufactured, Raw resources, Items) are drawn as a tree with open/close triangles.
  - Each category row: a dark background box **80 px wide**, a 28×28 category icon, the category's **total count**, a mouse-over highlight, and the category name in a tooltip.
  - Children are indented (`nestIndentWidth = 7`, plus 18 px per level) and show icon + count.
- So even the tree is **icons + numbers; names live in tooltips**.

**Background.** Simple mode has **no panel at all**: icons and white numbers are drawn straight over the map. Categorized mode adds only the 80 px dark boxes behind category rows. This is why it eats so little playable space.

**Scrolling and performance** [code]:
- When content is taller than the cap, it becomes a scroll view (mouse wheel over the column).
- Only rows inside the visible window are drawn (culling).
- The Toggleable Readouts mod claims its rewrite renders ~45% faster than vanilla, so the vanilla readout was a known performance cost on big lists. [src: https://top-mods.com/mods/rimworld/other/9229-toggleable-readouts.html]

**The toggle.**
- The categorized-mode toggle is one of the small grey icons at the bottom-right, next to the zones, beauty, roof, home-area and colonist-bar toggles. [src: User_interface]
- Players often don't realise it is vanilla. Commenters on Toggleable Readouts point out that categorized view is vanilla, not the mod. [src: Steam workshop comments via search, https://steamcommunity.com/sharedfiles/filedetails/comments/2661792499]
- Default open/closed state is kept per category node in the tree [code: `node.IsOpen(openMask)`].

**Shortages.** Vanilla has **no shortage signal in the readout**. Shortages surface elsewhere, through the alert stack on the right edge (e.g. "Low food" [mem]). There is no per-item threshold in vanilla. The popular **Resource Alert** mod fills this gap:
- Click an icon in the readout and type a minimum. When the stock falls below it, you get an on-screen alert.
- Later versions added default thresholds for new colonies, multi-map tracking, and a window that edits all thresholds in one place. Older versions required categorized mode.
- [src: https://catalogue.smods.ru/archives/367215]

**Complaints.** Players say it is **too long and takes space**. From a 2021 Steam thread:
- "the resource display takes up too much screen space"
- "so large that it wont fit"
- users want to **hide specific items** and **favorite (pin)** resources "without opening the category groups".
- One user wanted mixed behaviour: stone grouped as one total, but silver and gold always visible individually.
- [src: https://steamcommunity.com/app/294100/discussions/0/3040481180153070780/]

**Mods players use** (together, they tell you what vanilla lacks):
- **Dub's Mint Menus**: added **Ctrl+click to pin** a resource (2020) and a button to **turn the readout off entirely**. [src: DMM changelog via search, https://steamcommunity.com/sharedfiles/filedetails/changelog/1446523594]
- **Toggleable Readouts** (Owlchemist; "Continued" by FerrisCG for 1.5/1.6):
  - **right-click any item or category to hide it** from the readout;
  - its **own pinning system**;
  - the faster renderer mentioned above.
  - [src: https://top-mods.com/mods/rimworld/other/9229-toggleable-readouts.html]
- **Readouts+** (Garwel):
  - **clicking a resource label cycles the camera through the stacks of that item**;
  - double-click selects all of that item across stockpiles;
  - double-click collapses all open categories.
  - [src: search summary of https://steamcommunity.com/sharedfiles/filedetails/changelog/1911734422]
- **No Resource Readout**: removes it, with Ctrl+R to toggle. [src: https://catalogue.smods.ru/archives/354102]
- **Resource Alert**: per-item thresholds (above).

The pattern players add by mod is **"hide what I don't care about, pin what I do, alert me when low, click to find it in the world."**

### 1.2 Bottom main-tab bar

**Layout** [code: https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/MainButtonsRoot.cs]:
- A **single strip 35 px tall across the full screen width** at the very bottom: `Rect(x, screenHeight−35, w, 35)`.
- The width is **divided equally among the visible buttons**; the last button absorbs the leftover pixels.
- A hidden button (e.g. Ideology without the DLC) is skipped, and the others re-space.
- The bar is solid. It is the only opaque full-width HUD element: ~3.2% of screen height at 1080p.

**Tabs in order**, from the wiki: [src: https://rimworldwiki.com/wiki/Menus]

| Tab | What it opens | Key |
|---|---|---|
| Architect | Build menu: categories on the left, then blueprints; zones; orders | F1 |
| Work | Colonist × work-type priority grid | F2 |
| Schedule (formerly Restrict) | 24-hour schedule per colonist, plus allowed areas | F3 |
| Assign | Policies: outfit, food, drugs, medicine, reading, hostility response | F4 |
| Animals | Tamed animals: master, area, slaughter | F5 |
| Wildlife | Wild animals: hunt/tame | F6 |
| Research | Tech tree | F7 |
| Quests | Active, available and past quests | F8 |
| World | World map | unbound by default |
| Ideoligion | DLC | unbound by default |
| Factions | Factions and relations | unbound by default |
| History | Graphs (wealth, population, mood, last 30/100/300 days, with event dots along the top), Messages (last 200, pinnable), Statistics | unbound by default |
| Menu | Save, load, options, quit | Esc |

**How the tabs open.**
- Most open as a **window docked just above the bar**: a panel that rises from the bottom edge and leaves the map visible above it. [mem]
- Architect opens as a narrow column on the left above its button.
- World switches the view.

**Point for us.** The bottom bar is how RimWorld puts **a dozen management screens one click away, at a cost of only 35 px**. Each tab is a plain text label in a full-width bar, not an icon grid.

### 1.3 Colonist bar (top centre)

[code: ColonistBar.cs, ColonistBarDrawLocsFinder.cs]
- Portraits are **48×48** at scale 1, with 24 px gaps and 25 px between groups (maps or caravans).
- Margin from the top is 21 px. Maximum width is `screenWidth − 520` (it keeps 260 px clear on each side for the readout and the clock).
- It is centred and has **no background panel**.
- With many colonists, the scale shrinks by ×0.95 per step until everything fits: 1 row above scale 0.58, 2 rows above 0.42, otherwise 3 rows.
- Left-click jumps to the colonist; right-click goes to the world map. It can be hidden with a bottom-right toggle. [src: User_interface]
- Mood and mental-state status icons sit on the portrait. [src: User_interface]

### 1.4 What else RimWorld puts on screen [mem/src]

- **Bottom-right:** date, time and season; weather; temperature; speed controls; the row of toggles.
- **Right edge:** the alert stack (e.g. "Need meal source", "Low food", "Colonist idle"), plus letters that drop in from the right.
- This is where **shortages actually surface**, rather than in the goods readout.

---

## 2. Oxygen Not Included

**Main screen.**
- The pinned Resources panel sits on the **right side**, under the Colony Diagnostics panel. The **"See All"** link is the lowest item in that menu. [src: https://steamcommunity.com/app/457140/discussions/0/3191361912817400744/]
- Top-left holds the cycle clock and colony vitals (duplicants, stress, sickness, food) [src: https://www.gamepressure.com/oxygen-not-included/main-screen/z39cfa]. The management tabs sit along the top.

**History.**
- The panel was redesigned in update **FA-471618 (July 2021)**: "New Resources panel highlights new resources and allows pinning only the resources you care about".
- In the same update, "Resources Panel no longer updates when collapsed, preventing large performance spikes", so **the panel can be collapsed**.
- [src: https://oxygennotincluded.wiki.gg/wiki/Versions/FA-471618]
- Follow-ups:
  - r1610 added a "Clear all pinned resources" button to the panel header;
  - r1611 tightened the spacing;
  - Frosty Planet (2024) added a button on a selected material's details screen that "quick-opens that resource in the Resources menu".
  - [src: search summary of the Klei patch notes]

**Rows.**
- **Pinned** rows: icon, name, amount.
- Resources you acquire for the first time appear in the panel marked **NEW** until cleared. There is a "clear new" button.
- **Clicking a pinned resource moves the camera to it** (cycling through instances).
- [src: the Steam thread above; Klei bug report "Resource Tab Visual Bug" r31175, summarised via search]
- The count is everything duplicants can reach: storage, floor and buildings. It sometimes miscounts things behind locked doors. [src: Steam thread above]

**Full list: the Resources screen ("See All").**
- A modal screen with a **search box at the top-left** and goods grouped by category.
- You pin or unpin with a checkbox per row. [src: Steam thread above; r31175 summary: "you must manually uncheck each pin checkbox"]
- [mem] Rows also show available/total amounts and a small per-resource trend line over recent cycles. I could not confirm the trend graph from a source: the **ONI_resource_graphs** mod exists to "add graphs for resources" [src: https://github.com/craZAX42/ONI_resource_graphs], which suggests vanilla graphs are limited.

**Complaints.**
- A 2021 forum thread, "I miss the old resources menu", says the new panel is bulky and that you now need "+ see all" to check **category totals**. The old panel showed collapsible categories with totals. [src: search summary of https://forums.kleientertainment.com/forums/topic/131437-i-miss-the-old-resources-menu/]
- The NEW items clutter the panel. The **Favorite Resources** mod exists to show only favourites ("No NEW resources spam"); users asked it for a scroll container because many pins "stretch out of the window". [src: https://steamcommunity.com/sharedfiles/filedetails/comments/1872111766]
- Typing in the resources search briefly froze the game. [src: search summary]

**Lesson.** Pins plus a full ledger works, but **losing the group totals from the main view was the top complaint.**

---

## 3. Other games

### Timberborn (closest fit to our "groups" problem)

**Top bar, left to right:** Science, Materials, Ingredients (inedible), Food (edible), Water, Badwater. Each is **one icon + one total**. [src: https://timberborn.wiki.gg/wiki/User_Interface/Main_Screen]

**Groups expand.**
- Materials, Ingredients and Food each have an **Expand** control that drops the individual goods down under the bar.
- **Hover gives details:** amount in storage, production and collection outputs, unused inputs, needs met (green), and which storage buildings hold it.
- Input counts are excluded from totals.
- [src: same page]

**Goods you have 0 of are not shown** in the top lists. A player suggestion complains about exactly this. [src: search summary of the Timberborn featureupvote board]

**Other HUD.** A bottom toolbar of tool groups, with submenus rising above it. Right side: object detail and alerts with counts. [src: same page]

**Full list and history.** Players ask for statistics and graphs (featureupvote "Statistics - Production, Consumption... with Graphs and food stock estimates"). The **Goods Statistics** mod adds them, which suggests vanilla history is thin. [src: https://timberborn.featureupvote.com/suggestions/204152/comment/311305; https://catalogue.smods.ru/archives/393153]

**Screen use [est].** One thin strip of ~6 chips at the top-left. The expanded group drops down only while open.

### Against the Storm

**Top HUD.**
- Goods are shown by **category**; goods appear there **only after you first acquire them**.
- You can **"Track"** any good, by a checkbox in the warehouse List view or by clicking its icon in Grid view. Tracked goods form their own **"Tracked Goods" category in the top HUD**.
- [src: developer answer, https://steamcommunity.com/app/1336490/discussions/0/3875969300098235070]
- [mem] Hovering a category drops down its goods with counts.

**Full list.**
- Clicking any warehouse shows all goods (except those sitting inside production buildings) in **List or Grid view**. [src: same thread]
- The **Recipe Summary panel** has a top-right button and 7 categories: All, Food, Building Materials, Consumable Items, Crafting Resources, Trade Goods, Fuel & Exploration. Per good it shows the producing buildings, recipe stars, a "Related Goods" section and **global production limits**, plus a "build" shortcut. [src: https://eremitegames.com/?p=236052]

**Complaints and mods.**
- Requests for "view all resources at top of UI", "ability to pin item counts" and "graphs with resources amount" (feedback.eremitegames.com board; fetch blocked, titles seen in search).
- The **Stock Alert** mod adds a small HUD in a bottom corner. It lists only goods with a production limit set, as current/max, shows red when below the limit and unproducible, and puts **new shortages at the top**. [src: https://thunderstore.io/c/against-the-storm/p/MSTFON/StockAlert/v/1.2.5/]

### Farthest Frontier

**Top bar.**
- Left: the people's health, housing, happiness and **food stocks**, plus Annual Report and Event Log.
- Middle: season and weather.
- Right: **seven key building resources**: Logs, Firewood, Planks, Stone, Clay, Bricks, Gold.
- [src: https://www.farthestfrontier.com/about/basics]

**Full list.** The bottom HUD's **"Resources in Storage" button (hotkey R)** opens the Town Center's resources tab, "a complete summary of all resources stored within your town". [src: same page]

**Complaints and mods.** Mods add Sand, Glass, Coal or Iron to the top bar, or move firewood next to food, so players want a **slightly customisable** key strip. [src: search summary, nexusmods farthestfrontier mod 95; "Top Bar Tooltips" mod catalogue.smods.ru/archives/405221]

### Frostpunk (1 and 2)

**Frostpunk 1.**
- The top bar is centred on the temperature dial: **coal, wood, steel** on its left, **food** on its right, plus steam cores.
- Only about 6 resources, so there is no full list. [src: https://www.pcgamer.com/frostpunk-guide/ via search]
- [mem] Hovering a resource shows production/consumption per day, and the bar warns when a resource is running out.

**Frostpunk 2.**
- All resources, needs and currencies are at the very top.
- **A small bar under each icon shows demand.** When supply falls short and storage is empty, part of the bar turns **red**. Surplus shows **gold** and is stored.
- [src: https://www.gamepressure.com/frostpunk-2/economy/z5115e9]
- This is the cleanest "**shortage is visible without reading numbers**" signal in the survey.

### Anno 1800

**Top strip.** Balance and income, population, influence, workforce at the top-left; time controls in the centre; maps and notifications on the right. [src: https://www.ludo.guide/guide/anno-1800/getting-started/game-interface-hud]

**Bottom bar.** Build, trade routes, diplomacy, quests, **statistics**, options. Minimap at the bottom-right. [src: same]

**Goods.**
- No goods list on the main screen. [mem] Building materials appear when you build, and a selected warehouse or harbour shows the island's stock as an icon grid.
- **Statistics screen** (patch 6.0, Dec 2019):
  - production/consumption balance per good, per island or group of islands (Ctrl to multi-select);
  - an item overview since Update 8.
  - Reachable by clicking the money/population readouts or the bar-chart button.
  - Players note it does not account for trade.
  - [src: anno1800.fandom.com/wiki/Statistics via search; https://anno-union.com/?p=10422 via search]
- Statistics is Anno's real answer to "this week's change": **production − consumption per minute, red/green**.

### Factorio

**Main screen.** No stock readout: the inventory is the player's, and logistics networks are inspected per network.

**Production statistics window (P, or the button above the minimap).**
- Tabs: Items, Fluids, Buildings, Pollution, Kills.
- **Produced vs consumed rate graphs over 5 s … 1000 h / all time.**
- Item icon grid with counts; **click icons to filter the graph**; red reset button.
- [src: https://wiki.factorio.com/Production_statistics]
- Mods such as "Pinned Inventory" and "Production Overlay" add on-screen watch lists, which again shows the demand for a pinned subset. [src: mods.factorio.com, via search]

### Dwarf Fortress (Steam v50)

**Stocks screen.**
- Hotkey **k**. It needs a bookkeeper for accurate counts.
- **Categories run down the left side** with totals; the goods of the selected category are listed on the right.
- [src: dwarffortresswiki Stocks/Status pages via search; https://dwarffortresswiki.org/index.php/Controls_guide]
- [mem] It is per item, with forbid, dump and melt actions.

**Complaints.**
- No combined totals: "all ore that can become iron" has to be summed by hand; wood hides under "Logs".
- Red and white numbers by each tab show used vs total.
- [src: https://steamcommunity.com/app/975370/discussions/0/3823032780421467382]
- DFHack QoL discussions ask for more. [src: https://www.github.com/DFHack/dfhack/discussions/4308]

**Main view.** Nothing about stocks.

### Manor Lords

**Top panel.**
- Regional Wealth, the settlement name, and a **barrel icon giving a rough "months of food and firewood" reserve**. Treasury at the upper right.
- **Tab** reveals numbers over map objects.
- The developer **deliberately obfuscates output and consumption numbers**.
- [src: Hooded Horse guide thread, https://steamcommunity.com/app/1363080/discussions/0/4355620138223514996]

**Goods** are seen in building panels: storehouse, granary, trading post (per-item trade rule and stockpile number). [src: same; Game8 via search]

**Lesson.** A **single aggregated "how long will we last" indicator** for the critical goods.

### Foundation

- The **info module at the top** shows resources. Since 1.8.1, **right-clicking a resource icon highlights where it is in the village**.
- The resource tracker puts icons over entities: in storage, in transit, production input, production output, available for consumption.
- [src: Polymorph news, https://www.polymorph.games/foundation/news/?p=1120 via search]

### Songs of Syx

- 42 resources [src: https://bloxodes.com/wiki/songs-of-syx/resources].
- The in-game **"goods" menu** holds production statistics and a year of price history [src: https://steamcommunity.com/app/1162750/discussions/0/4356746316584535234 via search].
- The ResFlow mod adds a horizontal resource filter bar (hover to filter, click to lock) and stockpile fill overlays [src: https://gh.r-mj.com/modestimpala/ResFlow].
- I could not verify the exact main-screen goods HUD from a source.

### Clanfolk (Hooded Horse; same genre, found by accident and relevant)

- A **top strip of resource icons with the count under each**. You **drag the icons to reorder** them, and add or remove goods through a **bookmark checkbox in the Inventory screen**.
- Items lying in the wild do not count until stored.
- [src: hoodedhorse wiki Clanfolk Main Game Screen/Inventory, via search summary; the pages themselves were 403]
- This is a pure **"user-curated top strip + full inventory screen"** pattern.

### Going Medieval, Kenshi, Banished, Card Survival, Sultan's Game

**Going Medieval:** I found no reliable source on its goods HUD in this pass. [mem] It has a compact resource summary at the top-left and stockpile filters by tabs. One forum post says stockpile filters work only per tab, not per item. [src: search summary of a Steam discussion]

**Banished:** resource limits sit under Tools > Limits [src: https://banished.fandom.com/wiki/Resource_limits]. [mem] Its Town Hall window has a resource-counts tab and a graph tab; the main view is almost bare.

**Card Survival / Sultan's Game:** goods are cards and slots on the table itself, not a ledger, so they don't apply to 120 goods.

**Kenshi:** inventory is per character. Not relevant.

---

## 4. Synthesis: the patterns

### P1. Transparent icon+number column, owned goods only, optional collapsible tree (RimWorld)

**Strengths:**
- Near-zero visual weight: no panel, 110-124 px wide.
- Starts short and grows with the colony.
- The tree gives group totals.

**Weaknesses:**
- At 100+ goods it becomes the tall left column the designer disliked, even transparent; players complain it "takes too much space".
- No names (icon-only).
- No change or shortage signal.
- Hiding and pinning needed mods.

**Fit for 120 goods / 17 groups:** only in **categorized mode with all groups collapsed by default**. That gives 17 rows × 24 px ≈ 410 px tall × ~125 px wide ≈ 2.5% of the screen, transparent. Still a column, though.

### P2. Thin top strip of group totals that expand in place (Timberborn; Against the Storm categories; old ONI)

**Strengths:**
- One row, ~4-5% of screen height.
- Group totals always visible.
- Details on hover or expand; nothing stays open.

**Weaknesses:**
- A group total ("Smithy: 340") hides which item is short.
- 17 chips at roughly 90-110 px each ≈ 1,500-1,900 px fills a 1920 strip, so it needs compact chips or two strips.

**Fit:** good, **if each chip carries a shortage colour**, not just a count.

### P3. Pinned watch list + full ledger screen (ONI pins + "See All"; Against the Storm "Tracked Goods" + warehouse; Clanfolk bookmarks; RimWorld mod pins; Factorio pin mods)

**Strengths:**
- The player chooses the 5-10 goods that matter.
- The full 120 live in a searchable, categorized screen opened from a button.

**Weaknesses:**
- Players lose the overview: ONI's top complaint was losing category totals.
- Auto-"NEW" entries clutter it.
- Long pin lists overflow.

**Fit:** good as a **second layer** on top of P2 or P4.

### P4. Fixed top strip of the few critical goods + one full-ledger screen (Farthest Frontier 7 + R; Frostpunk; Anno money/workforce + Statistics; Manor Lords barrel)

**Strengths:**
- The cheapest on screen.
- The designer picks which goods are critical.

**Weaknesses:**
- Everything else is invisible until the screen opens; players mod in extra goods.

**Fit:** good if a handful of goods (food, money, a few staples) truly dominate.

### P5. Shortage surfaced as an alert or demand bar, not by scanning a list (Frostpunk 2 red/gold demand bar; RimWorld alert stack + Resource Alert mod thresholds; Against the Storm Stock Alert mod; ONI Diagnostics)

**Strengths:**
- With 120 goods, nobody scans for the one at zero. Alerts and coloured bars do the noticing.

**Weaknesses:**
- Needs a rule for "short": thresholds, or demand vs supply.

**Fit:** essential at 120 goods. It also removes the need for the list to sit on screen at all.

### P6. Statistics/trend screen with graphs (Factorio P; Anno Statistics; RimWorld History graphs; Songs of Syx goods menu; ONI and Timberborn graph mods)

**Strengths:**
- Answers "this week's change" and why, without cluttering the main screen.

**Weaknesses:**
- A separate screen.

**Fit:** the place for the per-good weekly change history. On the main view, a single **±N this week** on hover is enough.

### Shared helper: click a good to find it in the world

ONI pinned click, RimWorld Readouts+, Foundation right-click. For us, the equivalent is **click a good → highlight the building (group) that makes it on the fort painting.**

### What fits 120 goods without a tall wasted panel

Every surveyed game keeps the default goods footprint **at or below ~5% of the screen** and leaves **~85-95% to the playable view**. The combination that matches what players praise and fixes what they mod:

1. **P2 as the always-on layer.** A thin strip (top or bottom edge) of the 17 group chips. Each chip is the building icon + a shortage colour, optionally a total. Hover or click drops down that group's goods: icon, name, stock, ±this week.
2. **P5 for noticing.** A chip turns red when any good in it is short. Short goods also go to an alert stack. Use Frostpunk 2-style supply/demand colouring, so shortage needs no reading.
3. **P3 (optional).** Let the player pin a few individual goods into the strip, as Against the Storm's "Tracked Goods" category does. Do not auto-add "NEW" goods; that was ONI's clutter complaint.
4. **One full Goods screen from the bottom bar** (RimWorld-style menu tab). All 120 goods grouped by building, with search, stock, ±week and a small trend (P6). This is where details live; nothing tall stays on the main view.

Since the designer wants menus at the bottom, the RimWorld model applies directly: a 35-40 px bottom strip of named tabs (Goods, Units, Quests, …), each opening a panel that rises from the bottom over the painting and closes again. The goods chips could share that bottom band or sit in a thin top strip, as Timberborn and Farthest Frontier do. Either way the fort painting keeps about 90% of the screen.

---

## Sources (main)

**RimWorld**
- https://rimworldwiki.com/wiki/User_interface
- https://rimworldwiki.com/wiki/Menus
- https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/ResourceReadout.cs
- https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/Listing_ResourceReadout.cs
- https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/MainButtonsRoot.cs
- https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/ColonistBar.cs
- https://github.com/josh-m/RW-Decompile/blob/master/RimWorld/ColonistBarDrawLocsFinder.cs
- https://steamcommunity.com/app/294100/discussions/0/3040481180153070780/
- https://top-mods.com/mods/rimworld/other/9229-toggleable-readouts.html
- https://catalogue.smods.ru/archives/367215 (Resource Alert)
- https://catalogue.smods.ru/archives/354102 (No Resource Readout)
- https://steamcommunity.com/sharedfiles/filedetails/changelog/1446523594 (Dub's Mint Menus)
- https://steamcommunity.com/sharedfiles/filedetails/changelog/1911734422 (Readouts+)

**Oxygen Not Included**
- https://oxygennotincluded.wiki.gg/wiki/Versions/FA-471618
- https://kleiforums.com/game-updates/oni-alpha/471618-r1609/
- https://steamcommunity.com/app/457140/discussions/0/3191361912817400744/
- https://steamcommunity.com/sharedfiles/filedetails/comments/1872111766 (Favorite Resources)
- https://forums.kleientertainment.com/forums/topic/131437-i-miss-the-old-resources-menu/
- https://github.com/craZAX42/ONI_resource_graphs
- https://www.gamepressure.com/oxygen-not-included/main-screen/z39cfa

**Timberborn**
- https://timberborn.wiki.gg/wiki/User_Interface/Main_Screen
- https://www.gamepressure.com/timberborn/interface/z210188
- https://timberborn.featureupvote.com/suggestions/204152/comment/311305

**Against the Storm**
- https://steamcommunity.com/app/1336490/discussions/0/3875969300098235070
- https://eremitegames.com/?p=236052
- https://thunderstore.io/c/against-the-storm/p/MSTFON/StockAlert/v/1.2.5/

**Farthest Frontier**
- https://www.farthestfrontier.com/about/basics

**Frostpunk**
- https://www.gamepressure.com/frostpunk-2/economy/z5115e9
- https://www.pcgamer.com/frostpunk-guide/

**Anno 1800**
- https://www.ludo.guide/guide/anno-1800/getting-started/game-interface-hud
- https://anno1800.fandom.com/wiki/Statistics

**Factorio**
- https://wiki.factorio.com/Production_statistics

**Dwarf Fortress**
- https://steamcommunity.com/app/975370/discussions/0/3823032780421467382
- https://dwarffortresswiki.org/index.php/Controls_guide

**Manor Lords**
- https://steamcommunity.com/app/1363080/discussions/0/4355620138223514996

**Foundation**
- https://www.polymorph.games/foundation/news/?p=1120

**Songs of Syx**
- https://steamcommunity.com/app/1162750/discussions/0/4356746316584535234
- https://gh.r-mj.com/modestimpala/ResFlow

**Banished**
- https://banished.fandom.com/wiki/Resource_limits
