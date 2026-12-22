# Main-screen HUD survey for a side-on fort screen (16 games)

Written 2026-12-23 for the fort screen (cutaway fort, about 20 units, top data bar, ten menus plus Build along the bottom, view layers at the bottom right).

**How to read this.** Each fact carries a tag:
- **[S]**: a source linked under that game says it.
- **[K]**: it comes from general knowledge of the game and screenshots, not from a page fetched for this report. Check these against a screenshot before relying on an exact position.
- **[E]**: the **HUD share** is my estimate. It is the share of a 16:9 (1920x1080) screen covered by HUD in the default view, with nothing selected and no panel open. It is worked out from the usual sizes of each element in screenshots. These numbers were not measured from pixels.

Several sites blocked automated reading: Game UI Database, the Klei forums and some of PC Gamer returned 403. Where a game's layout could not be sourced, it is tagged [K].

**Corrections to the brief's assumptions:**
- **Civilization VI.** The minimap is at the **bottom left**, with the lens and map-option buttons on it. The unit and command panel and the Next Turn button are at the **bottom right**. Minimap bottom right with the unit panel bottom left was Civ V's layout.
- **Oxygen Not Included** has **no lasting portrait bar**. Duplicants are reached through a counter that you click to cycle through them, and through the full Vitals and Priorities screens.

---

## 1. Civilization VI

**Layout:**
- **Top bar:** a thin strip, about 2.5–3% of the screen height.
  - Left side: yields (science, culture, faith, gold, tourism) and strategic and luxury resources [S: CQUI notes on the top bar; S: GamePressure puts faith at the top right].
  - Right side: reports, turn number and date, clock, and menu [K].
- **Top left:** a small cluster of round buttons for research and civics progress, government, religion, great people, great works and climate. Each opens a full-screen or side panel [K; S: GamePressure lists these panels].
- **Top right, under the bar:** the diplomacy ribbon of leader portraits [K].
- **Bottom left:** the minimap, about 16% of the screen width by 20% of its height. Above it sits a row of small buttons: Lenses, Map Pins, Map Options and Strategic View [S: GamePressure, "lower-left corner"; S: CQUI, "the lenses panel shows a scroll bar when larger than the screen"].
- **Bottom right:** the round action/Next Turn button. Before ending the turn it changes into prompts such as "Choose Research" [S: GamePressure controls guide; S: Steam comment]. Next to it sits the unit or city command panel: portrait, stats, and action icons above it [S: Civ wiki, "Command Tab, found at the bottom right part of the UI"].
- **Right edge:** a column of notifications [K].

**Unit list:**
- There is no lasting unit roster. You select one unit at a time, and units carry flags on the map.
- Players asked for a unit list, and it was added by mods (Unit Management mod, Map Trix's Shift+U unit list) [S].

**Menus:** the corner buttons at the top left, plus hotkeys. Panels slide in from the side and dim the map, or take the full screen for the tech and civics trees [K].

**Layers:** "Lenses" are switched by the lens button on the minimap, which opens a short vertical list. Some lenses switch on by themselves for context, such as the Builder or district lens when you place a district [S: Civ VII Civilopedia describes the same model; K for VI]. Players want lens hotkeys and more lenses (CQUI adds Builder, Archaeologist and Routes lenses) [S].

**HUD share [E]:** about 12–15% of the screen. That is the top bar at 3%, the minimap block at about 4%, the bottom-right action and unit block at about 4–6% when a unit is selected, and the top-left cluster at about 1.5%. The map gets about 85%+, and the map runs *under* every element (no HUD element boxes it in).

**Praise and complaints:**
- Praised as clean and readable from far zoom.
- The main complaint is missing information: no tile-yield breakdown on hover (PC Gamer "14 tiny things"), no unit list, no lens hotkeys. CQUI exists to add that information without adding size [S].

**Sources:**
- https://www.gamepressure.com/sidmeierscivilization6/interface/ze92ba
- https://www.gamepressure.com/sidmeierscivilization6/controls/ze92c0
- https://civilization.fandom.com/wiki/Unit_basics_(Civ6)
- https://github.com/civfanatics/CQUI_Community-Edition
- https://forums.civfanatics.com/resources/unit-management-mod.32294/reviews
- https://www.pcgamer.com/14-tiny-things-that-drive-me-crazy-about-civ-6

## 2. Civilization VII

**Layout:** the same corner skeleton as VI [K].
- Minimap bottom left, with a **Lenses button on the minimap** [S: official Civilopedia: "Others can be activated manually from the Lenses button on the mini-map"].
- **Map Search and the Unit List above the minimap**. The Unit List compares health and movement and gives Sleep, Alert and Upgrade orders in bulk [S: guide].
- Top bar of yields; action/next-turn and the selected-unit panel at the bottom right [K].

**Unit list:** the base game has a unit list above the minimap, opened on demand. Mods add a three-column roster [S].

**Layers:** the lens button plus lenses that switch on by context [S].

**HUD share [E]:** about 12–16% of the screen.

**Praise and complaints:**
- The UI was the top complaint at launch: Steam fell to about 44% positive, and the UI was called "janky", "ugly", "alpha-stage", "overloaded" and "lack of intuitiveness". Firaxis said it was "looking into" the feedback [S].
- Aftermath argued that "bad UI" became a catch-all for deeper problems [S].
- The lesson: missing information and readability hurt more than the layout did. The layout kept VI's skeleton.

**Sources:**
- https://www.civilopedia.net/standard-rules/concepts/world_7
- https://www.pcgamer.com/games/strategy/as-civilization-7-languishes-with-a-mixed-rating-on-steam-developers-say-theyre-looking-into-feedback-about-its-wildly-unpopular-ui
- https://gamesradar.com/games/strategy/civilization-7-devs-looking-into-feedback-as-hardcore-4x-fans-blast-the-game-on-steam-with-44-percent-positive-early-reviews-ripping-into-bad-ui
- https://aftermath.site/civilization-vii-review/
- https://forums.civfanatics.com/resources/unit-list-by-vinay.32905/

## 3. RimWorld

**Layout:**
- **Bottom edge:** one thin tab bar, about 3.5% of the screen height, running the full width. In order: Architect, Work, Schedule, Assign, Animals, Wildlife, Research, Quests, World, History, Factions, then **Menu at the bottom right**. The first eight have hotkeys F1–F8 [S: wiki Menus].
- **Bottom right, above the Menu tab:** a short row of small **toggle icons** ("play settings"): show zones, beauty, roofs, the learning helper, auto-home area, auto-rebuild, and so on [K].
- **Top right:** date, season and temperature, plus speed controls [K].
- **Right edge:** a column of alerts, as text tags ("Need colonist beds", "Colonist idle"), which you click to jump to the cause [K].
- **Top centre:** the colonist bar [K; S: mod pages discuss it at length].
- **Bottom left:** the inspect panel. It appears only when something is selected and is about 22% of the width by 22% of the height [K].

**Unit list (the colonist bar):**
- A row of small portrait boxes across the top centre. Each shows a head and shoulders, the name, a mood-coloured background, and small marks: drafted (crossed swords), mental break, sick, idle, sleeping (Zzz) [K].
- It **shrinks portraits as colonists are added, and wraps to more rows** [K].
- Many mods exist because at 20+ pawns the boxes get tiny. Players ask for "a second row so it doesn't get too small", for grouping and for hiding (Colonist Bar KF, Colonist Bar Hiding, Owl's Colonist Bar). One ultrawide player wanted to "keep the colonist bar centralized instead of sprawling 20+ colonists across the top in a single line" [S].
- Click a portrait to select that colonist; double-click to jump the camera there. Drag to reorder [K].

**Menus:** the bottom tab bar. Each tab opens a panel *above* the bar (Work is a grid of people by job priority). It covers part of the map only while open, and you close it with the same tab or Esc [S/K].

**Layers:** the toggles at the bottom right, plus overlays that turn on with a tool (the beauty overlay while placing). There is no global overlay menu [K].

**HUD share [E]:**
- With 10 colonists: about 9–11%. The bottom bar is 3.5%, the colonist bar about 4% of the height across about 40% of the width, which is about 2% of the screen, the date and alert column about 2–3%, and the toggles under 0.5%.
- With 20+ colonists the bar runs nearly the full width or into two rows: about 4–6%.

**Praise and complaints:**
- Called functional rather than pretty: "RimWorld ui design focuses more on functionality than design" [S].
- The colonist bar at high counts is the main pain point, and the source of a whole family of mods [S].

**Sources:**
- https://rimworldwiki.com/wiki/Menus
- https://steamcommunity.com/sharedfiles/filedetails/comments/2623453038
- https://steamcommunity.com/sharedfiles/filedetails/comments/2270454746
- https://steamcommunity.com/sharedfiles/filedetails/comments/729908976
- https://steamcommunity.com/app/294100/discussions/0/3273561484342259507

## 4. Oxygen Not Included (side-on cutaway colony)

**Layout (current build) [K, partly S]:**
- **Top left:** the cycle clock (a round asteroid icon showing the cycle number and time left), with speed controls next to it. Next to those are four small counters: duplicant count, highest stress, sick count and food [S: GamePressure calls these the "colony summary"]. Under them, the notifications list grows downwards.
- **Top, left of centre:** a row of management-screen buttons: Vitals (V), Consumables (F), Schedule (.), Priorities (L), Skills (J), Research (R), Starmap (Z), Report (E), Database (U) [S: wiki Controls].
- **Top right:** the overlays row of about 15 small icons, F1–F11 and Shift+F1–F4. Next to it is the pinned resources list, which hangs down the right edge [S: the wiki lists overlays and hotkeys]. The 2019 GamePressure guide put overlays in the upper corner beside the tabs.
- **Bottom left:** the build menu, a vertical or row strip of about 14 category icons (Base, Oxygen, Power, Food, Plumbing, Ventilation…). A category opens a flyout grid of buildings. Ctrl+F searches it [S: guide; S: Klei QoL notes].
- **Bottom right:** a row of tools: Dig, Cancel, Deconstruct, Prioritize, Disinfect, Sweep, Mop, Harvest, and so on [S: GamePressure].

**Unit list:**
- **No portrait bar.** Duplicants are found by clicking the duplicant or stress counter to cycle through them [S: Steam thread], or through the full Vitals and Priorities tables.
- Players asked for a hotkey to cycle duplicants [S].
- Marks on the world sprites themselves: status bubbles over heads (stressed, hungry, suffocating) [K].

**Layers:**
- An **overlay switches the whole world into a schematic view** (oxygen colours, the power grid). While one is on, the build menu filters to the matching buildings: the Power overlay shows power buildings [K].
- Overlays switch on by themselves when you pick a matching building or tool, for example the germ overlay for Disinfect [S: the wiki says "also opened by Disinfect"].

**HUD share [E]:** about 8–10% of the screen. Four corner clusters, each about 15% of the width by 6–8% of the height, plus the resource list on the right. The world fills the frame and runs behind everything.

**Praise and complaints:**
- Overlays are the standout praised feature: the world itself becomes the data display.
- Players asked for a movable UI. The build menu, notifications, clock and list windows can't be moved, which led to the Clean HUD and draggable-UI mods [S].

**Sources:**
- https://oxygennotincluded.wiki.gg/wiki/Overlays
- https://oxygennotincluded.wiki.gg/wiki/Controls
- https://www.gamepressure.com/oxygen-not-included/main-screen/z39cfa
- https://www.gamepressure.com/oxygen-not-included/interface/z1c806
- https://ahembree.github.io/guidesnotincluded/the-very-early-game/
- https://steamcommunity.com/app/457140/discussions/0/1738882740679414643
- https://forums.kleientertainment.com/forums/topic/135228-draggable-user-interface-mod/
- https://forums.kleientertainment.com/forums/topic/168832-game-update-november-2025-quality-of-life-update-700348-700386/

## 5. Fallout Shelter (side-on cutaway: the closest match)

**Layout:**
- **Top left:** the dweller count and the happiness percentage [S: GamePressure].
- **Top centre:** three resource gauges (power, food, water), each with a limit line. They flash red during raids [S].
- **Top right:** caps, and the **hammer button that opens build mode** [S].
- **Bottom right:** the Pip-Boy button, which bundles storage, collection, objectives and settings [S: GamePressure].
- **Left edge:** small icons (objectives, lunchboxes, camera) [S/K].
- **Everything else is the vault cutaway**, with pinch or scroll zoom.

**Unit list:**
- **There is no lasting list.** A sortable list (by name, happiness, SPECIAL stat or job) opens from the top-left population icon [S: TrueAchievements].
- Assignment is **drag a dweller from the world into a room**. Rooms show the SPECIAL letter they need and an occupancy number [K].

**Layers:**
- Build mode (the hammer) dims the vault and shows the empty slots you can build in [K].
- Rooms that are ready show a collect bubble icon over them [S].

**HUD share [E]:** about 6–8% of the screen. A top strip about 5% high and one bottom-right button about 3%. The vault gets about 92%.

**Praise and complaints:**
- Praised as clear and toy-like.
- The dweller list became "completely unwieldy later in the game" at around 100+ dwellers [S].
- Touch selection was inconsistent: "selecting a dweller might pan the view and block resource collection" [S].
- Finding a specific dweller in a big vault is the classic complaint.

**Sources:**
- https://www.gamepressure.com/falloutshelter/interface-and-icons/z57a85
- https://www.trueachievements.com/game/Fallout-Shelter/walkthrough/2
- https://www.gameskinny.com/g33tr/bethesdas-fallout-shelter-game-review
- https://hyperlogos.org/blog/drink/Whats-Wrong-Fallout-Shelter
- https://www.androidpolice.com/2015/06/25/game-review-fallout-shelter-is-a-beautiful-truly-free-game-but-extended-play-reveals-no-heart-or-soul/

## 6. Darkest Dungeon (the hamlet) and Darkest Dungeon II

**DD1 hamlet [K]:**
- **The world:** a painted panorama of the town fills the screen. Buildings are clickable hotspots on the picture: Stage Coach, Tavern, Abbey, Guild, Blacksmith, Sanitarium, Survivalist, Nomad Wagon [S: wiki lists the buildings].
- **Right edge:** the **roster** as a vertical scrolling column of hero cards. Each card has a portrait, name, class, level and a **stress bar**, plus a count of heroes against barracks size. It takes about 18% of the width over most of the height [K].
- **Top:** a thin strip of gold and the heirloom currencies [K].
- **Bottom right:** the Embark button [K].
- **Assignment by drag:** you drag a hero card from the roster onto a building's treatment slot (tavern bar, abbey pew, sanitarium bed). Busy heroes grey out in the roster with the building's icon [K].

**DD2 [S]:** no lasting town hub. Instead an inn between regions and a "busy fold-out UI" for inventories, character screens and the map. The menus are "clearly designed with mouse and keyboard in mind".

**HUD share [E]:** about 20–22% of the screen in the hamlet. The roster column is the large item, but it overlays the edge of a picture painted to leave that edge quiet.

**Praise and complaints:** the hamlet is praised for mood. The roster column gets long with 25+ heroes (the barracks upgrade to 28+), and players depend on its sort buttons [K].

**Sources:**
- https://darkestdungeon.wiki.gg/wiki/Estate
- https://darkestdungeon.wiki.gg/wiki/Locations_(Darkest_Dungeon)
- https://xxlgamer.cz/recenze/exit/1142
- https://gamingtrend.com/reviews/darkest-dungeon-ii-oblivion-edition-review-a-spark-in-the-gloam
- https://goonhammer.com/darkest-dungeon-ii-early-access-launch-a-new-game-that-hates-you

## 7. XCOM 2: the Avenger (side-on cutaway base)

**Layout:**
- **The world:** a 3D side-on cutaway of the ship, an "ant farm" with a fixed top deck and a 3x4 grid of excavated rooms [S: base guides].
- **Bottom:** a row of labelled room shortcuts across the screen (Command, Research, Engineering, Armory, plus Geoscape), with hotkeys (Geoscape = 1) [S: Pixel Twelve; S: shortcut list].
- **Top:** a thin resource strip (supplies, intel, alloys, elerium, power, engineers, scientists) [K].
- **Clicking a room or shortcut flies the camera into that room** and opens its own screen [K].

**Unit list:** soldiers are not shown on the base screen as a list. The Armory opens a full-screen roster list [S/K]. Engineers are placed into room staff slots shown on the room itself [K].

**Layers:** none. The base view is a single mode; the build grid shows when you pick an empty room [K].

**HUD share [E]:** about 8–10% of the screen. A bottom bar about 6% high and a top strip about 3%. The cutaway gets about 90%.

**Praise and complaints:**
- Praised for life and readability: you see your people working.
- Complaints are about camera fly-in waits between screens, and bugs in hotlinks such as the Armory-to-Geoscape link in Avenger Defense [S: Steam comment].

**Sources:**
- https://pixeltwelve.com/guides/xcom-2-beginner-guide-first-mission-cover-overwatch
- https://keyboardista.pages.dev/en/shortcuts/xcom2
- https://www.gameskinny.com/fbdba/xcom-2-base-building-guide
- https://xcom2.wiki.fextralife.com/Avenger
- https://gameinformer.com/games/xcom_2/b/pc/archive/2015/08/20/get-an-inside-look-at-xcom-2-s-avenger-base-in-gamescom-briefing
- https://www.feralinteractive.com/en/manuals/xcom2/latest/steam/

## 8. This War of Mine (side-on cutaway shelter)

**Layout [S: Game Developer UX analysis]:**
- **Top:** a white bar with day, time and temperature, plus the **End Day button**. The author calls these the most used functions, but also notes the bar is "more noticeable than necessary".
- **Top left:** utility buttons.
- **Top right:** a half-transparent exit button.
- **Bottom right:** **character cards** (portrait plus status effects) that work as buttons to switch survivor.
- **Actions sit in the world:** round icons on objects (craft, upgrade, sleep). They double as progress rings, with an x to cancel.

**Unit list:** 3–5 portrait cards at the bottom right. Criticised because "a very small space between cards" makes switching hard [S].

**Layers:** none. The building cutaway shows only what the survivors can see [S: GamesBeat].

**HUD share [E]:** about 10–12% of the screen.

**Praise and complaints:**
- Praised: the flat UI over the moody 3D scene reads clearly, and the round in-world icons are efficient [S].
- Criticised: the HUD is scattered, and the author proposes grouping it "in one place" to give the world more room [S].

**Sources:**
- https://gamedeveloper.com/design/learning-and-improving-upon-this-war-of-mine-a-ux-ui-analysis
- https://gamesbeat.com/this-war-of-mine-sucks-you-into-your-role-as-a-civilian-in-war-review/
- https://www.softpedia.com/reviews/games/pc/This-War-of-Mine-Review-465376.shtml

## 9. Sultan's Game

**Layout [K]:** a tabletop, not a world view. Card slots and character cards sit on a table, a resource strip runs at the top, and the Sultan's card and countdown sit to one side. Your people are cards.

**Unit list:** cards in a tray or hand that you drag into slots [K].

**HUD share [E]:** most of the screen is UI. The "world" is the card table itself.

**Praise and complaints:** "the UI is beautiful, but messy". Small text is the top complaint, and the Steam Deck rating notes small text [S]. Bossrush found dice and re-roll controls hard to understand [S].

**Sources:**
- https://bossrush.net/2025/04/06/game-review-sultans-game/
- https://gamegeeker.com/games/sultan-s-game-3117820?market=US
- https://vaporlens.app/app/3117820/sultans_game
- https://steamdb.info/app/3117820
- https://www.pcgamer.com/games/card-games/you-really-should-sultans-game-a-beautiful-cruel-card-shuffler-which-launched-on-steam-recently

## 10. Frostpunk 1 and 2

**Frostpunk 1 layout:**
- **Top:** small resource meters for wood, coal, food and steel [S: review].
- **Top centre:** temperature, time and the forecast [K].
- **Bottom:** the **big Hope and Discontent bars**: "I spend more time staring at the bigger meters at the bottom" [S].
- **Bottom centre:** a row of build categories [K].
- **Top right:** buttons for Book of Laws, research and economy [K].
- **Heat overlay:** a thermal view where the generator glows red and yellow and the edges show cold blues [S: Vice].
- The console version replaced all this with a radial "Command Hub" [S: Game Developer].

**Frostpunk 2:** at launch the HUD was criticised as hard to read, with a white scheme and clutter. 11 bit reworked it: a clearer HUD, a new construction menu, and Idea Tree readability [S].

**Unit list:** none. People are counts (workers, engineers, sick); the game has no individuals' list.

**Layers:** a heat overlay button plus a hotkey. FP2 adds district and region map layers [K].

**HUD share [E]:** FP1 about 10–12% of the screen. FP2 about 15–18%, and that density drew criticism.

**Praise and complaints:**
- FP1's two big emotional meters at the bottom are praised as the "mechanical representation of empathy" [S].
- FP2 drew "players complain about UI" in negative Steam reviews [S: Kotaku].

**Sources:**
- https://www.pcgamer.com/frostpunk-review/
- https://www.vice.com/en/article/the-industrial-apocalypse-of-frostpunk-is-more-truth-than-fiction
- https://gamedeveloper.com/design/the-simple-most-difficult-challenge-of-bringing-frostpunk-to-consoles
- https://www.pcgamesn.com/frostpunk-2/ui-improvements
- https://gamesradar.com/games/city-builder/the-game-is-challenging-enough-already-frostpunk-2-devs-reveal-user-friendly-changes-in-the-works-since-the-survival-city-builders-delay
- https://kotaku.com/frostpunk-2-city-builder-steam-reviews-1851675274
- https://www.gamewatcher.com/frostpunk-2/review

## 11. Against the Storm

**Layout [K]:**
- **Top left:** a row per species of villager, with **resolve meters**.
- **Top centre:** the **reputation and impatience bars**.
- **Top right:** the calendar, season and storm timer, plus Forest Mysteries.
- **Bottom centre:** the construction bar of building categories, now with names and a wider menu [S: dev hotfix].
- **Side edges:** buttons for orders, trade and deeds.

**Unit list:** species as groups, not individuals. Workers show as small portraits in **building worker slots**, and you click a slot to assign a species [K].

**Layers:** "recipes" and goods panels are opened on demand. Overlays for building range appear contextually while placing [K].

**HUD share [E]:** about 12–15% of the screen.

**Praise and complaints:**
- A minimalist UI redesign met "mixed responses": players found it less readable and missed the old ornament.
- Eremite's answer: "The ability to conveniently control the game is our top priority". They made checkboxes larger, highlighted the selected speed, named buildings in the construction menu, and planned to add back "some of the older character" [S].
- The lesson: stripping decoration alone did not win players over.

**Sources:**
- https://eremitegames.com/interface-hotfix-we-hear-you/
- https://www.indiedb.com/news/interface-update-is-here
- https://thunderstore.io/c/against-the-storm/p/DGH/WorkplaceOverhaul/

## 12. Prison Architect

**Layout [S: Chinese fan wiki, translated; marked outdated Oct 2022]:**
- **Top bar:** Danger Meter, Day, Bank Balance, Daily Cashflow, Guards (available / total), Prisoners (total / capacity). The bar is draggable.
- **Bottom bar**, in this order:
  - Menu buttons: Foundations, Materials, Rooms, Objects, Staff, Utilities, Deployment, Logistics, Intelligence, Emergencies, Clone, Planning.
  - Emergency buttons: Freefire, Shakedown, Lockdown, Bangup, Roll Call.
  - The Reports button.
- **Top right:** the clock, regime and game speed.
- **Top left:** a to-do list of grants, intake and more.
- **The prison view** fills the rest.

**Unit list:** none on the main screen. Staff and prisoners are found in Reports or by clicking them [S/K].

**Layers:**
- Some **layers are bottom-bar menus themselves**. Utilities switches to wiring and pipes; Intelligence switches to the contraband view [S].
- The Reports screens were reworked to "fit across the bottom of the screen" on console [S].

**HUD share [E]:** about 10–12% of the screen. A bottom bar about 5–6%, a top bar about 3%, and the to-do list about 3%.

**Praise and complaints:** the dense bottom bar of about 15 buttons works because each opens a small flyout menu [S].

**Sources:**
- https://wiki.biligame.com/prisonarchitect/?curid=344
- https://gamepressure.com/prisonarchitect/bureaucracy/zf51fc
- https://paradoxinteractive.com/games/prison-architect-2/news/feature-highlight-prison-tools

## 13. Two Point Hospital

**Layout [S: Magic Game World guide]:**
- **Bottom left:** one compact main panel with icon groups:
  - Region map.
  - Build menu (Rooms, Items, Hire).
  - People overviews (staff, patients, illnesses).
  - Finances (overview, prices, loans).
  - **Visual overlays**, such as Attractiveness, which turns pleasant areas green.
- **Bottom right:** money (hover for income and profit), reputation, level, Kudosh, speed, and the calendar.
- **Top right:** tabs for objectives and challenges.
- **Above the money:** mail icons.

**Unit list:**
- A staff overview table, opened on demand. Each person also has a mood or need bubble in the world [K].
- Players say going down the staff list "one by one can be LONG if you have over 20 staff" [S].

**Layers:** overlays are a group in the bottom-left panel, so they sit in a corner cluster [S].

**HUD share [E]:** about 7–9% of the screen. Two bottom corner clusters each about 18% of the width by 10% of the height, plus small tabs at the top right. The centre-bottom is **left open to the world**.

**Praise and complaints:**
- Widely praised: "largely excellent UI" and an "indispensable tool" (PC Gamer), "incredibly intuitive" (Keengamer), "clean and helpful" (Gamespace) [S].
- Staff management at 20+ staff is the friction point [S].

**Sources:**
- https://www.magicgameworld.com/two-point-hospital-ui-and-reading-your-menus/
- https://www.pcgamer.com/two-point-hospital-review/
- https://www.keengamer.com/articles/reviews/two-point-hospital-review/
- https://gamespace.com/reviews/two-point-hospital-review/
- https://community.twopointcounty.com/two-point-studios/two-point-campus/forums/3-ideas-suggestions/threads/565-better-staff-management-screen-and-suggestions?page=1

## 14. Going Medieval

**Layout [K]:** a RimWorld-like layout.
- **Top:** a settler portrait row.
- **Top right:** resources, date and speed.
- **Bottom left:** build and management menus.
- **Bottom:** a layer slider. The game is 3D with Z-levels, so slicing the floor view is the key layer control.

**Unit list:** a portrait row, as in RimWorld [K]. A demo battle bar drew "unit counts blend in with unit portraits" [S].

**Layers:** a floor-level slice control, plus overlays for room type and temperature [K].

**HUD share [E]:** about 10–12% of the screen.

**Praise and complaints:**
- Reviews are mixed: a "cluttered interface", a "tricky-to-read user interface" (Gamereactor), and build-menu icons shown as building pictures rather than symbols [S].
- Others found it "clean, readable" [S].

**Sources:**
- https://vaporlens.app/app/1029780/going_medieval
- https://www.gamereactor.eu/?p=92867
- https://itch.io/post/5595338
- https://thegeek.games/?p=126332
- https://www.cgmagonline.com/review/game/going-medieval-pc/

## 15. Timberborn

**Layout:**
- **Top left:** population, well-being and day or cycle [S: guides].
- **Top:** goods and resource counters; the guides disagree on exact placement [S].
- **Bottom centre:** the **toolbar of tool groups**. Each opens a submenu "centered above the toolbar" [S].
- Overlays are opened from the top toolbar or by hotkeys [S, one guide].

**Unit list:** none on screen. Beavers are counts, with a Population Management panel opened on demand [S: wiki index].

**HUD share [E]:** about 8–10% of the screen.

**Praise and complaints:** the UI was built in Unity UI Toolkit. Unity's case study covers its complex runtime UI [S].

**Sources:**
- https://timberborn.wiki.gg/wiki/User_Interface
- https://www.gamepressure.com/timberborn/interface/z210188
- https://www.ludo.guide/guide/timberborn/getting-started/understanding-the-user-interface-ui
- https://unity.com/resources/timberborn

## 16. Battle Brothers (the mercenary-company world screen)

Kingdom Come: Deliverance has no company-management screen, so it was skipped.

**Layout [K, partly S]:**
- **The world:** a painted world map fills the screen; reviewers say it "almost looks like a painting" [S].
- **Top centre:** a compact strip of gold, food, tools, medicine and ammo, the day and time with the clock, and a few buttons (company, inventory, camp, relations, obituary, options). It holds a camera-lock toggle that also has a hotkey [S].

**Unit list:**
- Not on the world screen. The **company screen is a full-screen overlay**: a formation grid of 2 rows by 9, plus reserves, with a paper-doll and inventory beside it [K].
- The roster caps at 20 [S: PC Gamer].
- Character portraits are full-body sprites with mood icons [K].

**Layers:** none [K].

**HUD share [E]:** about 4–5% of the screen. It is the leanest world screen in this survey.

**Praise and complaints:**
- PC Gamer: "The company management screen, and the surrounding menus, are my biggest complaint", and "clunky inventories" [S].
- The developers rebuilt the UI library and resized dialogs to reduce scrolling [S].
- They added separate UI and scene scale sliders for high resolutions [S].

**Sources:**
- https://www.pcgamer.com/battle-brothers-review/
- https://rpgwatch.com/forum/threads/33474/unread
- https://techraptor.net/content/battle-brothers-preview
- https://sevastromo.github.io/2022/08/03/Battle-Brothers-Review.html

## 17. Crusader Kings III (a dense HUD done well)

**Layout [K]:**
- **Bottom left:** your character's portrait, with the main menu buttons (Realm, Military, Council, Court, Intrigue, Faith, Culture, Decisions, Lifestyle) set around it.
- **Top left:** resources: gold, prestige, piety, dread.
- **Top right:** date and speed.
- **Right edge:** the **Outliner**, a collapsible list of characters, armies and holdings.
- **Bottom right:** a **row of map-mode buttons**.
- **No minimap.** The map's look changes with zoom level instead: "no longer features a minimap, tying different map views to levels of zoom" [S].

**Unit list:** the Outliner, collapsible by section and pinnable [K].

**Menus:** windows slide over the left part of the map and leave the map interactive. Design notes for the console version: "Avoiding the use of lots of fullscreen menus that potentially break the immersion of gameplay was a driver"; "most of the community want as much information at their fingertips as possible"; "flicking between menus, the map and popups" is a core flow [S].

**Layers:** the map-mode row at the bottom right, plus hotkeys. On console, a Map View radial [S].

**HUD share [E]:**
- About 12–15% of the screen with the Outliner closed, about 22% with it open.
- An open character window covers about 35% of the screen, but the map keeps running beside it.

**Praise and complaints:**
- The art direction aimed for "breathing room" and illustrated, context-sensitive UI [S: Dev Diary 28].
- Praised as far more approachable than CK2. Tooltip-within-tooltip nesting holds the depth [K].

**Sources:**
- https://www.paradoxinteractive.com/games/crusader-kings-iii/news/ck3-console-dev-diary-3-uiux-and-controls
- https://gamewatcher.com/previews/crusader-kings-iii-preview/13180
- https://forum.paradoxplaza.com/forum/threads/ckiii-dev-diary-28-art-focus.1393627/
- https://gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux

---

## HUD share at a glance [E]

The HUD share is for the default view with nothing selected. "World" is the share of the screen where the world shows clear, with no HUD over it.

| Game | HUD share | World share | Where the big panels live |
|---|---|---|---|
| Battle Brothers | 4–5% | about 95% | full-screen company overlay, opened on demand |
| Fallout Shelter | 6–8% | about 92% | dweller list behind the top-left icon |
| Two Point Hospital | 7–9% | about 91% | bottom-left icon groups that open windows |
| XCOM 2 Avenger | 8–10% | about 90% | each room opens its own screen |
| Oxygen Not Included | 8–10% | about 90% | management screens from the top-row buttons |
| Timberborn | 8–10% | about 90% | submenus pop up above the bottom toolbar |
| RimWorld (10 colonists) | 9–11% | about 89% | tab panels rise above the bottom bar |
| RimWorld (20+ colonists) | 12–14% | about 86% | the colonist bar fills the width or wraps |
| This War of Mine | 10–12% | about 88% | cards at the bottom right |
| Prison Architect | 10–12% | about 88% | flyouts above the bottom bar; Reports |
| Frostpunk 1 | 10–12% | about 88% | Book of Laws and similar as overlays |
| Going Medieval | 10–12% | about 88% | the RimWorld pattern |
| Civ VI / VII | 12–16% | about 85% | side panels; full-screen trees |
| Against the Storm | 12–15% | about 86% | side panels |
| CK3 | 12–15% (22% with the Outliner) | 78–88% | windows over the left of the map |
| Frostpunk 2 | 15–18% | about 83% | criticised as dense |
| DD1 hamlet | 20–22% | about 78% | the roster column is always open |

**How panels that hold a lot stay out of the way:**

1. **Closed by default, opened by a button or hotkey.** RimWorld tabs, ONI's V/F/L/J screens, Two Point's overviews, the Fallout Shelter dweller list, the Civ unit list.
2. **They float over the world only while open,** anchored to the bar that opened them. RimWorld panels rise from the bottom bar; Timberborn submenus sit "centered above the toolbar"; Prison Architect flyouts work the same way.
3. **The world keeps running and stays clickable beside the panel.** CK3 does this on purpose: "avoiding fullscreen menus".
4. **Panels appear only for what is selected.** The inspect or unit panel exists only while something is selected (RimWorld bottom left, Civ bottom right).
5. **Full-screen takeovers are kept for deep management only.** Battle Brothers' company screen, the Civ tech tree, XCOM's Armory. Players accept these for rare, deep tasks, but complain when they are needed often (PC Gamer on Battle Brothers).
6. **Collapsible sections.** The CK3 Outliner, ONI's pinned resources.
7. **Semi-transparency is rare.** This War of Mine's half-transparent exit button is the only clear case found. Games prefer small and opaque over big and translucent.
8. **The world shows the state itself, instead of panels.** Mood bubbles over heads (ONI, Two Point), collect bubbles over rooms (Fallout Shelter), round progress icons on objects (This War of Mine).

---

## Synthesis

### (a) The common HUD skeleton

- **Top edge:** one thin strip, 2.5–4% of the screen height, of resource counters (icon plus number) and the date or turn. Speed or time controls and the "end turn" or "end day" button go at the **top right** or the **bottom right**.
  - Civ: the Next Turn button at the bottom right.
  - This War of Mine: End Day in the top bar.
  - RimWorld, Prison Architect: speed at the top right.
- **Bottom edge:** the **menu bar**, either a full-width thin tab strip (RimWorld 3.5%, Prison Architect about 5%) or a centre toolbar (Timberborn, Frostpunk build categories, the XCOM room shortcuts).
  - Its menus open **upwards** as flyouts or panels.
  - The **build menu sits in the bottom row**, at the bottom left (ONI, Two Point) or bottom centre (Timberborn, Frostpunk, Prison Architect).
- **Bottom right:** **context or "what am I looking at" controls**: overlay and map-mode toggles (RimWorld toggles, CK3 map modes, Two Point overlays at the bottom left), the minimap (Civ V), and the selected unit plus end turn (Civ VI and VII).
- **Bottom left:** the selected-object inspect panel (RimWorld) or the minimap with lenses (Civ VI and VII) or your leader (CK3).
- **Right edge:** a narrow column of alerts or notifications (RimWorld, Civ) or a collapsible list (CK3 Outliner, ONI resources).
- **Top centre:** the people bar, if there is one (RimWorld, Going Medieval), or the key emotional meters (Against the Storm reputation; Frostpunk 1 puts hope and discontent at the bottom).
- **The middle about 60% of the screen is never covered** in the default view in any of these games.

### (b) Patterns for a list of about 20 people that doesn't waste space

1. **Shrinking portrait strip along one edge (RimWorld).**
   - A row of small heads with mood-coloured frames and state marks (drafted, sleeping, broken, idle); click selects, double-click finds.
   - The cost: at 20+ the heads go tiny, and players ask for 2 rows or grouping. For 20 people, plan **2 rows of 10** or **grouping by room or job** from the start.
   - At about 40x48 px per head, 2 rows of 10 take about 420x100 px, about 2% of a 1080p screen.
2. **No list: people live in the world, and assignment is drag in the world (Fallout Shelter, XCOM, ONI).**
   - Marks sit over each sprite (bubble icons). A counter in the top bar opens a sortable list, or cycles through people.
   - The cheapest pattern in screen space; it fits a cutaway fort best.
   - The cost: hard to find a given person at scale ("completely unwieldy" in Fallout Shelter). It needs a click-to-cycle or find control.
3. **Roster column on demand (Darkest Dungeon hamlet).**
   - A vertical column of compact cards (face, name, level, stress bar) that you **drag onto building slots**. Busy people grey out with the building's icon.
   - It suits "assign people to rooms" exactly, but DD keeps it open (about 18% of the width).
   - Better: show it **only in the Jobs layer**, as a slide-in column on one side, with idle people first.
4. **Slots on the rooms themselves (Against the Storm, This War of Mine's in-world icons, XCOM engineer slots).**
   - Each room shows its worker faces or empty slots in a small badge in the world, so the world is the list.
   - Unassigned people collect in a small "idle" tray (about 10 faces) at one edge.
5. **Collapsible grouped list (the CK3 Outliner).**
   - A narrow right-edge list, grouped (mercs / thralls / out on quest), each group closable, the whole list closable to a tab.
   - Good for a "who is away" summary without a full screen.

### (c) Switching overlays and layers

- **Hotkeys, always.** ONI F1–F11 plus Shift; RimWorld F1–F8 for tabs. Players complain loudly when they are missing (Civ VI lens hotkeys, ONI duplicant cycling).
- **One small icon row or cluster in a corner**, each icon one layer: ONI's top-right row, RimWorld's bottom-right toggles, CK3's bottom-right map modes. **Bottom right is the most common place** for "how am I viewing the world" controls. It sits next to the minimap or speed in strategy games.
- **One button that opens a short list** (the Civ lens button) saves space but costs a click. Use it for 6+ layers; for 4 layers (Rooms, Jobs, Toggles, Decorate) a **visible row of 4 icons** is better.
- **Switch layers by context too.** ONI turns on the germ overlay for Disinfect and power for power buildings; Civ shows the district lens when placing; RimWorld shows the beauty overlay while placing. Choosing a Build item could switch to the Rooms layer, and dragging a unit could show the Jobs slots.
- **The active layer must be obvious:** a highlighted icon plus a world-wide change of look (ONI and Frostpunk tint or schematic the whole world). Toggles (front-fade, labels) are on/off icons kept apart from the mutually exclusive layer icons.

### (d) Do and don't for a screen where the world must dominate

**Do:**
- Keep the default HUD at **8–12% of the screen**. The top bar is about 3–4% high and the bottom menu bar about 4–6%; corner clusters stay under 20% width by 10% height each. That leaves about 88–92% to the fort, which is the band of Fallout Shelter, XCOM, ONI and Two Point.
- Let the world **run under the bars**: draw the fort full-screen and overlay thin opaque bars, rather than boxing the world into a frame.
- Open menus as **flyouts or panels rising from the bar that opened them**, covering the world only while open. Same button or Esc to close; the world stays live beside them (CK3, RimWorld).
- Put **state in the world**: bubbles over units (mood, injury, idle), room badges (staff slots, output), so no list is needed to read the fort (Fallout Shelter, ONI, This War of Mine).
- Give **hotkeys** to the ten menus, Build, and each layer, and show the key on the tooltip.
- Make the people list **appear in the Jobs layer only**. Elsewhere use a top-bar counter (idle count, wounded count) that opens or cycles to people.
- Keep **one compact bottom-right cluster** for view controls (the 4 layer icons, plus front-fade, labels and zoom), the way RimWorld and CK3 do.
- Use a **full screen only for deep, rare screens** (the Battle Brothers company screen, the Civ tech tree). Even then, players criticise clunky full-screen menus when they are needed often.

**Don't:**
- Don't keep big panels open by default: the DD1 roster column and the Frostpunk 2 density (15–22%) are the outliers that get criticised.
- Don't build an ever-growing single-row portrait bar (RimWorld at 20+), and don't put tiny cards with tight gaps (This War of Mine "very small space between cards").
- Don't scatter elements around all four corners and edges with no grouping; This War of Mine's own UX analysis asks to group them "in one place" for world room.
- Don't use a bright or white bar that pulls the eye (This War of Mine's white top bar, Frostpunk 2's white scheme).
- Don't use small text: it is the number-one complaint for Sultan's Game and Frostpunk 2 on Steam. Keep text large even if bars grow a few pixels.
- Don't hide information the player needs to plan behind clicks with no hover readout. The Civ VI "can't hover a tile" complaint and the Civ VII launch backlash were about missing or overloaded information, not about where things sat.
- Don't strip the decoration for minimalism alone; Against the Storm's minimal redesign met "mixed responses", and the studio put character back.
