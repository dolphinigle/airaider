# NewGame

How a company begins: the scenario, the difficulty, the first person, their home, their name and flag.

Uses: all modules above it in the foundations' table.

**Sources:** [new-company.md](../new-company.md) (the core document); [v6-rules.md](../v6-rules.md) "Starting a new game"; [world-map.md](../world-map.md) and `world-map.json`; [flag-art.md](../flag-art.md); v5 `newGame` in `engine/index.ts`, `starters` in `roster/index.ts`, `difficulty.ts`, `names/company.ts`; numbers in `params.ts` `P.start`, `P.difficulty`, `P.calendar`. "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

The player makes one person, their own, picks a spot and a name on a few pages, and Begin turns that into the first day of a company.

## 2. Owns

**Part `the-company`,** for the whole game, and there as soon as the player begins to choose.

| Field | What |
|---|---|
| `Scenario`, `Difficulty` | keys |
| `Name` | up to 28 characters |
| `Flag` | pattern, emblem, two cloth colours, emblem's colour, its size |
| `Dealt` | how often an idea for a name or a flag was dealt, so that the next is another |

The company's own number (with it the AI server knows a request sent twice) is no rule: the session gives it and keeps it in the save's note (`AboutSave`).

**Part `new-company`,** only from "New company" to Begin. *(Claude's)* It is a part of the state like any other, so rolling is a command, can be played again from the seed, and the text game can do it too.

| Field | What |
|---|---|
| `FromDice`, `FromChoices`, `IsMade` | your own person by the dice and the one you make: both are there until Begin, `IsMade` says which it will be |
| `Wish`, `Rolled` | gender and people of the next roll, or any; how often rolled, and what was wished then |
| `Choices` | what counts of the made one: gender, people, skills with stars, attributes, traits, fighting style, move |
| `Says` | what the player wrote or picked of either (`Flavor`, 3996): look, archetype, name, background, orientation, body, and their own texts (title, "about", the attack's name). Empty: what the game dealt |
| `Before` | what the Profile brings |
| `Home` | the place picked |

No companions: the one scenario gives none (4403). They come with a scenario that does.

**What the Profile brings,** put into the state by the first command (`PlayedBefore`, read by `Kept`): steps of goals done, how many epithets were ever earned, decorations won. The last self (`LastSelf`: all that was said but the look; of a rolled person only what the player said) is a small file beside the profile, `last-self.json`: it is no achievement.

## 3. Commands

**Before the company exists**

| Command | Refused when | Taken back |
|---|---|---|
| `NewCompany(Before)` | there is a company | leave the pages |
| `PickDifficulty` | | pick again |
| `WishFor(Wish)` | | again; it holds from the next roll |
| `RollYourself` | | no: who is rolled away is gone. What was picked for them is forgotten, what was written stays |
| `TakeYourself(IsMade)` | | the other way; what was made there stays until Begin |
| `MakeYourself(SelfMade)`, all choices at once | under the skill's lowest star; a fourth trait of character or of body; a second mood; two opposite traits; a style or move that doesn't fit | choose again |
| `DescribeYourself(Flavor)`, all of it at once | empty name; over its length (Units part 3); what isn't on its list, or doesn't fit this gender or people | again; an empty field gives the dealt one back |
| `DealYourName`, `DealCompanyName`, `DealFlag` | | again |
| `PickHome(place)` | in a city, at sea | pick again |
| `Begin` | the one you made and points below 0. Nothing else can be missing: everything is filled in when the pages open (2925) | no |

`PickScenario` comes with the second scenario.

**In the company, any time, free**

| Command | Refused when |
|---|---|
| `NameCompany(name)`, `DealCompanyName` | nothing left after cleaning; once the company has begun, these and the flag's commands want the Gate's upgrade "Sign and Flagpole" (4702) |
| `SetFlag(flag)`, `DealFlag` | |
| `LowerDifficulty(to)` | it isn't lower than now. Never up again (906) |

## 4. Calls

| Call | Gives | Asked by |
|---|---|---|
| `CompanyName`, `CompanyFlag`, `GameDifficulty`, `Scenario` | the values | Views, the AI's letters |

*(Claude's)* Records and Events stand below and can't ask for the company's name; a text that needs it has a place for it, which the view fills.

## 5. Facts

**Tells:** `CompanyBegan`, `DifficultyLowered(to)`, `CompanyRenamed`, `FlagChanged`.
**Hears:** nothing.

## 6. Numbers others may raise

None of its own. **The difficulty raises two numbers of others:** Needs' `ByDifficulty` and Work's `Manpower`.

| Whose `Stat` | Hard | Normal | Easy | |
|---|---|---|---|---|
| Needs' `ByDifficulty`: goods that needs and dreads use up, multiplied after all other shares | × 0.95 | × 0.75 | × 0.50 | 975; `P.difficulty.needs` |
| Work's `Manpower`: the limit | +0 | +1 | +2 | 1212; `P.difficulty.manpower`; all game long |

The Morale and Terror gained stay whole.

## 7. Worked out

| Value | How |
|---|---|
| `PointsLeft` | `Budget` − all prices + what is given back |
| `MayBegin` | with a reason if not |
| `HomeFacts(place)` | land, its plus and minus, whose country |

**The budget is the Profile's:** 40 + 3 × goals done + 1 × epithets ever earned; 330 at most: 40, 183 of 61 goals, 107 (2920, 2998, 3723).

## 8. In the week

No step. Difficulty and flag may change between two weeks only.

**What Begin does, in this order.** Each line is a step.

| # | Step | Module | Dice | Why here |
|---|---|---|---|---|
| 1 | Year 1, spring, week 2 | Calendar | | `P.calendar.startAt`; everything after it knows the week |
| 2 | Gold and goods | Stock | | |
| 3 | The first buildings, tier 1 (`Place`) | Fort | | before the people, who need beds |
| 4 | The home (`SettleAt`) | Factions | no | The leaders and envoys have no names |
| 5 | They join (`Join`), "from the start"; you first, as the avatar, with everything in `Flavor` | Units | no: they were rolled before (`Make`) | |
| 6 | A bed for each | Work, hearing `UnitJoined` | | |
| 7 | First statuses between them, if there are several | Relations, hearing `UnitJoined` | | silently: a first impression is no news. **No family among them** (v5 rolls kin for later people only) |
| 8 | The steps of goals and the decorations from the Profile; "The first quest" is followed | Records, Fort | | |
| 9 | nothing to call: **a company starts at tier 0** (4410); the Gate's 10 Prestige count with the first week's End week, and bring tier 1 with its two recruits (4417) | Prestige | | v5 `recountPrestige` |
| 10 | The first quest board (`DealBoard`; its foes deal half the damage, 4408), the first paper (`Print`) | Quests, Records | yes | as in [Week.md](Week.md) |
| 11 | `Draft` is emptied | NewGame | | |

Then the fort opens with the opening story over it.

*(Claude's; not built yet: the first paper is printed with week 2)* **The first week has a paper** with a filler as its front: old papers have a slot for it (only week 1 of the first year is empty). It is not opened by itself; the story is.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Scenarios | name, picture, opening story (one text), title of the avatar, first buildings, gold, goods, number of companions, what each companion's ticket promises, which map, and lists of swaps | one row: the mercenary company; the numbers in `P.start` |
| Prices | below | new-company.md; E-0693 `page/roll.js` |
| Voices, backgrounds, body types, looks, life stories | Units' tables; nothing of them stands here | [Units.md](Units.md) part 9 |
| Lands | plus and minus | `world-map.json`, field `fort` |
| Places | 360, with land and country; city or not | `world-map.json` |
| Names | 24 ideas | `names/company.ts` |
| Flags | 100 motifs, 100 emblems, 16 colours | assets `v6/flag` |

**The start of the mercenary company** (`P.start`): Gate and Dormitory (D-1103 point 4406); nobody but the main character (4403); 200 gold, 35 vegetables, 25 water, 30 wood, 10 clay, **and what the Work Yard and the War Room cost** (*Claude's*: 28 gold and 7.36 wood now), which the player builds in the first week. So they are no poorer than when both stood from the start, which the balance was made for. Without a War Room no quest can be picked and the Quests menu is locked.

**What a scenario may change** stands in full in new-company.md, "The scenario". It swaps things of equal worth and sets no number of balance (904). *(Claude's)* A scenario is a list of rows that take the place of the base's rows, nothing else; the check of the content then runs over the result.

**Prices**

| | |
|---|---|
| A skill at 1½, 2, 2½, 3, 3½, 4, 4½, 5★ | 4, 5, 7, 10, 14, 19, 26, 36 in all. 1★ in the two common skills (Nature, Athletics; D-1080) is free |
| Lowest star of a skill | Magic, Spirit and seven others 2★, Alchemy 3★ |
| An attribute at 11 to 15 | 3, 9, 21, 45, 93 in all; 10 is free |
| An attribute at 9 to 5 | gives 2, 4, 6, 8, 10 |
| Strong, Tough, Nimble, Clever, Good-looking | 8 each; their opposites give 3 |
| Very good-looking / Very ugly | 20 / gives 5 |
| Sanguine, Optimist, Pessimist, Depressive | 20, 8, gives 3, gives 5 |
| a trait of character | 8, every one the same (D-1103 point 4645) |

## 10. Rules and tests

**Points** (2914, 2917, 3750, 3751)

> *Test:* a new player, 40: one 5★ skill 36, one 1½★ skill 4: 0 left, Begin works.
> *Test:* the same and Strong (8): −8, Begin refuses. An attribute at 6 gives 8: 0, it works.
> *Test:* the most one can get back: five attributes at 5 (50), two weak body traits (6) and Very ugly (5), Depressive (5): 66.
> Points not spent are lost. They never better a roll.

**A roll of you** (2909, 2912): an ordinary recruit's ticket that promises one skill of 4★ or more, any skill. **A companion's,** in a scenario that gives some: plain, each with the skill the scenario promises, at any star. Gender and race as wished, always. Everything the AI would pick for a recruit, the game picks (2902). No limit, no price.

> *Test:* wish "woman, elf", roll 200 times: 200 elf women, each with a 4★ skill or better.
> *Test:* the same seed and the same presses: the same people.

**Your own flavor is free, rolled or created** (3996, 2902): `DescribeYourself` sends each field to Units' makers; what each changes and what not stands there, "The avatar's flavor". No field has a price, and "you cannot roll then edit" holds for the numbers only.

- **The voice is one of the 165 archetypes** (2925): it brings their manner, their lines and the recorded voice.
- **A new background or voice deals another written life story,** until the player writes their own.
- **A new roll** deals all of it anew, but what the player wrote or picked stays, except the look, which belongs to the rolled people, gender and skill, and a voice the new gender can't have *(Claude's)*.
- Gender, race and all that counts are not among them: after a roll they change only by another roll.
- The app has it in the box "Who you are", from both pages.

> *Test:* create a self, 0 points left. Another background, orientation, body type, title and life story: still 0, every attribute and skill the same, Begin works.
> *Test:* rolled as a Baker with Cooking 4★. Background Soldier: Cooking stays 4★; the story is a soldier's.
> *Test:* clear the life story: the game's is back.

**The companions' flavor** is dealt and can't be changed here; the Character screen can, from the first day.

**Everybody's looks and stories** are dealt as anybody's: by archetype, with a merc's written life story (Units, "Which look", "The life story").

**The AI is asked for nothing before Begin** (2902). Afterwards it may add words, and never changes what the player saw.

**The avatar** (904, 906, 911): +2 Morale for good, no wage, can't be dismissed, never leaves for hunger or thirst. The rule is an ability of the trait, read by Needs and Units; NewGame only gives the trait. **Title:** "Captain", or the player's own.

**The home** (451, 3180, 3181)

| Land | +10% | −10% |
|---|---|---|
| Plains | | |
| Forest | Hunter's Lodge | Mine |
| Jungle | Farm | Pasture |
| Riverlands | Farm | Hunter's Lodge |
| Savanna | Hunter's Lodge | Work Yard |
| Hills | Pasture | Farm |
| Mountains | Mine | Pasture |
| Coast | Work Yard | Hunter's Lodge |
| Marsh | Work Yard | Farm |
| Snowy pine forest | Hunter's Lodge | Farm |
| Snow and ice | Pasture | Farm |
| Desert | Work Yard | Farm |
| Volcanic | Mine | Farm |
| Wasteland | Mine | Farm |

The names of the workshops are v5's. The bonus itself is given by Factions. A place is picked already when the map opens. It is final. It decides which events of land and country can come.

> *Test:* pick a place in the bazaar city: refused. In the Wasteland outside the closed city: Mine +10%, Farm −10%.

**Difficulty**

> *Test:* the needs would use 20 bread a week: Hard 19, Normal 15, Easy 10; the Morale is the same in all three.
> *Test:* the manpower limit is 5 at the start on Hard, 7 on Easy. Lowered from Hard to Easy in week 30: +2 from then on.

**The company's name:** 28 characters; line breaks and signs of markup are taken out; empty after that: refused (v5 `cleanCompany`).

> *Test:* "  The  Iron \n Larks " becomes "The Iron Larks".

**Decorations and steps of earlier games are there from the first day** (3797, 2987).

**The last self is offered again:** voice, name and title (2925), and with them the rest of `Flavor` but the look *(Claude's)*, the points to spend anew.

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| One popup: difficulty and name | Seven pages | 2925, 2941 |
| Three starters dealt; the first with a 4★ fighting skill | You roll or make yourself and start alone; no fighting skill is forced | 2912, 4403 |
| War Room and Work Yard stand | the player builds them | 4406, 4417 |
| The land by chance | Picked | 2908 |
| No flag | Flag | 2902 |
| The founder's words are changed later, on the unit's page | All flavor of your own self, before the game begins | 3996 |
| Goals, points, decorations: none | From the Profile | |

## 12. Doesn't fit yet

Nothing.

- **Three settings change what the dice do** and so stand in the state: whether couples get children (Relations' `SetChildren`, on at the start; 4272), how common each orientation is (Units' `SetOrientations`) and men or women switched off in the game's pictures (Units' `SetShownPeople`; 273, 3845). The last also settles a child's gender (Units, "A child of two mercs"); your own person is of the gender you wish, whatever it says. The Profile remembers the last choice for the next company. All other settings (sound, language, the switches of the AI) are only the Profile's.
- **"Before Begin" is a state without a company.** Every view must bear a state with no units and no rooms; `Draft` present means: only the pages of the start can be shown.

- **Names are taken only at Begin** (`UseName`): whoever was rolled away leaves their name free.
- **A person who is made is neither tall nor short,** for a height has no price.

## 13. Questions for the designer

None. *(For the record: new-company.md writes 100% for Hard and "nothing else changes"; the newer words on both, 975 and 1212, are 95% and manpower +1 and +2, as in v5. Those stand here.)*
