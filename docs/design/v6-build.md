# How v6 is built (the core document for the implementor)

**How the code of v6 is put together, and in what order it is built.** From scratch, in another engine than v5 (the designer, D-1103 point 3842). What the game does stands in [v6-rules.md](v6-rules.md) and the design pages; how it looks in [concept-art.md](concept-art.md); what is left in [v6-todo.md](../v6-todo.md).

**Status: approved by the designer** (2026-12-30, 3848; the order of section 12: 3849, E-0750). The structure is Claude's; the rulings under it are the designer's:

- **From scratch, no code of v5 is carried over** (3842). v5 stands still since 2026-12-29 (3844, tag `v5-final`) and shows what a rule does; its formulas are followed, never its way of working them out.
- **v5's key problem was lag** (3842). When two ways are open, the one that can't lag wins.
- **No vertical slice** (3842): the whole game is built, system by system.
- **No lag comes from a solid structure** (3848), not from repairs afterwards.
- **Foundations first; clean code, reuse and easy maintenance decide** (3849), not when something can be played. Which modules and classes there are: **[v6-foundations.md](v6-foundations.md).**
- **The code stays easy to maintain,** above all else but lag (4073): [v6-foundations.md](v6-foundations.md) section 0.
- **The AI is in on release day** (3842), so its server is built beside the game, not after it.

It fills in [D-1230](../decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md) (what runs where) and [D-1268](../decisions/D-1268-v6-has-no-perceptible-lag-a-responsiveness-budget-and-the-en.md) (nothing lags).

## 1. No lag

### What made v5 slow, and what v6 does instead

| In v5 | Measured | In v6 |
|---|---|---|
| Dragging a unit tried every place out on a full copy of the game | 0.9 to 1.1 s frozen; a copy was 850 KB | The state is never copied (section 3). A place's preview is one sum about one unit and one building |
| Every step first listed everything the player could do | about 1 s in the same drag | Only what one subject can do is asked: this unit, this room, this quest |
| Every quest card played 64 test fights while the screen was drawn | felt at every change | A cheap score first, a few test fights in the background after it (section 5) |
| One change redrew almost the whole screen | every move of the mouse | A piece of the screen is redrawn only when what it shows has changed |
| Auto-tiles and walking paths were worked out anew at each building step | felt when buying a tile | Only the tiles next to the change, only the paths through it |

### The limits

On the weakest computer we promise, in **the full fort** (below):

- A click, a drag or a pointer over something answers in the same frame (16 ms).
- What takes longer says at once that it is working, and the screen goes on moving.
- End Week: the result is there in under a second, before its animation ends.
- No frame is lost while dragging, moving the camera or watching a fight.

### The full fort

A save made by a script, as big as the rules allow: every building at its last tier, 36 tiles bought for each (there is no last tile, 2165; *36 is Claude's, as the pictures show*), 21 mercs and 42 thralls (all of the highest manpower: 40 with every rung, 42 on Easy; a thrall counts half), the Prison full, four mercs on vacation, 100 retired with their letters, all relations between them, a child expected and one away, ten years of weeks in the chronicle. **Beside it a very old company:** forty years, some 2,000 people gone, whose names and faces are kept (4233), and who must cost a week and a click nothing (4239). **It grows with each system and exists before that system's screens do.**

*Made by `packages/simulation/TestCompany/FullFort.cs` (task 3.13): what a new system has at its fullest is added there. On 1 January, with step 3's systems: the full fort's save 0.6 MB, the very old one's 2.9 MB; a week makes 6 MB of memory and takes about 0.1 s of the processor, the same in both. `FullFortTests` holds the limits as memory (a week 20 MB since Events and Records are in it, a click 1 MB, the saves 1 and 4 MB, and the old company never a tenth more than the young one), since that is the same number on every PC; time is the lag test's, which plays on it from 3.15 on, when the screens show a real state.*

 A script plays on it with every change: drag a unit over all rooms, buy a tile, pack a battle item, open every screen, end a week. **A change that breaks a limit does not go in.**

A middling fort is no proof. v5 was fast for its first weeks too.

## 2. The parts

| Part | What it does | What it may know |
|---|---|---|
| `packages/simulation` | The rules: state, commands, the week, the fight. Plain C# | Nothing but the content it is given. No Godot, no clock, no files, no network |
| `packages/session` | One open game: puts commands in order, saves, works out slow answers beside the game, hands requests to the AI | The simulation |
| `apps/game` | What the player sees and hears. Godot 4 .NET | Session and views. Never changes the state itself |
| `apps/cli` | The same game as text, for whoever needs it; no page is promised (1 January 2027) | The same as the game |
| `content` | Every table of the game, as data (section 6) | |
| `tools` | Turn tables and pictures into game files, and check them | |
| `services/ai`, `packages/contracts`, `packages/generation` | The AI server, the form of every request, our recipes for pictures and texts | Never the state of a game, only what a request brings |

**No knots.** In v5, 54 of the 135 files of the rules depend on each other in one ring: none of them can be understood, changed or made faster alone. In v6 every system is a module of its own, the modules stand in one order, and each may only use those below it. **A ring does not build.** The modules, their order and what each owns: [v6-foundations.md](v6-foundations.md) section 3. **After every step of section 12 a fresh reader looks at the whole structure,** before the next step starts.

**The build enforces this,** not a text: the simulation is a project without a reference to Godot, so a wrong use does not compile.

**Versions** (checked 2026-12-29): Godot 4.8 with .NET 10. C# games can't be exported to the web, which we don't need.

## 3. The state

**The state is never changed in place. A command makes a new state that shares everything it did not touch.** One choice, and four of v5's troubles are gone:

- **No copies.** Trying something out costs only what it changes.
- **Work in the background is safe.** It holds the state it began with; nobody can change it under its hands.
- **What changed is seen at once.** A part that is still the same object has not changed, so its numbers and its piece of the screen stay.
- **Saving never stops the game.** It writes the state it was given while play goes on.

Inside one fight or one week's sums the code may change its own working copies freely, as long as nobody outside sees them. That keeps the heavy loops fast.

The rules that keep it whole:

- **One system owns each part of the state** (section 8). The others read it, and ask its owner to change it.
- **Things point at each other by id,** never by name or by place in a list.
- **Whole numbers only.** What the player has or sees is kept times 100. Rates and shares (goods that go bad at 0.575% a week, Morale by the Prestige held) are kept as hundred-thousandths. A sum multiplies first, divides once at the end, and always rounds the same way (half away from zero), in one helper. No decimals in the simulation, so every computer gets the same result. Against v5, which counts in decimals, a difference of the last place is allowed.
- **Our own dice.** Every purpose has its own row of dice, made from the game's seed, the purpose and the subject. More dice in one system never change another's. Never .NET's `Random`.
- **Always in the order of the ids.** Never go through a hash table: its order can differ from one start of the game to the next.
- **Lists end.** Relations are kept only where there is one; old weeks keep only what a rule or a page still reads. A size limit for the save of the full fort is part of its test.

## 4. The way in: four calls

```
start(content, seed)          a new game
view(state, subject)          what a screen shows about one subject, ready to draw
choices(state, subject)       what the player can do with it, each with its cost and its reason when not
apply(state, command)         a refusal with its reason, or the new state and what happened
```

- **Whoever plays uses only these four:** the game with pictures, the machine player ([v6-work.md](v6-work.md) 6.14), a test. The text game (`apps/cli`) can print any view and send any command; no module has to bring it a page.
- **A refusal costs nothing:** no dice, no change.
- **What happened** is a list of facts in order. The report, the newspaper, the sounds, the effects and the epithets read it; none of them works anything out again.

## 5. The sums behind the screen

- **A number worked out from others is kept with what it was made from.** When those are unchanged, it is not worked out again. One helper does this for the whole game; no screen keeps its own.
- **What takes longer than a frame runs in the background:** the success chance, End Week, preparing the next week, saving, opening pictures. The screen shows the last answer, marked as being worked out, until the new one is there. An answer that is out of date when it comes is shown all the same, still marked, and worked out again: somebody who keeps clicking would otherwise never see one.
- **What is too much for one frame and can't run in the background** (making cards, signs, rows; asking every building about somebody) **goes through `kit.Turns`** (`Kit/Turns.cs`): one piece at a time, one budget for the whole game, what is seen first. Three habits keep a page smooth *(Claude's, measured on 1 January 2027)*: what says the same as before stays and isn't made anew; a list of everybody never tries anybody out (`PlaceFor` takes 4 to 8 ms a person), it asks only for those in sight; a slow step is looked for with `tools/lag.sh`, which says what part of the frame took how long.
- **The success chance** (point 3125) *(tried on a copy of v5, E-0750 "The estimate")*:
  1. A quick score of every unit for this quest picks a few squads (foes, checks, wounds, items). The card and Auto use the same squad.
  2. **One average fight first,** without luck, tells whether the quest is clearly safe, clearly hopeless or close. It is no answer by itself: on close quests it was off by 16 points on average.
  3. **Only close quests get real test fights,** in the background, and only until the number is good enough. An estimate is enough (3749).
  4. **A fight jumps from one action to the next.** v5 went through it in tenths of a second, mostly with nothing happening.
  5. The checks need no trying: their chances are known and are multiplied in.
  6. The answer stays until the squad, its items, its wounds or the quest change.
- **The next week is made while the player watches this one** (D-0720). A thing is shown only when it is complete. A number the player has seen never changes because an answer came late.

## 6. Content

**Every table, its form, where its data lie today and what is missing: [v6-content.md](v6-content.md).** The principles:

- **Everything that can be a table is one:** goods, buildings, places, enemies, items, relics, events, goals, epithets, looks, sounds, effects, texts, numbers. The code knows what a thing can do ("opens the inventory"), never its name.
- **One file for each kind, in `content/`, each with a form it is checked against.** Today the tables lie in many places and forms (v5's data, the experiments, the assets repo, design pages). A script brings each over once; from then on the file in `content/` is the truth.
- **The check runs before every build:** each reference exists, each picture and sound is there, each event can happen, no text is missing. It names the file and the line.
- **The first scenario is loaded like any later one:** the base, then its changes. Difficulty is a small change on top.
- **One language for every bonus:** who gives it, whom it touches, which number, plus or times how much, how long. Traits, relics, events, toggles and factions all speak it, and the "why" list on the screen is made from it.
- **Balance:** the paper (`tools/balance`) stays the only place where numbers are made. It writes `content/balance.json`; nobody edits that by hand. Until the balance pass (v6-todo C25; once every rule is in, before the designer first plays, 4243), v6 takes the paper's numbers as they are now, not v5's, which are older in 31 keys (task 3.1a).
- **Texts:** every word the player reads has a key in a text table, with room for numbers and plurals, never glued together from pieces. No text in pictures. One made-up long language shows every text that doesn't fit.

## 7. Pictures, screens, sound

### Pictures

- **Godot does not import the great sets.** They stay WebP files, in packs by set (fort, people, enemies, quests, events, paper), read by our own loader. Importing tens of thousands of pictures would keep a second copy of each and make every start of the editor slow.
- **Opened in the background, handed to the graphics card in small portions.** Godot's own advice: don't make textures on other threads. So the opening of the file runs aside, and each frame takes over only as many as fit.
- **A picture is small on the disk and large when open:** a room of 1774 × 887 takes 6 MB. So there is one limit for all open pictures; the ones unseen longest go first.
- **The likely next ones come early:** the next room of the quest, the squad's poses, this week's paper, the building under the pointer. A loading screen only where that is not enough, found out by measuring (C40).
- **How big the game becomes** is counted with every build: about 43 GB when all is finished, nearly half of it events ([v6-media.md](v6-media.md) part 2).
- **Names, packs, what is loaded when, the limit for open pictures, what is measured first: [v6-media.md](v6-media.md).**

### Screens

- **One set of pieces for all screens,** built first, from the accepted pictures. Which pieces, every screen with its view and commands, and the way from one to the other: **[v6-screens.md](v6-screens.md).**
- **Every screen is built from its view** (section 4) and takes no number from anywhere else.
- **Drawn for 1920 × 1080,** scaled to the player's screen.
- **A screen is done** when it stands beside its accepted picture and a fresh look finds no difference that matters, it can be used with a full fort without lag, and the made-up long language fits.

### Effects, sound, music

As written: [particles.md](particles.md) section 7 (one player for all effects), [effect-points.md](effect-points.md), [sound.md](sound.md), [music.md](music.md). They follow what happened and never decide anything. **Voices** are Ogg Vorbis in `v6/voices`, one folder a person, with `index.json` ([voices.md](voices.md) section 10); which clip a written line takes: E-0754 `final/`. How they join together: [v6-media.md](v6-media.md) parts 5 and 6.

## 8. The systems

Where each system's rules stand, and in which step it is built. The modules they become: [v6-foundations.md](v6-foundations.md) section 3. The pages are in this folder; v5's folders in `v5/src/engine/`.

| System | Pages | In v5 | Step |
|---|---|---|---|
| Week, calendar, End Week | loop, base | `week`, `calendar.ts` | 3 to 6 |
| Buildings, tiles, goods, needs, Morale and Terror | base, goods, place-rooms | `base`, `stock.ts` | 3 |
| Quests: board, squad, chance, the walk, checks | quests, places | `quest` | 5 |
| Fights | combat, enemy-types, damage-types, particles | `fight` | 5 |
| Loot, Fortune, items | loot, currency | `loot`, `inventory`, `roster/tickets.ts` | 3, 5 |
| Units: mercs and thralls, one kind | mercs, archetypes, backgrounds, body-types | `roster`, `names` | 3 |
| Captives | captives | `roster/captives.ts`, `contracts/broker.ts` | 4 |
| Lessons | training | `base/training.ts` | 4 |
| Vacation: the Holiday Room | [holiday-room.md](holiday-room.md) | none | 3 |
| Retiring, coming back, the epilogue: the Mail Room | [mail-room.md](mail-room.md), [epilogue.md](epilogue.md) | none | 4; its paper and letters 6 |
| Memories | [memories.md](memories.md) | a plain list | 6 |
| Popups | [popups.md](popups.md) | a good's | 3, 5, 6 |
| Relics | relics | `roster/relics.ts` | 3 |
| Relations: friends, rivals, love, family trees; the player's own marriage; pregnancy, birth, children who come home | [family.md](family.md), v6-rules, v5's code | `relations`, `chronicle` | 4; the family's events 6 |
| Epithets, achievements | epithets | `names/epithets.ts` | 6 |
| Prestige, the ten own bonuses, the Journal | prestige | `base/ladder.ts`, `base/tree.ts` | 6 |
| Contracts, Market | requests, base | `contracts`, `base/stall.ts` | 6 |
| Factions, world map | world-map | `factions`, `world` | 6 |
| Events, raids, newspaper | events | `events`, `week/notes.ts` | 6 |
| New company, difficulty, goals | new-company, goals | `difficulty.ts` | 7 |
| Decorations | decorations | none | 7 |
| AI requests, credit, drawing | ai-credit, live-pictures, prompts, preload | `text/ai.ts`, `v5/src/ai` | beside |

**Small gaps, settled for the builder** (*Claude's*):

- An empty foundation or dug room can be removed only when nothing above it or beyond it depends on it.
- The epithet "Lucky Boot" needs a Mythic prize from a skill check. v5 caps such a prize at 40% of the quest's reward; a Mythic find ignores the cap.
- The other questions of 29 December are answered (3845, 3847) and stand in v6-rules.md.

## 9. Saves and versions

- **Every build has a number,** shown in the game, in every save and in every error report. It stands in one place and is raised with each new build: [v6-play.md](../v6-play.md).
- **A save holds:** the number of its form, the build, the content it was played with, the state, the frozen answers of the AI, and which drawn pictures belong to it. Written beside the old one, then swapped; the last good one is kept. Besides it the starts of the last three weeks stay as automatic saves (1288, 4149). **Saving is possible only on the fort's own screen** (4074), so no save lies in the middle of a week. *Claude's:* the game saves by itself when End Week is pressed and when the player is back on the fort; who closes it in between goes on from the first of these and sees the same quest end the same way, as the dice hang on the seed.
- **What stays across all games is a file of its own:** finished goals, achievements, points, the Journal's collections, won decorations, settings. A broken company never takes it along.
- **Older saves open from Early Access on, not before** (4504): until then no code for old saves at all, no steps between forms, no fallbacks; a save of another form is refused. So that companies stop being wiped soon, what changes the form is built first. From Early Access on, each change of the form brings its step from the one before, tested on real old saves.
- **An error report** carries the build, the seed and the last commands, so the error can be played again.

## 10. The AI

**Every use, the forms, the life of a request, the server, the money: [v6-ai.md](v6-ai.md).** The principles:

- **Every request has a written answer in the game.** The AI may only replace it, in time and in the right form.
- **A request says only what is needed.** The answer picks from what the game offered; it is checked, then frozen in the save.
- **Three switches, by group,** as on the accepted page (3476): *Quest stories*, *What your people say*, *Names and descriptions*. What is asked for by a button has none.
- **The server is a program of its own:** Steam login, credit, our recipes, the calls. It alone writes the credit. A request sent twice is paid once.
- **The forms of the requests are written first,** so that the game and the server can be built at the same time, each against test answers.
- What it has to do on release day: texts, drawing a unit ([live-pictures.md](live-pictures.md)), a unit's own voice (C43), selling credit ([ai-credit.md](ai-credit.md)).

## 10a. Playing on the other PC, with the AI server at home

**Accepted, and tried out (D-1103 points 3935, 3943, 3948; E-0760).** *The details are Claude's.* The designer's other PC runs Windows; Steam comes late.

- **The game runs on the Windows PC itself.** One command here builds the Windows game, runs the checks and puts it up as the newest build. A small starter on the Windows PC fetches what changed and starts it. A half-finished change here never reaches it; the build before stays, to go back to.
- **Saves lie on the Windows PC, and a copy comes here** with the error reports, so that a fault can be played again.
- **The AI server is the real program** (`services/ai`), not a stand-in: the same requests, recipes, checks, credit and price list, in a container with its own Postgres. Only what stands outside is swapped:

| | At home | Later |
|---|---|---|
| Who you are | a test player, by a key in the test build | Steam login |
| Buying credit | a test shop, no money | Steam's payment |
| Long jobs (a drawing, a voice) | a queue in our own database | Cloud Tasks |
| Finished pictures | a folder here | Cloudflare R2 |
| The address | this PC, home network only | the public one |

- **It always uses real AI** (3943), with our keys, which never leave this PC. *Claude's:* the automatic tests don't ask the server; they use written answers inside the game (section 10).
- **A public build knows only the public address;** the test key and the test shop are not in it.
- **What this can't prove:** Steam's login and payment, the way over the internet, many players at once.
- **It stands: [v6-play.md](../v6-play.md)** (task 2.10): one command builds, checks and puts up; one double click plays.
- **When:** a throwaway trial worked on 30 December 2026 ([E-0760](../../experiments/E-0760-throwaway-a-windows-game-built-on-this-linux-pc-and-started-/README.md)); the real starter, written from scratch, in step 2, with the first thing that draws; the server from step 3, as section 12 says.
- **Later:** Steam's beta branch takes the starter's place; the game itself doesn't change.
- **We ship for Windows and Linux** (4071, replaces 3948), no Mac version. *Claude's:* one command builds both from the same code, and the build fails if the game's own DLL is missing from either (E-0760); every check that can differ by system (the start, saving, files, speed) is done on both, Linux on this PC and Windows on the designer's; file names keep to small letters, since Linux tells them from capitals and Windows doesn't; the Linux version runs in Steam's own Linux surroundings, tried once Steam opens.

## 11. How it is checked

| Check | What it proves | When |
|---|---|---|
| **Rules** | each rule of v6-rules.md, by its line; what stands in two places follows the order written at its top | every change |
| **Against v5** | where a rule has not changed: the same numbers in give the same numbers out. v5 writes the lists once, v6's tests read them | every change to a rule |
| **Same game, same result** | a recorded game gives the same result in the picture game and after saving and loading | every change |
| **Structure** | the order of section 2, no rings | every change; a fresh reader after each step |
| **The full fort** | no limit of section 1 is broken | every change |
| **Content** | section 6 | every change |
| **Look** | screens beside their accepted pictures (cheap vision model) | when a screen changes |
| **Play** | a company that plays by chance, all commands | every change |
| | the machine player, whole games of years | before the designer's first playtest (v6-work.md 6.14) |
| | Claude, on the screens | when a screen changes |
| | the designer | after step 6 |

A rule that matters is a check. Texts are forgotten, by people and by AIs.

## 12. The order

**By what builds on what** (the designer, 3849). Nothing is moved forward so that it can be played sooner. Claude plays after each step from 3 on; the designer plays from the end of step 6.

| | Step | What is in it | Done when |
|---|---|---|---|
| 1 | **The foundations and the plan** *(the foundations are done; the plan is section 14)* | The design of the modules, classes and shared languages: [v6-foundations.md](v6-foundations.md), proved by a sketch | Everything in section 14 stands, and the designer says go (3856) |
| 2 | **The core** | `Core`, the content check, the session, saving, the text game, the picture loader, the pieces of the screens, the forbidden names, the lag test | A made-up small module runs through all of it, from content to screen to save |
| 3 | **The fort and its people** | Calendar, Stock, Units, Fort, Work, Items, Relics, Vacation, Needs; their screens; the full fort | Weeks run at home; the full fort has no lag |
| 4 | **Life in it** | Training, Captives, Relations, Retirement | The same, with these |
| 5 | **Quests** | Fight, Finds, Quests; the walk, fights with their effects, Fortune | A squad goes out and brings something back |
| 6 | **The world** | Factions, Trade, Epithets, Prestige, Events, Records; the map, the paper, raids | All of v5, with v6's rules, balanced once (4243). **The designer plays** |
| 7 | **Beginning and finishing** | Title, new company, goals' screens, Journal, options; weather, decorations, polish, all content in | Testers play |

**Beside it:**

- **The AI server,** from step 3 on, by a session of its own; it joins the game in steps 5 and 6, credit and drawing in step 7.
- **Steam:** the papers for the account are handed in (30 December 2026, 3858); the check may take until about March 2027. The credit can't be tested with Steam before. The page, the pictures and the trailer from step 6 on.

**How the sessions share the work:** steps 1 and 2 are one session's. After them, a session takes a whole module: its rules, its text version, its screens, its tests. Nobody changes another's system; they ask for a new call. A system is finished when the checks of section 11 pass, not before.

## 13. What could go wrong

| Danger | How we find out early |
|---|---|
| It can't be played on the designer's other PC (they asked, 2026-12-30; v5 has `npm run gui:lan`) | Tried in step 2, with the first thing that draws. A Godot game in C# does not run in a browser, so there is no link to open: a small starter on the other PC fetches the newest build from this one over the home network, only what changed, and runs it there; the AI goes through this PC *(Claude's)*. **Later over Steam** (the designer asked, 2026-12-30): a [beta branch with a password](https://partner.steamgames.com/doc/store/application/branches), which a [build script can set live by itself](https://partner.steamgames.com/doc/sdk/uploading); only changed parts are sent, so the picture packs are cut so that one changed picture does not send a whole set again. It needs the Steam account. That PC runs Windows, and Steam comes late (3935): the way over the home network: section 10a |
| The new screens lag after all | The lag test, from step 2; the full fort in step 3 |
| Opening pictures makes the game stutter | The loader is measured in step 2 with the real pictures of a quest and a fort |
| The game gets too big to download | Its size is counted with every build |
| Godot's screens can't look like the accepted pictures | The hardest one is tried first, in step 2: the fort with its paper sheets |
| Sessions build the same thing twice, or against each other | One owner a system; the borders are enforced by the build |
| Old and new rules get mixed up | v6-rules.md wins; each of its lines has a test that names it |
| **The disk is too full for the packed game** (1 January 2027: 69 GB free on `/mnt/work`, the packs need about 43 beside their sources) | **The implementor may make room** (4072): finished originals go to Google Drive by the way of [archive.md](../archive.md) (`/cleanup`: copied, compared, then removed). Never the only copy of anything, nothing a running job reads. Look at the free space before 2.9 packs the first set |
| The AI server isn't ready for the release | It begins in step 3; the game is whole without it, for testing |

## 14. What is planned before the first code

**No code of the game before this list is done and the designer says go** (3856); how that starts: [v6-go.md](../v6-go.md) (4079). *The list is Claude's.* **The whole plan on one page, for the designer (31 December 2026):** https://claude.ai/artifact/DeBPrvFs9L7QUoW5TSDT6U

| | Plan | It answers | Where |
|---|---|---|---|
| 1 | **Every module on paper** *(done 2026-12-30, but for the designer's answers)* | what it owns, its commands, facts, raised numbers, steps, content and tests; which question about the game is still open | [v6-modules](v6-modules/README.md), E-0752 |
| 2 | **The week and the numbers** *(done with it)* | the exact order of a week; every number others may raise, and who raises it; every command, fact, effect and condition | [all-words.md](v6-modules/all-words.md) |
| 3 | **The content** *(done 2026-12-31)* | the form of every table, where today's data lie, what is missing | [v6-content.md](v6-content.md) |
| 4 | **The screens** *(done 2026-12-31)* | what each accepted screen reads and sends; the pieces they share | [v6-screens.md](v6-screens.md) |
| 5 | **Pictures, sound, effects** *(done 2026-12-31)* | names, packs, what is loaded when, how big the game gets | [v6-media.md](v6-media.md) |
| 6 | **The AI server** *(done 2026-12-31)* | the form of each request, credit, what happens when it is late or off | [v6-ai.md](v6-ai.md) |
| 7 | **The work** *(done 2026-12-31)* | the tasks in their order, each small enough for one session, each with its proof | [v6-work.md](v6-work.md) |
| 8 | **Planning again, with what was settled after the plan** *(done 2027-01-01; 4133)* | whether every new feature has its rule, its page, its screen and its task | [v6-work.md](v6-work.md) section 1a |
