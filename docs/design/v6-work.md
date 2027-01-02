# The work: v6 in tasks

**What is done in which order, by whom at the same time, and how each task proves that it is finished.** Item 7 of [v6-build.md](v6-build.md) section 14; it cuts that page's seven steps (section 12) into tasks one session can finish. *All of it is Claude's.* **The designer said go on 1 January 2027** (4243); 2.0, planning again (4133), is done (section 1a). Step 1 is the plan itself.

## 1. How a session works on a task

1. **Read, in this order:** [v6-foundations.md](v6-foundations.md); the page or pages named in the task; for a module its page in [v6-modules](v6-modules/README.md) and the lines of [v6-rules.md](v6-rules.md) it names. Nothing else is needed. If something is missing, the page is mended first, then the code is written.
2. **Tests first,** from the page's part 10: each rule with its worked example. A rule without a test counts as not built.
3. **Then the module:** state, commands, facts, values, steps. Its screens are tasks of their own.
4. **Only its own folder.** Whoever needs a new call of another module asks for it by a line on that module's page; its owner builds it. Nobody writes into a neighbour.
5. **Finished** means: the code is easy to maintain, by v6-foundations.md section 0 (4073); every check of v6-build.md section 11 that exists by then passes, the full fort included; the task's own proof stands; the page says what the code does; the task's row here says *done*.
   - **A task that brings a kind of content into the game also writes how to add more of it, for the content sessions** (events, enemies, relics, curios, lines, decorations, sounds ...; 4150): a short part of `docs/v6-add-content.md` with the file a row goes into, one whole example row, the words it may use, where its pictures and sounds go and their names, the one command that checks it, and how to see it in the game. *Proof (Claude's):* a session that knows only this part adds one row, and it shows in the game.
6. **After the last task of a step** a fresh reader looks at the whole structure, and the next step waits for it. **Nobody plays the text game:** its pages were never filled in, which was missed, not decided; the designer needs only the safety net, by whatever way (1 January 2027, through folder 4). *Claude's:* the net is the company that plays by chance (`Week.Tests/PlayedByChance`: it may press everything a player may) and, before the designer's first playtest, the machine player of 6.14.

**A module's task is too big for one session** when its page has more than about thirty rules; those are cut below (Units, Fort, Work, Needs, Relations, Fight, Quests, Events, Records). *A module page has thirteen parts; the tests stand in part 10.*

**What stands in for what isn't there yet.** Lower modules never need higher ones, so there is no stand-in inside the rules. For playing and for the full fort, one test script makes up what is missing until their task comes: **the start** (it founds a test company until 7.1, now by NewGame), **Prestige** (it sets what is held, and gives the full fort the manpower that its people would have to earn), and **the front page of a week** (none until 6.6). It also makes the captives and recruits of step 4, since Finds comes in 5.4, and hands Retirement a person's memories until 6.7.

## 1a. 2.0, planning again: where each new thing went

**Done by folder 1, 1 January 2027** (the designer: 4133, "add a key step before go to re-plan based on the new features"). Every point of D-1103 from 4075 to 4236 was gone through; each new feature has its rule in [v6-rules.md](v6-rules.md), its module page, its words in [all-words.md](v6-modules/all-words.md), its content, screen, pictures, AI and task:

| New since the plan | Page | Task |
|---|---|---|
| Nobody is deleted while anything leads to them; retired and gone people (4233, 4239) | [Units.md](v6-modules/Units.md) part 2, [Records.md](v6-modules/Records.md) part 8 | 3.4, 3.13; the clearing out 6.7 |
| The Holiday Room (4154 to 4167, 4195, 4230, 4234) | [Vacation.md](v6-modules/Vacation.md) | 3.8a, screen 4.7 |
| The Mail Room, retiring, coming back (4156 to 4176, 4190, 4215, 4228) | [Retirement.md](v6-modules/Retirement.md) | 4.6, screen 6.11 |
| The epilogue and the paper on that day (4164 to 4229) | the same, [epilogue.md](epilogue.md) | 4.6, 6.6, 6.7, 6.11, S4 |
| Memories (4149 to 4166) | [Records.md](v6-modules/Records.md), [memories.md](memories.md) | 6.7, page 6.8 |
| Popups, enemy types, which press opens what, icons say their name (4104 to 4140) | [popups.md](popups.md) | 2.8, 3.20, 5.12, 6.12, 7.5 |
| Cards or rows in every list of people (4117, 4173 to 4186) | [v6-screens.md](v6-screens.md) | 3.14, 3.18, 4.5b, 6.11 |
| A captive converted in one week, then recovering (4088 to 4099, 4127) | [Captives.md](v6-modules/Captives.md) | 3.1a, 4.2, 4.5a, 4.5b |
| Traits help in one building; gold levels' prices; the derived balance (4102, 4105, 4109) | Units, Fort | 3.1a, 3.6, 3.7, 3.9 |
| Big disasters, recovery events (4110 to 4131) | [Events.md](v6-modules/Events.md) | 6.6 |
| Ten small things from v5 (4149, 4151) | v6-rules.md, last group | 2.6, 3.15, 3.16, 3.17, 5.9, 5.10, 6.9 |
| Voices of envoys, cries of enemies, grunts (4101, 4120, 4123) | [v6-media.md](v6-media.md) part 5 | 5.9, 6.9 |
| New names (4200, 4210) | Units, step 16 | 3.1b, 3.4 |
| How to add content (4150) | section 1, item 5 | each task that brings a kind |
| Version 0.6.0 (4148) | [v6-build.md](v6-build.md) 9 | 2.10 |

**When more is settled later,** the same way: its rule, its page, its words, its content, screen and task, all in one go, before anybody builds it.

## 2. Step 2: the core

One session, in this order; 2.8 to 2.11 can go beside it once 2.2 stands (2.8's menu, save and load wait for 2.4 and 2.6).

| | Task | Read | Done when |
|---|---|---|---|
| 2.1 | *Done.* **The empty house:** the projects of v6-build section 2, one command that builds and checks everything, warnings as errors, the forbidden names, module borders | build 2, foundations 8 | a deliberate wrong use of each kind (Godot in the rules, a ring, a decimal, a clock) fails the build |
| 2.2 | *Done.* **Core, the state:** numbers and rounding, ids, dice, `Part`, `Table`, `Pen`, `Change`, facts and steps, commands with check and doing, `If`, `Derived`, `Index` | foundations 2; the sketch in E-0750 | the sketch's twenty awkward rules pass again, written anew; **`Unseen` and the test dice, which are newer than the sketch, are tried here** |
| 2.3 | *Done.* **Core, the languages:** bonus, effect, condition (`Told`, `AnyOf`, `Not`), cost, line | foundations 4; content 3 | the example rows of v6-content.md part 3 are read and carried out with made-up words |
| 2.4 | *Done.* **Saving and playing again:** save any state, load it, replay a seed with its commands | build 9 | saved, loaded, replayed: the same state, byte for byte |
| 2.5 | *Done.* **Content:** the reader, the layers, the check | content 1, 6 | each kind of fault in part 6 is found with file and line; nothing else is reported |
| 2.6 | *Done.* **Session:** command after command, slow answers beside the game, Profile, Desk | foundations 6; ai 3 | a slow answer that comes too late is thrown away; saving is refused while a week plays; the starts of the last three weeks stay as automatic saves (1288, 4149) |
| 2.7 | *Done.* **The text game:** one printer for all views, buttons with numbers, previews | screens 5 | the made-up module can be played whole |
| 2.8 | *Done, folder 5* (`v6/apps/game/Kit`, `Screens`; the menu, Save and Load work on the session and wait for a game to open; Options holds what works already). **The app and the Kit, first part:** `Screen`, words, paper, button, list, popup, dialog, tooltip ...; **every icon says its name (4121); the one function that answers "popup or page" (4137)**; menu, save, load, an empty Options box | screens 3 "First", 4 | the page that shows every piece in every state stands beside the accepted pictures, also in the long made-up language |
| 2.9 | *Done, but for the Windows PC (`-- --measure`).* **Pictures and sounds:** `sets.json`, packer, loader, sound player | media 3, 4, 5, 7 | **the twelve measurements of v6-media.md part 7 are made,** on this PC and on the designer's Windows PC (4072), and the open choices there are settled in that page |
| 2.10 | *Done, folder 5 ([v6-play.md](../v6-play.md)); its first start on the Windows PC waits for the designer.* **The Windows starter, and version numbers** (C44): the first build is **0.6.0,** every new one raises the last number (4148); every build has its number, in the game, in each save and error report | build 9, 10a | one command here builds the Windows and the Linux game (4071), and the designer's other PC has the new build |
| 2.11 | *Done, folder 5* (`v6/tools/lag.sh`, part of the whole check). **The lag test:** a script that plays and measures every frame; it scrolls over the biggest pictures too: no tiles needed, the loader hands pictures over beside the game. Slow counts only while other programs use one core at most (low-priority ones aside); else it waits up to 3 minutes and says "not measured", which is neither ok nor red. A tiny program beside it keeps the processor at its full speed: an idle PC slows down, and that would be measured | build 1 | it catches a pause of 20 ms put in on purpose |
| 2.12 | *Done, folder 5; the designer looked on 1 January: it works (4287), and the palisade now runs to the land's edges (4288).* **The hardest picture first:** the fort with its paper sheets, still, with real art (`v6/apps/game/Fort`; what it draws is `FortPageView`, filled by `HandMadeFort` until 3.15 gives it the true fort) | concept-art "The fort screen" | a fresh look finds no difference that matters; the designer sees it |
| 2.13 | **The made-up module through everything** | | v6-build section 12, step 2; then it is deleted |

**2.9 and 2.12 can change the plan.** They come before anything rests on them.

## 3. Step 3: the fort and its people

**First the content:** 3.1a and 3.1b. Then the modules in rows; those in one row can be built at the same time by different sessions.

| | Task | Beside | Done when |
|---|---|---|---|
| 3.1a | *Done.* **Converters 1 to 4** (names, goods and recipes, buildings with the two new ones, upgrades, units), **abilities, styles, items and relics of 5,** what recovering costs, and the balance numbers of these, **from a copy of v5 with the paper written in, never from v5 as it stands** ([balancer-todo.md](../balancer-todo.md), "v6 must take the derived numbers"). **The row types of these tables are written here,** since a file's form is made from its type; a word of all-words.md whose module isn't built yet (`QuestGold` on a trait) gives yellow, not red. **And v5 writes its lists once,** all that the tasks below compare with, by one script, from the same copy | 3.1b | their proofs in v6-content.md part 5; `balance-table --check` on the copy lists only the older faults |
| 3.1b | *Done.* **The people: the looks (7), their voices and sounds of 8, names (E-0418's new lists, 4200), life stories and lines of 9** (how they lie: [v6-content.md](v6-content.md) parts 1 to 3; to run again: `voices.py` until all voices are recorded, `looks.py` when the last 325 have their sheets) | 3.1a | the same |
| 3.2 | *Done.* **Calendar, Stock** | 3.3 | their pages' tests; v5's lists of spoiling |
| 3.3 | *Done, folder 5.* **Asks,** and the session's outbox | 3.2 | a year of requests unanswered, answered badly, answered late: no text empty |
| 3.4 | *Done.* **Units I:** making somebody, standing, joining and leaving, `Unmet`, names, archetypes, looks; **nobody deleted: `Here`, retired, gone, `Return`; every date (4127, 4233)** | 3.5 | v5's lists for a thousand people made; a child of two mercs rolled into a ticket, and made from it with everything on it at 100%; a thousand people gone change no list, count or draw, and an old paper still finds their name and face |
| 3.5 | *Done.* **Fort I:** ground, rooms, tiers, building, moving, taking away | 3.4 | every building can be reached from the start by the tree |
| 3.6 | *Done.* **Units II:** the conditions of its page, the attack's name, XP, levels, stars, traits with the building each helps in (4102), injuries, what the player may change | 3.7 | the page's tests |
| 3.6a | *Done.* **Units III** (after 3.3): what is drawn, spoken or written for one person by the AI: `Drawn`, `WearLook`, `KeepLook`, `DropLook`, the words for pictures, every `Ask…` and what is done with the answer | 3.10 | the page's tests; what the player wrote stays, whenever the answer comes |
| 3.7 | *Done.* **Fort II:** upgrades, toggles and undoing, gold levels at the prices of 4109, tiles, decorations' slots | 3.6 | the page's tests; 300, 600, 900, 1,200, then 2,000 + 20 Prestige; Prestige set aside and given back |
| 3.8 | *Done.* **Work I:** seats, beds, who is away and why, manpower | | somebody away keeps the seat; a child without a bed |
| 3.8a | *Done.* **Vacation** (after 3.8; before 3.11, which asks it) | 3.9 | the page's tests; the longest idle first, two thralls in one place, tier 6 |
| 3.9 | *Done.* **Work II:** what is made, order of buildings, Auto | 3.10, 3.8a | v5's lists for whole weeks of goods; a trait's +10% only in its building |
| 3.10 | *Done.* **Items, Relics** (after 3.8: Relics asks Work for the holder's job) | 3.9 | the pages' tests |
| 3.11 | *Done.* **Needs I:** goods to people, hunger; **II:** Morale, Terror, moods, wages; on vacation; back from retirement | | v5's lists; the reason of every number adds up to it |
| 3.12 | *Done.* **Week:** the list of steps, End week, the forecast | | the forecast and the real week agree wherever no dice fall |
| 3.13 | *Done.* **The full fort,** made by a script; **and a very old one:** forty years, 100 retired, 2,000 gone, their pairs and memories as they come | 3.12 | the lag test runs on both with every change from here on; how big the save of each is stands in v6-build.md section 1, and saving stays out of the player's way |
| 3.14 | *Done; its smaller pieces come with the first screen that needs them ([v6-screens.md](v6-screens.md) part 3, "As built").* **The Kit, second part,** with the one card for every list of people beside its row (4173), the hammock of who is on vacation beside every name (4154); figures move and sway from here on | from 3.4 on | screens 3 "Second" |
| 3.15 | *Done, folder 5; but for the lag test: no graphics card could be used until the PC is started anew.* *(It plays on `FullFort` from here on; `v6/tools/saves` writes its two saves. A new company is founded by `BeginCompany` until 7.1.)* **Screens A:** the fort with camera, rooms, people at work (who stands where: [place-art.md](place-art.md#who-stands-in-a-room)); dragging; goods bar; top bar; the sounds of the fort by how near the camera is, its music by season and the music's name (C26, 4151); End Week higher and prettier (4152) | after 3.12 | beside their pictures; no lag in the full fort |
| 3.16 | *Done, folder 5; but for the lag test, as 3.15.* **Screens B:** Build (with the warning when nobody can work there, C9), Jobs with the sign for Auto (4149), Toggles, data view, building tree with its new layout (4168) | 3.15 | the same |
| 3.17 | *Done, folder 5; but for the lag test, as 3.15. The sheets of later steps come with their rows; until then those buildings show what they are for, their sum and toggles.* **Screens C:** the buildings' pages with their right descriptions and workplace icons (C10, C22), the buttons to the building before and the next (4149), goods list and page, a good's popup | 3.15 | the same |
| 3.18 | **Screens D:** Roster in cards and rows, a unit's page with its dates, Dismiss and later Retire, Morale, Terror, relics, Inventory, Character without drawing. *Done 2 January but for Character and what v6-screens.md "As built" names as missing* | 3.15 | the same |
| 3.19 | **Screens E:** End the week? (with Week's `EndOfWeek`), a plain report. *Done 2 January* | 3.15 | weeks can be played by hand |
| 3.20 | *Done.* **Popups I** ([popups.md](popups.md)): the one component from a good's; a person, attribute, skill, trait, injury, mood; building, toggle, need; relic, item. Their few words are written with them | after 3.17, 3.18 | beside `popup-guide/`; every place of the table "Popup or page" that exists by then opens the right one; a thing pressed inside goes there and Back |
| S1 | **The AI server begins:** contracts, door, credit, one text (v6-ai.md part 7, A and B1) | all of step 3 | its proofs there |

## 4. Step 4: life in it

| | Task | Beside | Done when |
|---|---|---|---|
| 4.1 | *Done.* **Training** | 4.3 | the page's tests |
| 4.2 | *Done.* **Captives** (after 4.1): training, converting in one week, recovering, the pens, prices | 4.3 | a captive becomes a thrall in one week, another a merc; both recover as the tables of 4099 say, week by week; sent back and made again: anew |
| 4.3 | *Done.* **Relations I:** meetings, opinion, status, love, break-up, kin, moods, `MayPair` | 4.1 | v5's shares of friends and couples over many games, but for the rules that changed; no forbidden pair in any of them |
| 4.4 | *Done.* **Relations II:** Love Interest, Propose, marriage; pregnancy to return; what stands still while a friend is retired, `CloseTo` | 4.5 | **the worked family of Relations.md part 10, week by week,** with the events made up by the test: also when a parent leaves, when the queue is long, saved and loaded at every stage; the three tests of "A friend retires"; **two of one sex and the setting `SetChildren`** (Relations part 10; `RollChild` in `Units/Making/Children.cs` throws the gender evenly so far: two men a son, two women a daughter) |
| 4.5a | **Screens:** teaching with converting, the lesson buildings, Obedience Classroom | 4.4 | beside their pictures (`converting-guide/`) |
| 4.5b *All written; to be compiled and looked at beside its pictures* | **Screens:** captive list in cards and rows, newest first; Prison, the Control buildings, the thralls' need buildings, Terror; a thrall's and a captive's page, recovering | after 4.5a | the same |
| 4.5c | *Done 2 January* (`People/CloseOnesBox`, `Views/CloseTo`; the buttons are deeds of a person's page; "Try for a child" stands there until Character is built, 7.4). **Screens:** who likes whom, the courting buttons | after 4.4 | the look of their neighbours |
| 4.6 | *Done.* **Retirement:** retire, take back, rehire, cut contact, the written epilogue (its converter brings homes, jobs, titles and all 158,719 texts of the letters), the request to the AI | after 4.4: Relations keeps the pairs | **Dagg's whole life of Retirement.md part 10,** saved and loaded at each stage; the weeks before and after are the same for everybody else |
| 4.7 *Done.* | **Screen:** the Holiday Room | 4.5a | beside `holiday-guide/` |
| S2 | Server: all texts (part 7, C) | | samples to the designer |

## 5. Step 5: quests

| | Task | Beside | Done when |
|---|---|---|---|
| 5.1 | *Done.* **The rest of converters 5, 6 and 8** (enemies, the map, places, factions, envoys) **and the quest texts of 9.** *Loot's rows come with Finds (5.4), numbers of the fight with 5.2* | | their proofs |
| 5.2 | *Done.* **Fight I:** the course of a fight, jumping from action to action | 5.4 | v5's lists of single fights |
| 5.3 | *Done.* **Fight II:** abilities, mods, enemy kinds, battle items; the record of blows | 5.4 | every ability and mod has a test; the record alone is enough to play the fight again on a screen |
| 5.4 | *Done.* **Finds** | 5.2 | loot over many pulls meets its shares |
| 5.5 | *Done.* **Quests I:** places, board, squad, packing | after 5.3, 5.4 | the page's tests |
| 5.6 | *Done.* **Quests II:** the walk, checks, curios, wounds, prizes, what lies on the quests | after 5.3 | a recorded walk is the same in both games |
| 5.6a | *Done.* **The talk of a quest:** the envoy and who answers, who speaks before and after a room and about what, each at home (Quests rules 34, 34a), with written lines; asked of the AI once (Asks) | after 5.6, before 5.9 | the page's tests; every request unanswered: no text empty |
| 5.7 | *Done.* **Quests III:** the success chance, Auto | after 5.6 | within its limits of time on the full fort; near the truth of a thousand real walks |
| 5.8 | *In work, folder 3.* *The smithy and one fight are made and wait for the designer's yes: [the films](https://claude.ai/artifact/4GZFLFvGH2RX6AKcEW7Lz8).* **The effects** (v6-media.md part 6; the marks are made, the media tool packs them)**:** one player for all, first **one fight and one room for the designer's eye,** then the 59 kinds | after 5.3 | the designer's yes on the first; then the list of particles.md |
| 5.9 | *Done.* **Playback:** leaving, rooms, fight with the gold bars and the blue shield (4151), homecoming, skipping, sound, music and its name, voices; what enemies cry and how they fall, the grunts at curios (4101, 4120) | after 5.6 | watched, skipped, or closed in the middle and played again: the same end |
| 5.10 | *In work, folder 3.* **Screens:** quest board with the icons of enemy types and a quest's level (4135, 4149), squad with "buy and pack", battle items, mid-quest, with Skip battle and Skip quest and a check's XP; War Room, Arsenal | 5.9 | beside their pictures |
| 5.11 | *Done.* **Screens:** Fortune, the reveal with its sounds by star (C26), chests, any other prize, who stays; Recruit building, Captive Market | after 5.4 | the same |
| 5.12 | *Done, folder 3.* **Popups II:** an ability, a mod of an attack, a kind of damage, an enemy, an enemy type, a mod of an enemy, a battle item; the enemy's in place of a card | after 5.10 | as 3.20 |
| S3 | The AI's quest lines, recruits and attacks join the game | | the game with the server pulled out in the middle of a week |

## 6. Step 6: the world

| | Task | Beside | Done when |
|---|---|---|---|
| 6.1a | *Done* (folder 3: 1 January 2027). **Events, fame events and small news (10)**; the conditions of the 369 queued events and 758 small news; `romance.py` over the events newer than e6741; the weights once more | 6.1b | every one can happen, by the check; each word as often after as before |
| 6.1b | *Done* (folder 3: 1 January 2027; the epithets folder 1 with 6.4). **The rest of 9 (the envoys' greetings came with 6.2), and 11** with the decorations**;** the conditions of the epithets and of the 184 goal steps, written by hand from their sentences. *Never true until their modules come:* a runaway caught, the winter ([Records](v6-modules/Records.md) part 9) | 6.1a | the same; no step is done by itself as a company begins |
| 6.2 | *Done.* **Factions,** with the Embassy's recipes (favour lies with the stores, and a recipe makes whatever there can be an amount of), their own loot and the envoys' greetings | 6.1 | the page's tests; wars and pacts over many years |
| 6.3 | *Done.* **Trade:** the Market, the Contracts Office and its side quests, captives for sale; who asks (`QuestWords.AskerOf`) | after 6.2 | the page's tests |
| 6.4 | *Done.* **Epithets:** the 107 with their conditions and all their names | after 6.3 | each of the 107 earned once by a made-up deed; two people retired and back keep theirs |
| 6.5 | *Done.* **Prestige:** the ladder of v5's paper, the tiers, the ten own bonuses with what was ever met | after 6.4 | v5's ladder; the ten own bonuses |
| 6.6 | *Done.* **Events I:** the queue, the draw, the cast, `StillDue`; **II:** effects that last, raids, debts, escapes, the big disasters, recovery; **who retired or came back takes the event's place** | after 6.5 | a thousand years of events: shares by star and side as asked; nothing impossible shown; **the family's whole chain once more, now with the real events;** nobody who isn't here is ever cast, but the retired one of a home's event |
| 6.7 | *Done, folder 1 (`packages/simulation/Records`; the paper and the chronicle are values, their screens are 6.8).* **Records I:** history with everybody's memories ([memories.md](memories.md)), report, the paper by stars, old papers, the year; **II:** goals, what goes to the Profile | after 6.6 | a paper of each star, a quiet week, a year's first week, somebody retired: alone, beside a raid, beside two MUST, beside a return, all of them in a year's first week; every kind of the 68 memories once, on both sides; the clearing out of who has no link left, once a year: its tests, and on the forty years old fort |
| 6.8 | *In work, folder 1.* **Screens:** report, newspaper in all its forms, calendar, the page Memories (4166) | after 6.7 | beside their pictures |
| 6.9 | *Done 2 January* (the world map hangs on the quest board; its own page is a chapter of the Journal, 7.2). **Screens:** Embassy, world map; Contracts Office and side quests with NEW (4149): built by folder 3, 2 January; the envoys' greetings heard; `BuyMissing` (Trade's) put into the screens of step 3 that send it: Build, a building's page, End the week? | after 6.3 | the same |
| 6.10 | *Done, folder 3, 2 January.* **Screens:** Prestige menu, a new tier, the Prestige buildings | after 6.5 | the same |
| 6.11 | *Done, folder 5, 2 January (the lag is judged with the next whole lag test).* **Screens:** the Mail Room, a merc retires or comes back in the paper, the epilogue's sheet, Retire on a unit's page, "They're back!"; the envelope, letter paper and stamp drawn on Codex first (4216) | after 6.8 | beside `mail-room-2-letters`, `paper-8`, `paper-9`, `epilogue-1`, `-2`; with 100 retired |
| 6.12 | **Done 2 January.** Popups III: a faction, a condition on a quest, an epithet | after 6.9 | as 3.20 |
| S4 | The AI's events, comments, epithets, tiers, epilogues and returns | | as S3; samples of the letters to the designer |
| 6.13 | **Balance, once, while the designer already plays the whole game** (4463, changes 4243; v6-todo C25)**:** what v6 changed, with what the table doesn't know yet: the 4-week winter, the Holiday Room, the Mail Room's price, what recovering costs, and the older faults ([balancer-todo.md](../balancer-todo.md)). **Every number is derived by [balance.md](balance.md), none invented:** also the sizes no source gives ([Quests](v6-modules/Quests.md) rule 7, [Events](v6-modules/Events.md) part 12, 2 and 3; Records' "enough food") | [balance.md](balance.md)'s own proofs |
| 6.14 | *Done 2 January, folder 1 (`v6/tools/player`, run by `v6/tools/play.sh`; its diary lies beside its saves, and it can begin from a save); 38 company years without a fault. Again after each large piece.* **The machine player,** beside the designer's first playtest, which doesn't wait for it (4463), and before 6.13's numbers are looked at in play *(Claude's)***:** it plays whole games through the session, by the commands the buttons send, from the first week on and as somebody sensible would: builds, hires, puts to work, teaches, goes on quests, answers side quests. It is there to find what is broken, **never to set a number** (balance is derived on paper). **It runs sparingly, not at every change** (the designer, 1 January 2027, through folder 4: v5's was really slow): a command of its own, in no part of `check.sh`, no hook and not in `release.sh`. *When (folder 4's suggestion):* once before that playtest, then only after a large change to the rules | three companies of four years each, other dice each: no fault, no week that can't be ended, each save opens as the same game; its list of what was never reached (buildings, goals, kinds of quests, events) is empty or each line has its reason |

**Then the designer plays,** on the other PC, by the starter of 2.10.

## 7. Step 7: beginning and finishing

| | Task | Done when |
|---|---|---|
| 7.1 | *Done 2 January; the text game has it, too.* **NewGame:** story, difficulty, your own merc rolled or made, companions, place, name and flag; changing every flavor text; the title | a new player gets from the title to the first week without help |
| 7.2 | *Done 2 January (folder 3):* Goals' screens, the Journal with Find, achievements | every goal can be finished in the full fort's game or is marked as later |
| 7.3 | *In work, folder 1: the box itself is done but for what comes with other tasks (v6-screens.md, "Options", As built); credits; an error while playing is said, written down and played again with `tools/again.sh`.* **Options** (orientations, men or women in the pictures, the AI's switches, the rooms' shading: C27, C48), saves, credits, the help of an error report | an error made on purpose is played again from its report |
| 7.4 | **Drawing and voices** (S5: part 7, D, E, F): Character whole, AI credit | a look drawn, kept, thrown away, saved; a voice too |
| 7.5 | *In work, folder 1:* **Weather, seasons, night, ships and birds (C21); decorations on the screen, Decorate and a decoration's popup (C41); animations (C12)** | beside their notes; no lag |
| 7.5b | **The panorama redesigned (4387, 4413; accepted, pt 4433):** all 56 lands and seasons are in assets `v6/land-near` since 2 January 2027, 738 MB ([E-0797](../../experiments/E-0797-the-panorama-close-up-every-room-beautiful-before-its-land/README.md)). How to draw them, and the 270 test points for the parallax sideways and up and down: [land-and-sky.md](land-and-sky.md), "The land close up" | the pictures (folder 2) | a unit test holds `LandPlace` to `put-check.json`; the game's stills match `look/` |
| 7.6 | **Balance after play:** what the designer finds when they play; the pass itself is 6.13 (4243) | [balance.md](balance.md)'s own proofs |
| 7.7 | **All content in:** what was still growing (converters run once more), every finished picture in its pack (C28), last words of the screens; `docs/v6-add-content.md` read once whole by somebody new | the check is green, no yellow without a reason |
| 7.8 | **Older saves open; packs as Steam wants them** | a save of an older build; one changed picture sends under 5 MB |
| 7.9 | **Steam** (S6: part 7, G; C31, C32)**:** account, sign-in, payment, page, trailer, demo, the questions on AI and age, terms and privacy policy | a real purchase of our own; the game starts from Steam on Windows and on Linux |
| 7.10 | **Testers play** | the designer says it is good |

**The account at Steam is under way:** the designer handed in the papers on 30 December 2026; Steam's check may take until about the start of March 2027 (3858, [grand-plan.md](../grand-plan.md) "Opening the Steam account"). Nothing waits for it before 7.9.

## 7b. The designer's points from playing 0.6.3, in one list

**Done together once a whole week can be played in the app (4392);** the words stand in D-1103. A screen that is built anyway is built to these at once. A fault that stops somebody from playing is mended right away.

| Point | What | State |
|---|---|---|
| 4358 | whoever is held shows their card | done |
| 4359, 4375 | the "ting tung" was *hollow wood knocking*, made of marimba notes: out of the Forest, the Taiga, three rooms and the chess table; every ambience at one loudness (`sound_lists.py`), all of it about 10 LU under the music (`Buses.AmbienceUnderMusic`) | done; the designer tunes it by ear |
| 4360, 4364, 4365, 4387 | the land as in the mock; its redesign is row 7.5b | done as far as it goes |
| 4361 | a dark see-through ground under the row of cards, the goods bar's lighter: one shade for both (`Colours.Veil`) | done |
| 4362 | every skill and attribute in the sort menu, always, in every list and the row at the fort | done; the four kinds of combat come first, then the others by name |
| 4363 | the splash on a sheet whole, 3:4, smaller where there is less height (`LargePaper.Head`, so captives too) | done |
| 4366, 4370 | the new building's animation, then its popup with the tier picture | built, folder 3 |
| 4368 | the order in which a room's places fill | folder 4 (`rooms.json`) |
| 4369 | a right-click on anybody, everywhere, opens their page over what one was doing | done: `FaceBox`, `.Meets(kit, unit)`; left: our squad in a watched quest (folder 3) |
| 4371, 4372 | some buildings open at a Prestige tier | the table from folder 4 |
| 4376 | a switch says under the pointer what it is and how it stands; no padlock on a locked one, in its room and on its building's page | done |
| 4377 | the idle sign on a small card, where the workplace's is; the corner above is free for other signs | done |
| 4378 | the tabs flat, as E-0675 mock/play/farm.html | *Done* (2 January) |
| 4444 | "Stop at" only once Auto II is bought, beside "Always keep"; refused before (Work.md) | *Done* (2 January) |
| 4384, 4389 | an empty place is a building site by the Gate's tier, scaffolding above and a dug room below (`RoomPictures.Site`) | done |
| 4385 | in Build a room held down is dragged; let go over a green place it moves or swaps, over the bin at the top right it is demolished after one more question, anywhere else it goes back (*Claude's:* the bin) | done |
| 4441 | a room on the fort opens its building's page by a double click, in every layer over it; a single click opens nothing | done |
| 4386 | the cut-off rope on the second floor's corridor: two small lashings at each wall between two rooms, cut flat in the drawing itself; they are gone | done |
| 4465 | Grenze on titles, headings, signs, seals and big buttons (`Words { IsSign = true }`, `Type.Sign()`; what stays Merriweather: ui-language.md "v6's second font") | done; folder 3 takes it for the quest's titles, bands and plates. *Claude's:* the newspaper keeps Merriweather throughout |
| 4479 | one Continue button, the same everywhere at the bottom right (`Kit/Pieces/Onward`, 320 x 96) | in the Kit and on a new tier; folder 3 takes it in the quest. *Claude's:* in the Inventory it stays where Use was, since the same button is pressed twice |
| 4484 | the card beside Continue on the title screen | done |
| 4388 | the flag's pole and cloth drawn: the white cloth brings shape, hem and folds, the dye comes under it | done; the long banner on the Gate (3909) comes with 7.5 |
| 4390 | the quest screens as their concept pictures; a press on a quest opens its squad | folder 3, with 5.10 |
| 4391, 4442 | one way back everywhere: on every full screen the same Back arrow at the same place at the top left under the top bar (`Kit/Layers/WayBack`), on a popup, a dialog and "End week?" the round cross at its own top right; `tools/try.sh GoingBack` opens every screen and presses it. The pages of a new company have theirs in their own picture's corner; what leads on (report, newspaper, new tier) has its button to go on | done |
| 4488 | real screens beside the concept art: your own person and Name and flag want painted texture (frames, tabs, tiles, buttons, the flag's cloth); the Embassy's nine pennants as painted (large cloth on a post, favour on a seal, change on a tag), its envoy further right, cut a little by the border | open, after 0.6.4 |
| 4489 | which moment gets a banner, a moving popup or a toast ([moments.md](moments.md)): folder 4 draws plates and figures and shows one sample of each first; the titles' player (`Playback/Titles`) is then needed outside quests | waits for folder 4 |
| 4492 | one envoy a faction for the whole game, "Dismiss" for 1 favour | done (`Factions/Envoys`, `Fort/Page/Envoys/EmbassyRoom`) |
| 4495 | the lag test only looks and turns pages: no step gives a real command (v5 froze when somebody got a job) | folder 5 adds them: a real game of the full fort, work given and taken, squad, equipment, buying; what is slow there folder 1 mends. **Measured 2 January, 14:00** (longest frame, largest company): to another building by the hand 305 ms the first time after the start, then 20 to 27, of which 11 to 15 are .NET clearing its memory; with the building's page or the Jobs screen open 62, then 33 to 38; squad and tile 40, then 19 to 33. *To do after 0.6.4 (folder 1):* `PublishReadyToRun` against the first time, if `JitInfo` says it is that; fewer new objects in `FortPageView` after each command and each forecast; redraw on the two pages only what changed. Read, not measured: after each command `OpenGame._Process` works out the views of ALL layers (`JobPlates`, `BuildView`, `TogglesView`, `RoomData`) and `FortPage.Lay` shows them, also those nobody sees; a hidden layer could wait until it is opened. **The 305 ms come with the first LIFT, not the drop** (folder 5's run at 14:10: 281 ms in the call that lifts, 68 in the next frame): `WarmUp` never lifts anybody nor opens the Jobs layer, and the `PlaceFor` that `OpenGame.Take` asks for this may end before it tries anything. Still red in the same run: Teaching 17 to 27, captive list 17 to 28, Goods 14 to 21. 0.6.4 goes out with all this named as known lag; the next build has to pass |
| 4558 to 4561, 4564, 4568 | a new company: nothing empty in Edit details, the whole map, "Part of: …", names in two parts; the first Goal as a popup after the opening story; a click beside closes a popup | done |
| 4565 to 4567 | a person's own page and their popup as the accepted pictures; "No relic" | done ([popups.md](popups.md)); their splash has no curtain frame yet: with 4488's pieces |
| 4578 | the carving of a building's popup was six tiers squeezed into one | done |
| 4571, 4572, 4574, 4577 | **showing where to click:** the screen darkens but for a bright square, with an arrow and a line; locked menus are hidden and each is shown once when it opens; "Show me" on the first Goal; the mini tutorial of the first build; a control that an upgrade opens is hidden before, and shown once after | done (`Kit/Layers/Spotlight`, v6-screens.md) but for the [?] of 4543, 4547 to 4551 (folder 1) |
| 4577 | what an upgrade opens is not there before it is bought: War Room, Recruit building, Captive Market, toggles of a higher tier, thralls in the Vacation Home; the building tree keeps its pale buildings | done, the newly bought thing lit once too |
| 4592, 4593, 4595, 4602 | Send leads back to the fort; a red ! on the Quests menu while nobody goes, with the reason; "nobody works there" is out of End week; faces beside comments on their rarity's card | done |
| 4614 | the middle button pans the fort, the left one only picks | done |
| 4588, 4523 | the title in layers and the program's icon (ORDER.md part 2) | **done, folder 1** |
| 4610 | "Waiting List" instead of "Who stays", its icon; after opening, buttons to where the things went | **done, folder 1** |
| 4612, 4615 | Build: who of the company is best at the building's skill; all but rooms and free places goes dark | **done, folder 1** |
| 4613 | Introduction to Production in two goals | **done, folder 1** |
| 4594, 4598, 4608 | the quest board and squad page, "End the week?" and the week's report closer to their pictures; the newspaper unfolds (below) | 4594 done but for three small pieces (below); 4598, 4608 done |
| 4603 to 4607, 4611, 4616 | "Goal complete!" as the accepted moving sample, the loot card in the Kit, the Goals page's tabs, View on a new goal, a page's icon beside its title (`WayBack.SignOf`) | done |
| open fault | a rare crash, once in all trials on 3 January: a picture's handle pointed to a delegate (`InvalidCastException: System.Action to Godot.Node` in the building tree), the game went on and fell over as it closed; perhaps the same as folder 1's "unaligned tcache chunk" of 2 January; the log: `airaider-data/folder-5-v6-tools/crash-2027-01-03/` | nobody yet |
| 4781, 4782, 4784, 4775 | joining above the manpower limit asks first (`CrowdedBy`, `ManpowerBox`: a recruit, a retired merc, a converted captive) with a [?] that explains manpower, also on the top bar and at End week; the bar and the goals count the whole company; Fortune's button has two numbers | folder 5, done for 0.6.7 |
| 4699 to 4702, 4709, 4711, 4721 | the Holiday Room from 271 Prestige, its first place at tier 2; the Training Hall, the Embassy and the Broker's Hall cost what others do; the Gate's tiers wait for Prestige, "Sign and Flagpole" changes name and flag there; the Dock only below ground; the Love Interest from 271 Prestige, kept for later companies, with two goals; what a Prestige step opens is named | folder 5, done for 0.6.7 |
| 4596, 4597 | mercs comment as the quest starts; fights slower at 1x | done |
| 4587, 4620 | the building tree's ground: painted whole, the company's flag in its middle; names bold, lines plain | **done, folder 1** |
| 4573, 4668, 4669, 4678, 4679 | Build: until a War Room stands it opens on Quests; what can't be built yet isn't on the shelf; a tab comes with the first building in it that can be built (what stood there from the first day doesn't count: `FamilyView.IsOnShelf`, `OnShelf`); what stands has the stamp BUILT; the tabs wider, their feet under the board. The building tree shows everything as before | **done, folder 1** |
| 4670 | what the player is doing now stands large at the top in the middle (`Kit/Pieces/WhatNow`, the quest banners' plain plate): every page that waits for a press uses it | **done for Build, folder 1**; decorations and the stair with 7.5 and 4390 |
| 4671 | the middle button and the wheel move the fort everywhere, also under "Show me" and while something is being built | **done, folder 1** |
| 4674 | a menu is marked NEW until the pointer was on it (`SideMenu.New`, the desk's "menus-met") | **done, folder 1** |
| 4695 | whoever comes back to the fort from a page sees the plain fort (`OpenThings.PageOpened`); only from a building's page opened in the building tree one comes back to the tree | **done, folder 1** |
| 4696 to 4698 | the simpler start: three places, the Build menu of week 1, Introduction to Fame as week 2's one building goal, with its hint | folder 1, 0.6.7 |
| 4601, 4686, 4692, 4694 | the newspaper: what an event brought, its picture whole, the main story's popup, the picture on the full screen, why it happened | folder 1, 0.6.7 |
| 4673, 4703 | the starting place: the tall map, the tavern, the moving mark, the land's icon and the faction on the card | folder 1, 0.6.7 |
| 4680 to 4683, 4691, 4693 | the quest board in 3 by 2 with its help, the squad page as repainted, QUEST and ON LOAN, "Locked" | **done, folder 3** |
| 4690 | one unit selector for the whole game: the squad page, an empty place in any building (a production building's empty slot too), side quest, lesson, sickbed, loan | **done, folder 3**; lessons keep their own screen |
| 4755, 4756 | a fight writes 0, never "<1"; at a curio only an attack touches the thing | **done, folder 3** |
| 4752 | the War Room out of the menu on the left, its button over the map of the Quests page | **done, folder 3** |
| 4789 | nobody is sent before Send is pressed: `SendSquad`, `CallBackSquad`, each quest its own squad, End week's "Your squad is ready, but not sent" with [Send] | **done, folder 3** |
| 4776, 4780 | enemies and places open with the level of the world: `from` in `quests/places.jsonl` ([quest-levels.json](quest-levels.json)) | **done, folder 3** |
| 4704, 4641, 4642 | "The company sets out" with the new pole, the Prestige banner, "Smithy built!" | folder 5, after its rules |
| 4705 | the strip behind the goods was drawn twice at the start: mended; its new look waits for the designer | folder 1 |
| 4708, 4710 | an unknown's new sounds; a click on a splash shows it on the full screen | folder 1, after 0.6.7 |
| 4576 | a large Quests button on the War Room's page, Back leads to the room | done |
| 4570, 4569 | no newspaper in the menu in week 1; a click on a Goal at the top right opens its popup | done |
| 4579, 4589 to 4591, 4619 | the new-company screens as accepted: `airaider-data/v6-new-company-pieces/ORDER.md` part 1; instant roll, difficulty only on "Ready to go", Hard 100 %, Normal 75 %, Easy 50 % | **done, folder 1** |
| 4630, 4631 | every toast as a small quest banner over any page ([moments.md](moments.md), "The toast"): the player of `Playback/Titles` moves to where any page can use it; an achievement stays 5.6 s, others 3.4 s, each with its sound; never over a banner, popup, report or quest. Rows and pictures come from folder 4 (new recruit and new captive too, 4638) | folder 3, after S2 |
| 7.4: S1, S2 | *S1's server is done (2 January): `v6/services/ai`, `packages/contracts`, `packages/generation`; the C# half of the contract follows with the next build.* The AI server, then all its texts ([v6-ai.md](v6-ai.md) part 7); a stand-in answers in tests; about 20 samples with real calls are allowed (4635), their price goes to folder 4 first | folder 3, after 4594 |
| 7.4: S3, S4 | the game asks the server, and goes on with the written words when no answer comes | folder 1, after 7.5 |
| 4490, 4586, 4634 | a faction's home: one of its four by chance for each company, kept; pictures in the assets, `faction-homes/<people>.webp`, `-2` to `-4` | folder 1 |
| 4647 | from scratch: a tab "Fighting style" beside "Skills"; free, only styles that suit the skills | **done, folder 1** |
| 4653 | Options: "Progress in all games", Reset: goals, achievements, the Journal, what they won and the help for new players begin anew; the companies and the options stay (`Profile.Forget`, `OpenGame.ForgetProgress`) | **done, folder 1** |
| 4655, 4656 | the starting place's map without points, names, seals and borders; a press anywhere takes the nearest place | **done, folder 1**; the fort's moving mark and the tavern painting (4654) wait for folder 4 |
| 4652 | the company's name stands out in every story and in the paper | folder 1 |
| 4640 | the options in tabs: Sound, Video, Game, People, AI, Credits ([v6-screens.md](v6-screens.md), "Options") | folder 1, with 7.3's rest |
| 4636 | the fort's weather each week by lot, with the land's weights ([land-and-sky.md](land-and-sky.md)) | folder 1, in 7.5 |
| 4584 | v5's small touches, 54 rows (`v5-small-touches.md`): a unit says its line when it is put into a squad, gets a relic, takes a seat | after the features; look first whether a ruling changed it on purpose |


**4594, the rest.** The board and the squad page are laid out as in their pictures since 2 January (v6-screens.md, `BoardPage`, `SquadPage`). Still to be drawn or decided: a ring for the gauges with a wider groove; a rod and ropes over the notice in the column (now only the Wolfkin's paper has them); the tags on the board's map as small pictures of the places (now the enemy type's icon).

**4598.** *"End the week?":* the frame blue and gold; the close button a dark disc with a gold ring; larger faces with names under them; a "Next week" block (season, what comes) under the quest. *The week's report in the first weeks:* the strip of buildings along the foot from week 1; the middle never one woodcut alone, who worked as cards with a comment; left the small graph under Prestige and Morale from the second week on and the drinkers' woodcut at its foot; right what was gained and made down to the button. **4608:** the paper lies folded, drops (0.17 s), lies (0.06 s), the lower half swings down (0.43 s, 5 degrees give) while it moves up; numbers in `airaider-data/newspaper-opening-page/index.html`, way "b".

## 7a. Noted for later tasks

Found while building; each goes when its task is done.

- **S4:** events told by the AI mark the avatar `"you": true` (4286).
- **Comments (4333), with folder 4's new lines:** a random one of the squad shouts as they leave, not `squad[0]` (`Leaving.cs`, and `LeavingScene.cs`: the laughs and the near look follow whoever shouts); the shout goes by the kind of land (`out/shout/<land kind>`, without lines or land `out/shout` as now); clicks also take general lines without a skill, and the AI's two lines are mixed in with the written ones, while lines the player typed stay the only ones said. **Lines for each of the 360 locations (4338):** one file a location, `content/big/en/quests/shouts/<place>.json`, read as the squad leaves (keys `out/shout-at/<place>`, `out/answer-at/<place>`, one line each a voice; my converter makes them from folder 4's files). By dice the location's line or one of the five of its land; an answer: the location's or one of the ten general ones; without a line for the location as above. **Changed by 4339:** as they leave, one of the squad by dice says one line and nobody answers (no `out/answer-at`; the second remark and its answer go from the leaving scene; an envoy is still answered). The line is drawn from all that fit: the location's, one of the land's five, one of twenty general ones, or one of what is special about the quest. Coming from folder 4 with their keys: three lines for each of 54 quest mods, two for each of the 40 buildings with jobs (mixed with the skill's three when somebody is put to work), at a curio by skill five each before, worked and went wrong, and 3 to 10 for fights and bosses.
- 2.9 is still to be measured on the designer's Windows PC (`-- --measure`); 2.13, the made-up module.
- For the balance pass (6.13): HardensQuest's size; relics at Uncommon 91.1% by the paper, 81.0% in v5's playing copy; the balancer's paper counts debt at 18 weeks, v6 at 24. Needs' step costs four times as much when goods run short (21 to 24 MB).
- Without a screen (`--headless`) putting a picture away in `Opener.Work` can meet the engine still reading it: "Handle is not initialized", first counted once in some hundred runs, on 2 January in 2 of about 10 (folder 5, large companies, a busy PC), without effect on the trial but red in check.sh. Kin to it, in the finished 0.6.5, once in four runs: a crash while closing, after everything was done and saved (`~ImageTexture`, the engine's `RenderingServer` is gone already). With a graphics card the picture is handed over at once, so it can't happen there.
- Small: outdated `about` words of some buildings; plurals and number format by language; loading the content at the start (1 to 5 s); no story for a lost fight against collectors.

## 8. Who works at the same time

Four folders at most, one session each, each in its own module. **Folder 1 is the main implementor and says who does what; folders 3 and 5 help it** (the designer, 4146). So the long chain below is folder 1's, and what can go beside it is given to the helpers.

| Step | At the same time |
|---|---|
| 2 | one session; a second one for 2.8 to 2.11 |
| 3 | two on modules, one on converters (3.1a, 3.1b) and then screens, one on the server |
| 4 | one on Training and Captives, one on Relations and then Retirement, one on screens, one on the server |
| 5 | one on Fight, one on Finds and Quests, one on effects and playback, one on screens |
| 6 | the modules are a chain, so one session, with a second one behind it on their screens; one on converters; one on the server |
| 7 | each row by itself |

**The long chain** that decides how fast it goes: 2.2 → 3.4 → 3.8 → 3.9 (with 3.8a) → 3.11 → 3.12 → 5.5 → 5.6 → 5.9 → 6.2 → 6.3 → 6.4 → 6.5 → 6.6 → 6.7. A free session takes what this chain will need next.

## 9. What the designer sees, and when

| When | What | Why then |
|---|---|---|
| 2.12 | the fort, still | does it look like the pictures at all |
| end of 3 | weeks at home can be played | only if they wish to; it is not a whole game yet |
| 5.8 | one fight and one room, moving | the look of the effects decides hundreds of others |
| S2, S4 | about twenty texts of the AI; then a few letters | the tone is theirs |
| end of 6 | **the whole game, to play** | the first real playtest (3849) |
| 7 | each finished screen as it comes | |
