# The Research screen

A building-first upgrade screen: one building at a time with its own named-step tree, a Ready now strip, an "I want more" chip row and a side panel with a before/after gauge; the Civ-style research map is one press away (D-0491, D-0492). Draft for the designer to judge in play.


> Status: spec (Claude's draft for the designer to judge in play). It replaces D-0462's outline wherever the two disagree (D-0491 item 6). Sections marked **(Claude's reading)** are my choices where no ruling exists. Every number comes from the engine; numbers marked *e.g.* are from a sample state.

Base design: "The Building Board" (a small skill tree for each building) scored highest across the three judges. Grafted onto it:
- from "Building Bench": a building you have not researched opens its whole tree greyed, with Research and Build as its first nodes; a role line that names the idea; "N mercs reach their next level"; layout data in the engine; stable choice ids; one building built first as a playable slice;
- from "The Fort Map": the research map's lanes are the engine's five research sections, so no line leaves its lane; a research card says what it opens on its face; "counts at End week"; the side panel uses the same order as the text UI; the Prestige upkeep drawer;
- from the judges: no base/effectiveness colour rings and no "x1.15" on node faces, fewer stacked bars, and no landing on the map while a building can be shown instead.

## Goal

The designer's complaints, verbatim:

- "many places are not gamified but most crucially the research screen. pls check civilization research screen, rimworld, etc. the one you have right now is not readable at all and confuses the heck out of me"
- "game ui should be gamified, not a spreadsheet simulator like it is now"
- "there ware many weird wordings like "seed 3 water" wtf is that? pls revamp the upgrade menu its pretty bad? make it gamey"
- "the research screen not telling what the things do. in particular say i want to raise my morale. so i built the mess hall. but nothing changes?"
- "also a lot of "hidden" information ... it should increase the PROJECTED prestige" and "same with morale stuffs, and morale esp need to show the desired morale for next level up"

The screen has to answer three questions within five seconds and without reading a rules paragraph:
1. What can I buy this week?
2. What does each thing do to my fort, in numbers?
3. I want more X (Morale). What do I buy?

Rulings it follows: D-0490 (Morale is goods consumption; a need's core building unlocks it and needs no worker), D-0491 (a tree per building; no Effectiveness node; one gold-only repeatable branch; steps get roleplaying names and "Tier" is never shown; gamey wording), D-0492 (one key number per building, WP = base WP x effectiveness, shown as a gauge with a before/after preview), D-0453 (every purchase is made on this screen; building cards have no upgrade list; Prestige is limited, so endless buys never cost it), D-0317 (the Base grid is show only: "yes its show only"; no adjacency), and the memory rules (gamified, not a spreadsheet; facts are data, never AI prose; one key number).

## Games we learned from

- **Civilization VI tech tree:** one node template for every node, era headers (here: step names), the hollow Eureka segment as the before/after ghost, dotted lines for "not yet" and solid for "done", a filter by outcome.
- **Civilization VI research chooser:** a short "ready now" list of choices beside the big tree, and the Eureka popup as a short reveal card that can be skipped.
- **Civilization VII:** a small tree per Age, here a small tree per building, and nested tooltips for game words. Avoided: lines that don't touch their nodes, effects hidden behind "+" icons, and level-2 nodes too small to be worth buying.
- **Old World:** choices shown as a hand of cards, and different card shapes for one-off, permanent and repeatable buys. Avoided: the random draw.
- **Humankind:** a building's tree is one click from its tile. Avoided: a tree spread over several screens.
- **Civ VI UI mods (CQUI, Better Tech Tree):** players moved facts out of tooltips onto the node face; a soft "almost" state; at most 2 or 3 badges per node.
- **RimWorld research tab:** click a node to fill a side panel (what it does, what it needs, what it costs), a Buy button that lists its reasons in words when it can't buy, green and red requirement lines, a lit path, an alert that opens the screen. Avoided: states that differ by 10 RGB steps, and "(unknown)" nodes.
- **Oxygen Not Included:** unlock icons on every node, need filters (it has a Morale filter), rows grouped by purpose.
- **Factorio:** an endless tech as one tile with a level number and an ∞ badge; effects as the real thing's icon plus a number.
- **Dwarf Fortress (contrast):** progress you cannot see is the "nothing changes" failure. We take only its "breakthrough" moment.
- **Frostpunk:** each effect in concrete game units; a locked node still shows its effect. Avoided: nodes that only open other nodes, and Roman-numeral names.
- **Against the Storm:** a per-building "what affects this" list, and building art that changes as it is upgraded.
- **Loop Hero:** every level is a renamed, redrawn building that raises one number. Avoided: not marking which buildings have an upgrade ready.
- **Rise to Ruins:** a number turns red the moment you ask for more than you have; gauges carry threshold marks.
- **Banished (contrast):** ledger tabs full of number columns are the spreadsheet look the designer rejected.
- **Stronghold:** a "why" list for the key number (one row per source, each with a sign); every choice prints its effect where you make it.
- **Timberborn:** you unlock a thing where you build it; all needs stay listed, with unmet ones greyed rather than hidden.
- **Anno 1800:** a named upgrade chain (farmer house to worker house); an "upgrade ready" icon on the building in the world; effects as short signed chips.
- **Songs of Syx:** an effect is shown in your current numbers ("12 -> 15"), not as a percent. Avoided: a wall of small text, and one building's upgrade split across two screens.
- **Kingdoms and Castles:** each effect is one plain line, and a requirement names a building you know.
- **Hades, Mirror of Night:** one sentence and one number per effect, rank pips, and the locked group's gate shown in view.
- **Hades II, Arcana:** one meter for the limited currency (Prestige free of held).
- **Vampire Survivors, PowerUps:** a tile with level ticks, one detail panel, and only the next price shown. Avoided: hidden price inflation shared between items.
- **Kingdom Rush, Upgrades:** every column has the same shape; a price only on a node you can buy or will soon; "X instead of Y" effect lines.
- **Slay the Spire, shop:** the effect is on the face; the price turns red when you are short; a bought item visibly changes.
- **Path of Exile and Diablo IV:** node size shows importance; a goal finder. Avoided: a huge web, and effects shown only in tooltips.

## The screen

One Research screen, with no tabs (D-0453: "less tabs = better", "wide tree is good as long as its clearly a tree"). It has five parts:
- **Top bar:** gold, the Prestige gauge, the next prize, and the "I want more" chips.
- **Ready now strip:** cards for what you can buy this week.
- **Left rail:** every building in five lanes, with Map at the top.
- **Centre:** either one building's tree or the research map.
- **Right panel:** the picked node, its preview, and Buy.

### Desktop, building view (the default)

Legend (ASCII stand-ins; the GUI draws icon art, and the text UI uses today's good icons plus the word):
`$` gold · `◆` Prestige · `wd` wood · `pl` planks · `st` stone · `ir` iron · `cl` clay · `wa` water · `[art]` the building's step picture (D-0317 sheet) · `(meat)` a good's icon
States: `v` owned · `^` can buy now · `$` short (that chip is red) · `#` locked · `oo` repeatable · `~` switched off
`:::` the hollow "after" part of a gauge

```
+--------------------------------------------------------------------------------------------------------+
| RESEARCH     $ 571 (+84 a week)     ◆ [#########.......] 42 free of 184     Next prize ◆186: 3* recruit |
| I want more:  (Morale)  (Prestige)  (Goods)  (Recruits)  (Quests)                       9 ready  [ ^ ] |
+--------------------------------------------------------------------------------------------------------+
| READY NOW                                                                                     all 9 > |
| +-----------------------+ +-----------------------+ +-----------------------+ +---------------------+ |
| |[bath] Bathhouse     ^ | |(fish) Fish Fry      ^ | |(axe) Sharper Axes  oo | |(man) +1 place     ^ | |
| | Morale: opens Hygiene | | Mess Hall             | | Work Yard . Lv 2      | | Work Yard           | |
| | Hygiene 0 -> +1 a merc| | Food +1.4 -> +3.4     | | wood 4.7 -> 5.6 a week| | places 2 -> 3       | |
| | ◆7             [BUY]  | | ◆2 wd1.5 $60   [BUY]  | | $100           [BUY]  | | wd1.5 $15    [BUY]  | |
| +-----------------------+ +-----------------------+ +-----------------------+ +---------------------+ |
+----------------+---------------------------------------------------------+-----------------------------+
| [ Map ]        | [art] MESS HALL   "Mercs eat here.                      | PICKED                      |
|                |        What they eat is their Food Morale."    ^3 ready | (meat) ROAST MEAT         ^ |
| MORALE         | FOOD A MERC  +1.4 [#######:::::::.........] +3.4        | Mess Hall . on the menu     |
|  Dormitory   ^1| from Raw vegetables +1.0, Server Yara +0.4     [ why ]  |                             |
| >Mess Hall   ^3| 2 of 6 mercs reach their next level                     | Mercs also eat meat:        |
|  Tavern        |---------------------------------------------------------|  +2 Food a merc while meat  |
|  Bathhouse  ◆7 | +-----------+                                           |  is in stock                |
|  3 more     ◆7 | | [art]     |--(veg) Raw vegetables  v   +1 Food a merc |                             |
| PRESTIGE       | | Mess Hall |                                           | FOOD A MERC                 |
|  Library     ^1| |         v |                                           |  now  [#######........] 1.4 |
| PRODUCTION     | +-----+-----+                                           |  after[#######:::::::.] 3.4 |
|  Work Yard   ^3|       |      +--------+ +--------+ +--------+ +--------+ | MORALE A MERC  4.1 -> 6.1   |
|  Farm        ^1| +-----+-----+|(meat) ^| |(fish) ^| |(frt)  ^| |(bowl) v| |  2 mercs reach next level   |
|  Workshop      | | [art]     ||Roast   | |Fish Fry| |Fruit   | |Wooden  | |  counts at End week         |
| CAPTIVES       | | Long      ||Meat    | |        | |Bowls   | |Bowls   | |                             |
|  # research ◆2 | | Tables  v ||+2 Food | |+2 Food | |+2 Food | |+2 Food | | NEEDS                       |
| QUESTS         | | +15% Food ||◆2 wd1.5| |◆2 wd1.5| |◆2 wd1.5| | lasts  | |  v Long Tables              |
|  War Room    ^1| +-----+-----+|$60  ! 0| |$60     | |$60     | |        | |  ! meat: you make 0 a week  |
|  Inn           |       :      +--------+ +--------+ +--------+ +--------+ |    [Hunter's Lodge] [Market]|
|                | +-----:-----+ +--------+ +--------+ +--------+           |                             |
|                | | [art]     |.|(stew) #| |(bred) #| |(chs)  #|           | COSTS                       |
|                | | Stone     | |Cooked  | |Fresh   | |Cheese  |           |  ◆2 ties up  (42 free)      |
|                | | Hall    ^ | |Meals   | |Bread   | |Board   |           |  wd 1.5      (have 14)      |
|                | | +15% Food | |+3 Food | |+3 Food | |+3 Food |           |  $60         (have 571)     |
|                | | ◆6 $500   | |        | |        | |        |           |                             |
|                | | pl or st  | +--------+ +--------+ +--------+           | [ BUY  ◆2  wd1.5  $60 ]     |
|                | | 7.5       |                                           |                             |
|                | +-----:-----+  (cake) Honey Cakes . (fst) Feast Nights  |                             |
|                | | Feast   # |  (pot) Glazed Crockery: +4 Food a merc    |                             |
|                | | Hall      |  # after Stone Hall                       |                             |
|                | +-----------+                                           |                             |
|                | GOLD, AGAIN AND AGAIN                                   |                             |
|                | (oo) Hearty Portions  Lv 0 [.....]  Food +5% a level    |                             |
|                |      +1.4 -> +1.5 a merc            $120         [BUY]  |                             |
+----------------+---------------------------------------------------------+-----------------------------+
```

The tree has **one row per step**. The step tile (big, with its picture) sits on the left, and the extras that step opens sit to its right as icon tiles. Rows run top to bottom: Build, then each named step. A long row (the Captive Yard has 17 extras) wraps onto a second line under the same step, and is never folded into a count. Under the steps is the **gold, again and again** row. Worker places, beds and cells sit in the row of the step that opens them, as person, bed or cell tiles. On desktop the tree fits one screen. The same shape works on phone and in the text UI.

### Desktop, map view (the research map: press Map at the top of the rail)

```
+----------------+---------------------------------------------------------+-----------------------------+
| >[ Map ]       |              YOUR START       NEXT              LATER    | PICKED                      |
|                | MORALE    next research ◆7, each one +3                 | [bath] BATHHOUSE          ^ |
| MORALE         | [art] Dormitory v --+-- Mess Hall v  Food +1.4 ^3       | Morale . research           |
|  ...           |  8 of 12 beds    ^1 +-- Tavern v     Drink +1.0         |                             |
|                |                     +-- Bathhouse ^  opens Hygiene  ◆7  | Opens Hygiene: mercs bathe; |
|                |                     +-- Laundry ^    opens Clothing ◆7  |  Hot Bath +1 Hygiene a merc |
|                |                     +-- Infirmary ^  opens Medicine ◆7  |  (burns wood)               |
|                |                     +-- Common Room ^ opens Entertain.◆7| MORALE A MERC  4.1 -> 5.1   |
|                | PRESTIGE  next research ◆10, each one +5                |  counts at End week         |
|                | [art] Library v ◆26 ^1 -+-- Garden ^  Gardeners earn ◆  |                             |
|                |                         +-- Salon ^, Armory ^, Museum ^ | NEEDS  v Dormitory          |
|                |                         +-- Zoo ^, Guild Hall ^, Colos. | COSTS  ◆7 ties up (42 free) |
|                |                         '-- Relic Shelves #             | THEN   Build  wd2  $25      |
|                |                              after your first step      |                             |
|                | PRODUCTION                                              | [ RESEARCH  ◆7 ]            |
|                | Farm v veg 6 a week ^1 -+-- Tailor ^ linen ◆4           |                             |
|                |                         +-- Kitchen ^ gruel ◆4 -- Shrine #
|                |                         +-- Pasture ^ milk ◆4
|                |                         '-- Alchemy Lab ^ oil ◆4
|                | Work Yard v wood 4.7 ^3 -+-- Hunter's Lodge v, Mine ^, Workshop v
|                |                          '-- Smithy ^ -- Laboratory #   |                             |
|                | CAPTIVES  Prison ^ ◆2 -- Captive Yard #, Torture Chamber #, Training Pit #
|                | QUESTS    War Room v -- Market ^ ◆4 . Inn v -- Training Ground ^ . Contracts Office ^
+----------------+---------------------------------------------------------+-----------------------------+
```

- **Lanes:** the five lanes are the engine's five research sections (Morale, Captives, Production, Prestige, Quests). Every parent sits in its child's lane, so no line crosses lanes.
- **Columns:** YOUR START, NEXT, LATER (depth 0, 1, 2).
- **Fans:** the big fans (Dormitory to six needs, Library to seven) are drawn as one bracket.
- **Card face:** each card shows its art (grey until built), its name, one line saying what it opens, makes or serves, with icons, and its state.
- **Lane header:** states the price ramp ("next research ◆7, each one +3"), so the jump from ◆4 to ◆7 is explained before it happens.
- **Picking a card:** fills the panel with what it does.
- **Built cards:** press the card again (or Open in the panel) to go to its tree.

### Phone (40 columns)

```
+--------------------------------------+
| $571   ◆ [#####....] 42 of 184       |
| Prize ◆186: 3* recruit (2 to go)     |
| I want: (Morale)(Prestige)(Goods) >  |
+--------------------------------------+
| READY NOW                  swipe >   |
| +----------------------------------+ |
| |(fish) Fish Fry . Mess Hall     ^ | |
| |Food +1.4 -> +3.4 a merc          | |
| |◆2 wd1.5 $60              [BUY]   | |
| +----------------------------------+ |
+--------------------------------------+
| < [art] MESS HALL  [all v]  >   ^3   |
| Food a merc +1.4 [#####:::::.....]   |
| 2 of 6 mercs reach next level        |
+--------------------------------------+
| [art] Mess Hall                   v  |
|   (veg) Raw vegetables  v  +1 Food   |
| [art] Long Tables  +15% Food      v  |
|   (meat) Roast Meat ^ +2  ! no meat  |
|   (fish) Fish Fry   ^ +2  ◆2 wd1.5 $60
|   (frt)  Fruit Bowls^ +2  ◆2 wd1.5 $60
|   (bowl) Wooden Bowls v +2           |
| [art] Stone Hall  +15% Food       ^  |
|   ◆6  pl or st 7.5  $500             |
|   # Cooked Meals, Fresh Bread,       |
|     Cheese Board: +3 Food each       |
| [art] Feast Hall                  #  |
|   # Honey Cakes, Feast Nights,       |
|     Glazed Crockery: +4 Food each    |
| (oo) Hearty Portions Lv0  +5%  $120  |
+======================================+
| BOTTOM SHEET (tap a node)            |
| (meat) ROAST MEAT . on the menu      |
| +2 Food a merc while meat in stock   |
| Food  1.4 -> 3.4   Morale 4.1 -> 6.1 |
| ! you make 0 meat [Pasture]          |
| ◆2 wd1.5 $60       [ BUY ]           |
+--------------------------------------+
```

On phone:
- The rail becomes a building switcher: arrows step through buildings, and [all] opens a grid of building tiles by lane, with Map as the first tile.
- The panel becomes a bottom sheet.
- The map becomes the five lanes stacked, each a vertical list with the same lines.
- Tap targets are at least 44 px, with 16 px side gutters. Only the Ready strip scrolls sideways.

### First glance

In five seconds, top to bottom:
1. **What I have.** Gold with its weekly change, one Prestige gauge ("42 free of 184"), and the next prize, which is the goal.
2. **What I can buy now.** The Ready strip: 3 to 5 cards. Each has an icon, a name, its building, **one before -> after number**, price chips and BUY. Nothing you cannot buy appears there. Ranking (Claude's reading, KISS): nodes that match the "I want more" chip first, then the cheapest; at most one card per building.
3. **What this building is for.** The picked building's picture, its role line, and its key number as a gauge ("Food a merc +1.4").
4. **What it becomes.** A column of its own step pictures growing (Mess Hall, Long Tables, Stone Hall, Feast Hall), with owned steps lit, the next one glowing, later ones grey, and every extra's effect shown even when locked.
5. **Where buys wait.** ^N badges on the rail, the lane headers and the Base tiles.

**Which building opens (Claude's reading):**
- before the Library is built: the Library's tree, greyed, with Build lit;
- else, while an "I want more" chip is on, the building with the most ready buys for that goal;
- else, the last building viewed (remembered per viewer in browser storage, as a convenience).

**Week 1:** the Library's Build row glows with "Build: opens research and Prestige · wd 2 $25". Every node that costs Prestige reads "needs Prestige: build the Library". After the build, the Prestige chip on blocked nodes names the real fix from the engine. Today that is "put a Scribe in the Library". After D-0490 the Library holds its base value unstaffed, and the chip reads "needs ◆4 free (you have 2)".

There is no rules paragraph on the screen. Rules are taught by the cost chips' icons and tips, and by one coach mark on the first visit ("Pick anything to see what it does. Press Buy.").

### Node anatomy

One template for every node of all 39 trees, in three sizes:
- **big:** a step, Build, or a research card;
- **medium:** an extra (dish, comfort, gear, supply, new good) or a place;
- **wide pill:** the gold repeatable.

**On the face (always visible):**
- **Icon:** the thing itself. A step shows its picture, a dish shows its good, a place shows a person (or a bed or cell), a gold node shows its tool.
- **Name:** the roleplaying name (Long Tables, Sauna, Roast Meat, Sharper Axes). Never "Tier", "T2", "slot", "uses X" or "Effectiveness".
- **Effect line:** one line made from the node's effect record, always with a number in the building's own unit.
  - "+2 Food a merc" adds to the base.
  - "+15% Food" multiplies.
  - The sign form carries D-0492's base-or-effectiveness split, so no colour code or "x1.15" is needed (Claude's reading of wp-model.md rule 5).
- **Price chips:** shown only on a node you can buy or are short for. One chip per currency, in real units: "◆2", "wd 1.5", "pl or st 7.5", "$60". A chip you cannot pay is red. A locked node shows its gate ("# after Stone Hall") instead of a price (Kingdom Rush). An owned node shows a tick and no price.
- **Badges, at most two:**
  - the state mark;
  - one of: an amber "no meat yet" mark (it can be bought, but it serves nothing until the good is in stock), a pause mark (switched off), or "Lv N" with five pips on a repeatable.

**On hover (desktop) or long-press (phone):**
- the flavour line: one italic sentence, never a fact;
- the gauge breakdown (base: Raw vegetables +1.0, Server Yara +0.4; effectiveness: Long Tables +15%);
- each chip's have/need;
- where a missing good comes from ("you make 0 meat: Pasture; Market $4 each");
- "about 1 week at +84 a week" on a short gold chip.

Game words inside a tip (Prestige, Morale, work) open their own one-line tip (Civ VII).

**Picking a node** (click or tap) fills the panel, in a fixed order that the text UI prints line for line:
1. icon, name, state, and where it sits ("Mess Hall · on the menu");
2. the full effect line with its condition;
3. **the preview:** the key-number gauge now and after, with the gain as a hollow segment, plus the consequences that matter:
   - Morale a merc 4.1 -> 6.1, and "2 mercs reach their next level";
   - Prestige 184 -> 201 "counts at End week";
   - wood 4.7 -> 5.6 a week;
4. "Also opens": a row of icons for the nodes a step unlocks;
5. **NEEDS:** a checklist, each line ticked green or marked red, each a thing the player knows and each clickable;
6. **COSTS:** the chips with "have N";
7. **the button:** labelled with its price ("BUY ◆2 wd1.5 $60", "RESEARCH ◆7", "BUILD wd2 $25"). When it can't buy, it is replaced by its reasons, one per line, in words (RimWorld): "Buy Stone Hall first", "Need 30 more gold (about 1 week)", "Need 4 more ◆ free". It is never a grey button without words.

A far locked node also shows its path ("2 steps: Stone Hall, then Feast Hall · ◆16 · $2,100 in all"), and the tree lights that path. It is a highlight, not a queue: buys are instant.

After a buy:
- the node flips to owned and the gauge animates to its new value;
- the next node in that branch is picked, so repeat gold buys are one click each;
- a named step or a new building plays a short reveal card ("Your Bathhouse is now a Sauna!" over the step art, with the gauge jump). The card can be skipped and switched off, and it never plays for extras or gold levels.

### States

Every state is a glyph plus an outline plus a colour, the same in every building, readable in greyscale, and matched by a text marker in the CLI:

| State | Look | CLI |
|---|---|---|
| Owned | warm gold fill, tick, solid lines out, no price; a step's art in full colour | `[v]` |
| Can buy now | full colour, bright 2 px outline with a soft glow, normal chips; also listed in Ready now and counted in ^N | `[^]` |
| Short | full colour, plain outline; the short chip is red with its gap; "next week" tag when the engine's gold projection affords it then (the "almost" state) | `[$]` |
| Locked | grey fill at full text contrast, lock badge, dotted line in, gate in words instead of a price; effect line still readable | `[#]` |
| Repeatable | coin-edged pill, ∞ badge, "Lv N" and 5 pips; never "owned"; always shows the next price and next before -> after | `[oo LvN]` |
| Switched off | owned node with hatching and a pause badge: "switched off: short of ◆" | `[~]` |
| No source yet (a note, not a state) | amber "no meat yet" badge on a node of any state | `! you make 0 meat` |

With an "I want more" chip on, matching nodes and buildings keep full colour and show the goal icon; the rest fade by 40% but stay readable and clickable.

### Navigation

- **Rail:** Map, then every building in the five lanes. Each row has a small art thumbnail, the name, and one of: ^N ready, "◆7" (the price to research it), "ready to build", or a lock with "after Farm". A building you have not researched still opens its tree, greyed, with Research and Build as the first nodes of its Build row. You see what a Bathhouse becomes before paying.
- **Keys:** arrows move the pick, Enter buys, M toggles Map, F focuses the "I want more" chips, Esc clears the pick.
- **"I want more: Morale"** also shows a needs bar under the chips. It has six chips, each with its need icon and its state:
  - "Food +1.4 a merc", "Drink +1.0";
  - "Hygiene: research ◆7", "Clothing: research ◆7", "Medicine: research ◆7";
  - "Entertainment: research ◆7 · lowest".
  It also shows the average Morale now -> projected, and how many mercs are below their next level's mark. Each chip opens that need's building.
- **Prestige gauge:** press it to open the **Prestige upkeep** drawer. Each holding is listed by building icon, newest first, with "if you fall short, the newest switch off first", and a Switch off / on toggle on each. This replaces the 32-row "Prestige in use" list and every disable choice on the main view.
- **Links in:**
  - "Food not served" and the End-week warnings open the right building with the fixing node picked;
  - a merc's Morale bar opens Research with Morale on;
  - the Needs screen rows open their buildings.

### Ties to the Base grid and the building cards

- **Base tile** (D-0317, show only): the current step's picture, the name (with no Job name: "Work Yard", never "Work Yard: Laborer"), worker faces, a mini key-number gauge, and a **^N badge** when something in its tree can be bought. The badge links straight to Research on that building (fixing Loop Hero's flaw).
- **Building card** (opened by clicking the tile):
  - the role line and the key-number gauge with its "why" list;
  - the workers, and what a worker adds ("Server: +0.4 Food a merc");
  - one button, "Upgrades ^3", which opens Research on that building.
  The card has no upgrade list (D-0453). The ledger notes ("Food from tier 1", "Unlocks around tier 1.") are gone; the role line replaces them.
- **Build:** pressing Build hands over to the Base grid's "pick a spot" mode (D-0317 later reading: "when you decide to build something you have to pick a location"; the spot changes no number). Then the player comes back to Research, where the reveal card shows. Until the Base-grid stage builds that mode, Build places on the next free tile. The text UI always places on the next free tile (its grid is a list).

## The WP gauge and the before/after preview

- **What it shows:** one gauge per building, its key number in the building's own unit (D-0492 WP = base WP x effectiveness, which the player never sees as "WP"):
  - production: goods a week, one bar split by good, each part with its icon (wood | water | sand);
  - Morale: the need a merc ("Food a merc +1.4");
  - Prestige: the ◆ it holds;
  - Quests: the quest stars or recruit stars it raises;
  - housing: beds or cells used of total.
- **The scale (Claude's reading):** the gauge's full mark is the value with every node of the current step owned and running at today's staffing. It is frozen per step, so a buy never looks like it shrank the bar. The end is labelled with the step name ("Long Tables: full").
- **The ghost:** on pick or hover, the gain is drawn as a hollow segment (Civ's Eureka ring), with "now -> after" printed beside it. Under it go the consequences in the player's terms:
  - the merc Morale average now -> after, and the number of mercs crossing their next-level mark;
  - Prestige held now -> after;
  - and when it lands: "counts at End week". The top bar's projected numbers move at once (the designer's PROJECTED rule).
- **The "why" list:** press the gauge (on the tile, the card or the tree) for the Stronghold-style list. Each row is one source with its icon and signed number (Raw vegetables +1.0, Server Yara +0.4, Long Tables +15%). Then come the total and the next-level target mark. Only here do the words "base" and "effectiveness" appear, each with its own tip.
- **Honesty:** every number comes from one engine preview (clone the state, apply the buy, run the End-week projection). The UI does no maths of its own. A test checks that the preview equals the next End week's result. Until D-0490/D-0492 land, the Mess Hall's preview truthfully reads "Food -2 -> -2 · needs a Server to serve Food", with the empty place pulsing. That is the exact confusion the designer reported, so the engine change ships first (Build plan, stage 0).

## Wording rules

1. Never show "Tier", "T1" to "T4", or "runs at T1". A step is its roleplaying name and picture; its place in the column is its order.
2. Every node has a name plus one effect line made from data, always with a number in the building's own unit, and it says which half of work it raises (D-0503): "+2 base Food a merc", "+15% Food effectiveness", "+1 place (2 -> 3)", "+20% wood effectiveness a level: 4.7 -> 5.6 a week". Use "+N base ..." for Base and "+N% ... effectiveness" (lower case) for a multiplier. Never write "x1.15" in a line.
3. Costs are icon chips in real units (WP divided by the good's value): "◆2  wd 1.5  $60", "pl or st 7.5". Never "WP of", "25 g", "have 0" in a sentence, or a "no ◆" badge: a gold-only price simply has no ◆ chip.
4. A starting good is a goods chip ("wa 3"). If you are short, the Market top-up is added to the gold on the Buy button ("BUY ◆1 wd1 $39"), and the hover says "$15 + $24 for the missing 1.2 water". The word "seed" is gone.
5. Prestige is "tied up", never spent. It is one gauge ("42 free of 184"), the chip tip says "ties up ◆2 while it runs; switch it off to free it", and the upkeep drawer holds the list.
6. A gate names a thing the player knows: "after Long Tables", "build the Library first", "you make 0 meat: Pasture or Market".
7. Places are counted as totals, the same number everywhere ("places 2 -> 3", "8 of 12 beds"). A building with one Job never repeats the Job name.
8. Extras are named as the dish, comfort, gear or supply ("Roast Meat", "Herbal Soak", "Iron Axes", "Oil Lamps"). The good appears as an icon, never as "Meat uses meat".
9. Status words are plain, with an icon: "switched off: short of ◆", "working at 70% (short of ◆)", "no meat yet", "ready to build", "counts at End week".
10. Buttons are a verb plus the price: "RESEARCH ◆7", "BUILD wd2 $25", "BUY ◆2 wd1.5 $60", "Switch off".
11. One set of lane names with icons, used on the screen, in the choices and in the CLI: Morale, Captives, Production, Prestige, Quests.
12. A flavour line is one sentence, in italics, on hover or in the panel, and carries no fact. No designer words ("Gold sinks", "payback", "efficiency", "nodes").

## Worked examples

Prices are today's engine numbers (tree.ts nodeCost, buildCost, goldLevelCost; params.ts). Materials are in real units: wood 1, planks 2, stone 2, iron 5.5, clay 4 WP each. Effect sizes are today's mods:
- a step +5% (tierStepMod; D-0643, was +15%: the worked examples below still show the old +15%);
- a running extra on a production or Prestige building +25% (toggleMod, D-0639; was +8%);
- a Morale item adds its tier in points (itemPoints 1/2/3/4);
- ~~a Prestige step +13 base (buildingPerTier)~~: gone (D-0666, E-0260): a Prestige step gives what every step gives.

The balancer may change any of them (D-0491, D-0492, BT-014). Names and flavour lines are my drafts, to be reviewed in play. **Removed from every tree:** the Effectiveness node (◆1 wd1 $15, +5%; D-0491).

### Mess Hall (Morale lane; serves Food)

- **Role line:** "Mercs eat here. What they eat is their Food Morale."
- **Key number:** Food a merc.
- **Worker:** 1 Server (comes with Build; it adds base Food, D-0492). Its size is the engine's (*e.g.* +0.4).

| Row | Node | Effect line | Price |
|---|---|---|---|
| Build | **Research: Mess Hall** | "Opens Food: what mercs eat counts for Morale" | ◆4 if it is your first Morale research, then +3 for each (4, 7, 10 … 19) |
| Build | **Build: Mess Hall** ("Lay the tables.") | "Food -2 -> +1 a merc" (*e.g.*) | wd 2, $25 |
| Build | (veg) Raw vegetables | "+1 Food a merc" | comes with Build |
| Step | **Long Tables** ("Room for the whole company at once.") | "+15% Food · opens 4 dishes" | ◆3, wd 3, $150 |
| Long Tables | (meat) Roast Meat | "+2 Food a merc while meat is in stock" | ◆2, wd 1.5, $60 |
| Long Tables | (fish) Fish Fry | "+2 Food a merc while fish is in stock" | ◆2, wd 1.5, $60 |
| Long Tables | (fruit) Fruit Bowls | "+2 Food a merc while fruit is in stock" | ◆2, wd 1.5, $60 |
| Long Tables | (bowl) Wooden Bowls | "+2 Food a merc · bowls last" | ◆2, wd 1.5, $60 |
| Step | **Stone Hall** ("Flagstones and a real hearth.") | "+15% Food · opens 3 dishes" | ◆6, pl or st 7.5, $500 |
| Stone Hall | (stew) Cooked Meals | "+3 Food a merc while meals are in stock" | ◆4, pl or st 3, $200 |
| Stone Hall | (bread) Fresh Bread | "+3 Food a merc while bread is in stock" | ◆4, pl or st 3, $200 |
| Stone Hall | (cheese) Cheese Board | "+3 Food a merc while cheese is in stock" | ◆4, pl or st 3, $200 |
| Step | **Feast Hall** ("Banners on the beams, songs every night.") | "+15% Food · opens 3 dishes" | ◆10, ir 8.7 or cl 12, $1,600 |
| Feast Hall | (cake) Honey Cakes | "+4 Food a merc while sweets are in stock" | ◆6, ir 3.3 or cl 4.5, $600 |
| Feast Hall | (feast) Feast Nights | "+4 Food a merc while feasts are in stock" | ◆6, ir 3.3 or cl 4.5, $600 |
| Feast Hall | (pot) Glazed Crockery | "+4 Food a merc · crockery lasts" | ◆6, ir 3.3 or cl 4.5, $600 |
| Gold | **Hearty Portions** (oo) | "Food +5% a level: +1.4 -> +1.5 a merc" | $120, then x1.25 a level (placeholder, new node) |

*e.g.* preview, Roast Meat picked with meat in stock: Food a merc +1.4 -> +3.4 · Morale a merc 4.1 -> 6.1 · 2 mercs reach their next level · counts at End week. With no meat made: the amber "no meat yet" badge, and the panel links to the Pasture and the Market.

(Claude's reading: D-0492 says Morale effectiveness is "rare and difficult". So the gold branch on a Morale building is dear and small, and the balancer may shrink the steps' +15%. The screen shows whatever the engine returns.)

### Bathhouse (Morale lane; serves Hygiene)

- **Role line:** "Mercs wash here. Their baths and kit are their Hygiene Morale."
- **Key number:** Hygiene a merc.
- **Worker:** 1 Attendant (comes with Build; adds base Hygiene).

| Row | Node | Effect line | Price |
|---|---|---|---|
| Build | **Research: Bathhouse** | "Opens Hygiene" | the next Morale price (◆7 if it is the second) |
| Build | **Build: Bathhouse** ("Heat the first tub.") | "Hygiene 0 -> +1 a merc" (*e.g.*) | wd 2, $25 |
| Build | (fire) Hot Bath | "+1 Hygiene a merc · burns wood" | comes with Build |
| Step | **Sauna** ("Hot stones and a cold plunge.") | "+15% Hygiene · opens 3 comforts" | ◆3, wd 3, $150 |
| Sauna | (soap) Soap Bars | "+2 Hygiene a merc while soap is in stock" | ◆2, wd 1.5, $60 |
| Sauna | (shirt) Clean Robes | "+2 Hygiene a merc while basic clothes are in stock" | ◆2, wd 1.5, $60 |
| Sauna | (coal) Coal Stove | "+2 Hygiene a merc while coal is in stock" | ◆2, wd 1.5, $60 |
| Step | **Tiled Baths** ("Warm tiles, clean water.") | "+15% Hygiene · opens 3 comforts" | ◆6, pl or st 7.5, $500 |
| Tiled Baths | (razor) Barber's Chair | "+3 Hygiene a merc · uses iron or steel tools; tools last" | ◆4, pl or st 3, $200 |
| Tiled Baths | (cloak) Warm Cloaks | "+3 Hygiene a merc while cloaks are in stock" | ◆4, pl or st 3, $200 |
| Tiled Baths | (herb) Herbal Soak | "+3 Hygiene a merc while herbs are in stock" | ◆4, pl or st 3, $200 |
| Step | **Marble Thermae** ("A bath fit for a lord's guard.") | "+15% Hygiene · opens 3 comforts" | ◆10, ir 8.7 or cl 12, $1,600 |
| Thermae | (flame) Ember Steam Room | "+4 Hygiene a merc while fire essence is in stock" | ◆6, ir 3.3 or cl 4.5, $600 |
| Thermae | (salt) Salt Scrub | "+4 Hygiene a merc while salt is in stock" | ◆6, ir 3.3 or cl 4.5, $600 |
| Thermae | (dye) Dye Parlour | "+4 Hygiene a merc while dye is in stock" | ◆6, ir 3.3 or cl 4.5, $600 |
| Gold | **Hotter Water** (oo) | "Hygiene +5% a level" | $120, then x1.25 (placeholder, new node) |

*e.g.* preview, Sauna picked: Hygiene a merc +1.0 -> +1.15 · also opens Soap Bars, Clean Robes, Coal Stove. Its reveal card reads "Your Bathhouse is now a Sauna!" over the step-2 picture.

### Work Yard (Production lane; yours from the start)

- **Role line:** "Laborers cut wood here."
- **Key number:** goods a week, one bar split by good.
- **Workers:** Laborers, unlimited places (no Prestige, D-0455).

*e.g.* state: 2 Laborers, wood 4.7 a week.

| Row | Node | Effect line | Price |
|---|---|---|---|
| Build | **Work Yard** | "Makes wood" | owned at start |
| Build | (man) **+1 place** (oo) | "places 2 -> 3" (with "wood about +2.3 a week once filled", *e.g.*) | wd 1, $10; then wd 1.5, $15; wd 2, $20; … (+50% each) |
| Build | (water) **Dig a Well** ("A rope, a bucket, a deep hole.") | "also draws water" | ◆1, wd 1, wa 3, $15. Short of water: the Buy button reads "BUY ◆1 wd1 $39" and the hover says "$15 + $24 for the missing 1.2 water" |
| Step | **Timber Sheds** ("Dry wood stacks faster.") | "+15% yard work: wood 4.7 -> 5.4 a week · opens Rope Slings" | ◆3, wd 3, $150 |
| Timber Sheds | (rope) Rope Slings | "uses rope: +8% yard work" (D-0789: was Work Boots on boots) | ◆2, wd 1.5, $60 |
| Step | **Lumber Camp** ("Saw pits and a log slide.") | "+15% yard work · opens Sand Pit, Work Boots" | ◆6, pl or st 7.5, $500 |
| Lumber Camp | (sand) Sand Pit ("Sieve the riverbank.") | "also digs sand" | ◆4, pl or st 3, sand 3, $200 (the Market fills missing sand into the gold) |
| Lumber Camp | (boot) Work Boots | "uses boots: +8% yard work" (D-0789: was Iron Axes on iron tools) | ◆4, pl or st 3, $200 |
| Step | **Great Lumber Yard** ("Cranes, carts and a foreman's bell.") | "+15% yard work · opens Hobnailed Boots" | ◆10, ir 8.7 or cl 12, $1,600 |
| Great Lumber Yard | (boot) Hobnailed Boots | "uses fine boots: +8% yard work" | ◆6, ir 3.3 or cl 4.5, $600 |
| Gold | **Sharper Axes: wood** (oo) | "+5% wood effectiveness a level: 4.7 -> 4.9 a week" | 150 g, then x1.5 a level, gold only (D-1018) |
| Gold | **Sharper Axes: water** (oo), after Dig a Well | "+5% water effectiveness a level" | the same |
| Gold | **Sharper Axes: sand** (oo), after Sand Pit | "+5% sand effectiveness a level" | the same |

These are the gold levels (D-1018: one system): on a production building one card per good, gold only, which keeps D-0453's "PER RESOURCE for even more sinks"; every other building's gold row holds one card for the building, whose cost also holds Prestige (◆5, +◆2 a level).

### Library (Prestige lane; researched at the start, built first)

- **Role line:** "Scribes keep the company's records. Your first Prestige, and it opens research."
- **Key number:** the ◆ Prestige it holds.
- **Worker:** 1 Scribe place with Build.
- **Unique bonus** (hover on the gauge): "+ Prestige for the Prestige tied up across the fort".

| Row | Node | Effect line | Price |
|---|---|---|---|
| Build | **Build: Library** ("Shelves, a desk, a lamp.") | "Opens research and Prestige" · *e.g.* ◆0 -> 26 with a Scribe (today's rule); after D-0490 its base shows unstaffed | wd 2, $25 |
| Step | **Reading Room** ("Chairs, a fire, quiet.") | "+13 ◆ · +15% Prestige here · opens Oil Lamps" · *e.g.* ◆26 -> 43 | ◆3, wd 3, $150 |
| Reading Room | (oil) Oil Lamps | "burns oil: +8% Prestige here" | ◆2, wd 1.5, $60 |
| Step | **Scriptorium** ("Desks in rows; the scratch of pens.") | "+13 ◆ · +15% Prestige here · opens Second Desk, Copy Desks" | ◆6, pl or st 7.5, $500 |
| Scriptorium | (desk) **Second Desk** | "+1 place (1 -> 2)" · *e.g.* "◆ +about 18 once filled" | ◆1, pl or st 2, $120 |
| Scriptorium | (scroll) Copy Desks | "uses parchment: +8% Prestige here" | ◆4, pl or st 3, $200 |
| Step | **Grand Archive** ("Every deed of the company, shelved.") | "+13 ◆ · +15% Prestige here · opens The Annals" | ◆10, ir 8.7 or cl 12, $1,600 |
| Grand Archive | (ink) The Annals | "uses ink: +8% Prestige here" | ◆6, ir 3.3 or cl 4.5, $600 |
| Gold | **Gilded Shelves** (oo) | "Prestige here +5% a level" | $150, then x1.25 (placeholder; see Open questions: gold that buys Prestige without end) |

*e.g.* preview, Reading Room picked: Library ◆26 -> 43 · held 184 -> 201 counts at End week · "reaches the next prize (◆186)".

### Research card wording (map layer, same template)

- Mess Hall "Opens Food"
- Bathhouse "Opens Hygiene"
- Tavern "Opens Drink"
- Library "Opens research and Prestige"
- Farm "Makes vegetables"
- Tailor "Makes linen from flax"
- Garden "Gardeners earn ◆"
- Market "Buy goods and Unknowns"
- Inn "Finds recruits"
- Relic Shelves "Each building can hold a relic · after your first step"

A building with a skilled Job adds who works it after the line: "Earns ◆ when staffed · Gardener: Nature", "Makes vegetables · Farmer: Nature", "(thralls only)" on the Colosseum (the designer, 2026-11-15: the card should tell what skill the building uses). The building's own view shows the same under its role.

Each card shows its research price with the lane's ramp, and the Build price in its panel.

## Data needed

**Per building: new hand-written data.** It lives in a new `v5/src/engine/data/names.ts` beside content.ts, about 450 short strings in all. I write it, and the designer reviews it in play. (Claude's reading: hand-written lists live in data/, per AGENTS.md.)
- icon; lane (one of the five research sections);
- role line;
- key number: kind (goods a week / need a merc / ◆ held / quest stars / recruit stars / beds or cells) and its label;
- three step names and their flavour lines; the extras noun (menu, comforts, gear, supplies, finds);
- for each ledger upgrade (toggle, yield, special): a player name, an icon, an optional flavour line, and a hand-written effect line for **specials only**;
- the gold level name(s): one per good on production buildings, one for every other building;
- for need buildings, the verb (eat, drink, wash).

**Per node: derived by the engine, not hand-written.**
- `branch` (build / step / extra / place / gold) and `row` (the step index), so both UIs lay out the tree without guessing (from Building Bench).
- `effect`: `{ lever: 'base' | 'eff' | 'opens' | 'place', scope: 'building' | 'good:<g>' | 'need:<n>' | 'prestige' | 'quest', amount, unit, cond: 'stock' | 'worker' | null, opens: nodeId[] }`. It is computed from the kind plus params: tierStepMod, toggleMod, itemPoints by tier, buildingPerTier, slot counts, the gold level's pct.
- `goals`: the "I want more" tags (Morale, Prestige, Goods, Recruits, Quests), taken from NEED_OF, the lane and the effect scope.

**How an effect line is made: one template per kind, filled from `effect` plus the names data.**

| Kind | Template | Example |
|---|---|---|
| step | `+{pct}% {key} effectiveness` (D-0666: no ◆ and no base work on a Prestige step) [· `+{pct}% 2★ quest odds` on the War Room] · `opens {n} {noun}` | "+5% Food effectiveness · opens 4 dishes" |
| extra on a need building | `+{itemPoints} base {Need} a merc` + `while {good} is in stock` or `{good} lasts` | "+2 Food a merc while meat is in stock" |
| extra elsewhere | `uses {good}: +{toggleMod}% {key} effectiveness` | "uses boots: +25% output effectiveness" |
| yield | `also {verb} {good}` | "also draws water" |
| place / bed / cell | `+1 place ({n} -> {n+1})`, with the Job name only when there are several Jobs | "+1 place (2 -> 3)" |
| gold, production | `+{pct}% {good} effectiveness a level: {now} -> {next} a week` | "+5% wood effectiveness a level: 4.7 -> 4.9 a week" |
| gold, other | `+{pct}% {key} effectiveness a level` | "+5% Food effectiveness a level" |
| research card | from the research node's subtitle and NEED_OF | "Opens Hygiene" |
| special | the hand-written line | "choose what quests pay" |

**Engine read helpers (pure; no number changes beyond D-0491's removals):**
- `buildingWp(s, b)` returning `{ base, eff, wp, parts }` (D-0492; the refactor). The gauge, the "why" list and the previews read it.
- `previewBuy(s, choiceId)`: clone the state, apply the choice through the existing reducer, then read buildingWp, the End-week Morale preview (previewWeek), projectedPrestigeOutput and the goods per week. It returns `{ key: {before, after}, moraleAvg, mercsLevelling, prestigeHeld, goodsPerWeek }`. It runs lazily (on pick and for the ≤5 Ready cards) and is cached per state version.
- `costChips(cost, s)`: units per good (wp / goodValue), "or" for two materials, have/short, the starting good as a chip with its Market gold folded into the Buy total, and weeks-to-afford from the gold projection.
- `gaugeScale(s, b)`: the full mark for the current step, frozen per step.
- `readyList(s, goal?)`: affordable buys, those matching the goal first, then the cheapest, at most one per building.
- `researchMap(s)` and `buildingTree(s, b)` view models. Together they replace outline.ts (researchOutline, treeView, foldText, sinkList). `buildingTree` also runs for a building with no state yet (the greyed tree).
- `sourceOf(good, s)`: who makes the good (GOODS[g].sources against built buildings and stock), plus its Market price.

**Engine tree changes (D-0491):**
- remove the `eff` node;
- add a `gold` node kind: on production buildings, one per boostGoods entry; on every other building, one node; both priced by `P.base.goldBranch { pct, baseGold, growth, prestige, prestigeStep }` (tree.ts goldLevelCost: the Prestige part off production only, D-1018).
- Choice ids keep their numbers: the eff index is retired, not reused.
- A save migration drops eff copies and frees their Prestige.

**Icons:** fix the clashes in look.ts GOOD_ICON (planks share wood's icon, stone shares iron ore's, hides share leather's, pottery shares the relic urn's) before cost chips ship. Add need icons (Food, Drink, Hygiene, Clothing, Medicine, Entertainment) and lane icons. Steam needs real icon art; emoji are stand-ins.

## Text UI

Same data, same order as the panel, same markers. The numbered choices are only the buys in view plus navigation (D-0320 parity). The default view is about 20 lines, down from about 110 lines and 105 choices at week 21. Engine choice ids are shown, so policy.ts and the bench keep working.

**Buy & upgrade (D-1157, D-1103 point 643).** Once the Market stands, a step or extra that is short only of goods the stall sells, with its Prestige and its gold covered (the stall's price on top), gets a second choice: the plain id + `buy` (`ru12n2buy`). It buys exactly the missing units at the stall, then the node, in one step. The side panel shows a "Buy & upgrade (N g)" button under the short reasons, and its tip lists the goods and their price. The text tree line adds "or Buy 0.7 stone (10 g) and upgrade Work Yard: Tier 2 [ru12n2buy]". A building card's place buys and the Base's Build palette ("Buy & build") get the same choice.

```
show research
RESEARCH  gold 571 (+84 a week) · ◆ 42 free of 184 · next prize at ◆186: 3★ recruit (2 to go)
I want more: research want morale | prestige | goods | recruits | quests

READY NOW (4 of 9)
 1. [^] 🛁 Bathhouse · Morale: opens Hygiene, Hygiene 0 → +1 a merc · ◆7                   [rs4]
 2. [^] 🐟 Fish Fry · Mess Hall: Food +1.4 → +3.4 a merc · ◆2 🪵 wood 1.5 · 🪙 60           [ru25n6]
 3. [oo Lv2] 🪓 Sharper Axes · Work Yard: wood 4.7 → 5.6 a week · 🪙 100                  [bo12g0]
 4. [^] 👤 +1 place · Work Yard: places 2 → 3 · 🪵 wood 1.5 · 🪙 15                         [ru12n5]

BUILDINGS (research <name> opens its tree)
 Morale      Dormitory 8 of 12 beds ^1 · Mess Hall Food +1.4 a merc ^3 · Tavern Drink +1.0 a merc
             next research ◆7, each one +3: Bathhouse, Laundry, Infirmary, Common Room
 Prestige    Library ◆26 ^1 · next research ◆10, each one +5: 7 to pick
 Production  Work Yard wood 4.7 a week ^3 · Farm vegetables 6 a week ^1 · 3 to research
 Captives    research Prison ◆2
 Quests      War Room ^1 · Inn · Market ◆4
More: research map · research upkeep
Choices: 1-4 buy · 5-9 open a building · 10 map · 11 upkeep · 12 back
```

```
research mess hall
🍲 MESS HALL · Mercs eat here. What they eat is their Food Morale.
Food a merc +1.4 [#######:::......] (Raw vegetables +1.0, Server Yara +0.4) · 2 of 6 mercs reach their next level
[v] Mess Hall
    [v] 🥕 Raw vegetables: +1 Food a merc
[v] Long Tables: +15% Food
    [^] 1. 🍖 Roast Meat: +2 Food a merc · ◆2 🪵 1.5 🪙 60 · ! you make 0 meat (Pasture, Market)  [ru25n5]
    [^] 2. 🐟 Fish Fry: +2 Food a merc · ◆2 🪵 1.5 🪙 60                                            [ru25n6]
    [^] 3. 🍎 Fruit Bowls: +2 Food a merc · ◆2 🪵 1.5 🪙 60                                         [ru25n7]
    [v] 🥣 Wooden Bowls: +2 Food a merc (bowls last)
[^] 4. Stone Hall: +15% Food, opens 3 dishes · ◆6 🪚 planks or ⛰ stone 7.5 · 🪙 500               [ru25n3]
    [#] Cooked Meals, Fresh Bread, Cheese Board: +3 Food a merc each · after Stone Hall
[#] Feast Hall: +15% Food, opens 3 dishes · after Stone Hall
    [#] Honey Cakes, Feast Nights, Glazed Crockery: +4 Food a merc each · after Feast Hall
[oo Lv0] 5. Hearty Portions: Food +5% a level, +1.4 → +1.5 a merc · 🪙 120                     [gb25]
look <n> shows the before and after · <n> buys it
```

```
look 1
🍖 ROAST MEAT · Mess Hall · on the menu
"Smoke and fat bring them to the table early."
Mercs also eat meat: +2 Food a merc while meat is in stock
Food a merc: now [#######.........] 1.4 → after [#######:::::::..] 3.4 · Morale a merc 4.1 → 6.1 · 2 mercs reach their next level · counts at End week
Needs: [v] Long Tables · ! meat: you make 0 a week (Pasture; Market 🪙4 each)
Costs: ties up ◆2 (42 free) · 🪵 wood 1.5 (have 14) · 🪙 60 (have 571)
Choices: 1 buy Roast Meat · 2 back
```

- **A blocked buy** prints its reasons one per line, instead of a buy choice.
- **`research want morale`** prints the six-need bar first ("Food +1.4 · Drink +1.0 · Hygiene: research ◆7 · … · Entertainment: research ◆7, lowest"), then the Ready list and the buildings filtered to Morale.
- **`research map`** prints the five lanes with their columns as indented lines with arrows.
- **`research upkeep`** prints the Prestige holdings by building, newest first, with `off <n>` / `on <n>`. The disable choices live only here.
- **After a buy,** one line repeats the change ("Bought Roast Meat: Food +1.4 → +3.4 a merc, counts at End week"). A named step or a building prints its reveal line ("Your Bathhouse is now a Sauna: opens Soap Bars, Clean Robes, Coal Stove").
- **Build** places on the next free tile.

## Build plan

0. **Engine first (blocks the honest Mess Hall answer):** D-0490 (a need flows unstaffed once its building stands; Prestige and Morale buildings keep a base unstaffed) and D-0492 (`buildingWp`, the golden check on today's numbers), then the balancer's re-bench (BT-014). This is already queued. Without it, the screen truthfully shows "needs a Server".
1. **Data, read layer and text UI:**
   - names.ts for the four worked buildings;
   - the NodeDef `branch`/`row`/`effect`/`goals` fields;
   - remove eff and add gold nodes, with the save migration and retired ids;
   - costChips, previewBuy, readyList, gaugeScale, sourceOf;
   - the researchMap/buildingTree view models replacing outline.ts;
   - the new `cli/screens/research.ts` (default, building, look, want, map, upkeep);
   - the auto-player's habits (no eff buys; gold-branch buys);
   - tests: tree shape, effect records, unit conversion, preview equals End week, CLI snapshots of the four trees, and a wording lint over every rendered tree of all 39 buildings in both UIs (no `Tier`, `T[1-4]`, `WP of`, `seed`, `no ◆`, `×0`, `uses <same good>`).
2. **GUI slice, the Mess Hall (the playable mock D-0453 asks for):** the top bar, the Ready strip, the rail, the Mess Hall tree, the panel with gauge and ghost, the Buy flow, and the reveal card. It is a plain working screen (memory rule: build a working screen and let play drive the layout). The designer plays it, and the layout is fixed from that read before the rest is filled.
3. **Whole screen:**
   - every building's tree; the map view; "I want more" with the needs bar;
   - the upkeep drawer; deep links from alerts, the Needs screen and merc Morale bars;
   - the Base tile's mini gauge and ^N badge; the building card's role line, gauge and Upgrades button (its upgrade list removed);
   - the phone layout at a 720 px break;
   - a GUI script on 5199 with AI off (the week.mjs header).
4. **Names for all 39** (about 450 strings), reviewed by the designer in play. The balancer then sets the gold levels' numbers. The Build pick-a-spot mode lands with the Base-grid stage and Research hands over to it.

Size (rough): engine helpers and view models about 500 lines, GUI about 1,000 lines of TSX plus 350 of CSS, CLI about 300, names data about 600 lines, tests about 300. Research.tsx (389 lines) and outline.ts (141) are replaced.

Watch in play:
- the preview must match End week exactly;
- nodes whose before/after is tiny (Oil Lamps ◆41 -> 42) go to the balancer to be made worth buying;
- many "no meat yet" badges early may read as a wall (the source links soften it);
- keep at most two badges per node on phone.

## Open questions

1. **Which view does the screen open on?** My draft opens on one building's tree (the busiest one, or the Library in week 1), with the Civ-style research map one press away. The alternative is to open on the research map and click into buildings. I lean to the building view: the map of 39 buildings is the dense overview that read as unreadable.
2. **Gold that buys Prestige.** D-0491 gives every building a gold-only repeatable branch, but on a Prestige building (the Library's Gilded Shelves) endless gold would buy endless Prestige, against "prestige is ultimately LIMITED". Should a Prestige building's gold branch be capped (my lean: at most 5 levels per named step, so the Prestige-costing steps still gate it), or raise something other than Prestige?
