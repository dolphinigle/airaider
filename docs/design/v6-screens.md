# The screens of v6

Every screen of the game: how the player gets there, what it reads, what it sends, which pieces it is made of, and what is still missing. Item 4 of [v6-build.md](v6-build.md) section 14.

**How to read it.** The look and the behaviour of a screen stand in [concept-art.md](concept-art.md); each entry links its notes there, and they are not copied here. What a screen reads and sends is settled in [Views.md](v6-modules/Views.md); what each command does in [all-words.md](v6-modules/all-words.md). This page joins the three and names the holes (section 6). "(n)" is a point of [D-1103](../decisions/). *(Claude's)* marks what I settled for the builder.

**Pictures** are named without folder and ending: `screens/fort-1-busy` is `docs/img/concept-art/screens/fort-1-busy.jpg`. They are concept art, not a fixed direction: where two disagree, one rule holds for the whole game (3713). Where a playable mock is named in the notes, the mock decides what a press does.

**Sections:** 1 [The map](#1-the-map-of-the-screens) · 2 [The screens one by one](#2-the-screens-one-by-one) · 3 [The Kit](#3-the-shared-pieces-the-kit) · 4 [Rules for all](#4-the-rules-for-all-screens) · 5 [The text game](#5-the-text-game) · 6 [Holes](#6-holes) · 7 [Questions](#7-questions-for-the-designer)

## 1. The map of the screens

### How screens lie on each other

*(Claude's, from the accepted pictures.)* The app keeps one stack. Each thing opened lies on top; closing takes off the top and shows what was under it as it was: same tab, same person picked, same place in the list.

| Layer | What is on it | How many at once | How it goes |
|---|---|---|---|
| **Ground** | The title, or the fort. The fort wears one of six dresses: plain, Data view, Build, Decorate, Jobs layer, Toggles layer | one | the other dress's button; the same button again gives the plain fort |
| **Page** | Fills the screen under the top bar: a building, the Market, the quest board, the Roster ... | several, each on the one that opened it | its cross or back arrow; Escape |
| **Drawer or panel** | Covers a part of its page, the rest stays live: the side quest's drawer, the battle items, the full goods list, a faction on the Embassy | one a page | its cross, a press outside, Escape |
| **Popup** | A sheet made for one thing, over a darkened screen: a good, a goal's card, an opened story, a small step of Prestige, "Smithy built!" | one; a good opened inside a good replaces it and has Back | its cross or button; Escape |
| **Dialog** | The general dialog: a question, a list, settings | a question may lie on a list | a button; Escape is the harmless answer |
| **On top of all** | The person in the hand, the tooltip, the toast | one each | by themselves |

- **A played scene** (leaving, mid-quest, homecoming, a reveal, a new tier) takes the whole screen without the top bar and gives it back at its end. A press skips a step, never the player's choice. *(Claude's: the top bar is off, as the accepted pictures of the quest and the reveal show none.)*
- **The top bar is on every page and on the fort,** not before the game and not in played scenes.
- **Escape** closes the top thing; with nothing open on the fort it opens the menu (3104).
- **A page that leads to another page puts it on top** (3713). So "back" from the teaching screen returns to the captive it was opened for.
- **What a save keeps of all this** is only the `Desk` ([v6-foundations.md](v6-foundations.md) section 6): the last tab and sorting of each page, the Market's tier switches, the opened rows of the goods bar. After loading, the player always stands on the fort *(Claude's)*.

### The way in: from the fort

| From | Leads to |
|---|---|
| **Left menu,** always there | Build, Goods page, Quests, People (Roster), Goals, Newspaper |
| **Left menu,** with a padlock and "what opens it" until then (3713) | Captives (first captive) · Mail Room (the first retired merc) *(Claude's)* · Teaching (a lesson building) · Fortune, with a number (first ticket or chest, 3717) · Market, Inventory, Relics, Embassy, War Room, Contracts Office (their building) · Journal (a Prestige building with a chapter) · old papers (first year over) |
| **Layer switch,** top right | plain, Data view, Jobs layer, Toggles layer, Decorate |
| **Top bar** *(Claude's, but for the gems and the settings)* | season and week: Calendar · next raid: quest board, that card picked · shield, free Prestige: Prestige menu · gold: last week's report · manpower (the whole company, idle people too, against the limit; a [?] beside it explains manpower, D-1103 point 4784): Jobs screen · Morale: Morale · Terror, Control against Defiance: Terror · captives: captive list · injured, about to leave: Roster, filtered to them · gems: AI credit (3476) · settings: the menu |
| **Goods bar** | a good's popup; its heading: the full goods list |
| **A room** | plain fort and Build: double click for that building's page, a single click opens nothing (4441). Jobs, Toggles: press for that room's details in the goods bar's place. Build: held down, the room is dragged (4385) |
| **A person,** in a room or on a card | press: into the hand, or their page *(see "Dragging")*; right-click: always their popup (4369) |
| **A goal's seal** | press: its step to do now; its line: the goal's card |
| **The board "End Week"** | End the week? |

*(Claude's)* The left menu drawn has twelve places; the list above has nineteen. Two pairs become one: **Newspaper** opens this week's paper in the first year and the old papers, this week's lying on top, from the second; **Contracts Office** is reached from the side quests on the quest board and by pressing its room. That leaves seventeen; the plates get smaller, the order stays.

### The tree

"Back" is one step up unless said. *Italic* = no accepted picture shows this way in, so it is *Claude's*.

| Screen | Layer | Opened from |
|---|---|---|
| **Title** | ground | the start of the program; the menu's "Title screen" |
| New company, seven pages | page | the title |
| Opening story | popup | "Found the company"; closes onto the fort |
| Menu, Save, Load, Options | dialog | Escape or the settings on the top bar; Load and Options also from the title |
| AI credit and its boxes | dialog | the gems; Options; any button that paints; the first start |
| **Fort** | ground | begin or load |
| Goods bar | part of the fort | on the plain fort, Jobs and Toggles |
| Full goods list | panel | *the goods bar's heading* |
| Goods page | page | left menu |
| A good's popup, its chain | popup | any good's icon anywhere (3713) |
| A trait's, an attribute's, a skill's, a person's popup, and every other | popup | their icon or face where it is only mentioned (4104, 4121); where the player wants to go there, the page at once (4137): [popups.md](popups.md) "Popup or page" |
| Data view | dress | layer switch |
| Build layer | dress | left menu "Build"; a goal's step; "Build one first" on other pages |
| Building tree | page | *a button on the Build layer's shelf*; a button on every building's page (4445) |
| "Smithy built!" | popup | by itself after a new building; Look inside, Later |
| Decorate | dress | layer switch |
| Jobs layer | dress | layer switch; by itself while a person is held on the fort (3286) |
| Jobs screen | page | "View all jobs" on the Jobs layer; End the week?; *manpower on the top bar* |
| Toggles layer | dress | layer switch |
| **A building's page,** with its tabs | page | its room on the fort; Look inside; the Jobs screen shows its right half |
| Market | page | left menu; the button on the Market's building |
| **Quest board** | page | left menu; the threat on the top bar; a story that brings a quest; a runaway's "Catch him" |
| Squad | page | "Choose Squad" on a notice |
| Battle items | panel | an item box on the squad page |
| Side quest's drawer | drawer | a side quest's note |
| Leaving | scene | "Send" on the squad page; ends on the quest board |
| Mid-quest, quest complete, homecoming | scene | End Week, when a squad goes; ends on the report |
| **End the week?** | page over the darkened fort | "End Week" on the fort only (2732); the cross goes back |
| Report | page | after End Week and the homecoming; "Next Week" goes on to the newspaper. *Gold on the top bar* opens the last one again: then its board says "Back" |
| Small step of Prestige | popup | over the report, when a step was reached |
| New tier | scene | after the report, when a tier was reached |
| Newspaper | page | when the new week opens; left menu |
| **An epilogue** | popup, one tall sheet | the letter on the paper; an opened letter in the Mail Room; the card of somebody retired where a memory or an old paper names them |
| A story opened | popup | a small news story pressed; a story on old papers or the year's page |
| Special edition | page | the newspaper of a year's first week |
| The year's page | page, scrolls | READ MORE; the Year in Review on the old papers |
| Old papers | page | left menu, from the second year |
| Calendar | page | *season and week on the top bar* |
| **Roster** | page | left menu "People" |
| A unit's page | page | "Open" on a list's right card |
| Character | page | the pencil and "Character" on a unit's page |
| Relations | popup | a unit's page (section 6) |
| **Holiday Room** | page | its room on the fort; the vacation icon on a person *(Claude's)* |
| **Mail Room,** the retired as letters | page | its room on the fort; left menu |
| Teaching | page | left menu; the lesson buildings; "Make a thrall" |
| Captive list | page | left menu; the Prison; the Obedience Classroom; captives on the top bar |
| Morale, Terror | page | Morale and Terror on the top bar; the need buildings |
| **Fortune** | page | left menu |
| Reveal, treasure chests too | scene | "Open 5" or one card; the back arrow returns to Fortune |
| Waiting List ("Who stays" until 4610) | page | the button on Fortune while somebody waits (3847) |
| Relics | page | left menu; the relic on a unit's page; the Reliquary |
| Inventory, using an item | page | left menu; the Warehouse |
| Any other prize | popup | wherever a thing is won outside a quest |
| **Prestige menu,** a painting large | page | *shield on the top bar* |
| Goals, Achievements | page with two tabs | left menu; a goal's card |
| A goal's card | popup | a seal; by itself at most once a week (3014) |
| A goal finished | popup | by itself |
| Journal, map, a picture large | page | left menu; the Zoo opens its map (3224) |

### What comes by itself, and in which order

*(Claude's order; each part is accepted.)* After "End Week": leaving the fort → mid-quest → homecoming → **report** with the small step of Prestige over it → "Next Week" → **new tier**, if one was reached → **newspaper** (who retired or came back is its front) → its special edition in a year's first week → *"They're back!"*, a toast with their face at the bed they were given *(Claude's)* → the fort, with at most one goal finished and one goal's card. A part that has nothing to show is left out. Loading a save shows none of it.

## 2. The screens one by one

**An entry:** the step of [v6-build.md](v6-build.md) section 12 in which it is built · its pictures · its notes. **Reads** = what the view must hold for the picture (the modules it comes from: [Views.md](v6-modules/Views.md)). **Sends** = commands. **Moves** = what is animated beyond the pieces of the Kit. **Full** = what it must stand in the full fort.

Every row of Views has its entry here, but "A unit's card", which is a piece of the Kit (section 3). Each is one view value and one `Screen<TView>` *(Claude's)*; tabs of a building's page are screens of their own inside one frame.

### How full the full fort is

| What | How many | Source |
|---|---|---|
| Mercs and thralls together | 50 | [D-1271](../decisions/D-1271-v6-screens-are-designed-for-the-endgame-company-up-to-50-mer.md) |
| Captives | 4 a Prison room; no limit on rooms but the places and the tier | [Fort](v6-modules/Fort.md) |
| Places | 5 columns × 21 floors (−10 to 10) = 105 | `P.hold` |
| Buildings | 55 kinds, one of each; Dormitory and Prison have several rooms | v5 `data/ledger.json`, and the two of 2027 |
| **The retired** | 100 | [mail-room.md](mail-room.md) |
| **On vacation** | 4 mercs or 8 thralls; 5 with tier 5 | [holiday-room.md](holiday-room.md) |
| People at work in a room | 5 | (2198) |
| Tiles of a building | no last tile (2165); the sheet is drawn for 36 | `screens/building-3-smithy` |
| Goods | 121; at most 12 in one building (Tailor) | v5 `data/balance.json` |
| Recipes | 142 | the same |
| Battle items | 22 | v5 `data/battleItems.ts` |
| Decorations | 163 | assets `v6/decorations` |
| Goals; achievements | 56; 107 | [goals.md](goals.md); [epithets.md](epithets.md) |
| Relics, finds waiting, items | no limit in the rules | [Relics](v6-modules/Relics.md), [Finds](v6-modules/Finds.md), [Items](v6-modules/Items.md) |
| Weeks behind | 160 (ten years) | [v6-build.md](v6-build.md) section 1; (2001) |

**What is recycled** (a list that makes only the rows in sight and fills them anew): Roster, captive list, the letters of the Mail Room, teaching list, unit picker, Who stays, relics and people on the relic page, the Inventory's people, Fortune's lower row, saves, AI credit's History, goals, the Prestige menu's tiers, the year's page. **Everything else shows all it has at once** and must be built for the number above.

### On every screen

**Top bar** · step 3, each group with its module · `screens/top-bar` · [The top bar, on every screen](concept-art.md#the-top-bar-on-every-screen)
- **Reads:** week, season, weeks to the next raid; tier, gold, free Prestige with this week's change, its bar to the next prize, grace weeks; manpower used and limit; Morale, Terror; captives and pens; Control, Defiance; injured, leaving; AI credit left (the session's). What the company doesn't have yet is absent from the view, not zero.
- **Sends:** nothing; opens (section 1).
- **Moves:** numbers count to their new value; "<" turns red.
- **Full:** two sizes of digits, by the width left.

**A good's popup and its chain** · step 3 · `good-guide/01-not-bought-yet` to `good-guide/05-not-made-yet`, `screens/goods-5-potion-with-its-chain` · [A good's popup](concept-art.md#a-goods-popup-notes-for-the-v6-implementor), [The Goods page](concept-art.md#the-goods-page-notes-for-the-v6-implementor)
- **Reads:** stock, weeks left, this week as a sum (made where +, used where −), the Market's price; every use by kind, also locked ones with their tier; the chain with what is missing.
- **Sends:** nothing: it only informs (3658).
- **Full:** the longest chain, and the goods with most uses in two columns.
- **As built** (`Fort/Page/Goods`: `GoodPopup`, `GoodFacts`, `ChainPlan`; `Views/Goods`; the one popup is `Kit/Layers/ThingPopup`). *Claude's:* the lines of the week are the book's own (`Stock`), so they always add up; a dotted line of the chain isn't used now; of the ways to make a good the chain shows the painted one.

**Every other popup** · step 3 the people's and the fort's, 5 fighting, 6 the world · `popup-guide/01-brave` to `popup-guide/07-zombies` · [popups.md](popups.md) *(accepted, 4124 to 4140)*
- **One component,** the good's popup; a kind of thing gives it a view of: picture, name, kind, flavor line, cards of icon, name and number, who has it, one button or none. **A person's and an enemy's are the unit page itself** at 94% of the screen.
- **Reads:** as [popups.md](popups.md) "All things that open one" says for each of the 23 kinds; locked ones grey. **Sends:** nothing.
- **Which press opens a popup and which the page:** the test and the table there (4137). The Kit asks one function with the thing and the place it stands in; no screen decides for itself *(Claude's)*.
- **Full:** a trait that thirty people have, a building with nine goods and six materials.

**An icon's name under the pointer** (4121): every **Icon** of the Kit says its name, unless the name already stands beside it.

**Dragging a person** · step 3; squad 5, side quests 6 · `drag-guide/01-fort` to `drag-guide/07-on-a-quest` · [Dragging a unit](concept-art.md#dragging-a-unit-notes-for-the-v6-implementor)
- **Reads:** for the one held, every place: free or taken, what they would add, the best one, or why not. Asked once when they are lifted (`If`), then again only for the worker pushed out.
- **Sends:** `GiveJob` (also swaps), `TakeOffJob`; on their pages `Seat`, `Lend`, `GiveRelic`.
- **Moves:** they hang and swing; rooms tint; land, cheer, a line in a bubble; fly back; the card shakes when they can't be lifted.
- **Full:** 55 buildings answered in one frame (16 ms).

**The general dialog** · step 2 · `screens/dialog-1-question-red`, `screens/dialog-2-question-gold` · [The general dialog](concept-art.md#the-general-dialog-notes-for-the-v6-implementor)
- **Reads:** the title, one line of what follows, a picture, the deed's words; the loss comes from the command itself.
- **Sends:** the command it asks about. **What asks:** selling an item or relic, `Dismiss`, `CutContact`, `Demolish`, `TurnDown`, `LowerDifficulty`, `SellRelic`, deleting or writing over a save, loading in a game.

**Toasts** · step 3 · no picture, none wanted (3284). **These are the plain notes.** The small banners for an achievement, a recruit or a captive, and the moving popups: [moments.md](moments.md) (4489)
- **Reads:** facts of the last command that have no place on the open screen ("A thrall has no bed"). *(Claude's)* Never for something the player just did and sees.

### Before the game

**Title** · step 7 · `screens/title` · [The title screen, a new company and its opening story](concept-art.md#the-title-screen-a-new-company-and-its-opening-story-notes-for-the-v6-implementor)
- **Reads:** the last save: company, three faces, week, gold; the version number (C44, not drawn).
- **Sends:** nothing. Continue, New company, Load, Options. **Moves:** nothing painted moves (3822).

**New company,** seven pages · step 7 · `screens/start-1-story`, `screens/start-2-roll`, `screens/start-3-create`, `screens/start-4-companions`, `screens/start-5-home`, `screens/start-6-flag`, `screens/start-7-begin` · [The title screen, a new company and its opening story](concept-art.md#the-title-screen-a-new-company-and-its-opening-story-notes-for-the-v6-implementor); rules [new-company.md](new-company.md)
- **Reads:** the draft: story, difficulty with what each changes; the avatar (rolled) or points left and every choice with its price; companions with every fact; places on the map with their land's bonus; name, flag motifs and emblems; `MayBegin` with its reason.
- **Sends:** `NewCompany`, `PickScenario`, `PickDifficulty`, `ChooseWay`, `Wish`, `Roll`, `Choose`, `WriteSelf`, `PickHome`, `NameCompany`, `SetFlag`, `Begin`.
- **Moves:** the flag waves; a rolled person steps in. **Full:** 100 motifs and 100 emblems ([new-company.md](new-company.md)), the voices, 21 skills: pages, not a scroll.

**Opening story** · step 7 · `screens/start-8-opening-story` · [The title screen, a new company and its opening story](concept-art.md#the-title-screen-a-new-company-and-its-opening-story-notes-for-the-v6-implementor)
- **Reads:** the scenario's text with the company's name. **Sends:** nothing.

**Menu, Save, Load** · step 2 · *Save can be pressed only when the fort's own screen is what stands behind the menu (4074); else it is grey and says so* · `screens/dialog-5-menu`, `screens/dialog-3-load` · [The general dialog](concept-art.md#the-general-dialog-notes-for-the-v6-implementor)
- **Reads:** the session: a row a save with fort, name, day, week, gold, mercs, version; automatic ones marked. **Sends:** nothing: the session's own doing. **Full:** the list is recycled; the pictures of the forts come from the loader.

**Options** · step 2 the box, 7 whole · `screens/dialog-4-options` · [The general dialog](concept-art.md#the-general-dialog-notes-for-the-v6-implementor)
- **Grouped by category, in tabs (the designer, point 4640); the one long list was only for the beginning.** *Claude's:* **Sound** (everything, music, effects, voices, surroundings, the name of the music playing) · **Video** (full screen, the rooms' shading) · **Game** (difficulty) · **People** (who is in the pictures, how common each orientation is, pregnancy and children, cruelty to thralls) · **AI** (each kind of text and picture on its own switch, credit) · **Credits**. From the title screen, without a game, Game and People are left out; AI comes with the server. A new setting goes on one of these tabs. It opens on the tab looked at last.
- **Reads:** Profile; difficulty; how common each orientation is; whether men and women are shown; whether couples get children.
- **Sends:** `LowerDifficulty`, `SetOrientations`, `SetShownPeople`, `SetChildren`.
- **As built** (`v6/apps/game/Screens/Options`, its facts `Views/GameOptions`): how the app itself is wanted lies in a file of its own beside the saves, `options.json` (`KeptOptions`), not in the Profile, which only remembers what was done; a change holds and is written at once. Four sliders: Music, Effects, Voices, Surroundings. "New people" opens a second box: how common each orientation is, in seven steps; who is in the pictures, as one choice of three, since nobody at all can't be chosen; children. Name and flag are changed at the Gate (4702). *Claude's:* all of this. **Still missing:** Language (there is one), the AI's switches (with the AI credit, 7.4), the rooms' shading (C48; comes with the fort's light, 7.5). **Credits** (`CreditsBox`): made with, fonts, sounds, music, each with its author, licence and page on the web; the licences that must come with the game can be read there whole. The music comes from `recordings.json`, the rest from `Screens/Options/credits.json`.

**AI credit** · step 7 · `ai-credit-guide/01-on-the-bar` to `ai-credit-guide/11-first-start` · [AI credit](concept-art.md#ai-credit-notes-for-the-v6-implementor); prices [ai-credit.md](ai-credit.md)
- **Reads:** credit left, what each kind used this week, the switches, packs, History (the session and the server; Asks for what is running).
- **Sends:** nothing to the game. **Full:** History is recycled, one row a use.

### The fort

**The fort** · step 3; seals and the quest's marks later · `screens/fort-1-busy`, `screens/fort-3-starter`, `screens/fort-4-one-row` · [The fort screen](concept-art.md#the-fort-screen-6), [The fort's animations](concept-art.md#the-forts-animations-notes-for-the-v6-implementor)
- **Reads:** every place: open or not, its building, tier, people and what each is doing, decorations; stairs; the flag; the land, season, weather and hour; the left menu's locks and numbers; goals on the list with their step; a card for everybody, sorted, with the sorted number, the vacation icon on whoever has it; who is away. Who stands where in a room, and in which pose: [place-art.md](place-art.md#who-stands-in-a-room).
- **Sends:** `GiveJob`, `TakeOffJob` by dragging; opens the rest.
- **Moves:** people work, walk, rest; the camera; flames, flag, weather ([land-and-sky.md](land-and-sky.md), [particles.md](particles.md)); the four building animations.
- **Full:** 105 places and 50 people drawn; two rows of 27 cards. Rooms outside the camera don't animate *(Claude's)*.

- **Stands since 3.15** (`v6/apps/game`): `Screens/OpenGame` has the open game and gives `Fort/Page/FortPage` the whole new `FortPageView` whenever something has changed; `FortStage` is the fort with its camera. What a fort looks like is worked out beside the game (`FortDrawing`), and only what changed is made anew. Who stands where and does what is `Views/Life`; their poses, breaks and walks are the picture's (`FortPeople`, `Walks`), what is heard of them `FortSounds`. *Claude's:* the camera begins at the ground with the first cellar, not with the whole fort (five rooms wide and up to twenty high, it would be tiny); the round button "Rooms" goes there, pressed again it shows everything. **How far one can look (4288, as the accepted pictures of the land):** 836 of the land's units to each side of the fort's middle and no further, and the palisade runs on to there beside a fort of any width, the gate into the yard at its right wall (`FortLayout.LandEnd`). Each room has a small name plate that keeps its size. Somebody leaves for a break every 20 to 40 seconds; who gets another place walks there, but for more than four at once. The Mail Room's sign in the menu is a stand-in (`paper-and-events/story`). Not there yet: seals, raid and Prestige tier on the bar, weather, the building animations: they come with their rules.
- **Moving people** (`Fort/Page/Held`; E-0713): `Hand` holds, swings and lands somebody over any page that is an `IGround`; the fort's is `FortMoves`. Squad, side quests and the Jobs screen take the same hand. **Whoever is held shows their card of the lists in an upper corner (4358, `HeldCard`),** and it goes to the other corner when the hand comes near; the page says where it begins (`IGround.ShowsCard`). *Claude's:* near the upper and lower edge the camera goes on, after 0.4 seconds; a right-click opens their page; who takes the place of whom is asked of the rules only when it is under the pointer.

**Goods bar** · step 3 · `screens/fort-7-goods-bar`, `screens/fort-8-goods-bar-late`, `screens/fort-9-goods-bar-all-open` · [The fort screen](concept-art.md#the-fort-screen-6)
- **Reads:** a row a building that makes goods: stock, week's change; its goods with marks out, short; on hover stock, need, weeks. **Sends:** nothing. **Full:** 121 goods, 16 buildings; it never scrolls.

**Full goods list** · step 3 · `screens/fort-2-goods-expanded` · [The fort screen](concept-art.md#the-fort-screen-6)
- **Reads:** every good by its building: stock, change, weeks left, out, locked. **Sends:** nothing. **Full:** all 121 at once.
- **As built,** *Claude's:* "Open all" on the goods bar is this list (points 3711, 3809 came later); there is no second one.

**Goods page** · step 3 · `screens/goods-1-by-workplace`, `screens/goods-2-sort`, `screens/goods-3-out-or-short`, `screens/goods-4-some-closed` · [The Goods page](concept-art.md#the-goods-page-notes-for-the-v6-implementor)
- **Reads:** the same `GoodCard`s, with tier, trend and what each is used for. **Sends:** nothing. **Moves:** cards grow and regroup. **Full:** all 121 without scrolling; the cards take the largest size that fits.
- **As built** (`GoodsPage`, `GoodsChoice`, `GoodsFit`): it opens from the left menu, and any good on it, on the goods bar, among a building's materials and on the Warehouse's sheet opens its popup.

**Data view** · step 3; Prestige with its module in 6 · `screens/fort-5-data-view` · [The fort screen](concept-art.md#the-fort-screen-6)
- **Reads:** for the chosen subject one colour and one number a room. **Sends:** nothing.
- **As built** (`Fort/Page/Data`, `Views/RoomData`), *what the colours mean is Claude's:* **Work:** what comes of it; red nothing, amber goods or toggles fall short, grey nobody works. **Spirits:** the Morale or Terror of its people; red nobody's holds the level, amber somebody's doesn't. **Gold:** the worth of what it makes less materials, toggles and wages. **Prestige:** green it gives, amber it uses. **Injuries:** how many of its people are hurt.

**Build layer** · step 3 · `screens/build-3-layer`; animations `screens/build-anim-1-new-place`, `screens/build-anim-2-move`, `screens/build-anim-3-new-building`, `screens/build-anim-4-dig` · [The Build layer and Decorate](concept-art.md#the-build-layer-and-decorate-notes-for-the-v6-implementor), [The fort's animations](concept-art.md#the-forts-animations-notes-for-the-v6-implementor)
- **Reads:** places that can be opened, with prices; the shelf by family: each building that can be built with its cost and what is short, what stands under the stamp BUILT, and nothing that is still locked (4668, 4669, 4678); for the picked one every place, good or why not; whether anybody can work there (2963); what may be demolished or closed.
- **Sends:** `OpenPlace`, `ClosePlace`, `Build`, `AddRoom`, `Demolish`, `MoveBuilding`; `BuyMissing`. **Full:** 105 places, no people.
- **As built** (`Fort/Page/Build`, `Views/Build`), *Claude's:* the warning that nobody can work there is a red line on the panel; the camera leaves room for the cellar that could be dug next; each deed has one of the reveal's sounds (earth, boards, cloth). What is missing is bought with it where the Market has it: the panel says for how much gold, and the places are green as always. The animations and Decorate come in 7.5.

**Building tree** · step 3 · `screens/build-2-building-tree`; the two new ones behind the Inn: `screens/build-2-building-tree-layout` · [The building tree and a building finished](concept-art.md#the-building-tree-and-a-building-finished-notes-for-the-v6-implementor)
- **Reads:** every building: built with its tier, can be built, or locked by which; for the picked one what it does, makes, needs, costs. **Sends:** nothing; opens Build with it in hand. **Full:** 55 signs, one page.
- **As built** (`Fort/Page/Tree`, its facts `Views/TreeDetails`): built = full colour with its seal; can be built = full colour; closed = pale, its name crisp (4438). Behind it all lies one painted ground (`tree/ground`), in its middle the company's flag as a woodcut (`TreeFlag`, a still `LargeFlag`; 4620, 4622); the names are in the darkest letters without a box, lines to what is closed are dashed. A building that moves, comes or goes needs the ground painted anew (folder 4, concept-art.md). At the right, top to bottom: the room, the name, the sentence, "Who works here", "What it gives", then price and button, or what has to stand first (4446); goods, skills and faces open their own. A double click on a sign that stands, or "Look inside", opens its page, and Back leads to the tree again (4447). *Claude's:* the company's rooms of one kind share a tier, its people and one page, so the panel says "3 rooms" and has one "Look inside", not one for each; up to eight faces and free places; a building whose sentence says all it gives has no "What it gives".

**"Smithy built!"** · step 3 · `screens/build-1-it-stands` · [The building tree and a building finished](concept-art.md#the-building-tree-and-a-building-finished-notes-for-the-v6-implementor)
- **Reads:** what it makes, who can work there. **Sends:** nothing; Look inside, Later.
- **As built:** `Screens/BuiltBox`, `Views/Built`. *Claude's:* one pair of woodcuts of the company that celebrates serves every building.
- **A building is seen coming (4366), as built:** `Fort/Page/Build/Coming.cs` is the row of its times and sounds (1.55 s in all), `ComingLayer.cs` plays it: the cloth falls over the place, two hammers and a saw work as shadows on it, it flies off and the new room stands there; only then comes the popup, with the building's picture of its tier (`fort/increase-tier/…`, 4370). A press ends it. Another thing that comes gets a row of its own. To see it: `--kit=coming`.

**Decorate** · step 7 · `screens/build-4-decorate` · [The Build layer and Decorate](concept-art.md#the-build-layer-and-decorate-notes-for-the-v6-implementor); [decorations.md](decorations.md)
- **Reads:** free and taken slots of both kinds; the chest by kind, how many of each are left, which fit a wall; the stairs. **Sends:** `PutUp`, `TakeDown`, `Flip`, `MoveStair`. **Full:** 163 decorations, 34 a page.

**Jobs layer** · step 3 · `screens/jobs-layer-1` · [The Jobs layer over the fort](concept-art.md#the-jobs-layer-over-the-fort-notes-for-the-v6-implementor)
- **Reads:** a `BuildingPlate` a room: tier, its one number, red or not; its workers and free places; a sign when it is on Auto (4149). A room pressed: its people, goods, who could work there. **Sends:** `GiveJob`, `TakeOffJob`; opens the Jobs screen. **Full:** 55 plates, up to five people on each.
- **As built** (`Fort/Page/Jobs`, `OnRooms`, `Aside`), *Claude's:* whoever is picked up in any layer, this one is there until they are let go; with a room pressed the row of cards has only those who could work there, without a job first, then who adds most.

**Jobs screen** · step 3 · `screens/jobs-1-main` to `screens/jobs-7-free-place` · [The Jobs screen](concept-art.md#the-jobs-screen-notes-for-the-v6-implementor)
- **Reads:** as the layer, for all buildings; a building pressed: its page's sheet and crew; a free place pressed: the people, who adds most first.
- **Sends:** `GiveJob`, `TakeOffJob`; from the sheet `Paint`, `SetAuto`, `Priority`, `BuyTiles`, `Switch`, `SetStep`. **Full:** the list at the right scrolls, every building with workplaces.
- **As built** (`Fort/Page/AllJobs`): the three places and the row share one `Hand` (`JobsMoves`; what the buildings say is `Held/Offers`, the fort's too). *Claude's:* a building pressed offers in the row who could work there, so a free place needs no press of its own. A building pressed shows its own sheet (`BuildingAside`), the good in hand as brush.

**Toggles layer** · step 3 · `screens/toggles-layer-1` · [The Toggles layer over the fort](concept-art.md#the-toggles-layer-over-the-fort-notes-for-the-v6-implementor)
- **Reads:** a plate a room with its Effectiveness; its toggles, each in one of six states with strength and price; the goods they take, shortest-lived first. **Sends:** `Switch`, `SetStep`, `BuyUpgrade`; a dropped card `GiveJob`.
- **As built** (`Fort/Page/Toggles`, `Views/Toggles`), *Claude's:* where the goods don't fit in one column a button opens the rest beside it.

### A building from inside

**The frame** · step 3 · `screens/building-1-farm` · [The production buildings on paper (their new interface)](concept-art.md#the-production-buildings-on-paper-their-new-interface), [The other building screens](concept-art.md#the-other-building-screens-12-the-rooms-and-the-cells)
- One frame for all 55: room with crew, workers' cards, carved strip, one great sheet with tabs. Only the sheet differs. **Reads:** name, tier, workers with what each does and adds, free places, the price of the next; the tabs with how many upgrades can be bought; two buttons to the building before and the next (4149). **Sends:** `GiveJob`, `TakeOffJob`. **Moves:** the crew works in the room.
- **As built** (`Fort/Page/Inside`, `Views/Inside`, `Tiles`, `Upgrades`): a room pressed on the plain fort opens it. *Claude's:* a place or a worker pressed opens a panel of who could work there over the room, each card with the job's skill, its level of the cap and its stars, in the order level, stars, work (4367); where nobody works, the band says what the building is for; without a sheet of its own yet a building shows that text, its sum and its toggles (`PlainSheet`). Back and "View building tree" stand at the top left (4442, 4445); closing the tree leads back to the page. The workers' strip has its own frieze (4378).

**Upgrades,** a tab of every building · step 3 · `screens/building-2-farm-upgrades`, `screens/building-2-farm-upgrades-tier-v`, `screens/building-3-smithy-upgrades`, `screens/building-4-tavern-upgrades`, `screens/building-7-dormitory-upgrades`, `screens/building-13-embassy-upgrades` · [The other building screens](concept-art.md#the-other-building-screens-12-the-rooms-and-the-cells)
- **Reads:** a row a tier: bought, to buy with gold and materials (red when short, "17 of 31"), Prestige it would hold, why locked; the next tier with its picture; V and VI only from the tier before.
- **Sends:** `BuyUpgrade`, `RaiseTier`, `BuyMissing`; `Undo`, `RaiseGoldLevel`, `BuyAuto` have no picture (section 6).
- **As built** (`UpgradesSheet`, `UpgradeOpened`, `Views/UpgradeSheets`): every reached tier's row begins with its picture, the next tier stands large below them with its price on the button, later ones aren't shown, as in the pictures (4382). **A press on an upgrade never buys:** its sheet comes up from the bottom over the crew, as high as it needs, with what it does in a line or two, what a good is made from and used for, the price and Buy (4394, 4401). The lines are worked out by the game; those of an upgrade with an ability of its own, and of a room, are the word "does" in `fort/upgrades.json` (E-0685). *Claude's:* the gold levels are one tile in a last row; Auto is a tile of its tier; giving a toggle's Prestige back is a button on its sheet; V and VI aren't shown, as four tiers can be played; what is missing is bought after one question with the gold it costs. One more worker is bought only beside the workers (4380).

**The sheets.** What Upgrades and the workers' cards send is not repeated.

| Sheet | Step | Picture | Reads | Sends |
|---|---|---|---|---|
| **Tiles:** the 5 gatherers and 11 workshops | 3 | `screens/building-1-farm`, `screens/building-3-smithy` | the sum in one line; toggles; tiles: recipe, how full, by whom, why not; goods made with stock and change; materials used; Auto's settings | `Paint`, `BuyTiles`, `Switch`, `SetStep`, `SetAuto`, `AutoMay`, `MakeUntil`, `LowerLimit`, `Priority` |
| **A need:** Mess Hall, Tavern, Bathhouse, Laundry, Common Room, Infirmary's goods, Thrall Mess and the thralls' two | 3; thralls' 4 | `screens/building-4-tavern` | a plate a good: on, off, none left, for sale, locked; pressed: who gets it, what newcomers get | `Tick`, `SetMode`, `Newcomers`, `BuyUpgrade` |
| **Dormitory,** with Rooms | 3 | `screens/building-7-dormitory`, `screens/building-8-dormitory-rooms`, `screens/rooms-1` to `screens/rooms-3` | as a need, the mercs' own wishes; a room a bed: merc, level, relic, Morale | as a need |
| **Infirmary** | 3 | `screens/building-17-infirmary`, `screens/building-17-infirmary-bed` | doctors, patients: injury that heals, the next, the fee; who is hurt | `GiveJob`, `TakeOffJob` for beds |
| **Prestige:** Museum and the other nine with workers | 6 | `screens/building-10-museum` | its Prestige as a sum; its bonus, what it counts and is worth. *Built* (`FameSheet`, `FameView`); the small pictures of what was collected are not in | toggles |
| **Gate** | 6; stands from 3 | `screens/building-15-gate` | the six gates, Prestige of each, the next one's materials. *Built* (`GateSheet`): this is its only tab; the tiers nobody can build yet show no number | `RaiseTier` |
| **Control:** Torture Chamber, Pillory Hall, Watchtower | 4 | `screens/building-11-torture-chamber` | Control of the three against Defiance, each thrall's share | toggles |
| **Warehouse** | 3 | `screens/building-5-warehouse` | what spoils, the gold lost; the bench with two relics and what may come | `PutOnCombinator`, `TakeOffCombinator`; opens Inventory |
| **Obedience Classroom** | 4 | `screens/building-6-obedience-classroom` | captives in their order: how far, weeks, price, mark | `SetMark`, `TrainFirst`; opens captive list |
| **Prison** | 4 | `screens/building-9-prison`, `screens/cells-1` to `screens/cells-3` | a cell a thrall with Terror; captives in their pens | opens captive list |
| **Lessons:** Exercise Yard, Training Hall | 4 | `screens/building-12-training-pit`, `screens/building-16-training-hall` | how much faster; two lessons: pupil, what, teacher, weeks | toggles; opens teaching. *No `StopLesson` here (3716): section 6* |
| **War Room** | 5 | `screens/building-14-war-room` | seven mixes, chosen or locked; Hunt for, Do not drop; the squad waiting | `SetMix`, `LookFor`, `DoNotLookFor` |
| **Embassy** | 6 | `screens/building-13-embassy`, `screens/building-13-embassy-faction` | nine pennants: favour, change; one opened: step's name, how the change comes, what each step gives, greeting; the wagons. Its wars and alliances: section 6 | `Paint`, `BuyTile` |
| **Arsenal** (Supply Room) | 5 | `screens/building-19-arsenal` | 22 battle items, there or locked | nothing (2970) |
| **Market's building** | 6 | `screens/building-18-market` | its room, open or closed | opens Market |
| **Recruit building, Captive Market** | 5 | none: section 6 | the notice: skill, people, gender; chance of a newcomer | `SetWish` |
| **Holiday Room** | 4 | `holiday-guide/01-tier-3` and five more · [notes](concept-art.md#inside-the-holiday-room-notes-for-the-v6-implementor) | who is on vacation, in their leisure pose in the room, with a big card and their weeks; places of later tiers; everybody else idle with their weeks; thralls with a padlock until *Thralls Welcome* | `GiveVacation`, by a press or a drag |
| **Mail Room** | 6 | below, "The Mail Room" | | |
| **Contracts Office** | 6 | none: section 6 | work's gold, requests standing, who is lent | opens quest board |
| **Reliquary** | 3 | none: section 6 | what all relics gain; who wears one | toggles; opens Relics |

**As built, the other sheets of step 3** (`NeedSheet`, `BedsSheet`, `StoresSheet`, `ReliquarySheet`; `Views/NeedPage`, `Stores`). *Claude's:* a plate's switch undoes whatever made it off, the good's toggle or "Nobody"; pressed, the plate opens who gets it over the sheet; own comforts are a plate a tier; who has no bed stands first with red dashes; a bed is its merc in the room of their people and gender (2204, 2210; a bedroom for each single merc comes after Early Access, C5), the bar their Morale against what one level more needs, with the green sign when that is reached; a patient's card shows the fee of the wound that heals this week, and its name under the pointer; the bench says what may come of its two relics.

**As built, the Recruit building and the Captive Market** (`SearchSheet`; `Views/Searching`). No concept picture; *Claude's:* at the top how surely the next one has 1 to 5 stars by this week's work (half a star more counts with the whole ones), or why nobody will come; the 21 skills as signs, one at most lit, and the peoples with both genders, several lit; beside each how likely it is then. What the notice can't ask for yet names its upgrade; a people without its blueprint is grey and says so. Under them "for all recruits", whom it has found and who is still covered, and the button to Fortune. The signs are as large as the sheet has room for.

**As built, step 4** (`PrisonSheet`, `ControlSheet`; `Views/Control`; `LodgerCard` and `Lodgers` are the Dormitory's too). *Claude's:* when not all cells fit, they come in pages, and the cards are as high as there is room for, 165 to 255; a captive pressed opens the captive list; the line in the Control bar parts this building from the others; a thrall's number is their Defiance. The thralls' own needs have the sheet of every need; what costs no goods shows no stock. A tab has its sign, the open one is dark.

**As built, the Holiday Room** (`HolidaySheet`, `IdleStrip`, `HolidayMoves`; `Views/Holiday`). Its guests stand large in the room, all of them. Somebody idle in hand: every guest shows the swap sign, the strip says "Swap X with..."; let go, the two swap. It is the hand of the whole game (3286), so a press and a drag both do. *Claude's:* whoever can't go (a thrall before *Thralls Welcome*) stands last, grey with a padlock; two thralls share a place; a place of a later tier is a pale card with that tier's banner.

**As built, Tiles:** painted by pressing or drawing over them, a press without a good in hand takes up the tile's; *Claude's:* a tile that can be bought stands last, with pale ones for what the workers could fill more; a good's limits take the materials' place while it is in hand.

**As built, the Embassy** (`Fort/Page/Envoys`; `Views/Embassy`; `PaintedSheet` is what it shares with the buildings that make goods). Each tile is a wagon with the seal of whoever it goes to. The faction that is open is the brush: a wagon pressed goes to them; with none open a wagon is dragged onto a pennant, and pressed it opens its faction. *Claude's:* the nine pennants are one picture of the whole post; while none is open, the sheet shows who is at war or allied and what is on its way, with the weeks; while one is open, its wagons have a gold edge and the others lie in the shade, and the arrows to the other buildings are gone: *Back* or Escape leads into the room, then out of it. Which of the eight envoys stands there is drawn anew each time; the bubble is beside their mouth and makes way for the open pennant.

**Moves on the Embassy:** a pennant unfurls; home, envoy, bubble come one after another, a click finishes; the greeting is heard (3872). [The Embassy, with the factions](concept-art.md#the-embassy-with-the-factions), [The envoys](concept-art.md#the-envoys-the-first-eight-of-72)

**Full:** the smithy's sheet: 36 tiles eight in a row, three toggles, nine goods, six materials. More than 36 tiles: the tiles' part gets pages *(Claude's; there is no last tile)*. The Tailor has twelve goods.

### The Market

**Market** · step 6 · `screens/market-1-short` to `screens/market-8-tiers-off` · [The Market](concept-art.md#the-market-notes-for-the-v6-implementor)
- **Reads:** Running short: goods by tier with marks, the gold for what the week lacks; All goods by tier; the tier switches (from the Desk); the basket with gold now and after; closes in how many weeks, closed, Winter Stall.
- **Sends:** `BuyGoods` with the whole basket, `StockUp`. The basket itself is the screen's own.
- **Moves:** a picked good flies to the basket. **Full:** 75 cards at once on Running short, about 34 a tier on All goods; from 14 goods the basket shows small tiles.
- **As built** (`v6/apps/game/Fort/Page/Stall/`; `Views/Market`, `MarketTests`; pictures `--kit=fort-market-short`, `-all-short`, `-short-basket`, `-few-closing`, `-few-closed`, `-few-winter-off`; `--try Market`). It opens on Running short if something is. *Claude's:* goods the company never made aren't shown at all; the whole card is the button that picks; each further press adds a week's use; a back arrow in place of the cross (4442); shut, the goods stay, grey and without prices. The button at the top of the basket leads into the building, and **the building has no sheet of its own: "Buy goods" stands first among its tabs and leads to the Market**, its upgrades lie open, as in `building-18-market`. The two never lie on each other twice. *Left:* how many goods more a tier brings ("+34") on its upgrade.

### Quests

**Quest board** · step 5; side quests, map's countries 6 · `screens/quest-1-selection`, `screens/quest-3-early-board`, `screens/quest-4-complications` · [5. Screens](concept-art.md#5-screens-the-weeks-paper-and-the-quest-screens-15), [Battle items and the squad screen](concept-art.md#battle-items-and-the-squad-screen-3-notes-for-the-v6-implementor)
- **Reads:** a `QuestNotice` each: its level (4149), place, enemy, weather, foes' mods, checks, reward, last week, faction, the conditions it was dealt under with what each changes (1167), the chance once a squad is set; side quests: who asks, what, pay, weeks, state, NEW if it came this week (4149); the map with the fort and the points.
- **Sends:** `PickQuest`, `CallBackSquad`, `TurnDown`. **Moves:** the note whose squad is sent glows. **Full:** 4 ordinary notices and those from outside, three across; from the seventh it scrolls.

**Squad** · step 5 · `screens/quest-2-assignment`; `screens/quest-5-battle-items` · [Battle items and the squad screen](concept-art.md#battle-items-and-the-squad-screen-3-notes-for-the-v6-implementor)
- **Reads:** the notice; one to three seats with merc, item, checks they would take; the two gauges (a slow answer, marked while the old one stands); everybody with why not; items by merc: useful here, in use, not enough goods.
- **Sends:** `PutInSquad`, `TakeFromSquad`, `ClearSquad`, `AutoSquad` (the squad for it and the number come from `Ask` of `Fitting.OfCard` and `Chances.OfCard`; until the squad is there the button waits); `Pack`, `Unpack`; `BuyGoods` for what an item lacks, then `Pack`, in one press (4149). The green button sends `SendSquad`, and is "Call Back" once they are sent (4789).
- **Moves:** the needles swing to the new chance; mercs step onto the stage. **Full:** 50 in the picker, recycled.

**A side quest's drawer** · step 6 · `screens/quest-6-side-quest` · [Filling a side quest](concept-art.md#filling-a-side-quest-1-notes-for-the-v6-implementor)
- **Reads:** who fits, best first, what each would earn; stock before and after for goods; who fits once trained and in how many weeks.
- **Sends:** `Lend`, `HandOver`, `HandOverRelic`, `Deliver`, `TakeBack`, `TurnDown`. **Moves:** slides in 0.28 s, out 0.2 s.

**Leaving** · step 5 · `screens/quest-7-shout`, `screens/quest-8-march`, `screens/quest-9-on-the-map` · [Leaving on a quest](concept-art.md#leaving-on-a-quest-3-notes-for-the-v6-implementor)
- **Reads:** the squad in order, the line shouted, the road from the fort to the place. **Sends:** `SendSquad`, as it begins; "Call Back" on the board sends `CallBackSquad`. **Moves:** all of it, about four seconds; a press skips.

**Mid-quest** · step 5 · `screens/midquest-1-fight`, `screens/midquest-2-curio-check`, `screens/midquest-3-boss-appears`, `screens/midquest-4-boss-impact-freeze`, `screens/midquest-5-boss-held-frame`, `screens/midquest-6-move-cut-in`, `screens/midquest-7-merc-speaks`, `screens/midquest-8-merc-goes-down`, `screens/midquest-9-check-fails-prize-lost`, `screens/midquest-10-check-fails-injury`, `screens/midquest-12-item-breaks-a-mod`, `screens/midquest-13-envoy-speaks`, `screens/midquest-14-blood-moon`, `screens/midquest-15-dread-fog`; hits `fight-guide/01-plain` to `fight-guide/06-crit-resist`; a fight at home `quest/fort/fort-raid-smithy`; a prize `loot/found-on-a-quest` · [The mid-quest screen](concept-art.md#the-mid-quest-screen-15)
- **Reads:** the facts of the week, in order: room, foes, each blow of `Fight`'s record, checks and the XP they give, prizes, wounds, the chance to win now; under each fighter the health with its shield in blue, and how near the next attack is (4149). Who says what, before and after which room, is `TalkNow()`; the envoy's words `QuestWords.OpeningOf`. Nothing is worked out here.
- **Sends:** nothing. Its buttons are the playback's: Auto, speed, pause, log, Skip battle, Skip quest.
- **Moves:** everything; one player for all effects ([particles.md](particles.md) section 7). No frame may be lost. **Full:** the most figures on the stage with the longest list of effects at double speed.

**Quest complete, homecoming** · step 5 · `screens/midquest-11-quest-complete`, `loot/quest-end` · [The mid-quest screen](concept-art.md#the-mid-quest-screen-15), [Loot on cards everywhere](concept-art.md#loot-on-cards-everywhere-notes-for-the-v6-implementor-ft-119)
- **Reads:** gold, prizes, who learned what and how far (told 14 steps later in the week: section 6), wounds, what each says (`TalkNow()`, *home*). **Sends:** nothing; a prize's button opens its page.

**Quest board and squad, as built so far (5.10)** · In work, folder 3. Code: `apps/game/Board`; the views: `Views/QuestBoard.cs`, `Views/SquadSheet.cs`, `Views/BattleItemWords.cs`; the words: `content/text/en/board.json`.

- **`QuestsPage`** holds both pages under one top bar (`Goes.Quests`). **`BoardPage`**: title, week, notices three across (`NoticeCard` in a `NoticeSlot`, two rows without scrolling), the map at the bottom right (`WorldMap`), bare wood above it until the Contracts Office (step 6). **One press on a notice opens its squad** (point 4390: nothing to confirm); on the one whose squad is ready stands "Call Back". Both pages have the Back arrow where every screen has it (`Kit/Layers/WayBack`, point 4442). Behind them hangs the wooden board (`quest-ui/board`, drawn darker: `BoardPage.Dark`). **Six notices fill the board, three by two, all the same size** (4689, 4693; picture `quest-11-board`); it scrolls only past six. **What the signs mean (4680, 4691):** `BoardHelp`, one large sample notice (`SampleNotice`, always the same) with a line from each part to a few words; by itself the first time in all the player's games (the profile's `help/quest-board`), then with the [?]. **The War Room's button hangs over the map (4752):** it is no menu on the left any more; Back from the room leads to the board, and NEW stands on the button until it was pressed once.
- **`SquadPage`** (4594; 4689, 4690, 4693: picture `quest-12-squad`): at the top the Back arrow and the quest's name, no row of quests; the notice in the whole left column (`NoticeCard.Fills`), larger, without chance and route but with what whoever asks has written (`QuestWords.NoticeOf`); on the stage the route as medals on a line, beside each check its chance (`RouteMedals`), and the squad on gold rings with the numbers of their places (`SquadStage`); a `SeatColumn` for each place; two `Gauge`s, Clear, Auto-Pick, Send; at the right the unit selector (people are moved by the hand, `SquadMoves`), or the battle items (`ItemsPanel`). *Not as in the picture, by later rulings:* the Back arrow and the colours of the buttons are those of every screen (4442, 3713). *Claude's:* only checks have a chance on the route, a single fight has none in the rules.
- **An item is dragged onto somebody** (their seat or their head in the panel), **or from one merc to another to swap** (`Board/ItemHand.cs`, the engine's own dragging); whoever could take it glows while it is held. *Claude's:* a press on an item for anyone still gives it to whoever is picked above it. The gauges are full rings as in the picture (the drawn `ring-gauge`); the word in the win chance's is v5's, with its limits: Sure thing from 90%, Good odds from 70%, Risky from 40%, else Deadly.
- **Send** (`SquadStage.Leaving.cs`): in the quest's own window (3713, so the scene doesn't fill the screen), about four seconds: all cheer, one of them by chance shouts (`Board/Shout.cs`; the moments it can be about: `Views/Shouter.cs`), they walk out, the notice is stamped SENT. Then the board: the squad walks the golden route on the darker map (`Board/MapMarch.cs`), the stamp stays on that notice until "Call Back", the other notices are darker. A press or Escape ends it. *Claude's:* the stamp means "leaves as the week ends", so it stands on every notice whose squad is full, sent or not. The line is the app's own pick; the rules know nothing of it. They leave footprints by the ground and weather of that room (`Board/Footprints.cs`, `Views/Grounds.cs`): deep in snow and sand, faint on earth and grass, none on stone and planks; the steps sound by it too. Missing: the wave (no such frame).
- **On folder 4's drawn pieces** (assets `quest-ui/`, rows with their sizes and stretch in `pieces.json`): each giver's own notice paper (`Board/GiverPaper.cs`: where the name's strip lies and how wide its border is; a new faction needs a row and a picture, a test says so), the seal, pin, map's frame and tags, the week's plaque, a seat's paper and number, the light under the squad, the bar, the selector's sheet. The stage takes the map's frame; a quest's tab is the upper edge and the foot of its giver's paper.

**One unit selector for the whole game (4690): `People/UnitSelector.cs`.** The filters as signs, one button for the order, and everybody as a card (`ChoiceCard`). The squad's page always shows it; a side quest's drawer and a free place in a building (`InsidePage`, in from the right over the sheet, so that room and crew are still seen) open it. A place says only what the cards are sorted by and what stands under them (`CardFoot`, `CardSays`; `Finds` for what has to be tried first, as a building's gain). Whoever can't be chosen stands last and dark. *To see it:* `--kit=squad`, `side-merc@full`, `chooses:kitchen`.

**To see it:** `--kit=board`, `squad`, `items` (a real session of the save "quest", nothing is saved; write the save anew with `tools/saves` when the rules changed).

**Next, in this order:** what a battle item does in a good's popup (`Fort/Page/Goods/GoodFacts.cs`, uses `AboutItem`); the sounds of Seat, Pack and Lend in `content/sound/moments.json`; tests in Game.Tests and the app's trial.

**War Room and Arsenal, as built (5.10).** The room's own tab of the building's page (`Fort/Page/Inside/WarRoomSheet.cs`, `ArsenalSheet.cs`; facts: `Views/QuestRooms.cs`). War Room: the mixes of next week's quests as rows of skulls, Hunt for, Do not drop; what its tier hasn't opened is dashed, pale and has a padlock; the squad that waits to leave stands below and leads to its page. Arsenal: every battle item by tier with what it costs, does and beats; a press opens its popup.

**Side quests and the Contracts Office, as built (6.9).** Facts: `Views/SideQuests.cs` (`SideQuestNotes()`, `SideDrawer(id)`, `ContractsView`). *(Looks by quest-1, -6 and -9; what those don't say is Claude's.)*
- **The notes** hang two across over the board's map (`Board/SideNote.cs`, on folder 4's `quest-ui/side-…` papers; `SidePaper` holds where each strip and its paper lie). Green glow: it can be done now; gold glow: its drawer is open; faded with a tick: promised; grey faces with a number of weeks: once they obey; an empty dashed place: nobody can. "43+": whoever goes brings more than that. NEW: it came this week (4149). Where there are none the wood stays bare (3718); more than four scroll.
- **The drawer** (`Board/SideDrawer.cs`, with the unit selector where somebody is wanted; opened and closed by `SideBoard`) comes in from the left under the title, and the rest of the board goes dark but the notes, which can still be pressed. Who can't go stands last and dark, with why under the pointer. A press sends them and closes it; a press on who is promised keeps them at home and leaves it open. Goods: stock before and after, how many weeks it lasts, Deliver. Relics: `RelicRow` with what is paid. At the foot: Turn down for 10 gold, and the experience of whoever works there.
- **The office's sheet** (`Inside/ContractsSheet.cs`): the gold a new request pays extra, how many stand of how many could, and the same notes; a press leads to the board with its drawer open (`Playing.ToSide`).
- **To see it:** `--kit=side-merc`, `side-goods`, `side-captive`, `side-relic`, `fort-inside-contracts-office`.

**Popups II, as built (5.12).** Six kinds of `Topic` on folder 5's popups (`Views/FightTopics.cs`): ability, change of an attack, kind of damage, enemy type, a foe's mod, battle item; their signs in `Asked/FightSigns.cs`, where those that nobody has drawn borrow the nearest. An enemy has a page of its own, as large as a person's (`Asked/EnemyPopup.cs`, `Views/EnemyPage.cs`).
- **`kit.Asks(topic)`** opens a popup from anywhere, **`kit.AsksFoe(enemy)`** an enemy's page; `new Icon(...).Asking(kit, topic)` makes a sign open it with the right mouse button, and with the left one too where it stands on nothing that can be pressed.
- On a notice: kinds of damage, mods, the stops of the route; on its picture, whoever leads the last fight. In a fight: any foe, and the fight waits until its page is closed. On the squad's page: the items and each one's kind of damage. On a person's page: their ability and what changes it.
- *Claude's:* the one-line texts of 83 of these things (`flavor` in `content/text/en/units/attack`, `fight/foe-mods`, `items/battle-items`), in the voice of the ten accepted with the mock; the designer hasn't read them yet.

**How a quest is watched, as built (5.9).** `reading.QuestShow(after, facts)` (Views) turns the week's facts into what there is to see: every stop with its fight, check or treasure, home. `apps/game/Playback` plays it, one scene for each, every scene laid down on one clock that only the player moves. *(All of it Claude's until the designer has seen it.)*
- **Nothing that is watched changes the game.** The week is worked out before the first picture, and becomes the game when the player goes on from the homecoming; whoever closes the game in the middle finds the week's start and gets the same quest again.
- **A press, Space or Enter** ends what there is to read and nothing else. **Auto** is on at the start; off, each thing to read waits for the press. **1×, 2×, 4×**, Auto: kept with the company's `Desk`. **Pause** or Escape: all stands still. **Skip battle** ends the fight; **Skip quest** goes straight to the homecoming, which always waits for Continue.
- **A right-click on one of the squad** (on the stage or on their card) opens their page, on an enemy theirs (4369); the quest waits until it is closed (`QuestPlayer.WaitFor`).
- **A quest opens at its first place (4348); there is no scene at the gate as they leave.** While they walk in, a title names the place; then comes what lies on the quest, one title each; only then somebody speaks. `QuestPlayer.First` is the chapter it begins with.
- **The great titles (4342): `Playback/Titles`.** `Title` plays any of them from a row of `quest-ui/titles.json` in the assets repo, beside its pictures and sounds (`titles/`): figures in steps, plate and words still, all fading as one sheet. A new title is a new row: a condition by its key (`blood-moon`), a kind of place by `place/<kind>`. Without a row a plate stands alone with its words (`plain`). **Each title has its own plate (4448, 4454):** `quest-ui/plates.json`, the same keys; `WordsOnPlate` sets the words as large as fits in the plate's calm part. At Quest Complete the squad itself is among the six who party: a drawing's `group` is its race and sex (`Deal.Drawn`, 4451).
- **Nothing waits that needn't (4350).** What happens is laid over what happened before: the title and the first words come while they walk in; whoever tries a thing goes straight to it; nobody walks back; the next one winds up while the last goes back; what flies up, the sparks and the gold run over the next words (`Scene.LastsUntil`, `StayUntil`); the next scene comes as the first of them reaches the edge. Only what has to be read keeps its time.
- **Nothing moves at one even speed (4350): `Battle/Curves`**, the one place where it is tuned: what comes to rest brakes, what leaves speeds up, what flies to somebody pops out, hangs and is pulled in, numbers brake on the last few.
- **A blow is seen where it lands (4350):** the tip of the weapon, or the hand or foot that reaches farthest, drawn in to the nearest point that surely lies on the struck; what flies, on the side it comes from (`Director.Striking`, `Inside`).
- **The last room (4350):** the treasure has no scene of its own. Its closed chest (`Playback/Treasure`) stands behind the last foes from the beginning. After every won fight the fallen fade; then it opens where it stands.
- **Home (4350): `HomeLayout`.** What they learned along the top, all counting at once; the prizes in one row along the bottom, large and over the people's feet (4452; `PrizeSize`: smaller only when they no longer fit side by side); all that is said lies between the two. The way on is the Kit's one button `Onward` (4479), as on every screen that only waits. `MovementTests` holds the boxes against each other.
- **A check (4354): `Playback/Checks`, after the accepted moving mock (E-0794).** `CheckBeats` has all times: they get ready twice, the band slams in, three blows drive the spark along the bar, the third decides. Everything shown follows from the moment alone (`CheckBits`, `CheckGlow`, `CheckBand`), so it can stand still or jump. Painted: flames, bursts, splinters (assets `quest-ui/check`). What is heard, and how hard the picture shakes, by skill: `content/sound/checks.json` (`sound_lists.py`). *Claude's:* a thing with a sound of its own in the content keeps it; splinters only from wood and hard skills; somebody in it: little shaking.
- **A swung blade's trail:** additive light, widest behind the blade, dissolving from its tail in .13 to .18 s, wider and brighter the harder the blow (`trail.gdshader`).
- **Shadows (4356):** `Shadow` follows the lower edge of the body, from the assets' `figures/edges.json` (`tools/media/enemy_edges.py`: run it again for new sheets); people keep the round spot.
- **A huge enemy (4356):** wider than 800 points: 30 points nearer, one alone begins at x 930 at the farthest and may run off the right edge; never drawn in. Bars, bubbles and numbers are over its head, not its feet.
- **Rooms keep their own shape:** `BattleStage.Lies` takes the width from the picture (most are 16:9).
- **Where somebody stands at a curio (4685, 4756): `Playback/Checks/CheckPlace.cs`.** **Only an attack touches it.** At work, reaching, talking, walking and angry nobody overlaps the thing, with body, hand or tool, nor in the pose that follows. A blow reaches the painted edge at its height (the table `quests/curio-edges.json` of the assets, twelve heights a curio, written by `tools/media/curio_edges.py`: run it again for new curios); a kick strikes with the foot, a bite with the head. An arrow, a throw or a spell flies and strikes the thing (`CheckShots`), the body stays 70 cm clear. *To see it:* `--kit=stages@<curio>:<room>:<pose>:<people~look>`, nine at once. *To measure all of them:* `--kit=curio-places` (`Gallery/CurioMeasure.cs`; 2 January: of 8,172 blows 214 pass over something too low for whoever stands, 1 falls short; else nobody touches anything).
- **A curio is one of the people (4450):** it stands right behind them, before the fog (`BattleStage.AddAmong`), with a dark line round its cut-out like theirs (`cutout.gdshader`).
- **The blow that wins a fight without a boss (4453)** is held once for .34 s: own colours, a few lines, a little nearer, a little louder, and on at once (`Moments.WinningBlow`).
- **What flies (4455)** is the word in the sheet's marks, but real arrows, bolts and bullets come only from a weapon: thrown or cast cold flies as ice shards (`Sheet.Blow.With`).
- **Dread Fog (4350):** low banks of fog by a shader (`fog.gdshader`), behind everybody and thin about their feet, and the room colder and darker to its edges. *Rule for every condition: no large half see-through picture over the stage.*
- **How people move (4289), in the fort, in a building and in a quest: `apps/game/People`.** The accepted movement ([unit-art.md](unit-art.md), "THE TARGET FOR ANIMATIONS, v6"): a drawing bends towards the next, they change places in the middle, the new one settles. `Mover` says which drawing is seen and how far it is bent, by `Strokes`, the table of all times; `Bend` works out from the marks of two drawings what goes where; `bend.gdshaderinc` does it on the graphics card, so a figure costs nothing more while it stands. Whoever shows somebody calls `Take(pose)`, `Walk(steps)` and `Pass(seconds)`, and hears `Changed` at the moment of a blow: there its sound and its sparks belong. "work" works on by itself. A sheet without marks swaps as before.
- **Where they stand:** a fight by `Standing.InAFight`; at home by `GateScene`, evenly apart, the last one turned to the others. `OnPage` where something of the stage then lies.
- **What they say:** `SpeechBubble`, `Large` over a quest's stage and `Small` elsewhere. It grows out of the speaker, the words come letter by letter in about a third of the time it stays, and who speaks moves with them. In a quest it stands where the speaker will have stopped and ends before the first enemy (4450; the click-through measures both). At home it stays to read.
- **The land** behind the fort and through the Gate: `Fort/LandPicture`; a land of one ground: `GroundPicture`, every row by its depth and every cut-out with the row it stands on ([land-and-sky.md](land-and-sky.md)). To see any land: `--kit=fort-taiga-bare`. Not there yet: what glows and moves on it (section "Some panoramas get particles" there).
- **Effects (4345): light and particles, never a drawn shape.** Every kind is a row of `Effects/Looks.cs`, played by `EffectPlayer`. A blow is `hit/<element>`, the blow that fells a boss `hit/kill`. **What flies:** a hard thing is a drawn picture (`Battle/Missiles`, assets `quest-ui/flying`, E-0792) with a second one for how it lands (`Battle/Stuck`: it sticks and quivers, bursts over them or bites; a bullet goes through and on), magic is `fly/<word>`, what is simply there `there/<word>`. The sheets say only "thing" or "creature" for some: the picture is then chosen by its colour, or by chance *(Claude's)*. **A curio:** `Marks.OfCurio` reads what moves on it before and after, and what a stroke of each skill throws off and where; no mark, no effect.
- **Who walks in stands outside the picture from the first moment** (4345): `Scene.WalkIn` puts them there as the scene is made.
- **Where further effects go in** (5.8: weather, conditions, what blocks and shields look like): `Battle/FightOnStage`, which hears everything that is shown; for a place, `BattleStage`.
- **What lies over a scene** (4289; measured in [v6-midquest-measures.md](v6-midquest-measures.md)): `PlayHead` at the top (signs of the quest, title, `RouteRail`, round `PaceButton`s), `SquadStrip` at the bottom (`MercCard`, `LootTile`, `WinRing`), `QuestLog` behind its button. All numbers come from `Tally`: at each door what the quest itself says (`QuestShow.Walks`), between two doors counted with what is seen, so no number is there before its picture; a test holds both against each other.
- **The chance to win now** is the real one: `Chances.OnTheWay` tries the rest of the quest from where they stand, in a fight anew after each who falls, beside the game.
- **The great moments** are laid down by the director and shown by `Battle/Moments`: the blow that fells a boss is held 2.1 s (`Veil`: black and red, then the `CutIn`, his `BossBar` breaks), one of ours who falls 1.05 s. A move is announced by the cut-in once a fight for each of ours, at their first critical blow that hits hard *(Claude's)*. **A boss's bar (4481 to 4483)** is a woodcut for each kind of enemy (assets `quest-ui/boss`, places of life and name in `bars.json`), up to 1000 wide and smaller or farther left where a head would be covered (`BossFrame.PlaceIn`). Before the last fight `BossAppears`: his great bar with his name, his splash, his move and his mods, 5.2 s. Further: `BrokenMod`, `WoundSlip` over the card, `Motes` after a won fight, `Around` (flames of the strengthened, wisps of the weakened, the gold ring of the struck).
- **Sizes:** a centimetre is 2.45 points of the stage. Every enemy has a height of its own by what it is (E-0795, accepted: 4427; `tools/media/enemy_sizes.py` writes `marks/sizes`); everybody shares their half of the stage by how wide they are, and one wider than 800 points may run off it.
- **Not there yet:** the red eyes of Blood Moon, a coating's colour on the blade, ghostly foes with Ethereal: they belong to 5.8.
- **Curios** have a measured height (E-0787; `tools/media/curio_sizes.py`, to be run again when more are measured); one without it keeps the guess of its kind. **A wall stands in each of its rooms by that room's floor** (4355, accepted): only its size and its place are set, no picture is ever tilted or skewed; its near end may lie under the strip. A shadow lies between its two feet, whoever tries it stays beside it, and a blow that would fall under the strip is shown at its edge (y 870).
- **To see how large things are:** `--kit=stages@q001-w10-1:q001-r3_q005-r2:dragon-a+dragon-b` shows up to nine small stages, each with a curio or with enemies.

### The week's end

**End the week?** · step 3; each line with its module · `screens/end-week-1-busy`, `screens/end-week-2-calm` · [End the week?](concept-art.md#end-the-week-2-notes-for-the-v6-implementor)
- **Reads:** `EndOfWeek`: at most four big lines, worst first, each with faces or goods and its mending; small lines; the quest going out; next week's event.
- **Sends:** `BuyMissing`, `Deliver`, `Tick`, `BuyTiles`, `EndWeek`; opens Jobs, quest board. **Moves:** a mended line goes away.
- **Over the manpower limit** the first line says how many too many, its button opens the Jobs screen, and the board is grey (1121, 1763).
- **As built** (`v6/apps/game/WeekEnd/`, its facts `Views/EndOfWeek`): what goes short is what work and needs want more than they use in the forecast; the Morale lost is counted as when they eat. *Claude's:* "Buy" buys all that the Market sells of it, and where it sells none the button leads to the goods; over the manpower limit is the first line; raiders who strike as the week ends stand in the place of next week's event; small lines also for a goodbye, thralls who slip and captives without a cell; at most six. *Not in it:* Prestige that dims, gold that will not cover the wages, a side quest's asker by name.

**Report** · step 6 · `screens/week-1-merc-company`, `screens/week-2-thrall-company` · [The end-of-week screen](concept-art.md#the-end-of-week-screen-2)
- **Reads:** gold and its sources, Prestige, Morale, Terror with ten weeks each; Control, Defiance; new levels, skills, held back and why; the buildings' net; quest, side quests, lessons, captives, goods running out; at most four comments.
- **Sends:** nothing; Next Week. **Moves:** numbers count, one comment speaks. **Full:** fixed places, "…and N more"; 50 people, 16 production buildings.
- **As built** (`v6/apps/game/Report/`, its facts `WeekReportView`): left gold, Prestige, spirits, control; middle who rose, learned or is held back; right quest, side quests, captives, lessons, goods running out, small lines; along the foot the buildings. Only the right column changes its length, and gives way in one order (`ReportRight.Plans`): small lines, the remark under the goods, goods, the quest's remark, the second row of side quests. "…and N more" shows all of them under the pointer, and stays when pressed. *Claude's, for the first weeks (4598):* where nobody has a new level, whoever did the most stands there (if nobody did anything, the company itself), with the skill and how far it is to the next level; what is left at the right shows the goods made in the week; along the foot the buildings without goods stand behind the others, up to nine; a woodcut only where nothing of that is left to tell. Held back is whoever has the next level's XP and waits for Morale or Terror; whoever is already above what is carried isn't told every week.

**A small step of Prestige** · step 6 · `prestige/step-1-manpower`, `prestige/step-2-prize`, `prestige/step-3-two-steps`, `prestige/step-4-twenty-papers` · [The Prestige screens](concept-art.md#the-prestige-screens-notes-for-the-v6-implementor-ft-122)
- **Reads:** the steps reached, prize, manpower from and to. **Sends:** nothing. **Moves:** the number goes up.
- **As built** (`v6/apps/game/Fame/SmallStepBox`, its facts `StepsReached`): all the steps of a week that begin no tier are on one sheet, on the paper of the highest one's tier; Legends has the last drawn paper *(Claude's)*. "Take" closes it: what it gives was given as the week ended.

**A new tier** · step 6 · `prestige/tier-1`, `prestige/tier-2-late` · [The Prestige screens](concept-art.md#the-prestige-screens-notes-for-the-v6-implementor-ft-122)
- **Reads:** its name and level, manpower, everybody at home with height and comment. The painting is a picture the game takes. **Sends:** nothing. **Moves:** the cloth falls, all cheer. **Full:** 50 figures.
- **As built** (`Fame/NewTierPage`, `Crowd`, `Paintings`): the game paints the fort while the report is read, and the save knows what each painting is called; the files lie in the player's folder under `paintings`. *Claude's:* two tiers in one week are one scene, for the higher; six of them speak, by chance; what the tier gives isn't shown here, as its news brings it; Escape goes on, here and on the report.

**A merc retires, or comes back, in the paper; the epilogue** · step 6 · `screens/paper-8-retires`, `screens/paper-9-comes-back`, `screens/epilogue-1-letter`, `screens/epilogue-2-card-and-memories` · [A merc retires, and comes back](concept-art.md#a-merc-retires-and-comes-back-4-notes-for-the-v6-implementor)
- **Reads:** the paper's front as any 3★ story: the home, the merc's figure and pose, title, one line; retiring: the first lines of the letter and the stamp's face; coming back: "Low Morale, 16 weeks", their own words; a comment. **The epilogue:** home and figure, name, new job, zone, the letter; **the full card** as on a unit's page (4228), without what only somebody here has; their memories, Rarity at "Uncommon and up".
- **Sends:** nothing; the letter opens the sheet. **Moves:** the sheet slides out of the envelope under the pointer; the figure idles in its home.
- **Full:** a letter with four memories; a life of ten years below it.

**Newspaper, a story opened** · step 6 · `screens/paper-1-quiet-week`, `screens/paper-2-company-week`, `screens/paper-3-no-events-week`, `screens/paper-4-news-popup`, `screens/paper-6-two-must-events`, `screens/paper-stars-1-half` to `screens/paper-stars-5-whole-page` · [The paper by the stars of its event](concept-art.md#the-paper-by-the-stars-of-its-event-5-notes-for-the-v6-implementor), [5. Screens](concept-art.md#5-screens-the-weeks-paper-and-the-quest-screens-15)
- **Reads:** the front with stars, cast, effects, whether it brings a quest; the small news; the week's engravings, as many as there is room for; comments; This Week, Coming Up. **Sends:** nothing; TO THE HOLD, or the quest. **Moves:** it is dropped on the table folded, and the lower half swings down (4608, `Unfolding`; `--kit=paper:opening-45` stands still after .45 s), one speaker talks. **Full:** all small news of the week, the rarest on top; what doesn't fit is behind "…and N more" *(Claude's)*. The week tiles are sixteen.

**Special edition; the year's page** · step 6 · `screens/paper-5-special-edition`, `screens/paper-7-special-edition-must-event`; `special-edition-guide/1-top` to `special-edition-guide/10-frames` · [The special edition and the company chronicle](concept-art.md#the-special-edition-and-the-company-chronicle-notes-for-the-v6-implementor)
- **Reads:** six numbers, the awards, every week with its stories by stars, the boxes. **Sends:** nothing. **Full:** 16 weeks of pictures: recycled, the only page that is one long sheet (3463).

**Old papers** · step 6 · `screens/old-papers-1-year-over`, `screens/old-papers-2-running-year` · [Reading old papers](concept-art.md#reading-old-papers-notes-for-the-v6-implementor)
- **Reads:** a year's sixteen slots: the front's picture, stars, empty or not; is there a year before, after; is it over. **Sends:** nothing. **Moves:** the cat.

**Calendar** · step 6 · `screens/calendar-1-year` · [The calendar](concept-art.md#the-calendar-notes-for-the-v6-implementor)
- **Reads:** sixteen weeks: past ones with their event's picture, coming ones with what is known. **Sends:** nothing; a past week opens its paper. `screens/calendar-2-past-week` is not built (3713).

### People

**Cards or rows,** in every list of people · step 3 the component with the Roster, 4 captives, 6 the retired · `screens/roster-cards`, `screens/captives-cards`, `screens/mail-room-2-letters` · [Cards or rows](concept-art.md#cards-or-rows-in-every-list-of-people-notes-for-the-v6-implementor) *(accepted, 4173 to 4186)*
- A switch "Cards | Rows" in the bar, cards first; the Desk keeps it for each list. **One card in the code:** paper, corner and last line change with the kind. What it shows is what the row shows. **Full:** 50 cards with moving figures, six to eight in sight: the rest stand still *(Claude's)*.

**Roster** · step 3 · `roster-guide/01-painted` to `roster-guide/10-away-and-busy` · [The Roster](concept-art.md#the-roster-notes-for-the-v6-implementor); converting: `converting-guide/`, [Converting a captive](concept-art.md#converting-a-captive-notes-for-the-v6-implementor)
- **Reads:** a `UnitRow` for everybody: number sorted by, workplace, **traits before attributes and skills (4117)**, skills with cap, weeks to recover, on vacation, Morale or Terror, relic, hurt, stamp with reason and weeks; the highlighted one's own values and bonuses. **Sends:** nothing. **Full:** 50 rows, ten in sight.
- **As built** (`v6/apps/game/People/RosterPage.cs`; a person's own page `OwnPaper`, `PersonPopup`, its facts `Views/PersonPage`): cards or rows, opened as it was left; the page of anybody lies over whatever is open and everything is as it was when it closes (`OpenGame.OpenPerson`). **A captive's page** has the same piece at the right as the captive list (`Captives/CaptiveDeeds`): how far they obey, sell, let go, make a thrall, win over; the last two lead to the teaching screen. Whoever recovers has a line for it under the relic. A press on the epithet opens the ones they have earned (`EpithetsBox`), the first row always the newest. Not in it yet: the small figure with its bubble.

**A unit's page** · step 3; thrall and captive 4 · `merc/unit-page-1-merc`, `merc/unit-page-3-thrall`, `merc/unit-page-5-captive` · [A unit's own page](concept-art.md#a-units-own-page-notes-for-the-v6-implementor-ft-124); converting: `converting-guide/`, [Converting a captive](concept-art.md#converting-a-captive-notes-for-the-v6-implementor)
- **Reads:** all of one person, with the date they joined, were converted, enthralled or became a captive (4127); what makes their Morale; what the next level needs; while recovering, the weeks left and what is lost (`RecoveryOf`); for a captive price, Obedience, who asks for them; each button or why not; whether they can retire, and in how many weeks. **Somebody retired or gone opens on the same page,** without what only somebody here has and without buttons (4233).
- **Sends:** `Retire` or `Dismiss`, in one place, the button says which; `LetGo`, `Stay`, `SendToPens`, `Convert`, `SellCaptive`, `TakeOffRelic`; `ShowEpithet`; `ChooseLoveInterest`, `Propose`, `ForgetLoveInterest` (section 6). **Moves:** greets, then idles. **Full:** 50 faces in the strip.

**Character** · step 7; the texts from 3 *(Claude's)* · `character-guide/01-story` to `character-guide/15-memories-filters` · [Character](concept-art.md#character-notes-for-the-v6-implementor); [unit-redraw.md](unit-redraw.md), [live-pictures.md](live-pictures.md)
- **Reads:** every text with its longest length; voices; the 17 look lines, faces, 14 poses, colours; sounds; what is being drawn, its price, old beside new. **The page Memories** ([memories.md](memories.md)): `MemoriesOf` for the year, all years or Greatest, by the filters; a press on a week's event opens its story.
- **Sends:** `Rename`, `SetTitle`, `SetArchetypes`, `SetDisposition`, `SetWords`, `SetBody`, `SetHeight`, `SetBackgroundShown`, `SetVoice`, `SetSounds`, `ShowEpithet`, `ShowNewestEpithet`, `SetTryForAChild`; `AskLook`, `AskPoses`, `AskSplash`, `AskSheet`, `AskVoice`, `KeepLook`, `DropLook`, `WearLook`, `Drop`. `Answer` comes from the session, never from a button.
- **Moves:** the figure plays the pose it speaks of. **Full:** 377 voices, 385 sounds: by category and page; memories of twenty years and more: a year at a time.

**The Mail Room** · step 6 · `screens/mail-room-2-letters` · [The Mail Room](concept-art.md#the-mail-room-the-retired-as-letters-notes-for-the-v6-implementor) *(accepted, 4176)*
- **Reads:** a letter for everybody retired: home with their figure, level, name, stars, rarity, traits, attributes, skills; its paper, edge, fastening and stamp, fixed by their number; how many of how many; the opened one with the whole epilogue; whether a bed is free, whether somebody is on the way already.
- **Sends:** `Rehire`, `CallOff`, `CutContact` (asks first); opens the epilogue, Memories. **Full:** 100 letters, recycled, six in sight.
- **Stands since 6.11** (`v6/apps/game`): `Views/MailRoom` gives the letters and, for a week's paper, the `RetirementStory`; the page is `People/Letters/MailRoomPage`, a `PeopleList` with cards of its own (`LetterCard`) and `OpenedLetter` at the right. The paper's story, the envelope and the tall sheet are in `Paper/Retired`; `HomePicture` puts a home and its merc together wherever it is shown. What a letter says is read from the disk beside the game (`RetirementWords.LetterFor`). The page is made in parts, a letter a frame (`PageInParts`), and its first letter while the game starts (`WarmUp`). To look at: `--kit=retired:leaves`, `:back`, `:both`, `:letter`, `:room`, `:room:comes`; played through by `--try SomebodyComesBack` with the save "retired".
- *Claude's:* a right-click on somebody retired, anywhere, opens their epilogue's sheet, since they have no page of their own in the company; the menu opens the Mail Room while anybody is retired; "End the week?" names who is on the way back and leads here, where Take back lets them stay; once the report and the paper are closed a small note with their face says that they are back; beside a MUST event, one who retires and one who comes back, the paper has three columns.

**Teaching** · step 4 · `teaching-guide/01-painted` to `teaching-guide/09-few-people` · [The teaching screen](concept-art.md#the-teaching-screen-notes-for-the-v6-implementor); converting: `converting-guide/`, [Converting a captive](concept-art.md#converting-a-captive-notes-for-the-v6-implementor)
- **Reads:** a row each with "8 ▸ 11" per skill or why not; for the picked pupil the teachers with weeks and goal, for a captive the weeks to recover and what is lost at first, with the reasons (`Forecast`); four places; what it costs. **Sends:** `Teach`, `ChangeTeacher`, `ChangeTarget`, `StopLesson`, `Convert`. **Full:** 50 and the captives; the best lesson of everybody is needed on opening. **A page that takes longer than a frame to open is made in parts** (`Screens/PageInParts`): what it was opened from stays in sight until it is whole, some frames later; its list makes its rows a few a frame (`PeopleList.RowByRow`). So are this one and the captive list *(Claude's)*.
- **As built** (`v6/apps/game/People/Teaching/`, its facts `TeachingView` and `LessonCardView`): left the list of people by *Most to gain*, under it the places of the two buildings, right the lesson in full (`LessonSheet`). A press on a tile asks for that skill, on a row or a free place for the best lesson. **A skill is offered as far as its stars carry it easily; plus goes on to what the best teacher knows** *(Claude's: past the stars each level takes many times as long, so the best offer of most people would have been one of years)*. Over 99 weeks reads "99+". What Morale allows is only shown where it limits. With both places taken the two buttons say whose lesson ends for it. The same page serves a captive: "Make a thrall", "Win over", and what it costs them (`RecoveryBlock`).
- **The lesson buildings** (`Fort/Page/Inside/LessonsSheet`) show the two lessons and lead here, as nothing is chosen there. **The Obedience Classroom** (`ClassroomSheet`): everybody in the pens, who obeys first, then in the order they are trained; it opens where those who still learn begin.

**Captive list** · step 4; requests 6 · `captives-guide/01-list` to `captives-guide/09-sold-stamped` · [The captive list](concept-art.md#the-captive-list-notes-for-the-v6-implementor); converting: `converting-guide/`, [Converting a captive](concept-art.md#converting-a-captive-notes-for-the-v6-implementor)
- **Reads:** a row each, the newest captive first (4127): state, training, weeks, price, the better buyer; pens; the requests; who leaves; a runaway with its weeks. **Sends:** `SellCaptive`, `KeepCaptive`, `HandOver`, `TakeBack`, `SetMark`, `TrainFirst`, `LetGo`, `Stay`; Make a thrall leads to teaching. **Full:** recycled.
- **As built** (`v6/apps/game/People/Captives/`, its facts `CaptivesView` and `CaptiveDeedsView`): cards or rows, newest first; the button with the price is the same in a row, in the classroom and on the card beside the list; along the foot who leaves when the week ends and what they bring. What others ask for ("Asked for") comes with 6.9.

**Morale; Terror** · step 3; 4 · `screens/mood-1-morale`, `screens/mood-3-morale-tier-vi`; `screens/mood-2-terror`, `screens/mood-4-terror-tier-vi` · [Morale and Terror](concept-art.md#morale-and-terror-2-notes-for-the-v6-implementor-ft-131)
- **Reads:** average now and next week, levels it carries, what else adds; every good of every need in its state, who gets it; who is held back; everybody. **Sends:** `Tick`, `SetMode`, `Newcomers`. **Full:** 50 people, seven needs in six tiers.
- **As built** (`v6/apps/game/People/Spirits/`, its facts `Views/CompanySpirits`): one page for both. A good that is there opens who gets it in the place of the people; one that isn't leads to its building. V is seen from the first building at IV, VI from the first at V, and then a need has two lines. *Claude's:* what isn't a need is added up in two numbers, good and bad. *Not in it yet:* the tug of war between the two numbers, the woodcut behind the top row, a good's stock where who gets it is shown.

### Things and finds

**Fortune** · step 5 · `opening/fortune` · [Fortune, where everything unopened waits](concept-art.md#fortune-where-everything-unopened-waits-1-notes-for-the-v6-implementor)
- **Reads:** what waits, best first: cover or chest, stars, leans with chances, where from; how many people wait for an answer. **Sends:** `OpenFinds`. **Full:** five large, about six small, "+N".
- **As built** (`Fortune/FortunePage`, `FindCard`, `Covers`; `Views/Fortune`; to see it: `--kit=fortune`). *Claude's:* a small card names at most two leans; nothing waiting, one line says where more comes from; once the last who waits on "Who stays" has an answer, that page closes itself.

**Reveal** · step 5 · `opening/reveal-1-before` to `opening/reveal-6-end`; chests `opening/reveal-chest-1-before`, `opening/reveal-chest-2-burst`, `opening/reveal-chest-3-end`, `lootbox/open-1-lands` to `lootbox/open-9-one-star-only-gold`; rooms `opening/foyer-T1` to `opening/foyer-T6` · [Opening an unknown](concept-art.md#opening-an-unknown-the-reveal-screen-who-stays-the-covers-of-mercs-captives-and-relics-and-the-foyer-28), [The lootbox](concept-art.md#the-lootbox-notes-for-the-v6-implementor-ft-118)
- **Reads:** the finds as facts: everybody's card, relics, a chest's contents; the Gate's tier. **Sends:** nothing. **Moves:** everything; times in the notes. **Full:** five at once, one with eight traits and six skills.
- **As built** (`Fortune/Reveal`; `Views/Reveal`; `--kit=reveal:<seconds or end>`): the rules settle everything before the first cover flies off, so leaving the hall loses nothing. What is below 4 stars bursts together, each rarer one alone after it, the lowest first; a press ends what is to be taken in. All of it runs on one clock (`Battle/Timeline`), its sounds are rows of `content/sound/moments.json`. Left: the hall's own lights (E-0744), a captive's cuff (3754), the attack of a merc on the large card.

**Who stays** · step 5 · `opening/stays-1-recruit`, `opening/stays-2-captive`, `opening/stays-3-marked`, `opening/stays-4-no-bed-free` · [Opening an unknown](concept-art.md#opening-an-unknown-the-reveal-screen-who-stays-the-covers-of-mercs-captives-and-relics-and-the-foyer-28)
- The unit's page with other buttons and a list beside it (3699). **Reads:** the newcomers with weeks left, beds and pens free, manpower. **Sends:** `Hire`, `Capture`, `TurnAway`, `UndoTurnAway`. **Full:** recycled.
- **As built** (`Fortune/Stays`; `Views/WhoStays`; `--kit=stays:<which>:leaves`): the paper is `People/OwnPaper`, the unit's own page, with the splash as high as the screen; the greeting is the reveal's, heard when somebody is pressed in the list. Whoever is turned away wears the stamp LEAVES, and only Undo is left. *Claude's:* hired or captured, the next in the list stands there; "Dismiss all" and "Keep all" come only once a filter is on, so nobody turns everybody away by one press; a captive has no attack line, as they don't fight for us.

**Relics** · step 3; orbs with Items · `relics/relic-page-1-relic-picked`, `relics/relic-page-2-person-picked` · [The relic page](concept-art.md#the-relic-page-notes-for-the-v6-implementor)
- **Reads:** all relics; the picked one; for everybody the net change of the swap; for a picked person every relic's gain. **Sends:** `GiveRelic`, `TakeOffRelic`, `SellRelic`, `UseItem` (orbs). **Full:** both lists recycled; 50 changes are worked out per press.
- **As built** (`v6/apps/game/People/Relics/`, its facts `Views/RelicsPage`): left every relic with what it does and who has it, in the middle the one in hand, right everybody with what the swap changes, who gains most first. Reroll and Exalt open the Inventory with the orb and the relic in hand. *Not in it:* the chips of the kinds with their numbers, and a person picked first with every relic's gain.

**Inventory, using an item** · step 3 · `inventory-guide/01-page` to `inventory-guide/09-selling` · [The Inventory, and using an item](concept-art.md#the-inventory-and-using-an-item-notes-for-the-v6-implementor)
- **Reads:** a row a kind with its number; for the item in hand everybody, what it would do or why not, all that chance could pick. **Sends:** `UseItem`, `SellItem`. **Moves:** the item flies in, a light runs over the chances and stops. **Full:** 16 kinds by half stars, 50 people.
- **As built** (`v6/apps/game/People/Items/`, its facts `Views/InventoryPage`; what came of it is told from `BeforeUse`, as the game's state is always the newest): a shelf for each family, the item in hand with what it may do, everybody it could be for or why not. *Claude's:* users stand by level, tiles narrower than 74 show no stars, the pointer tells them. *Not in it yet:* the item that flies in, confetti, the level's bar that fills, the new attack swung, the relic that spins.

**Any other prize** · step 5 · `loot/any-other-prize` · [Loot on cards everywhere](concept-art.md#loot-on-cards-everywhere-notes-for-the-v6-implementor-ft-119)
- **Reads:** one `LootCard`, where it comes from. **Sends:** nothing: it is theirs already; "Take" closes.

### Prestige, goals, the player's own

**Prestige menu** · step 6 · `prestige/menu-1`, `prestige/menu-2-earlier`, `prestige/menu-3-future`, `prestige/menu-4-painting` · [The Prestige screens](concept-art.md#the-prestige-screens-notes-for-the-v6-implementor-ft-122)
- **Reads:** held, change, who earns it, in use by which building, free; a row a tier with its steps, prizes, week reached. **Sends:** nothing. **Full:** 105 steps in 20 tiers, the paintings from the loader.
- **As built** (`Fame/PrestigeMenu`, `TierRow`, `PrestigeSide`, its facts `PrestigePage`): it opens at the tier that is held. A card stands for each thing a step gives, on the card of its rarity; finds are under their cover, buildings that open are one card. *Claude's:* many buildings make all rows at the left lower; a tier that was reached before there were paintings keeps its cloth; a building at the left leads inside it, where Undo is.
- `prestige/menu-5-ai-painting` is for after Early Access (3713).

**Goals: list, card, finished** · step 6 the rules, 7 the screens · `screens/goals-1-fort`, `screens/goals-2-card`, `screens/goals-3-menu`, `screens/goals-4-finished`, `screens/goals-5-drawings` · [The goals](concept-art.md#the-goals-4-and-55-small-drawings-notes-for-the-v6-implementor-ft-132)
- **Reads:** the up to five, the other open ones, steps done and to do, where each leads, points; what a finished one opens. **Sends:** `FollowGoal`, `DropGoal`. **Moves:** falling paper. **Full:** the open cards scroll.
- **As built** (`v6/apps/game/Goals/`, its facts `Views/GoalsPage`; `--kit=goals`, `goal:<key>`, `goal-done:<key>`, `goal-corner`): the seals stand at the top right of the plain fort; a press on a seal or on a step opens the card (4569; before, a seal hid its step), the pointer shows all steps. One card everywhere (`GoalBox`). Every step has an arrow: `GoalWay` says where it leads, `OpenGame.Lead` goes there. What is done and what appears is told one after another, and only when the player stands on the fort (`OpenGame.SpeakUp`). *Claude's:* a step just done is seen ticked for five seconds before the next one; a goal that has just come is the one shown; the flag on a card puts it on the list. **Goal complete** (`GoalDoneBox`, 4603, 4616) has every time and place of the accepted sample; *Claude's:* more rows of steps make it higher, three new goals stand in a row and four in two, and with no new goal that part is left out. **The Goals page** (4605, 4606) has the tabs "To do" and "Completed (n)"; when and in which company one was completed the profile knows, not the save; the woodcut stands under the list while there is room. The star (`StarPoints`) counts points for making your own character: 3 a goal, once, over every game (`Choosing.Budget`). *Still missing:* the lit buildings of a step that leads to "the fort".

**Showing where to click, as built** (4570 to 4572, 4574; `Kit/Layers/Spotlight`, `LabelPlaces`; `Screens/OpenGame.Shows`; click-through `TheFirstMinute`). One component: `open.Point(new Spotlight(kit, [new PointedAt(where, says), …], saysHowToClose))` darkens the screen but for those squares, each with an arrow and a label. What is bright can be pressed and does what it always does; any click, Escape or Enter ends it; what isn't there is not shown.
- **"Show me"** on the first goal: the Build button; then an empty place on which the War Room can stand; then its sign. The last two also come the first time Build is opened. *Claude's:* any other empty place is as good as the bright one.
- **The side menu** has only what is open. What has opened since the player last stood on the fort is shown once, all at the same time, each with a line on what it is for. A company's first look at the fort tells nothing. The newspaper opens with week 2.
- **What an upgrade opens in its building** (4577) is not there before it is bought, and bright once when the player first comes to it: the War Room's next quests, "Hunt for" and "Do not drop", what the Inn and the Captive Market can ask for, the Warehouse's bench. A sheet names them in `InsideSheet.Openings`; click-through `WhatUpgradesOpen`. *Claude's:* a toggle is bought on its own button, so nothing new appears and nothing is lit.
- What was shown is kept on the save's desk (`menus-seen`, `openings-seen`, `build-was-shown`).

**Achievements** · step 7 · `screens/goals-6-achievements` · [The achievements](concept-art.md#the-achievements-1-notes-for-the-v6-implementor)
- **Reads:** 107 in five groups, earned or not; who first, in which company, when. **Sends:** nothing. **Full:** 18 a page.

**Journal,** ten chapters and the map · step 7 · `screens/journal-1-portraits`; `journal-guide/01-portraits` to `journal-guide/13-picture-large`; `world/world-map` · [The journal with the map and all collections](concept-art.md#the-journal-with-the-map-and-all-collections-notes-for-the-v6-implementor), [The world map](concept-art.md#the-world-map-notes-for-the-v6-implementor)
- **Reads:** which chapters are open or what to build; a contents, a section, a page of pictures; found, new; one thing large. **Sends:** nothing. **Moves:** pages turn *(Claude's)*. **Full:** thousands of entries, one page of pictures loaded at a time and the next.

## 3. The shared pieces: the Kit

Every piece that two or more screens use. It takes a part of a view and draws it; it knows no module. *(Claude's: the names, the cut and the order.)* Look, sizes and colours: [ui-language.md](ui-language.md), above all "Rarity"; the notes linked in section 2.

**States every pressable piece has:** at rest, under the pointer, pressed, not possible (with its reason), and "working" when an answer is on its way.

**Who draws.** *Have:* the picture is made, the path is given. *C37:* the implementor draws it on Codex when needed ([v6-todo.md](../v6-todo.md)), and so any other piece of the interface that turns out to be missing; content only after asking the designer (4134). *Code:* nothing to draw.

### First: before any screen (step 2)

**Built** (2.8): each is a class in `v6/apps/game/Kit`, called as in this table where Godot has no such name already (`WordButton`, `SignButton`, `WoodenBoard`, `ScrollList`, `PictureBox`, `ThingPopup`, `NumberText`). See them all: `v6/tools/kit.sh <folder>`. A piece gets a `Line`, never a finished word, so everything can be translated. **Still open:** the hourglass over a number (with the first gauge), an icon's paper rim on dark (with the fort).

| Piece | Shows | States and sizes | Used on | Picture |
|---|---|---|---|---|
| **Words** | live text from the string table, in two fonts (2770, 4465): **Grenze** (800, small headings 700) where it should look cute: the title screen, titles of pages and buildings, headings on paper, banners and plates, signs, seals, big buttons; **Merriweather** for all one reads: sentences, lists, numbers, popups; Cyrillic and Greek always Merriweather, Grenze has none | six sizes, and three the newspaper alone has (its title, and two headlines of the year's page by how loud a story is); flavor text small, dark grey; shrinks for a long name, never cut | all | have: `v6/apps/game/fonts/merriweather/`; Grenze: google/fonts `ofl/grenze` |
| **Onward** | the button of a screen that only waits until one has seen enough (4479): 320 x 96, words in Grenze | the same place on every screen, 36 from the right and 30 from the bottom | a new tier, the quest | have: `Kit/Pieces/Onward.cs` |
| **Number** | a rounded number, "<1" above zero (3744); its change; from ▸ to | plain, green, red; counting up | all | code |
| **Icon** | one word of the game as a woodcut; says its name under the pointer (4121) | four sizes; plain or with a paper rim on dark; grey when locked | all | have: E-0670, listed in its `where.json` |
| **Paper** | the sheet everything lies on; one colour (3713) | page, sheet, small card; with or without a woodcut behind it | all but the fort | code: one even colour (2439; *Claude's*); the woodcuts: [woodcuts.md](woodcuts.md) |
| **Dark shade** | the see-through ground of what lies on the fort | plate, column, row | fort and its dresses, reveal cards (3719) | code |
| **Button** | an icon and words that name the deed | rest, under, pressed, not possible, red; small, large, round; with a price | all | **have:** `v6/apps/game/Kit/drawn/button-long`, `-short`, `-round`; one black and white drawing for every state, the colours of each state in E-0783 `show.py` |
| **Wooden board** | the one big step | End Week, Next Week; grey with its reason | fort, End the week?, report | have: `v6/apps/game/Kit/drawn/end-week`, painted for it as 4152 asks: red field, a golden wolf at each end, two iron rings (E-0783) |
| **Tooltip** | a name, a sentence, where a number comes from | one; at the pointer, never outside the screen | all | paper |
| **Why-list** | the reasons somebody can't, or the parts of a sum | one reason in line; several in the tooltip | all buttons, seats, Morale, prices | code |
| **Dialog** | the general dialog | question, list, name, settings; red, gold, blue; three widths | section 2, "The general dialog" | have: `docs/img/concept-art/dialog-strips/` |
| **Popup** | a sheet over a darkened screen | one to three sizes; with Back | a good and the 22 other kinds of [popups.md](popups.md), goal, story, step of Prestige | paper; its carvings: have, `docs/img/concept-art/popup-strips/` |
| **Page** | the frame of a page: title, tabs, cross or back arrow | with carved strips or without; on the oak gallery | all pages | strips: have |
| **Tabs** | the parts of a page | open, closed, with a number, locked | buildings, Market, goals, Character | have: `v6/apps/game/Kit/drawn` |
| **List** | rows or cards that are recycled; keeps its place | rows, cards, pages with arrows; empty says so | section 2, "What is recycled" | scroll bar: have: `v6/apps/game/Kit/drawn` |
| **Picture** | a place for a picture that the loader fills | waiting (quiet paper, no jump in size), there, missing | all | code |
| **Working** | that something is being worked out | a small hourglass on the old answer; on a whole page a turning one | gauges, teaching, AI | have: E-0670, "Time / Grace weeks" |
| **Toast** | one short line at the edge | good, bad, plain; several wait in a row | all | paper |

### Second: with the fort and its people (step 3)

| Piece | Shows | States and sizes | Used on | Picture |
|---|---|---|---|---|
| **Top bar** | section 2 | two sizes of digits | all pages | have: E-0673 `raw/pics/bar-p.png`; the four season signs: E-0670, group Time *(Claude's; open in the notes)*; gems: C37 |
| **Left menu, layer switch** | an icon, its word on the pointer | lit, locked, with a number | fort and its dresses | icons: have |
| **Rarity frame** | the painted band and wash of a rarity, half ones striped | thirteen tiers; gold leaf from Legendary | unit, relic, item, loot, find | have: E-0670 `k1..5.webp` and E-0669 `dr-card-*.png` |
| **Stars** | whole and half ones | row, with a grey cap; pop in | units, finds, quests' wounds, stories | have |
| **Face** | a unit's cut-out face with a mood: plain, happy, angry, sad | strip, card, seat, large; grey; red at the edge when hurt | everywhere | have: the splash's four faces |
| **Figure** | a unit's sprite at their height, in one of the frames | work, rest, talk, celebrate, angry, sad ...; walks | rooms, hand, quest, reveal, tier | have: the cast's figures, E-0737 ([v6-media.md](v6-media.md) part 1) |
| **Unit card** | `UnitCard`: face, level, one number, workplace or mark | small (Jobs layer), row (fort), crew 134 × 182, lying (Morale); picked, held, away, stamped | fort, Jobs, buildings, squad, Morale, report | rarity frame |
| **Person card** | `PersonCard`: the figure in its room, everything a row has | paper of a merc, thrall, captive, retired; small variations fixed by their number | Roster, captives, Mail Room | papers and fastenings: C37 |
| **Unit row** | `PersonRow`: strip, face, name, attributes, skills, traits, Morale; the last columns are the screen's own (3714) | picked, faded with a reason, stamped | Roster, captives, teaching, Who stays, relics, Inventory | have: `docs/img/concept-art/merc/strips/` |
| **Picker bar** | icon filters, a funnel, one sort button | filters on, off; the sorted column outlined in yellow | all lists of people | icons: have |
| **Person sheet** | the splash, strip and facts of one person | merc, thrall, captive, newcomer | unit's page, Who stays, Character, right card of the lists | have: [art-on-paper.md](art-on-paper.md) |
| **Attribute, skill, trait** | sign, number, stars, cap | tile, framed row; lit, at its cap (red), "11+3", "8 ▸ 11" | all of the above, reveal | have |
| **Ruler** | a carved bar: how far, how much more this week, marks | long, short; Morale, Terror, XP, Obedience | Morale, unit's page, lessons, report | C37, after [ui-language.md](ui-language.md) section 4 |
| **Good card** | `GoodCard`: picture, name, stock, change, mark; border by tier | OUT, SHORT, hourglass; locked; bar row, card, small | goods bar, list, page, Market, needs, popup | have: E-0670 |
| **Price** | gold, goods, Prestige; what is short in red | on a button; as small pictures "17 of 31"; "not enough free Prestige" | upgrades, Build, Market, quests | icons: have |
| **Plate** | a toggle or a need's good with its switch and strength | on, off, none left, nobody at work, for sale, locked | buildings, Toggles layer, Morale | C37 |
| **Tier banner, tier strip** | a Roman numeral on its colour; the carved strip of a building | six colours | plates, buildings, tree | have: `docs/img/concept-art/building-strips/`, 53; two with B61 |
| **Building plate** | `BuildingPlate`: icon, name, tier, its one number | plain, red, lit, dark | Jobs, Toggles, data view, tree | icons: have |
| **Building frame** | room, crew, strip, sheet | with or without crew | 55 buildings, Jobs screen | have |
| **Upgrade tile** | what it is, its price | bought, to buy, short, tier not reached; the big next tier | Upgrades | tier pictures: [place-art.md](place-art.md#the-increase-tier-pictures) |
| **Drag** | who or what is held, what every place says to it | place: green, gold, red, dark; note beside | fort, Jobs, squad, relics, battle items, tiles, wagons | dust: particles |
| **Relic card** | `RelicCard`: picture, type, name, story, bonuses | large, row, small square; lit or faded bonuses | relics, unit's page, reveal, bench | have: assets `v6/relics` |
| **Net change** | `EffectLine`: a sign, the number now, the change | green, red | relics, Inventory, dragging, upgrades, stories | code |

**As built (`v6/apps/game/People`), Claude's choices for the builder:**

- **The card** is 304 high, two beside each other; a merc has a form with a paper clip and a blue ring round the workplace, a thrall a work card with an eyelet and a red square, a captive a writ with a seal and the price in it. Where the clip sits and how the stamp is turned hangs on the person's number.
- **The row** is 92 high; its columns stand at the same places on every screen. Cards come first; the switch "Cards, Rows", the filters and the order are kept for each list on the Desk.
- **Figures breathe and sway from here on** (E-0623, E-0744): each in its own rhythm of 3.2 to 4.2 seconds by its number, below the knees still, what they hold moves with the hand; indoors the wind is 0.35 of the outdoor one. Only who is in sight moves. Going to and fro at work, and walking, come with C12.
- **A captive's sheet** shows price and obedience where others have Morale, relic and "Open"; its deeds belong to the page.
- **The other pieces of this table come with the first screen that needs them,** so that their shape is that screen's: top bar, good card, tier banner, drag with 3.15; building plate 3.16; upgrade tile, price, plate 3.17; relic card, net change 3.18.

### Third: with life, quests and the world (steps 4 to 7)

| Piece | From step | Shows | Used on | Picture |
|---|---|---|---|---|
| **Stamp** | 3 plain, 4 all | AWAY, BUSY, SOLD, SENT, BREAKING; tilted red ink | lists, notices, newspaper | words live; the ring: C37 |
| **Lesson** | 4 | pupil, teacher, what, how far, weeks | lesson buildings, teaching, report | rulers |
| **Tug of war** | 4 | Control against Defiance | Terror, Control buildings, report | C37 |
| **Speech bubble** | 5; dragging 3 | a line, its tail at the mouth; the voice plays | dragging, quest, reveal, report, paper, envoy, tier | C37 |
| **Quest notice** | 5 | `QuestNotice` | board, squad, leaving, End the week? | have |
| **Gauge** | 5 | a chance as a needle or a red seal; the old one marked while a new one is worked out | squad, board, mid-quest, End the week? | C37 |
| **Battle item card** | 5 | picture, its good, what it does, "Beats" | squad, Arsenal | have |
| **Loot card** | 5 | `Kit/Pieces/LootCard` with a `Gain` (sign, name, rim, how much or stars): gold, relic, item, good, decoration, points, manpower (4604) | quest, chest, prizes, Prestige, goals | rarity frame, gold for what has no rarity; under 110 wide without its name |
| **Reveal** | 5 | cover, burst, landing, card | Fortune, chests | have: assets `v6/covers`, `docs/img/concept-art/lootbox/boxes/` |
| **Map** | 5 | the painted world with points and a road | quest board, leaving, home, Journal | have |
| **Pay strip** | 6 | what a merc or captive would earn for whom | side quest's drawer, captive list | gold strip: C37 |
| **Separator** | 6 | a vine with one small thing; comes and goes with its group | report, year's page | have: E-0669 `raw/pics/thin-*` |
| **Chart** | 6 | ten weeks as one line with this week's end marked | report: Prestige, Morale, Terror | code |
| **Story** | 6 | picture, headline, stars, text, effects, comment | newspaper, year's page, Journal, Calendar | [woodcuts.md](woodcuts.md) |
| **Letter** | 6 | the open envelope with its sheet, stamp and wax heart; the letter paper | paper, epilogue, Mail Room | C37 (4216, 4228) |
| **Week tile** | 6 | a week: its picture small, stars, or what is known | old papers, Calendar | code |
| **Goal card, seal** | 6 plain, 7 | drawing, steps with a green button, points | fort, goals, finished | have: `docs/img/concept-art/goals/` |
| **Flag** | 7 | motif, emblem, waving | fort, tree, new company, decorations | [flag-art.md](flag-art.md) |
| **Book** | 7 | bookmarks, two pages, Find, slider | Journal | C37, after `screens/journal-1-portraits` |
| **Colour and sound pickers** | 7 | names and samples in groups | Character, new company | code |

**The proof of the Kit:** one page that shows every piece in every state with the made-up long language, before the first screen is built *(Claude's)*. It is the first thing that is compared with the accepted pictures.

## 4. The rules for all screens

| Rule | Where |
|---|---|
| A screen shows its view and sends commands; it works nothing out | [v6-foundations.md](v6-foundations.md) section 6 |
| In sight at once: 16 ms for a click, a drag, the pointer; slower work says so and the screen goes on | [v6-build.md](v6-build.md) section 1 |
| What is slow: the win chance, the forecast after a change, the best lesson. The last answer stands with a small hourglass; what isn't known is never guessed | [v6-build.md](v6-build.md) section 5 |
| Built for 50 people | D-1271 |
| Rounding, "<1", the exact number in the details | [Views.md](v6-modules/Views.md), "Rules for every screen" (3744) |
| No fact only on hover; hover says where a number comes from | [ui-language.md](ui-language.md) sections 5 and 11 |
| One view without scrolling; lists may, pages don't. The exceptions are in section 2 | [ui-language.md](ui-language.md) section 11 |
| A paper page, a dark see-through fort | [ui-language.md](ui-language.md) section 1; (2722) |
| One set of buttons, one paper, one unit list, the finished building icons, any good's icon opens its popup, a page leads to its screen | [For every screen](concept-art.md#for-every-screen-notes-for-the-v6-implementor) |
| No text in a picture, no turned text, contrast, sizes | [ui-language.md](ui-language.md) section 1 |
| Rarity, goods' borders, tier colours | [ui-language.md](ui-language.md), "Rarity" |
| Wording | [ui-language.md](ui-language.md) section 4 |
| Dragging | [Dragging a unit](concept-art.md#dragging-a-unit-notes-for-the-v6-implementor) |
| Painted paper stands still, no particles on it | (3822) |
| The sound of a press, an opening, a stamp | [sound.md](sound.md), Part A |
| Nothing says why somebody should do something | [Views.md](v6-modules/Views.md) |

**Pointer and keys** *(Claude's where no point is given)*

| | Does |
|---|---|
| Press | picks, opens, or lifts a person where people can be put; the next press puts them down (3286) |
| Drag | the same in one move. **Everything that can be dragged can also be done with presses** |
| Right-click on a person, anywhere | their popup, over any screen (4369); on that popup it shows somebody else, it never lies on itself. While something is held: puts it back. *For who builds a screen:* a face is a `FaceBox`; a card or row about one person says `this.Meets(kit, unit)` |
| Wheel | the fort: near and far; a list: scrolls |
| Escape | puts back what is held; else closes the top thing; else the menu |
| Enter | the page's main step: End Week on "End the week?", the harmless button in a dialog |
| Arrow keys | the next person on a unit's page and in lists; the next picture in the Journal |
| Space or a press in a scene | skips the step |

**Asking before, undoing after.** A question comes only before what is lost for good (the list is at "The general dialog"). All else is taken back by the command beside it: `Stay`, `CallOff`, `TakeFromSquad`, `TakeBack`, `KeepCaptive`, `UndoTurnAway`, `TakeOffJob`. There is no general undo.

**What is not in the state:** what is open, picked, held, filtered; the Market's basket; the pupil and teacher before Start; the item in hand; the sound just heard.

## 5. The text game

**One general way** *(Claude's)*

1. **A screen's name opens it,** with what the app would pass: `quest-board`, `squad 412`, `unit Ann skills`. A page of the text game asks the session for the same view value as the picture game.
2. **One printer for all views.** It walks through the value: a heading, a line a fact, a table for a list. A new field of a view is therefore printed without new code. A page has code of its own only to put its lines in a better order.
3. **Under it the buttons, numbered:** each command the view gives, its price, and if it can't be pressed the reason. The number sends exactly that command; a command can also be typed whole.
4. **A preview is a word before it:** `if GiveJob Ann Smithy` prints what would change, from `If`, as dragging does.
5. **After a command** come the facts it told, one a line, then the page again.
6. **Numbers are rounded as on the screen;** `exact` prints them whole, for tests.

**It stands since 2.7** in `apps/cli`: `Printer` (any value), `WordReader` (typed words to values; a person by name, or `Ann#3` where two are called so), `Page`, `TextGame`. **A new screen is one line in `GamePages`:** `Page.Of("unit", UnitView)`, with `.Also("Chance", …)` for a slow number. **A view gives its buttons as `Choice`s** anywhere in it: in a row they stand in the row. **A view of something that is gone is null,** and the page says so. What a thing with a number is called, its module says with `to.Called(...)`.

| Exception | In the text game |
|---|---|
| Played scenes: leaving, mid-quest, homecoming, reveal, new tier | their facts as lines, in the order the playback would play them; `log` prints every blow |
| A slow answer | the page waits for it; `now` prints the old one with "being worked out" |
| Fort, map, tree | tables: places by floor and column, points, buildings by family with what opens them |
| Dragging | the list of all places with what each says about this person, best first |
| Painting tiles | `Paint` with a list of tiles |
| Long lists | whole, not in pages; filters and sorting are words after the name |
| Pictures, sounds, colours, animations | the picture's or sound's key; nothing else |
| Basket, lesson before Start, item in hand | built up by the words typed; nothing to open |
| Menu, saves, AI credit, Options | lines from the session; buying credit isn't possible there |

**Two checks** *(Claude's)*: every command of all-words.md is offered as a button by at least one page; every view can be printed on the starting fort and on the full fort.

## 6. Holes

Found by going through every command of [all-words.md](v6-modules/all-words.md), every row of [Views.md](v6-modules/Views.md), and every picture and note of [concept-art.md](concept-art.md). All mends are *Claude's*.

### A. On an accepted picture, but no command or view gave it

Nineteen, all mended on 31 December on the owners' pages ([v6-modules](v6-modules/README.md), [v6-foundations.md](v6-foundations.md) section 6). The one to know: the squad's green button **Send** only plays the leaving; the command that puts somebody into a place is `Seat`.

### B. Commands that no accepted picture shows

Each goes where Views has it. "No picture needed": it is made of Kit pieces and follows the page it stands on.

| Command | Where it stands | How it looks |
|---|---|---|
| `Undo` | a bought toggle that holds Prestige, on Upgrades and on its plate; the Prestige menu's "in use" leads there | the plate shows its Prestige with a small arrow back; undone it is "for sale" at 0 gold |
| `RaiseGoldLevel` | Upgrades, a row under the tiers | an upgrade tile with its number and next price |
| `BuyAuto`, `SetAuto`, `AutoMay`, `MakeUntil`, `LowerLimit`, `Priority` | the Tiles sheet's button Auto | the goods' row grows a check, then number, limit, one to three; no art needed (2872) |
| `Paint`, `BuyTiles` | the Tiles sheet | goods as brushes; a tile with its price; no art needed (2872) |
| `Demolish` | Build layer, a room is dragged | the bin at the top right; let go over it, asked in red (3737, 4385) |
| `ClosePlace` | Build layer, with an empty place picked | a button under the large line at the top (4670), asked in red (3737) |
| `AddRoom` | Build layer: the Dormitory and the Prison stay on the shelf, with "another room" | the same sign with a number |
| `WriteSelf`: orientation, body type, life story, way of speaking (3996) | New company, the pages You and the last one | a button "Change" under the avatar's card opens Character's Story and Voice, all free |
| `Flip` | Decorate | a small button beside the name of the piece in hand (3794) |
| `ShowNewestEpithet` | the epithet list on Character | its first row: "Always the newest" |
| `AskVoice` | Character, Voice, in Edit | a button with its price, as the one that paints (C43); the new clips beside the old |
| `MoveStair` | Decorate | a stair is picked up like a decoration |
| `PutOnCombinator` | the Warehouse's bench: a press on an empty place | the relic list as a panel |
| `HandOver` of a relic | the side quest's drawer | relic rows in place of people |
| `SetWish` | the notice on the Recruit building and the Captive Market | the picker's own signs for skill, people, gender; one skill, several peoples and both genders can be lit; a switch "for all recruits" (4149) |
| `LetGo`, `Stay` on a captive; `Dismiss`, `Stay` on a merc | the button turns into the other, with the stamp | as on Who stays |
| `ChooseLoveInterest`, `Propose`, `ForgetLoveInterest` | a merc's page, one button in one place | "Love Interest", then "Propose" with why not; a small heart when chosen |
| `SetTryForAChild` | the avatar's Character page | one of its switches (4009) |
| `SetOrientations`, `SetShownPeople`, `SetChildren` | Options | rows: seven steps each (4077); two switches; one switch, "Pregnancy and children" (4272) |
| none: the name of the music playing | the fort, above the unit cards at the right end (`screens/fort-10-music-name`); the quest, top left (`screens/midquest-16-attack-bars`) | title and artist, small, white with a black edge, no box; a switch in Options hides it (4151, 4152) |
| `SetFlag`, `NameCompany` later | the Gate's page, a button at the top right once "Sign and Flagpole" is bought (4702) | the page of the new company |
| `Drop` | Character, while something is drawn | "Stop" beside the progress |
| `Answer` | none: only the session sends it | |

### C. What the game tells, and no screen has a place for it

| Told | Where it goes |
|---|---|
| `TreatmentUnpaid`, `ToggleStarved`, `TileStarved` | the building's red plate next week, and the goods running out on the report |
| `RequestLapsed`, `RequestLetGo`, `UnitTiredOfWaiting`, `LessonWaited` | *needs a place:* the report's right side, one small line each under its group; first left out when it is full. End the week? warns of the first two before |
| `MarketShuts`, `MarketOpens`, `SeasonTurned` | the season's sign on the top bar; End the week?'s next event |
| `EventWoreOff`, `RelationEnded`, `PrestigeShort` | the top bar (Prestige in red); the Embassy; nothing for an event's effect, which shows its last week where it works |
| what works now from an event of some weeks: a need used up slower, a building that makes more | *no screen lists it.* A small sign beside the thing it changes, and in that number's why-list |
| `RelationBegan`, wars and alliances of the factions | the newspaper; then a small sign at both pennants on the Embassy (the seven signs are drawn: E-0670, group Factions), with the weeks left on the opened faction |
| the seven things that lie on quests for some weeks (Quests' `ConditionsNow`) | a small badge on the notice and a banner as the quest starts; the seven badges: E-0670 `where.json` ([Quests](v6-modules/Quests.md) part 12) |
| the player names their own child (4033; `NameChild`) | on the opened birth event, under the story: two boxes with the rolled name, a die beside them; the story changes with them. Afterwards on the avatar's card, beside "grows up in ..." |
| who retired and who was called back: until End week | the stamp RETIRES with "Stay"; in the Mail Room "Comes back next week" with "Take back"; both are small lines on End the week? |
| on vacation | the hammock beside the name wherever they are shown (4154) |
| pregnant, heavily pregnant with what is lost (−25% work), child away ([family.md](family.md)) | a line under the name on the unit's page and row, as "in a lesson, 2 weeks" |

### D. Screens nobody has drawn

**They follow an accepted one; no concept picture first** (3308: nothing more was wanted):

| Screen | Follows |
|---|---|
| Recruit building, Captive Market | the building frame; sheet: the notice at the top, toggles, who came lately; the button to Fortune |
| Contracts Office | the building frame; sheet: requests as on the quest board, who is lent, the button to it |
| Reliquary | the Prestige buildings' sum sheet: what all relics gain, then who wears one |
| Discipline Yard, Captive Yard, Thrall Mess | the Tavern's sheet, with Terror for Morale |
| Common Room, Bathhouse, Laundry, Mess Hall; ten Prestige buildings; Pillory Hall, Watchtower | Tavern; Museum; Torture Chamber |
| Upgrades of the others | the Farm's and the Tavern's |
| Quest: paused, log, an enemy's card, Skip battle | the mid-quest screen; the log a sheet at the left; the card is the enemy's popup, made like a merc's ([popups.md](popups.md), points 4132, 4135) |
| A lost quest's end | quest complete without celebration; no picture (2389) |
| Quest board with no card or no quest picked; way back | empty planks as on `screens/quest-3-early-board`; the reveal's back arrow |
| First week of a new game's report and paper | the quiet ones |
| Saving, loading a game, waiting for an answer | the "Working" piece on the picture of the fort |
| "Nobody can work there" | the red line at the picked building's price |
| Data view's other four | the first with another number |
| Rooms' shading: whole, borders, off (C48) | three buttons in Options |
| Credits, version, licences | a list in the general dialog, from the title |
| An AI answer that was refused or failed | the general dialog in gold; the old look stays |

**A concept picture comes first:** none for release day. **After Early Access** (3937): talking with a unit, bedrooms, an ending, Prestige tiers past 20 (no paper yet), more scenarios, the AI's painting of the fort.

### E. Where pages disagree

| | | Taken here |
|---|---|---|
| E2 | The full fort has "all tiles bought", but there is no last tile (2165) | 36 a building, as drawn |
| E3 | "End Week always works" ([concept-art.md](concept-art.md)) but over the manpower limit it waits (1121, 1763) | it waits |
| E4 | 122 goods on the full goods list's notes; the data have 121 | 121 |
| E5 | The lootbox notes open chests from a list in the Warehouse; they wait and open on Fortune (2956), without a Warehouse (3845) | Fortune |
| E7 | *(Built.)* The pictures of `screens/start-2-roll` and `screens/start-3-create` offer less than 3996 allows | both have "Describe", which opens the box "Who you are": title, name, voice, background, orientation, body, the attack's name, about you |
| E8 | The pictures of the old papers have twelve weeks, the Roster's strips are the pale ones, some buttons are black, building signs are made up | the notes win over the pictures |

### F. Checked and whole

Every command not named above has its button or its press in the notes of an accepted picture *(checked against the notes; the pictures themselves were not opened; the five of vacation and retirement added on 1 January 2027)*. Every row of Views has an entry in section 2, and every accepted screen of concept-art.md has a row in Views.

## 7. Questions for the designer

None. *(Settled: who likes whom is in the first release, a plain list on the unit's page, read only, no picture needed: partner, family, then by strength; 3845, 4035.)*

*Settled (Claude's):* what an event does for some weeks stays in sight as a small sign beside the number it changes, with the weeks left; no list.
