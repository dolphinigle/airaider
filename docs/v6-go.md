# Go: building v6

**For a fresh session whose first message from the designer is "go"** (or "go v6", "build v6"). It means: build v6, from the first task below that is neither done nor in somebody's hands. That word is the start the plan was waiting for (D-1103 points 3856, 4079); ask nothing back, begin. *In a session that already works on something, "go" is only a yes to what was just asked there.*

## Where it stands

**Rewrite these lines whenever they change; they are the first thing the next session reads.**

- **The designer said go on 1 January 2027 (4243).** It holds for the whole plan: go on from the first task that is not done, ask nothing back.
- **Done: 2.1** (`v6/README.md`: the one command `v6/check.sh`), **2.2** (the core; a tiny game that shows its use: `Core.Tests/World`), **2.3** (the languages), **2.4** (saving and playing again), **2.5** (content and words), **2.6** (the session), **2.7** (the text game).
- **3.1a done** (the rows of units, fort, stock, needs, recipes, items, relics, recovery, feelings; their converters: [v6/tools/content](../v6/tools/content/README.md)).
- **3.2 done** (Calendar, Stock: the first two modules with rules; how a module and its tests are built can be read off them).
- **3.4 done** (Units I: who there is, making somebody, children, names, looks, coming and going).
- **3.6 done** (Units II: levels, XP, wounds, what somebody can do now, conditions, what the player may change, the attacks' names).
- Folder 1: 3.13 (the full fort, the very old one) and **4.3** (Relations I: who likes, loves and is family to whom) are done, **4.4 done** (Relations II: the player's own marriage, children from pregnancy or ritual to the return, what a parting is to those close), **3.6a done** (Units III: what the AI writes, draws and speaks for one person, `Units/FromAi`; what the player wrote stays), **4.6 done** (Retirement: the epilogue, the way back, all letters), **6.2 done** (Factions: home and land, favour, gifts, people and blueprints, their quests, wars and pacts, greetings), **6.3 done** (Trade: the Market, side quests of all four kinds, captives for sale), **6.4 done** (Epithets: all 107, each proved by its deed; half a million names), **6.5 done** (Prestige: the ladder, its tiers with their rewards, grace, the ten own bonuses), **6.6 done** (Events: the queue and the draw, all 22 things an event can do, raids, debts, escapes; a thousand years of them have the designer's shares, and each of the 8,723 rows does what it says), **6.7 done** (Records: everybody's memories, report, newspaper, the year's chronicle and awards, the goals; at a year's end whoever nothing names any more is forgotten: 13 years are a save of less than 4 MB), **next 4.7** (screens), then on along the long chain (v6-work.md section 8).
- **Folder 3, the rules: Work and Vacation** (3.8, 3.8a, 3.9 done), **Training** (4.1 done); **Captives** (4.2 done); the rest of the content (5.1 done: enemies, map, places, factions, all quest texts); **the fight** (5.2, 5.3 done: 600 fights and the foes of 600 more come out as in v5), **Finds** (5.4 done: loot comes as often as in v5; Fortune, who stays, the notices), **the quest board** (5.5 done: cards worth what they are in v5, the War Room's orders, squad and packing), **the walk** (5.6 done: 250 walks go as in v5); **the chance shown before, and Auto** (5.7 done: right on average against 11,000 real walks); **the talk of a quest** (5.6a done: who says what, from the written lines or in the AI's words); **the goals and awards as content** (6.1b done: every step's condition; `packages/simulation/Records` holds them, its rules are 6.7); **all events and small news as content** (6.1a done: 8,723 and 752; `packages/simulation/Events`); **the playback** (5.9 done: `apps/game/Playback` shows the week's quest from the gate to the homecoming; how, is in [v6-screens.md](design/v6-screens.md) "How a quest is watched, as built"); **next 5.10**, the quest board, squad, battle items, the rest of mid-quest.
- Folder 3: **2.9 done** ([tools/media](../v6/tools/media/README.md), [v6-media.md](design/v6-media.md) part 7). Open: the same measurements on the designer's Windows PC, with packs beside the game and `-- --measure`. **3.1b done** (the people: looks, voices, names, stories, lines; [tools/content](../v6/tools/content/README.md)). **3.5 done** (the fort: ground, rooms, tiers, moving; Stock's `Sells`), **3.7 done** (upgrades, toggles, gold levels, tiles, decorations; [v6-add-content.md](v6-add-content.md) begun). **3.8 done** (seats, beds, who is away, manpower), **3.8a done** (Vacation), **3.9 done** (Work II: what is made, toggles, Auto, the week of work, what it teaches, the Infirmary; 240 weeks of goods come out as v5 plans them). Tests that need a fort with people in it use `TestCompany` (`Company.New(…)`, `game.Joins(…)`). To run again: `voices.py` until all are recorded, `looks.py` when the last 325 have their sheets.
- Folder 5: **2.10 done** ([v6-play.md](v6-play.md)); **2.8 done,** the Kit's first part with all its drawn pieces (`v6/apps/game/Kit`). **2.11 done,** the lag test (`v6/tools/lag.sh`). **2.12 done,** the still fort with everything over it (`v6/apps/game/Fort`). **3.3 done,** Asks (`v6/packages/simulation/Asks`) and the session's outbox (`Post`, `Outbox`). The app doesn't call it yet: that comes with the server. **3.14 done,** the one card and row of every list of people (`v6/apps/game/People`, `v6/packages/simulation/Views`); **3.15 done,** the real fort: a company is founded, played and saved (`v6/apps/game/Screens/OpenGame.cs`), people work, walk, are heard (`Fort`) and are moved by hand over the Jobs layer (`Fort/Page/Held`, `Fort/Page/Jobs`); **its lag test is still to be measured,** after the PC has been restarted. **3.16 done,** Build, the building tree, "Smithy built!", Jobs (layer and screen), Toggles, data view (`Fort/Page`); **3.17 done,** a building from inside with its sheets, the Goods page, a good's popup (`Fort/Page/Inside`, `Fort/Page/Goods`); their lag tests wait likewise. **Next: 3.18.**
- **7.1 done** (folder 1): from the title through story, your own person (rolled or made), home, flag and a last look to the first week; `v6/apps/game/Screens/Start`, rules in `NewGame`. 4.7, 4.5, 5.11, 6.9 (Embassy, Market) done; 6.10 and 5.12 done by folder 3, who has 7.2 now: **the goals are in** (`v6/apps/game/Goals`: seals on the fort, a card, the menu, "goal done"; with the star's points), the Journal and the achievements follow; 6.11 is folder 5's.
- **Who (point 4146, the last word; not 4141 to 4145): folder 1 is the main implementor** and leads the building. **Folders 3 and 5 help it once the designer has said go,** with the tasks folder 1 gives them.
- **For the designer, the first look (2.12):** on the Windows PC open **http://192.168.68.84:8610**, download the starter, double-click it: the game opens on the fort (build 0.6.2; the first time it fetches about 0.9 GB). *(Wheel: nearer and farther. Drag: move. The round button with the castle: back, and once more for the whole fort. Escape: the menu. The filters beside the cards work. All else says that it isn't built yet. The fort is made by hand, nothing in it is a rule.)*
- Shown to the designer and accepted: nothing yet.

## 1. Begin

1. `git pull --rebase --autostash`, then read in this order, whole: [v6-foundations.md](design/v6-foundations.md) (section 0 first), [v6-build.md](design/v6-build.md), [v6-work.md](design/v6-work.md) sections 1 and 8 and the step that is on. **Then only what the task's row names.** Not every page: they are 700 KB together.
2. **Take the task:** write "in work, folder N" on its row in v6-work.md and in "Where it stands", commit, push. **Folder 1 leads and has the first choice (4146);** a helping folder takes what folder 1 gave it, by "for folder N" on the row or by a message. With nothing given, it asks folder 1 before it takes a task that section 8 allows beside the one in work.
3. Tell the designer in two lines what you begin with and when they will see something. Then build.

## 2. What is there

| What | Where |
|---|---|
| Godot 4.8 .NET with export templates, .NET 10 | `/mnt/work/airaider/airaider-data/tools-v6`; how they are called: E-0760 `build.sh` (an example to read, no code to copy) |
| Where the code goes | `v6/`: the parts of v6-build.md section 2 |
| The heart of the core as a sketch that runs, with twenty awkward rules | [E-0750 `foundations`](../experiments/E-0750-planning-the-plan-for-v6-what-the-usual-steps-of-game-making/foundations) (`run.sh`); written anew, not copied |
| The rules | [v6-rules.md](design/v6-rules.md) (it wins over every other page), one page a module in [v6-modules](design/v6-modules/README.md) |
| The old game, to look up what a rule does | `v5/`: stands still, never changed; its code is not carried over |
| Accepted screens, with notes | [concept-art.md](design/concept-art.md), [v6-screens.md](design/v6-screens.md) |
| What is still being made by others | [v6-todo.md](v6-todo.md) part B |

## 3. What the designer settled on the last day of planning

Easy to miss, so once more; the pages have them:

- **The code stays easy to maintain: the first principle** (4073).
- **Windows and Linux,** both from one command here (4071).
- **Saving only on the fort's own screen** (4074).
- **A quest's checks never look at who could pass them** (4074).
- **You may make room on the disk:** 69 GB were free on 1 January, the packed game needs about 43. Finished originals go to Google Drive with `/cleanup`; never the only copy, nothing a running job reads (4072). The figures, their sheets and marks have their copy there (1 January, archive.md).
- **You are free to draw on Codex whatever the interface needs,** without asking (4134): the pieces of C37 before task 2.8, and any other that turns up on the way. The last 2% of the week is kept back from event drawing for it (4072). **Never content: for that, ask the designer first.** *Claude's line between them:* interface is what a screen is made of (paper, buttons, bars, frames, stamps, signs, pointers), **and any wood carving or woodcut that is missing** (the designer, 4138; how: [wood-carvings.md](design/wood-carvings.md), [woodcuts.md](design/woodcuts.md)) **and any icon that is missing** (4139; in the look of those of E-0670); content is what the game is about (people, enemies, events, places, rooms, items, relics, decorations, and texts and voices). In doubt, ask. **Never cut a piece out of a concept picture (4191): have it drawn for the game; woodcuts and carvings in black and white, the colour put behind them by the game** ([concept-art.md](design/concept-art.md) "For every screen"). Read [art.md](design/art.md) first; one piece shown to the designer, then the rest.
- **Measure on this PC and on the designer's Windows PC;** no weak computer is needed (4072).

## 4. How to work

- **One task after another, by v6-work.md section 1:** tests first, then the code, its proof, the page, the row *done*, commit (`v6: …`), push. Then the next one, without asking: the "go" holds for the whole plan.
- **You may look at the concept art yourself, once a picture** (4236; the v6 implementor only, concept art only): just before its screen is built. Write what the notes don't say yet (what is where, sizes, spacing, colours) into the screen's notes in concept-art.md, so that nobody looks twice. **Everything else, your own screens too, is looked at by Haiku.**
- **Write the code yourself.** No swarm of agents and no bulk runs; anything that costs much is asked first, with its size. Agents and sessions on Opus only.
- **After the last task of a step** one fresh reader looks at the whole structure (section 0 of the foundations first), and what they find is mended before the next step.
- **If a page is wrong or silent:** mend the page first, then write the code. A detail is yours: decide it, mark it *Claude's*. Only what changes how the game plays goes to the designer, as one plain question, while you go on with something else.
- **Show, don't report:** the designer looks at the places of v6-work.md section 9, first the still fort (2.12). Give the link or the one command first, records after. Between these a line now and then is enough.
- **Never in the way of the live game:** AGENTS.md "Machine and ports"; four cores for everybody, so one heavy command at a time.
- **Records:** a decision or test as always (AGENTS.md). Status stands here and on the rows of v6-work.md, nowhere else.

## 5. Before the session ends or is compacted

"Where it stands" says the next task, and for a half-done one what is done, what is left and where the code lies. All is committed and pushed. Then the designer can say "go" again, in any folder.
