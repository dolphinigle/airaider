# The work: v6 in tasks

**What is done in which order, by whom at the same time, and how each task proves that it is finished.** Item 7 of [v6-build.md](v6-build.md) section 14; it cuts that page's seven steps (section 12) into tasks one session can finish. *All of it is Claude's.* **No task begins before the designer says go** (D-1103 point 3856), **and the go comes after 2.0, planning again** (4133). Step 1 is the plan itself.

## 1. How a session works on a task

1. **Read, in this order:** [v6-foundations.md](v6-foundations.md); the page or pages named in the task; for a module its page in [v6-modules](v6-modules/README.md) and the lines of [v6-rules.md](v6-rules.md) it names. Nothing else is needed. If something is missing, the page is mended first, then the code is written.
2. **Tests first,** from the page's part 10: each rule with its worked example. A rule without a test counts as not built.
3. **Then the module:** state, commands, facts, values, steps. Then its page in the text game. Its screens are tasks of their own.
4. **Only its own folder.** Whoever needs a new call of another module asks for it by a line on that module's page; its owner builds it. Nobody writes into a neighbour.
5. **Finished** means: the code is easy to maintain, by v6-foundations.md section 0 (4073); every check of v6-build.md section 11 that exists by then passes, the full fort included; the task's own proof stands; the page says what the code does; the task's row here says *done*.
   - **A task that brings a kind of content into the game also writes how to add more of it, for the content sessions** (events, enemies, relics, curios, lines, decorations, sounds ...; 4150): a short part of `docs/v6-add-content.md` with the file a row goes into, one whole example row, the words it may use, where its pictures and sounds go and their names, the one command that checks it, and how to see it in the game. *Proof (Claude's):* a session that knows only this part adds one row, and it shows in the game.
6. **After the last task of a step** a fresh reader looks at the whole structure, and the next step waits for it. From step 3 on Claude plays the game after each step.

**A module's task is too big for one session** when its page has more than about thirty rules; those are cut below (Units, Fort, Work, Needs, Relations, Fight, Quests, Events, Records).

**What stands in for what isn't there yet.** Lower modules never need higher ones, so there is no stand-in inside the rules. For playing and for the full fort, one test script makes up what is missing until their task comes: **the start** (it founds a test company until 7.1), **Prestige** (it sets what is held, the manpower limit and the level of the world until 6.5; else End Week would refuse a full fort, and no upgrade that costs Prestige could be bought), and **the front page of a week** (none until 6.6). It also makes the captives and recruits of step 4, since Finds comes in 5.4.

## 1a. Before the go: 2.0, plan again

**The designer, 31 December 2026 (4133): "add a key step before go to re-plan based on the new features."** The plan was finished that day, and more was settled after it. Rules and module pages were mostly brought up to date each time; the tasks here were not. **The popups it waited for are accepted (4140), so it can begin; it writes no code.** *How it is done is Claude's:*

1. **List what is new:** every point of D-1103 from 4075 on, and every row of v6-todo.md without a task here. Known so far:
   - **the popups** ([popups.md](popups.md)): 23 kinds, their eleven wood carvings, the 36 enemy types' icons, and which press opens the page at once (4137); only a good's popup has a task (3.17);
   - **converting a captive in one week, then recovering** (4088 to 4099), its lists and rows (4117, 4119), its goals, epithet and recovery events (4096 to 4122);
   - **each background and personality trait helps in one building** (4102), and the traits' share in the efficiency table with the new prices of gold levels (4105, 4109);
   - **the dates** joined, converted, enthralled, captive since; captives newest first (4127);
   - **the big disasters** that take half or 90% of a need's or a building's goods (4131);
   - **ten small things from v5** (4149, 4151): [v6-rules.md](v6-rules.md), last group; each already stands at its screen in v6-screens.md, but not in a task: 3.12 (saves), 3.15, 3.16, 3.17, 5.9, 5.10;
   - **memories** ([memories.md](memories.md), 4166): the list and the lines in Records (6.7), the page on Character (step 7), the tie told by Relations before a leaver's pairs go;
   - **voices of the envoys, cries of the enemies, grunts at the curios** (4101, 4120, 4123);
   - **the Holiday Room** ([holiday-room.md](holiday-room.md), 4154 to 4167, 4195, 4230): places, needs, no levels, tier 6 for everybody idle, its screen;
   - **the Mail Room and retiring** ([mail-room.md](mail-room.md), 4156 to 4176, 4190): retire, rehire, cut contact, pairs kept, the mood; one a week each way (4215, 4228); both buildings stand behind the Inn, with a goal each (4161), and need prices on paper;
   - **the epilogue and the paper on that day** ([epilogue.md](epilogue.md) "The paper on that day" and "For the builder"; concept-art.md "A merc retires, and comes back"; 4214 to 4228): it takes the week's event slot and stands beside a MUST, so Events, Records and Views change; the envelope, letter paper and stamp frame are drawn by the builder;
   - **cards or rows in every list of people,** one card in the code with a paper for each kind (concept-art.md "Cards or rows", 4173 to 4186);
   - **the new names** (4210): Units step 16 has the rule.
   *This list may miss what other folders settled: item 1 is still every point from 4075 on.*
2. **Take each through the whole plan:** rule, module page, [all-words.md](v6-modules/all-words.md), content table, screen, pictures and sounds, AI, balance. Mend what is missing or still says the old thing.
3. **Give each a task:** a row of its own or a line in one that is there, with its proof. Then look at the order, at what can go side by side (section 8) and at tasks grown too big.
4. **Clear out what is old:** rows, notes and boards that still wait for finished work.
5. **A fresh reader** goes through the changed pages and looks for contradictions and for things without a task.
6. **Tell the designer** in a few lines what changed, with anything only they can decide, and bring the page of the whole plan up to date. **Then they say go.**

**Done when** every item of the list has its place and its task, and the fresh reader finds none without.

## 2. Step 2: the core

One session, in this order; 2.8 to 2.11 can go beside it once 2.2 stands (2.8's menu, save and load wait for 2.4 and 2.6).

| | Task | Read | Done when |
|---|---|---|---|
| 2.1 | **The empty house:** the projects of v6-build section 2, one command that builds and checks everything, warnings as errors, the forbidden names, module borders | build 2, foundations 8 | a deliberate wrong use of each kind (Godot in the rules, a ring, a decimal, a clock) fails the build |
| 2.2 | **Core, the state:** numbers and rounding, ids, dice, `Part`, `Table`, `Pen`, `Change`, facts and steps, commands with check and doing, `If`, `Derived`, `Index` | foundations 2; the sketch in E-0750 | the sketch's twenty awkward rules pass again, written anew; **`Unseen` and the test dice, which are newer than the sketch, are tried here** |
| 2.3 | **Core, the languages:** bonus, effect, condition (`Told`, `AnyOf`, `Not`), cost, line | foundations 4; content 3 | the example rows of v6-content.md part 3 are read and carried out with made-up words |
| 2.4 | **Saving and playing again:** save any state, load it, replay a seed with its commands | build 9 | saved, loaded, replayed: the same state, byte for byte |
| 2.5 | **Content:** the reader, the layers, the check | content 1, 6 | each kind of fault in part 6 is found with file and line; nothing else is reported |
| 2.6 | **Session:** command after command, slow answers beside the game, Profile, Desk, outbox | foundations 6; ai 3 | a slow answer that comes too late is thrown away; saving is refused while a week plays |
| 2.7 | **The text game:** one printer for all views, buttons with numbers, previews | screens 5 | the made-up module can be played whole |
| 2.8 | *First the pieces of C37 it needs are drawn on Codex (4072, 4134), one shown before the rest.* **The app and the Kit, first part:** `Screen`, words, paper, button, list, popup, dialog, tooltip ...; menu, save, load, an empty Options box | screens 3 "First", 4 | the page that shows every piece in every state stands beside the accepted pictures, also in the long made-up language |
| 2.9 | **Pictures and sounds:** `sets.json`, packer, loader, sound player | media 3, 4, 5, 7 | **the twelve measurements of v6-media.md part 7 are made,** on this PC and on the designer's Windows PC (4072), and the open choices there are settled in that page |
| 2.10 | **The Windows starter, and version numbers** (C44): every build has its number, in the game, in each save and error report | build 9, 10a | one command here builds the Windows and the Linux game (4071), and the designer's other PC has the new build |
| 2.11 | **The lag test:** a script that plays and measures every frame | build 1 | it catches a pause of 20 ms put in on purpose |
| 2.12 | **The hardest picture first:** the fort with its paper sheets, still, with real art | concept-art "The fort screen" | a fresh look finds no difference that matters; the designer sees it |
| 2.13 | **The made-up module through everything** | | v6-build section 12, step 2; then it is deleted |

**2.9 and 2.12 can change the plan.** They come before anything rests on them.

## 3. Step 3: the fort and its people

**First the content:** 3.1. Then the modules in rows; those in one row can be built at the same time by different sessions.

| | Task | Beside | Done when |
|---|---|---|---|
| 3.1 | **Converters 1 to 4** (names, goods and recipes, buildings and upgrades, units), **abilities, styles, items and relics of 5, the looks (7), the people's voices and sounds of 8, names, life stories and lines of 9,** and the balance numbers of these. **The row types of these tables are written here,** since a file's form is made from its type; a word of all-words.md whose module isn't built yet (`QuestGold` on a trait) gives yellow, not red. **And v5 writes its lists once,** all that the tasks below compare with, by one script | | their proofs in v6-content.md part 5 |
| 3.2 | **Calendar, Stock** | 3.3 | their pages' tests; v5's lists of spoiling |
| 3.3 | **Asks** | 3.2 | a year of requests unanswered, answered badly, answered late: no text empty |
| 3.4 | **Units I:** making somebody, standing, joining and leaving, `Unmet`, names, archetypes, looks | 3.5 | v5's lists for a thousand people made; a child of two mercs rolled into a ticket, and made from it with everything on it at 100% |
| 3.5 | **Fort I:** ground, rooms, tiers, building, moving, taking away | 3.4 | every building can be reached from the start by the tree |
| 3.6 | **Units II:** XP, levels, stars, traits, injuries, what the player may change | 3.7 | the page's tests |
| 3.7 | **Fort II:** upgrades, toggles and undoing, tiles, decorations' slots | 3.6 | the page's tests; Prestige set aside and given back |
| 3.8 | **Work I:** seats, beds, who is away and why, manpower | | somebody away keeps the seat; a child without a bed |
| 3.9 | **Work II:** what is made, order of buildings, Auto | 3.10 | v5's lists for whole weeks of goods |
| 3.10 | **Items, Relics** (after 3.8: Relics asks Work for the holder's job) | 3.9 | the pages' tests |
| 3.11 | **Needs I:** goods to people, hunger; **II:** Morale, Terror, moods, wages | | v5's lists; the reason of every number adds up to it |
| 3.12 | **Week:** the list of steps, End week, the forecast | | the forecast and the real week agree wherever no dice fall |
| 3.13 | **The full fort,** made by a script | 3.12 | the lag test runs on it with every change from here on |
| 3.14 | **The Kit, second part** | from 3.4 on | screens 3 "Second" |
| 3.15 | **Screens A:** the fort with camera, rooms, people at work (who stands where: [place-art.md](place-art.md#who-stands-in-a-room)); dragging; goods bar; top bar; the sounds of the fort by how near the camera is, and its music by season (C26) | after 3.12 | beside their pictures; no lag in the full fort |
| 3.16 | **Screens B:** Build (with the warning when nobody can work there, C9), Jobs, Toggles, data view, building tree | 3.15 | the same |
| 3.17 | **Screens C:** the buildings' pages with their right descriptions and workplace icons (C10, C22), goods list and page, a good's popup | 3.15 | the same |
| 3.18 | **Screens D:** Roster, a unit's page, Morale, Terror, relics, Inventory, Character without drawing | 3.15 | the same |
| 3.19 | **Screens E:** End the week?, a plain report | 3.15 | weeks can be played by hand |
| S1 | **The AI server begins:** contracts, door, credit, one text (v6-ai.md part 7, A and B1) | all of step 3 | its proofs there |

## 4. Step 4: life in it

| | Task | Beside | Done when |
|---|---|---|---|
| 4.1 | **Training** | 4.3 | the page's tests |
| 4.2 | **Captives** (after 4.1) | 4.3 | a captive becomes a thrall, another a merc |
| 4.3 | **Relations I:** meetings, opinion, status, love, break-up, kin, moods, `MayPair` | 4.1 | v5's shares of friends and couples over many games, but for the rules that changed; no forbidden pair in any of them |
| 4.4 | **Relations II:** Love Interest, Propose, marriage; pregnancy to return | 4.5 | **the worked family of Relations.md part 10, week by week,** with the events made up by the test: also when a parent leaves, when the queue is long, saved and loaded at every stage |
| 4.5 | **Screens:** teaching, captive list, Prison and Obedience Classroom, the thralls' need buildings, the lesson and Control buildings, a thrall's and a captive's page, who likes whom, the courting buttons | 4.4 | beside their pictures |
| S2 | Server: all texts (part 7, C) | | samples to the designer |

## 5. Step 5: quests

| | Task | Beside | Done when |
|---|---|---|---|
| 5.1 | **The rest of converters 5, 6 and 8** (fights, loot, the map, factions, places, enemies, envoys) **and the quest texts of 9** | | their proofs |
| 5.2 | **Fight I:** the course of a fight, jumping from action to action | 5.4 | v5's lists of single fights |
| 5.3 | **Fight II:** abilities, mods, enemy kinds, battle items; the record of blows | 5.4 | every ability and mod has a test; the record alone is enough to play the fight again on a screen |
| 5.4 | **Finds** | 5.2 | loot over many pulls meets its shares |
| 5.5 | **Quests I:** places, board, squad, packing | after 5.3, 5.4 | the page's tests |
| 5.6 | **Quests II:** the walk, checks, curios, wounds, prizes, what lies on the quests | after 5.3 | a recorded walk is the same in both games |
| 5.7 | **Quests III:** the success chance, Auto | after 5.6 | within its limits of time on the full fort; near the truth of a thousand real walks |
| 5.8 | **The effects** (v6-media.md part 6; the marks are made, the media tool packs them)**:** one player for all, first **one fight and one room for the designer's eye,** then the 59 kinds | after 5.3 | the designer's yes on the first; then the list of particles.md |
| 5.9 | **Playback:** leaving, rooms, fight, homecoming, skipping, sound, music, voices | after 5.6 | watched, skipped, or closed in the middle and played again: the same end |
| 5.10 | **Screens:** quest board, squad, battle items, mid-quest, with Skip battle and Skip quest; War Room, Arsenal | 5.9 | beside their pictures |
| 5.11 | **Screens:** Fortune, the reveal with its sounds by star (C26), chests, any other prize, who stays; Recruit building, Captive Market | after 5.4 | the same |
| S3 | The AI's quest lines, recruits and attacks join the game | | the game with the server pulled out in the middle of a week |

## 6. Step 6: the world

| | Task | Beside | Done when |
|---|---|---|---|
| 6.1 | **The rest of 9, and 10 and 11** with the decorations (goals and the start give them out)**;** conditions of 86 epithets, 171 goal steps and 369 queued events written by hand from their sentences | | every one can happen, by the check |
| 6.2 | **Factions** | 6.1 | the page's tests; wars and pacts over many years |
| 6.3 | **Trade** | after 6.2 | the page's tests |
| 6.4 | **Epithets** | after 6.3 | each of the 106 earned once by a made-up deed |
| 6.5 | **Prestige** | after 6.4 | v5's ladder; the ten own bonuses |
| 6.6 | **Events I:** the queue, the draw, the cast, `StillDue`; **II:** effects that last, raids, debts, escapes | after 6.5 | a thousand years of events: shares by star and side as asked; nothing impossible shown; **the family's whole chain once more, now with the real events** |
| 6.7 | **Records I:** history with everybody's memories ([memories.md](memories.md)), report, the paper by stars, old papers, the year; **II:** goals, what goes to the Profile | after 6.6 | a paper of each star, a quiet week, a year's first week |
| 6.8 | **Screens:** report, newspaper in all its forms, calendar | after 6.7 | beside their pictures |
| 6.9 | **Screens:** Embassy, world map, Market, Contracts Office, side quests; `BuyMissing` (Trade's) put into the screens of step 3 that send it: Build, a building's page, End the week? | after 6.3 | the same |
| 6.10 | **Screens:** Prestige menu, a new tier, the Prestige buildings | after 6.5 | the same |
| S4 | The AI's events, comments, epithets, tiers | | as S3 |

**Then the designer plays.**

## 7. Step 7: beginning and finishing

| | Task | Done when |
|---|---|---|
| 7.1 | **NewGame:** story, difficulty, your own merc rolled or made, companions, place, name and flag; changing every flavor text; the title | a new player gets from the title to the first week without help |
| 7.2 | **Goals' screens, achievements, Journal** | every goal can be finished in the full fort's game or is marked as later |
| 7.3 | **Options** (orientations, men or women in the pictures, the AI's switches, the rooms' shading: C27, C48), saves, credits, the help of an error report | an error made on purpose is played again from its report |
| 7.4 | **Drawing and voices** (S5: part 7, D, E, F): Character whole, AI credit | a look drawn, kept, thrown away, saved; a voice too |
| 7.5 | **Weather, seasons, night, ships and birds (C21); decorations on the screen and Decorate (C41); animations (C12)** | beside their notes; no lag |
| 7.6 | **Balance** (v6-todo C25) | [balance.md](balance.md)'s own proofs |
| 7.7 | **All content in:** what was still growing (converters run once more), every finished picture in its pack (C28), last words of the screens | the check is green, no yellow without a reason |
| 7.8 | **Older saves open; packs as Steam wants them** | a save of an older build; one changed picture sends under 5 MB |
| 7.9 | **Steam** (S6: part 7, G; C31, C32)**:** account, sign-in, payment, page, trailer, demo, the questions on AI and age, terms and privacy policy | a real purchase of our own; the game starts from Steam on Windows and on Linux |
| 7.10 | **Testers play** | the designer says it is good |

**The account at Steam is under way:** the designer handed in the papers on 30 December 2026; Steam's check may take until about the start of March 2027 (3858, [grand-plan.md](../grand-plan.md) "Opening the Steam account"). Nothing waits for it before 7.9.

## 8. Who works at the same time

Four folders at most, one session each, each in its own module. **Folder 1 is the main implementor and says who does what; folders 3 and 5 help it** (the designer, 4146). So the long chain below is folder 1's, and what can go beside it is given to the helpers.

| Step | At the same time |
|---|---|
| 2 | one session; a second one for 2.8 to 2.11 |
| 3 | two on modules, one on converters and then screens, one on the server |
| 4 | one on Training and Captives, one on Relations, one on screens, one on the server |
| 5 | one on Fight, one on Finds and Quests, one on effects and playback, one on screens |
| 6 | the modules are a chain, so one session, with a second one behind it on their screens; one on converters; one on the server |
| 7 | each row by itself |

**The long chain** that decides how fast it goes: 2.2 → 3.4 → 3.8 → 3.9 → 3.11 → 3.12 → 5.5 → 5.6 → 5.9 → 6.2 → 6.3 → 6.4 → 6.5 → 6.6 → 6.7. A free session takes what this chain will need next.

## 9. What the designer sees, and when

| When | What | Why then |
|---|---|---|
| 2.12 | the fort, still | does it look like the pictures at all |
| end of 3 | weeks at home can be played | only if they wish to; it is not a whole game yet |
| 5.8 | one fight and one room, moving | the look of the effects decides hundreds of others |
| S2 | about twenty texts of the AI | the tone is theirs |
| end of 6 | **the whole game, to play** | the first real playtest (3849) |
| 7 | each finished screen as it comes | |
