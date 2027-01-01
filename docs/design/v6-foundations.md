# The foundations of v6 (the core document for its architecture)

**Which classes and modules v6 is made of, what each may know, and how a new thing is added.** Written before any code of the game, on the designer's word (D-1103 point 3849): foundations first; clean code, reuse and easy maintenance decide, not when something can be played. *All of it is Claude's; the designer judges what the game does, not how.* What is built when stands in [v6-build.md](v6-build.md).

**The core of section 2 stands since 1 January 2027 in `v6/packages/simulation/Core`; how a module uses it is shown by the tiny made-up game its tests play, `Core.Tests/World`.** Before that it was tried as a small sketch: [foundations](../../experiments/E-0750-planning-the-plan-for-v6-what-the-usual-steps-of-game-making/foundations) (`run.sh`). It proved the design; the real code was written anew. A fresh architect tried to break the first version with some twenty awkward rules of the game; what they found is mended here and tested there.

## 0. The principle above all: the code stays easy to maintain

**The designer's own (D-1103 points 3849, 4073).** It goes for every task from the first to the last, and after release. *What it means is Claude's:*

- **Whoever comes next understands a module from its page and its folder,** without reading its neighbours. Each session starts with no memory of the one before.
- **A change is made in one place.** When a small change needs many, the structure is mended first, then the change is made (section 9 says how many places each kind may touch).
- **Simple before clever, less before more.** Nothing is built for a need that nobody has yet. What is no longer used is deleted the same day.
- **No patch over a fault:** its cause is mended, with a test that would have caught it.
- **"Later" is not a plan.** A task isn't finished while it leaves something half done, a copy, or a special case with one name in it.
- **Being faster done is never a reason** to break one of these. Only "nothing lags" weighs as much; where the two pull apart, the quick part is kept small, behind a plain call, with a line that says why.

Who checks it: section 8, and the fresh reader after each step, who asks this first.

## 1. The five decisions

1. **The state is plain data and never changes in place.** A change makes a new state that shares everything untouched.
2. **A system is a module, and a module is a project of its own.** So the compiler, not a text, keeps the borders: it can't see a module above it or one it hasn't named, it can't change another's data, and a ring does not build. (Projects don't pass on what they use: `DisableTransitiveProjectReferences`.)
3. **Down by call, up by fact.** A module calls those below it. To those above it, it only tells what happened, without knowing who listens.
4. **Whatever many systems need is one language:** bonuses, effects, conditions, costs, texts. Content is written in these languages; code only teaches them new words.
5. **One way to do each thing.** The button, the text game, the preview, the AI's answer and the test all send the same command.

What made v5 hard to work with, and its answer here:

| In v5 | In v6 |
|---|---|
| One record of about 90 fields for a unit, written by nearly every system | A small `Unit`; every system keeps what only it needs, by the unit's id |
| 54 files in one ring | Decision 2 |
| The week was one function of 130 lines that knew every system's inside | A list of steps; each step belongs to its module |
| A preview had its own sums, or copied the whole game | A preview is the command itself, carried out on the side |
| Code asked for the Inn by its name | Content says what a building can do |
| A bonus was added wherever somebody remembered it | Section 4 |

## 2. The core

`Core` knows nothing of forts or mercs. It is small, and it is finished before the first module.

| Class | What it is |
|---|---|
| `GameState` | The whole game at one moment: the seed and all parts. Never changed |
| `Part<T>`, `Table<TId, TRow>` | One module's piece of the state. A table is a part whose rows can be read one by one |
| `Pen<T>`, `TablePen<TId, TRow>` | The right to change a part. A pen makes its own part, so there is never a second one; its owner keeps it `internal` |
| `Reading` | The only way to read, and every read is noted. Gives parts, rows, content and derived values. One thread each |
| `Derived<TKey, TValue>` | A number or a view worked out from others. It is kept, and **it notes by itself what it read**; it is worked out again only when one of those has changed. `Derived.Estimate` makes one with test dice |
| `Command`, `Refusal` | What the player asks for; why it can't be done |
| `Change` | One command or one step under way: reads, writes with a pen, tells facts, gives dice. The only thing that makes a new state |
| `Fact` | Something that happened. Data, never a sentence |
| `Module`, `Registry` | Where a system says, in one place, everything it adds |
| `Rules` | All modules together: `Start` a game, `Read` a state, `Apply` a command. Everything that changes nothing is asked of the `Reading`: `Get` a view, `Choices`, `Refuse`, and `If` for previews |
| `Step` | The smallest whole thing that happens: a name, what it does, and whether it throws dice |
| `Seq<T>`, `Index<TKey, TValue>` | A list that equals another when its rows do; a table sorted by something, for picking from |
| `Id<T>`, `Key<T>` | Points at a thing in the game; at a row of content. A unit's id can't be used as a room's |
| `Amount`, `Share`, `Rounding` | Whole numbers: hundredths, and hundred-thousandths. Rounding stands in one place: half away from zero, and by name the two exceptions, down to a whole (what spoils) and up to a tenth (a battle item's goods). **`Power(share, exponent)`** is here too, in whole numbers, for the few rules that need one (the best of 11.86 throws). Every other root, power or logarithm is a written-out table in content, made by the balance paper: never worked out in the game *(Claude's)* |
| `Dice` | Thrown from the game's seed, a purpose, a subject and a count. The state keeps no dice, so no system can disturb another's. The count comes from the state (the week, the third reroll). **Settled dice** (`reading.Settled`) are about something that never changes in a game, such as the spark between two people: they always fall the same, so a value may be worked out from them and nobody writes it down. **Test dice** are another kind, for the success chance only (below) |
| `Line` | A text's key and what goes into it |
| `Save` | Writes and reads any state. No module writes code for saving; a kind of fact, effect or whom has the name of its type, in saves as in content. Texts are always sorted letter by letter, never by the computer's language (`Rules` refuses to start otherwise) |

**The rules of the core:**

- **Only a `Change` writes, only its owner's code holds the pen.** Another module asks: `Units.Wound(change, unit, wound)`.
- **Checking and doing are two functions of one command.** `Choices` and `Apply` use the same check, so a button never promises what the game then refuses. A higher module may add a reason against a lower one's command (`Forbid`): Work forbids demolishing a Dormitory somebody sleeps in.
- **A step is the smallest whole thing.** When it is over, the modules hear its facts in their order, and only then does the next one begin. So whoever takes something away does it in a step of its own, and each room of a quest is one. Whoever hears a fact can't begin a step. Facts without end stop with an error.
- **After every command and every step each module may close up once** (`CloseUp`), in the order of the modules, when all facts are heard. That is the only moment at which something *worked out* can become something that *happened*: Records looks there which goal steps are true as things stand, marks them done for good and tells `StepDone`. It reads kept derived values, so a week in which nothing changed costs nothing. A fact told there is heard once, and nobody closes up a second time.
- **A derived value is a pure function.** It carries nothing out, keeps nothing aside, and never needs itself (this is refused at once, with its name). A derived list is a `Seq`; it may hold rows of the content, which never change.
- **A preview (`If`) happens on the side:** its values are kept apart from the real ones. **It has no dice,** or it would show the future. So what the player may see before the week ends must be made of steps without dice. `Week` keeps **one** list; each step has two marks, *throws dice* (the core's: dice in a step or command that doesn't say so stop with an error at once, not only when somebody looks ahead) and *at home* (`Week`'s). End week runs them all, the forecast in the same order only those at home.
- **A small part of a step may throw although the step itself doesn't** (`Unseen`): the person behind a new cover is made, a new merc's own comforts are dealt, the Warehouse's first item is drawn. The part is marked as such; a preview and the forecast pass over it. Nothing they show may hang on it: never an amount, a level, or whether somebody stays.
- **The success chance has test dice:** purpose, quest, squad and the number of the run. Only a value that is asked for beside the game (an `Ask`, section 6) is given them, never a preview, the forecast or a command. The same question always gets the same answer, and nothing it throws is ever a throw of the real game.
- **A command may carry others with it** (`Together`: `BuyMissing` buys the goods and then builds). All are checked together, each as things stand after the one before; all happen or none. None of them may throw dice.
- **A command's name belongs to one module only,** also a fact's, a `Stat`'s, an effect's and a condition's. All of them: [all-words.md](v6-modules/all-words.md).
- **Rows are read before what hangs on them.** A value that reads a room first and its workers after stays right when the room is gone.
- **Nothing from outside comes in but a command:** the player's, or an answer of the AI. So a game can be played again from its seed and its commands.
- **A search of a whole table is a derived `Index`** (jobs by room), never a loop inside a view. **Many rows change at once** (`All`), not one by one.
- **Every new thing gets the next number,** kept in the state, never given twice.
- **Taking back is a command like any other.** Whoever decided something for the end of the week keeps it as a row (`Leaving` in Units, `Sale` and `Delivery` in Trade); taking it back removes the row. An old state is never brought back, or everything done since would go too.

## 3. The modules

Each may use the ones above it in this table, and only those named in its project file. Each owns its parts, its commands, its facts, its derived values, its content and its tests.

| Module | Owns | Uses, besides Core |
|---|---|---|
| **Core** | section 2 | |
| **Calendar** | the week, the season | |
| **Stock** | everything held in an amount: gold, goods, Prestige, favour; what is set aside, and for whom; spoiling | |
| **Asks** | what was asked of the AI, its written stand-in, its frozen answer | |
| **Units** | who somebody is, here or gone: name, standing, attributes, skills, traits, wounds, archetypes, looks, their sounds, voice, life story; making a new one; rolling the ticket of a child of two of ours | Asks, Calendar |
| **Fort** | tiles, rooms, tiers, toggles, decorations | Stock, Units (whom a room houses, the skill of a job) |
| **Work** | jobs, **who is away this week and why** (`Duty`), who sleeps where, manpower, recipes, what is made | Calendar, Stock, Units, Fort |
| **Items** | the inventory, battle items | Stock, Units, Fort |
| **Relics** | relics, who holds them, the combinator | Calendar, Stock, Units, Fort, Work, Items |
| **Vacation** | who is idle since when, who has a place in the Holiday Room, how much less they use | Calendar, Units, Fort, Work |
| **Retirement** | who retires, who is called back, the epilogue: new job, home, letter | Calendar, Asks, Units, Fort, Work, Relations, Factions |
| **Needs** | needs, dreads, Morale, Terror, wages, hunger | Calendar, Stock, Units, Fort, Work, Vacation |
| **Training** | lessons | Calendar, Units, Fort, Work |
| **Captives** | Obedience, converting, their price | Stock, Units, Fort, Work, Needs, Training |
| **Relations** | who feels what for whom, love and marriage, the player's own courting, family trees, children on the way and growing up; moods from it | Calendar, Units, Work, Needs |
| **Fight** | a fight from its start to its end. Holds no state: fighters and foes in, a record of blows out | Units, Items |
| **Finds** | unopened recruits, captives, relics and chests; opening them; loot | Calendar, Stock, Units, Fort, Work, Items, Relics, Captives |
| **Quests** | places, the board, the squad, the walk, checks, the success chance, what lies on the quests for some weeks (a Blood Moon, a bounty), the level of the world | Calendar, Stock, Asks, Units, Fort, Work, Items, Relations, Fight, Finds |
| **Factions** | the map, the weather over the fort, standing, wars and pacts, blueprints | Calendar, Stock, Units, Fort, Work, Finds, Quests |
| **Trade** | the Market, contracts, loans | Calendar, Stock, Units, Fort, Work, Relics, Captives, Finds, Quests, Factions |
| **Epithets** | deeds as they happen, epithets once a week | Calendar, Asks, Units, Work, Items, Relics, Training, Captives, Quests, Trade |
| **Prestige** | how it is earned, the ten buildings' own bonuses | Calendar, Stock, Asks, Units, Fort, Work, Needs, Items, Finds, Quests, Factions, Epithets |
| **Events** | which event comes and what it does, raids, escapes | all above |
| **Records** | chronicle, goals, Journal, the report, the newspaper. It listens; it gives nothing but a goal's decoration | all above |
| **Week** | the order of a week, written as a list | all above |
| **NewGame** | scenario, difficulty, the first company | all above |
| **Views** | what a whole screen shows, put together from the modules' own values. No rule stands here | all above |

**A unit is spread over its systems.** `Units` keeps what everybody has. The job stands in Work, Morale in Needs, Obedience in Captives, love in Relations, each in a table by the unit's id. When somebody leaves, Units tells `UnitLeft`, and each system clears its own row. A mercenary, a captive and a thrall are one kind with a `Standing`, never three classes. **Nobody is ever deleted while anything leads to them** (4233, 4239): who left keeps their one row in Units, `Retired` or `Gone`, and every list, count and bonus goes through `Here`, so they are seen only by whoever asks for them. History, memories and the family tree point at that row and keep no copy. Once a year whoever has no link left is cleared out (Records part 8). Later an envoy or a relative outside can be a full person the same way. **Somebody `Unmet`** (behind a cover, or a child who grows up elsewhere) has a row in Units and nowhere else: no list, count or rule of another module sees them until `UnitJoined`.

**Prestige and favour are amounts like gold.** A toggle that uses Prestige sets it aside; undoing it gives it back. What is set aside may be more than what is held: Prestige is counted anew each week and can fall. So Fort need not know how Prestige is earned.

**What goes on for many weeks** (a child, a wedding, a war between two factions, a raid) **is a row of its owner with its stage and its next week.** The owner tells the fact when it is due. Events lets it wait in the queue, asks the owner once more when its turn comes (`StillDue`), shows it and calls the owner back, and only that call moves the row on. So the owner knows nothing of newspapers, Events nothing of pregnancies, and a full queue delays a birth but never loses or doubles it. The worked example over 125 weeks: [Relations.md](v6-modules/Relations.md) part 10. Later chains (a unit's own story, an ending) are built the same way.

**The week is one command.** `EndWeek` plays the quest to its end, then the week, then deals the next one, all at once in the background. The screens go on showing the old state and play the facts one after another; at the end they move to the new state. **Nothing can be saved meanwhile: only on the fort's own screen** (4074). So watching and skipping are the same thing seen at another speed, and a save never needs to know how far somebody had watched.

**The job stays when somebody is away.** The squad, a loan, a lesson and an escape each write a `Duty` in Work; the seat stands empty for that week, and afterwards the unit is back at its job. A squad still being picked has one too, of the kind *planned*, so that Work and Trade know of it without knowing Quests.

## 4. The shared languages

Each has its core in `Core`, a few words in each module, and is written in content as data.

| Language | Says | Example | Who adds words |
|---|---|---|---|
| **Bonus** | who gives it, which number, whom it touches, how much: `plus`, `share` (added up with all other shares), or `times` (multiplied at the very end). Below zero only `plus` counts | the Garden: every room's output, times 1.03 | The number (`Stat`) belongs to the module that uses it; whoever gives a bonus need not know that module |
| **Effect** | something that happens once | gain 20 bread; a wound; a recruit | the module that owns what changes |
| **Condition** | true or false about the game | a Kitchen stands; it is winter; Ann loves Bob | the module that knows |
| **Cost** | what it takes, in amounts; what it only keeps in use | 40 wood, 10 Prestige | Stock alone. A command says its cost where it is added, so what the button shows is what is taken |
| **Line** | a text and what goes into it | `work.full` | content |

- **A number that others may raise is a `Stat`.** Its owner says which "whoms" mean a subject (a room: all rooms, and each unit working in it), and asks `Raise(stat, subject, basis)` and gets the number and its reasons. The "why" list on the screen is that list; nobody writes it twice.
- **All plusses first, then all shares together, then what says `times`; rounded once.** Below 0 no share counts, for any number: "10% more" must never make a bad Morale worse. Where a rule says otherwise, it is another stat (the difficulty's share of what needs take). The owner may divide by its stat (spoiling by `Keeping`).
- **What somebody brings along** (a unit's own traits, their people, their background) a module adds with `GivesTo<OneUnit>`: asked only for whom a number is being worked out. `Gives` is for all else, and makes one list of everything given. So a thousand people more make no number slower *(Claude's)*.
- **A number there is only one of** (`Stat.OfGame`: how fast goods spoil) touches the whole game: whoever gives a bonus on it need not say whom.
- **A row names what the number is told apart by in one field, `of`:** the skill of a level, the building of a unit's work. A stat says which kind that is, so the check finds a dead one.
- **A bonus may have a size that is worked out** (a relic's, by its star and the Relic Room), and a condition.
- **What hangs on a squad that is only being tried is no bonus:** friend, rival, squad leader and the odd quest's answer. Quests works them out and hands them to Fight as data.
- **Events, curios, goals, quest rewards and gifts all use the same effects and conditions.** A new kind of gift is one new effect, and all of them can use it. *Since 1 January 2027 (6.1a):* what an event's row says it does is an `Outcome`, a short language of Events' own, since no event names an amount; Events works the amount out from the stars and then uses the same effects *(Claude's)*.
- **An effect has the name of the call it makes** (`GiveItem`, `AddCard`). **Conditions are checked by Core through the registry:** each module adds its words there, so a low module's content may use a higher module's word without knowing it (a loot row in Finds, a mix in Quests).
- **What a condition speaks about is a small cast sheet:** two people `A` and `B`, two factions `f` and `g`. A condition checks who stands there or finds everybody who could. Curios, items and goals use it with a single `A`. The places are typed (`Role<Id<Unit>>`), and a fact that was just told puts its own people there.
- **Core has three words of its own.** `AnyOf` and `Not` join others. **`Told`:** a fact of this kind was told, and its fields fit ("a quest was won, hard, nobody hurt"): `{"Told": {"fact": "CheckDone", "unit": "A", "passed": true, "foes": {"atLeast": 3}}}`. A field can lie inside another (`"tried.isPassed"`), be there or not (`{"isThere": true}`), be of a kind (`{"isA": "AsksGoods"}`, with fields of that kind beside it if need be: `{"isA": "AsksLoan", "skill": "cooking"}`), or be so of one of a list (`{"some": {"star": {"atLeast": 5}}}`). Epithets and goals ask for deeds with it, so no module needs a word for each deed.

## 5. Content

- **One record type and one file for each kind of thing;** the file's form is made from the type.
- **A reference is a `Key<T>`,** so the check before each build finds every dead one by itself, in every table, also in tables made later. **The kind a key points at is declared in the lowest module that must name it,** also when the row and its fields belong to one higher up: Stock's favour names a faction, and so does the Embassy's recipe in Work, though the factions' rows are Factions' *(Claude's)*.
- **What a building, trait or item can do is a list of abilities in its row,** each a small record a module knows (`Heals`, `Teaches`, `OpensInventory`): one language of its own (`to.Language<Ability>()` in Fort, `to.Says<Heals>()` in Work), so any module adds what a building can do. Moves of an attack have theirs. What only one system uses is such an ability; what several raise is a `Stat`. **No name of content stands in code.** A check looks for it.
- Content is read once at the start and never changes while the game runs.
- **Words of systems still to be built** stand in `Modules/NotBuiltYet.cs` and `ConditionsToCome.cs` *(Claude's)*, so all content is checked from the first day. Each leaves when its module comes: a name that is there twice stops the game's start. **The other way round a test looks:** a fact, condition, outcome or whom that stands in a module and was never added fails `NothingForgottenTests`, since otherwise only some save far into a game would miss it.
- **A row's words** are named by `[Words]`, those it can do without by `MayHave`; a row whose words differ from its neighbours' lists them itself (`IWorded`).
- **Three places** *(Claude's)*: `Core` turns files into rows and checks them, without knowing of a disk; `packages/content` reads the folder, holds the words (`Texts`) and says a `Line` in them (`Teller`), and takes the big words (`big/`: what people say, their stories, 60 MB) from the disk one at a time (`BigWords`; asked for beside the game, never in the middle of a picture); `packages/simulation/Modules` is the one list of all modules.

## 6. Around the simulation

| Part | Classes | Rule |
|---|---|---|
| `session` | `GameSession`: the state now, one command after another, saving. `Ask`: slow answers (the success chance, End week) are worked out beside the game on a reader of their own. The last answer stands until the new one is there; a change that has nothing to do with it does not make it start again. `Profile`: what stays across games, a file of its own, filled from the facts, each entry with company and week ([Records.md](v6-modules/Records.md) part 12). `Outbox`: what was sent to the AI server and what came back, a file of its own beside the save ([v6-ai.md](v6-ai.md) part 3). `Desk`: the screens' own choices that a save keeps (which tab, filters, sorting); it lies beside the state, and no module reads it | Knows no Godot |
| `apps/cli` | reads a command, prints a view | Uses the session only |
| `apps/game` | `Screen<TView>`: gets a view, draws it, and is called again only when that view is another. `Kit`: the pieces of paper, buttons, cards. `Pictures`: the loader. `Playback`: plays facts (a quest, a fight, the week), sorted by scene and not by time, since it has the whole week before it starts; it also hears each accepted command, for some have a sound and no fact. **Dice for show** (which comment is heard, which greeting) are the app's own, never the game's. The app also takes the painting of the fort at `TierReached` and keeps it beside the save | A screen reads its view and sends commands. It works nothing out |
| `services/ai` | the server | Knows only the forms of the requests |

**How a session works** *(Claude's, 2.6)*: commands run on the caller's thread; two workers stand beside it, one for slow answers, one for weeks and files. A screen asks `Moment` once a picture: another number, and something may look different.
- **The week:** `BeginWeek` saves and starts working it out; `Week` is empty until it is there, then the playback shows it; `ArriveHome` makes its end the game. Until then every command and save is refused.
- **What is saved without asking:** before and after each week, on leaving, and with a command once a minute has passed, so a crash costs a minute. The three starts of weeks besides.
- **A save opened with other content** is looked through once: a key that leads nowhere refuses it with its name, instead of breaking in the middle.
- **An error** in a command, a week or an answer is thrown once and leaves the game as it was. `Report` writes down the start of the week and every command since, with the broken one, and `PlayAgain` plays it.
- **What enters the Profile** the modules say with a `ProfileRule`: this fact, these names.

One step of inheritance is allowed, where a frame calls us back: `Module`, `Screen`. Everything else is put together from parts.

## 7. What we leave out, and why

- **No base class for things of the game** (`Entity`, `Building` with 90 children). A new building is a row, not a class.
- **No signals between systems that anybody may send or catch at any time.** Facts have one direction and one moment.
- **No global objects.** What a class needs is given to it when it is made. The app has one place where all is put together.
- **No container that hands out parts by magic,** no code made by generators except the readers of content files.
- **No interface with one implementation,** no layer that only passes on.
- **No "manager", "helper" or "utils".** A class that can't be named by what it does is two classes.

## 8. Clean code: the rules, and who checks them

| Rule | Checked by |
|---|---|
| Module borders, no rings, one owner of each part | the compiler |
| Every warning is an error; no unmarked nulls; one format | the compiler, the formatter |
| No decimals, clocks, .NET dice, files or hash tables' order in the simulation | a list of forbidden names |
| No name of content in code; every text key and reference exists | the content check |
| Every command: its check and its doing have a test; every line of v6-rules.md has a test that names it | the test run |
| The same game twice gives the same state; saved and loaded is the same | the test run, on the full fort |
| A file over 400 lines or a function over 60 | a warning that a reader must answer |
| Names are the game's own words ([v6-rules.md](v6-rules.md)): `Merc`, `Thrall`, `Morale`. Whole words, no short forms | the reader after each step |
| A comment says why, never what. No history in the code: that is what the records are for | the reader after each step |
| The same few lines a third time become one function, in the lowest module that needs it. Not at the second time | the reader after each step |

**A module's folder always looks the same:** `Module.cs` (what it adds), `Content.cs` or a folder `Content` (the rows it reads), `ContentRules.cs` (what must be true of them), `State.cs`, `Commands.cs`, `Facts.cs`, `Values.cs` (derived), one file for each rule of its own, and its tests beside it. Who knows one module finds their way in all.

**A module's calls are said of what they work on** *(Claude's)*: `change.Pay(cost, why)` for what does something, `reading.Free(wood)` for what only asks. They are extension methods in the module's own files, so nobody has to know in which class a call lies, and `using Misfits.Stock` says that a module uses Stock. **Its single numbers** (how fast goods spoil) are one row of content, added with `Numbers<T>` and read with `reading.The<StockNumbers>()`. **Its tests** run on `Testing`'s `TestGame`: the modules it names, with the game's own content; `game.Do(change => …)` tries a call as a command above would make it.

## 9. How a new thing is added

The test of the design: how many places does it touch?

| New | What is done |
|---|---|
| a good, a trait, a relic, an event, a place, an epithet | rows in content |
| a building that does what others do | rows in content, its pictures |
| a building with a new ability | the ability, in the module it belongs to; a row |
| a bonus on a number that exists | a row |
| a bonus on a number that had none | that number becomes a `Stat`: one line in its module |
| a new kind of gift for events | one effect in its module; events, curios, goals can all use it |
| a reaction to something ("when a merc dies, the lover grieves") | the module that reacts hears the fact. The one that tells it is not touched |
| something that goes on for weeks and ends in an event | a stage and a next week in its owner's table, a fact, `StillDue`, an effect; the event is rows |
| a step in the week | a function in its module, a line in `Week` |
| a new system | a project, a line in the list of modules |
| a field in the state | the record; from the first public build on, a step for older saves |
| a screen | a view in `Views`, a `Screen` in the game, a page in the text game |
| tiers 5 and 6 | rows; what they do, when it is decided, as above |
