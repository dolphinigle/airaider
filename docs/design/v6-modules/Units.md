# Units

Uses: Core, Calendar, Asks. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

Who somebody is, and was: name, standing, attributes, skills, traits, wounds, attack, archetypes, look and voice; and how a new person is made.

A mercenary, a captive and a thrall are **one kind** with a `Standing`. Their job, Morale, Obedience, relic and love stand in other modules, by the unit's id.

## 2. Owns

**Table `Unit`,** one row for everybody in the fort, for everybody made but not yet met, and for everybody who left.

> **Nobody is ever deleted while anything still leads to them** (4233, 4239; "Forgotten" below). A person has one row for good; `Standing` says where they are. So a retired merc comes back as they were, a memory of twenty years ago still has the face and name, and later an envoy, a leader or a relative outside can become a full person with traits: one more standing, *outside*, nothing else. **`Here`** (merc, captive, thrall) is what every list, count, condition, whom and draw goes through; whoever wants the others must name them (`Retired`, `Gone`, `Unmet`). So a forgotten filter can't make somebody who left eat, work or stand in an event. *(How: Claude's.)*

| Field | What | Why kept |
|---|---|---|
| `Standing` | here: `Merc`, `Captive`, `Thrall`; not here: `Unmet`, `Retired`, `Gone` | `Unmet`: made already, waiting unopened in Finds, or a child of ours whose return waits its turn (Relations). `Retired`: Retirement keeps track of them and can call them back. `Gone`: dismissed, let go, sold, escaped, left hungry, contact cut |
| `MadeAs` | merc or captive: what they were made to be *(Claude's)* | the life story and the group of looks are of that kind, whatever they become |
| `LeftIn`, `LeftBy` | week and cause, once they left. Whoever retired and is then gone for good left when they retired | the card, the memories, the family tree |
| `BackSince` | the first week they are here again after retiring, or none | "came back"; when they may retire again |
| `WeeksAway` | weeks spent retired, all together | so that `WeeksWithUs` counts only the time here *(Claude's)* |
| `Avatar` | yes or no | the player's own merc |
| `Name`: given and family name | text | rolled; the player can change it. The family name ties kin |
| `NameList` | key | the list it was dealt from (`southern-desert`); made-up kin get their names from the same one |
| `Title` | text | the avatar's, or the player's |
| `Race`, `Gender` | keys | rolled |
| `Attributes` | five numbers in hundredths, 500 to 1,500 | rolled once; a trade item moves them |
| `MainSkill` | key | chosen once, never changes (1019) |
| `OtherStyle` | key, or none | the style of a second combat skill, which never fights |
| `Traits` | keys, in order | rolled. Body, looks, height, mark, personality, mood, orientation, each a row of one content table |
| `Background` | key | rolled; it never changes, only what it is called |
| `Story` | 0 or 1 | which of the two life stories written for people like them; it never changes |
| `Archetypes` | one or two keys, in order | rolled or picked. The first is dominant (3793) |
| `Disposition` | key, thralls only | from the first archetype; the player can change it |
| `BodyType`, `Height` | key, centimetres | from the look's row (D-1212), since the picture shows them; the player can change both |
| `Look` | key of a look in the cast. A drawn look lies over it, in `Drawn` | kept for good (D-0911) |
| `FirstArchetype`, `Story`, `HasStoryEnd` | the archetype they were made with, which of its stories is theirs, and whether the last sentence is told | kept for good: another archetype brings no other life *(Claude's)* |
| `Voice` | only the player's own pick *(Claude's)*; a made one lies over it, in `Drawn` | without a pick it is worked out: the first archetype's, for a captive or thrall the disposition's. So a voice recorded later is heard at once, and a change of archetype or standing needs no second step |
| `Joined` | the week they came to us, as whatever they were then; never changes | how long they are here; Relations asks for it |
| `StandingSince` | the week they became what they are now: set when they join, and anew with every `StandingChanged`; coming back from retirement leaves it alone | **the date everybody has (4127):** a merc "Joined" or, once a captive, "Converted"; a thrall "Enthralled"; a captive "Captive since". Captives are sorted by it. "Converted" when it is later than `Joined` *(Claude's)* |
| `LevelRoseIn` | the week their level last rose | events ask for it (`JustLevelledUp`) |
| `From` | a `Line`: where they come from | 2685 |

**Table `Skill`,** a row a unit *(Claude's)*, in it by skill: `Star` (in half stars, 2 to 10), `Level` (whole), `Xp` (hundredths, towards the next level).

**Table `Injury`:** unit, kind (arm, leg, head, face, chest), star in half stars, which of its four names, the week. Its number gives the age.

**Table `Attack`,** by unit: skill, star it was dealt at, style, element, move, mods, passive, improvised or not, and `Naming`: one number thrown with it, out of which `packages/content` picks its name (part 9, "Attack names"), so no word of a language is in the state *(Claude's)*. One a person, dealt when they are made, a captive's too, as in v5 (3902).

**Table `Words`,** by unit: what is written about this one person. Each text carries **who wrote it:** `Ai` or `Player`. *The player's own are never overwritten.* What we wrote is not in the state: no entry means "as the game has it for everybody like them" *(Claude's)*.

- **Texts,** 39 rows of content (`units/own-texts`), each with the longest the player may write, the longest the AI may, and the part it belongs to: **life** (title, who they are, life story, shown as), **fight** (weapon, attack), **speech** (way of speaking), **wishes** (special image instructions, the player's alone), **look** (concept, personality, body, animal, tail, face, marks, clothes, carries, mood, pose, place), **face** (calm, happy, angry, shocked), **pose** (standing, walking, work first and then, with whom, resting, free time, talking, celebrating, sad, angry, hit, torn clothes, winding up, attacking). Animal, tail, marks and "with whom" may be empty. *(The rows are those of the accepted Character screen, E-0720. Both walks are one line, the colours are no line: so 12 lines and three colours for the "17", 15 for the 14 poses.)*
- **Lines** for each moment, and the **three colours,** each with a name and a value.
- **`InThePicture`,** by pose: what the AI noted for itself of what is held, what flies, what is struck ([sprite-columns.md](../sprite-columns.md)). It goes back to the server with the drawing; the game never reads it. A pose written anew has none.

**Table `Drawn`,** by unit, only who has something drawn or recorded *(Claude's)*: for portrait, figures and voice each the number of the one **kept** and of the one **waiting** beside the old, or none, and whether the kept one is **set aside**. So a new portrait can stand with the old figures. A figure or face is taken from the kept one (`DrawnOf`), else from the cast's `Look`; also when the file is missing on this PC.

**Table `Sounds`,** by unit, only what the look itself doesn't bring ([sound.md](../sound.md) "Made while the game runs"). The fields:

| Field | From which list |
|---|---|
| `attack`: `start`, `blow`, `touches`, `along` (none to two), `loud` | how it starts, how it lands, what it is made of, what rattles along; soft, normal, loud |
| `work`, `work loud` | an effect; soft, normal, loud |
| `work beside`, `leisure` | an ambience |

Four of them side by side, each of the three figures (attack, work, leisure) by itself, empty where there is nothing *(Claude's)*:

- **`Picked`:** by the player (`OwnSounds`). They go before everything.
- **`Drawn`:** of the kept figures. **`Waiting`:** of those that wait to be kept. **`Written`:** of the poses as they are written now and not drawn yet; so a picture that is dropped doesn't take the sounds of its poses with it.
- A look of the cast has its sounds in the content, not here.

**Table `Seen`,** by unit, only for figures drawn for them alone (D-1103 point 4470; [particles.md](../particles.md) section 3): how the attack goes that they show (`AttackSeen`): its **way**, one of 14; **what flies**, or nothing, with how many (1 to 6), whether together, by which path and in what colour; and **what it sheds**, or nothing. The AI says it with the words of the poses, or with the sheet where the player wrote the attack; only words of the lists in `units/attack/seen.json` are taken, and without the way the rest is not either. Three side by side, `Drawn`, `Waiting`, `Written`, which go the way the sounds do; the player picks none *(Claude's)*. The cast's looks have theirs in the marks beside their sheets, and the points measured in a drawn sheet (grip, tip, hands) lie beside its file, not in the save.

**Table `Carried`,** by unit: `Now`, the level their Morale or Terror carries, and `Next`, the one it will carry after this week. Needs, which stands above, writes both through `SetCarried`; Units only reads them for skills, HP and XP. No row, no limit: captives have none.

**Table `Leaving`:** unit, way (dismissed, let go, retires). Taken back until End week.

**Part `UsedNames`:** every name used in this game. It holds those who left, kin, envoys and leaders too, so none ever returns (D-1186). A name the player gives is put in too (4200). Family names stand in the order in which they were last dealt.

**Part `PeopleSettings`:** the seven steps of each orientation (Almost none, Far fewer, Fewer, Default, More, Lots, Extreme; 4077), and `Shown`: men, women or both in the game's pictures (273, 3845). In the state and not in the profile, because both change what is rolled. *(Claude's)* `Shown` stands here and not in Quests, which only reads it for its curios and enemies: a child's gender needs it too, and Units can't ask Quests.

**What stays of whom.** *Retired:* everything. *Gone:* `Unit`, `Skill`, `Attack`, `Words`, and of `Drawn` the kept splash and faces, all that their page shows; `Injury`, `Sounds`, `Seen`, `Carried`, the drawn figures, the voice and the words they were drawn from go. *Turned away or tired of waiting:* `Gone` too, since the report and the memories may name them. Only somebody `Unmet` whom nobody ever saw (a child nobody waits for) goes whole.

**Forgotten: only who has no link left** (4239). Once a year Records gives the list of those to whom nothing leads any more (its part 8), and `Forget` takes their rows out and tells `UnitForgotten`; whoever keeps a row of theirs drops it. Their name stays in `Names`. Nobody here and nobody retired is ever on that list.

**`Here` is kept as a list of its own,** changed when somebody comes or goes: no step of the week and no screen ever walks over those who left, however many they are *(Claude's)*.

Not here: Morale, wage, hunger (Needs); job, bed, away (Work); relic (Relics); Obedience (Captives); friends and love (Relations); epithets (Epithets); the epilogue of a retired one (Retirement).

## 3. Commands

All are free. All but `Dismiss` and `LetGo` happen at once. **All are refused for somebody who isn't here,** retired or gone *(Claude's)*.

| Command | Refused when | Taking back |
|---|---|---|
| `Dismiss` a merc or thrall | it is the avatar (904); already leaving. Work forbids it while a thrall is on the run, Trade while a merc is lent out | until End week (2197) |
| `LetGo` a captive | not a captive; already leaving. Work forbids it while they are on the run, Trade while they are set aside for a buyer | until End week |
| `Stay` | not leaving | |
| *Retiring* | *is Retirement's command; it writes the `Leaving` row here* | `Stay` |
| `Rename` | empty; over 24 letters | rename again |
| `SetBody`, `SetHeight` | captive; a body their gender hasn't; a height no look of their people and gender has | set again |
| `SetArchetypes` | captive; none or more than two; the same twice; one that isn't for their people or gender. Two that clash may stand together: the player's word *(Claude's; as v5)* | set again |
| `SetDisposition` | not a thrall | set again |
| `SetText` (one of `units/own-texts`: life story, who they are, way of speaking, what the background is shown as, weapon, attack, title) | captive; over its length; the title of anybody but the avatar (914) | set again; empty gives the written one back |
| `SetLines` of one moment | captive; a moment they never speak at; over four, or one over its length | set again; none gives the written ones back |
| `SetVoice` | captive | set again |
| `SetAttackSounds`, `SetWorkSounds`, `SetLeisureSound` (3940, 3977): attack (`start`, `blow`, `touches`, `loud`), work (`work`, `work loud`, `work beside`) or `leisure` | captive; a name that isn't in that field's list; `touches` with a blow whose material isn't heard | set again; clear ("Back to the game's sounds") gives that figure the look's own back |
| `SetColours` | captive; a colour without a name | set again; none gives the look's own back |
| `WearLook(part, their own or the game's)` *(Claude's)* | nothing drawn is kept | set again: free, the drawn one stays kept. Whichever voice was chosen last is heard: `SetVoice` sets a made one aside |
| `KeepLook(part)`, `DropLook(part)`: portrait, figures or voice | nothing new waits | no: the old picture stays only if it was the cast's |
| `AskLook` (the portrait's lines, faces and colours), `AskPoses` (all figures' lines), each also with "then draw": what follows is asked the moment it is written | captive; one of the five is already running for them; the player wrote all of it; to draw: what that needs | `Drop` in Asks |
| `AskSplash` | the same; an old and a new one still stand side by side; a line that is needed is empty | |
| `AskSheet` | the same; no portrait of their own is kept | |
| `AskVoice(what it should be like)` | the same; over 600 letters | |

- *Credit and connection are the session's to check.*

- Lengths: biography 1,200, instructions 1,200, a look line 600, splash pose 1,200, way of speaking 200, background and shown-as 40, weapon or attack name 32, a line 200, four lines a moment (D-1216; concept-art.md "Character").
- Moments with lines: eight for a merc, six for a thrall.
- A captive is not on the Character screen, so none of the above can be changed on them *(Claude's; v5 allows it)*. They are never drawn again (1055).
- New archetypes bring their own lines and voice; the player's own lines stay (3412), the AI's lines and way of speaking go *(Claude's)*. A thrall's go with another disposition. Picture and life story stay too (1202; the story *Claude's*).
- **Sounds are free and at once:** no AI, no price (3977). The element is added by the game and can't be picked, `along` neither. There is no sound for a blow on them: only enemies have one (3947).
- A name is given and family name, together at most 24 letters; the family name may be empty.
- `SetHeight` scales the sprite and can give or take Tall and Short.
- An edit never changes attributes, skills or stars.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `Make(order)`, `Make(ticket, from)` | Finds, NewGame, Relations (a child) | a new person, `Unmet`, from an order: merc or captive, where from, and leans (a skill with its least star, people, gender, a trait, a background, each with its strength); or from a child's ticket, on which everything is at 100% (part 10). The dice are the person's own, by their number |
| `WhatIsPassedOn(unit)`; `RollChild(dice, one parent's, the other's)` | Relations: both at the birth | what a parent passes on; the child's ticket (part 10, "A child of two mercs"). Neither makes a unit |
| `AskThrallWords(change, unit)` | Captives, as `Convert` to a thrall begins; own `SetDisposition` | the AI is asked for the thrall's way of speaking and lines; until then the disposition's stand in |
| `AskWords(change, unit)` | NewGame, for the three of the start at Begin | what the player hasn't written of their card, and names for weapon and attack; no picks, since they were seen. They are made with `AsksNothing` |
| `Say(dice, unit, moment, about)` | Quests, Retirement; Events, Records | a `Remark`: what somebody says at a moment, kept as it was said. `PeopleWords.SaidIn` in `packages/content` gives its words and expression; `SpokenWords` asks the AI for its own and puts them over it *(Claude's)* |
| `MakeFrom(change, list)` | NewGame | one built from points |
| `Rewrite(change, unit, field, value)` | NewGame, before Begin, for the avatar only | a flavor text or word of the avatar: part 10, "The avatar's flavor" |
| `Join(change, unit, standing)` | Finds, NewGame, Relations (a child who comes home) | met and taken in |
| `ChangeStanding(change, unit, standing)` | Captives | captive to thrall or merc, thrall to captive |
| `Leave(change, unit, cause)` | Needs (hunger, thirst), Trade (sold, handed over), Events (escaped), Finds (turned away), Relations (a child nobody waits for), Retirement (contact cut) | `Gone` at once. For somebody still `Unmet` no `UnitLeft` is told, as they never were one of us |
| `GiveXp(change, unit, skill, xp, source, up to a level)`, which gives what counted; `WeeksUntil(skill, level, XP a week)` | Work, Training, Quests, Items, Events, Trade (loans) | part 10 |
| `Wound(change, unit, injury)` | Quests | one injury |
| `Heal(change, injury, by whom or none)` | Work (Infirmary: the Doctor), Items | whole, or some stars less. `Healed` says by whom |
| `SetCarried(change, unit, now, next)` | Needs | |
| `SetLeaving(change, unit, way)` | Retirement | as `Dismiss` does |
| `Return(change, unit)` | Retirement | `Retired` becomes `Merc` again: `BackSince` is the coming week, `WeeksAway` grows, `LeftIn` and `LeftBy` are empty again; tells `UnitJoined` from *retirement* |
| `LeaversGo(change)` | Week | part 8 |
| `Forget(change, units)` | Records, once a year | their rows go; refused for anybody here, retired or `Unmet` |
| `RaiseStar`, `LowerStar`, `AddSkill`, `ForgetSkill`, `MoveAttribute`, `DealAttack` | Items | the owner of the items decides who may |
| `DealName(dice, race, gender, lists, family)` | Factions (envoys, leaders: `lists` empty, so any of their people's, by size), Relations (kin: the family's list and name) | from the same used names |

**Effects** of the shared language: `Wound`, `GiveXp`. (What items do is Items' own language, on the calls above.) The calls are there; each becomes a word of content with the first module whose content says it (Items 3.10, Events) *(Claude's)*.

**Conditions:** `StandingIs` (merc, thrall, captive); `HasSkill`; `IsNoFighter`; `HasTrait` (body, personality, mood, mark); `HasBody` (the body type, a field and no trait); `HasBackground` (the real one, never what it is shown as); `HasDisposition`; `IsOfPeople` (race); `HasStars` (a skill of so many stars); `HasMasteredSkill` (at its star's cap); `IsHurt`; `JustLevelledUp`; `LevelAtLeast`; `IsNew` (here under 4 weeks); `HereForWeeks` (`WeeksWithUs`); `OnlyOneOfTheirPeople`; `PeopleHere` (how many of a standing, a people, a skill or from a level up live here). *(Readings of v5 `events/list/when.ts`.)*

## 5. Facts

**Tells:** `UnitJoined` (standing, from where: the start, hired, captured, born here, **retirement** ...), `UnitLeft` (cause: dismissed, let go, sold, escaped, hunger, **retired**, contact cut ...), `StandingChanged` (from, to), `LeavingSet`, `LeavingTakenBack`, `XpGained` (skill, how much, from what), `SkillLevelRose`, `LevelRose`, `SkillAdded`, `SkillForgotten`, `StarChanged`, `Wounded`, `LaidUp`, `Healed` (by a bed or an item), `AttributeMoved`, `AttackDealt`, `TraitChanged`. **What only a screen would hear is no fact** *(Claude's)*: a new name, archetype, body, text or sound is in the state, and the screens are worked out from it.

**Hears:** Asks `Answered` for the kinds it registered: the recruit's card, the attack's names, the thrall's words, the look, the poses, the splash, the sheet, the voice. What was answered goes at once where the player's own words go, and the request goes *(Claude's)*. Somebody who joins or is gone has no open request any more.

**Retiring and coming back are the same two facts as any leaving and joining,** so whoever clears a seat or gives a bed does it right without knowing of retirement. Only four look at the cause: Relations and Epithets keep their rows, Needs keeps the own comforts and sets the first Morale, Records writes another memory *(Claude's)*.

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Raised today by |
|---|---|---|---|
| `Attribute` | attribute as born, less injuries | none above | Relics (one, all five); the attack's passive (+1) |
| `BornAttribute` | the rolled number | none | race (±1), body and personality traits (±1, Very ±2). *These are bonuses somebody brings along (`GivesTo`): looked up only for whom a number is worked out, so they hold for whoever is not met yet or gone, and cost nothing for all the others* |
| `SkillLevel` | the lower of own level and `Carried` | never under 0 | Relics (one skill, all skills), then the shares of part 10 |
| `Hp` | part 10 | | Relics; class steps; battle items (Fight) |
| `Growth` | 100%: whether they learn at all | | Vacation (*times* 0). At 0 no XP of any kind is taken, and a full bar waits, also when Morale would carry the next level (4167) |

Traits also give bonuses to numbers above Units. They are plain bonus rows on the trait: `UnitWork` (Work), `Wage` and `TraitMood` (Needs), `QuestGold` (Quests), `Damage`, `Cooldown` and `Crit` (Fight).

## 7. Worked out

- `Here`: mercs, captives, thralls. `WeeksWithUs`: weeks since `Joined`, less `WeeksAway`; for whoever isn't here, up to `LeftIn`.
- `Level`: the highest skill level (D-1094 point 33). `Star`: the best skill's star.
- `StarCap`, `LevelNow` (lower of level and supported), `EffectiveSkill`, `AttributesNow` with reasons, `HpMax`.
- `AttackNow`; `FightSkill`; `FightLevel`: the order wherever fighters stand in a row. There is no Power (2414).
- `IsLaidUp`: three injuries. `WorstInjury`: highest star, then oldest. `Fee` of an injury.
- `LinesOf(unit, moment)` *(in `packages/content`, which holds the written ones)*: player's own, else the AI's, else the first archetype's written ones for skill, gender and moment.
- `SoundsOf(unit)`: for each of the three figures the player's, else the drawn look's, else the cast look's.
- `AttackSeenIn(unit)`: how the attack goes in the figures drawn for them alone; none while they wear those of their look.
- `Biography`: part 10, "The life story".
- `PairName`: name of the two archetypes in this order.
- `CanLearn`, `XpToNext`.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **`LeaversGo`:** those leaving go (`Leaving` rows, by number); who retires becomes `Retired`, everybody else `Gone` | the week's work, wages and food: they still count this week *(Claude's, from "at End week")* | no |

Everything else happens when a module above calls. HP is not kept: everybody starts a quest whole (v5 roster/index.ts, HP full at week start).

Making a person throws dice under their own purpose and number, so it is the same person whenever they are made (D-0723).

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Skills (21) | attribute, least star, combat, common or specific | `v5/src/engine/data/content.ts` `SKILL_ATTR`, `SKILL_MIN_STAR` |
| Races (9) | bonuses, weight, names, styles | `content.ts`, `P.roster.raceWeight`, `docs/design/human-races.md` |
| Traits | kind, opposite, bonuses, weight | `docs/design/mercs.md` "Traits" |
| Backgrounds (38) | the skills it suits, style hints. It gives +10% work in one building (below, "Where a trait helps"), nothing in a fight | `docs/design/backgrounds.md` (3381); v5's list is old |
| Body types | gender, key, name on the screen (`musclegut`: Beefy, `bear`: Burly) | `docs/design/body-types.md` |
| Archetypes (165) | who, gender, races, traits, clashes, disposition | `docs/design/archetypes-data.json` |
| Dispositions (31) | who, only when picked | the same file |
| Pair names | two archetypes in order, name for man or woman | `experiments/E-0743…/names.json` (26,952) |
| Archetype lines, each with its expression (3879) | moment, skill or style, gender, lines; the expressions in the same order | `experiments/E-0684…/final/`; `experiments/E-0754…/final/` |
| Looks (6,511) | race, gender, group, pictures, its own line ("… is an eager Slavic apprentice ranger who …"), background, body type, height, sounds of attack, work and leisure | cast tables E-0564 and E-0707; backgrounds `experiments/E-0710…/backgrounds/map.json`; sounds `experiments/E-0758…/sounds/people.json` |
| Who gets which look, a row a group (1,620) | for each look its archetypes, in a thrall's group its dispositions | `docs/design/look-likes/likes.jsonl` |
| How well each look suits each of them, 0 to 4 | a grade for each look of the group | `docs/design/look-likes/grades.jsonl` |
| Sounds a figure can have | lists for each field, other names, stand-ins; the category of each | `experiments/E-0758…/pose-sounds.json`, `list.json` |
| Voices (377: 165 archetypes, 31 dispositions, him and her where both exist) | clips by kind of noise | `docs/design/voices.md`; recorded so far 242 (1 January), assets `v6/voices/index.json`. One not recorded is silent |
| Names | 16 lists: men, women, family. The five made peoples' come from the accepted generator, run once; a list has one or more sources there, each with its share | `experiments/E-0418…/lists/` (4200; no longer v5's) |
| `UnitNumbers`, 1 row | all odds of part 10 "Making somebody"; new for 4 weeks | `content/units/numbers`, made by `tools/content/making.py` from `P.roster`, `P.tickets.curveQ`, `P.fight.modOdds` |
| Strengths of a lean (6) | word, chance: 100, 99, 95, 80, 75, 40% | `P.tickets.strength` |
| How common an orientation is (7) | word, weight (4077) | part 10, step 12 |
| Moves (29; v5's "abilities"), mods, passives, styles, elements | what each does in a fight, as a list of parts that Fight knows ([Fight.md](Fight.md) part 9) | `v5/src/engine/fight` data, `docs/design/combat.md` |
| Attack names: "Fearless Rank Breaker" | the move in this style (34,967), and a word before it for a personality trait, a mod or the passive of theirs (6,450); never a word that is in both; the player's own instead. Made by `tools/content/describing.py` | `data/pools/move-actions.json`, `move-modifiers.json`; the rule: v5 `engine/names/moves.ts` |
| Injuries | five kinds, attribute, four names each | `content.ts` `INJURY_KINDS` |
| Life stories, two for each archetype, background, gender, and merc or captive: 47,880 (3999) | job, story, last sentence | `experiments/E-0761…/final/<Background>.json` (`mw`, `mm`, `cw`, `cm`: merc or captive, woman or man) |
| What a captive says when revealed: 2,668 | disposition, main skill or style, gender | `experiments/E-0756…/lines.json`, expressions in `voices.json` |

**The content check** refuses *(Claude's)*: a look in no group or in two; a group where an archetype that people and gender can have, or a disposition, stands not exactly once; a look without background, body, height or sounds; a combination without two stories; a moment without a line for a voice and gender; a pair of archetypes without a name; words that belong to nobody. *(Stands since 1 January: `LookRules`, `VoiceRules`, and `PeopleWordsCheck` for the big words.)* **No code counts looks, voices, archetypes or dispositions:** a group has 2 to 9 looks today, and any number is right.

**The lines and expressions of Protector, Snitch, Still in charge and Enduring** are written (2026-12-31, `thrall-protector`, `thrall-snitch`, `thrall-still-in-charge`, `thrall-enduring`); only their voices are missing (B37).

**Trait shifts** (points of an attribute; mercs.md "Traits"):

| | |
|---|---|
| Race | wolfkin DEX+ INT−; catfolk CHA+ CON−; elf INT+ STR−; dragonkin CON+ DEX−; orc STR+ CHA−; the four human peoples none |
| Body | Strong/Weak STR, Tough/Frail CON, Nimble/Clumsy DEX, Clever/Dim INT, Handsome or Beautiful/Ugly CHA: ±1, *Very* ±2 |
| Brave STR+ DEX− / Craven the reverse | Calm CON+ STR− / Wrathful the reverse |
| Humble CON+ CHA− / Proud | Patient CON+ DEX− / Reckless |
| Gregarious CHA+ INT− / Quiet | Kind CHA+ STR− / Cruel |
| Stubborn STR+ INT− / Fickle | Zealous CON+ INT− / Cynical |
| Honest CHA+ DEX− / Deceitful | Chaste INT+ DEX− / Lustful |

Without a shift: Temperate (wage −20%, squad's quest gold −5%) / Greedy (+20%, +5%); Diligent (home output +10%, Morale −1) / Lazy (−10%, +1). Moods in Morale points: Depressive −2, Pessimist −1, Optimist +1, Sanguine +2; the avatar +2 (`P.morale.traitMorale`). Tall: damage +5%, waits +5%. Short: damage −5% (its dodge does nothing, 108). Sharp-eyed: critical +5% (`P.fight.traits`). Scarred: looks only.

**Where a trait helps** (4090 to 4102): each background and each personality trait gives +10% to its owner's own work in one building with toggles; mercs and thralls alike; two that fit add up *(Claude's)*. A personality trait that raises an attribute stands where that attribute is used. Moods, marks, body, race, fighting style and orientation give none. It is a plain `UnitWork` row on the trait, as Diligent's and a relic's building bonus are. The reasons in words: `experiments/E-0772-every-trait-a-small-bonus-in-one-building-with-toggles/traits.py`.

| Building (first name) | Skill | Personality | Background |
|---|---|---|---|
| Reading Room | Lore | Quiet | Scholar |
| Arena | Melee | Brave | Fighter |
| Parlor | Roguery | Lustful | Assassin, Courtier |
| Archery Range | Ranged |  | Outlaw |
| Exhibit Room | Mining | Greedy | Traveler |
| Garden | Nature | Patient | Shaman |
| Beast Pens | Animal Handling | Kind | Beast Handler |
| Guild Hall | Leadership | Gregarious | Noble |
| Weapon Room | Smithing |  | Knight |
| Dock | Crafting | Reckless | Sailor |
| Farm | Nature | Humble | Farmer |
| Pasture | Animal Handling | Lazy | Nomad |
| Hunter’s Hut | Survival |  | Hunter |
| Work Yard | Athletics | Zealous | Laborer |
| Quarry | Mining | Diligent | Freed Thrall |
| Woodshop | Crafting |  | Craftsman, Engineer |
| Sewing Room | Tailoring | Deceitful | Tailor, Attendant |
| Smithy | Smithing |  | Smith |
| Alchemy Lab | Alchemy | Fickle | Scientist, Witch |
| Herbalist | Doctor | Cynical | Healer |
| Cookhouse | Cooking | Calm | Cook |
| Brewhouse | Roguery | Temperate | Thief |
| Shrine | Spirit |  | Priest |
| Mage’s Study | Magic | Chaste | Wizard |
| Scribe’s Room | Lore |  | Apprentice, Official |
| Studio | Artistry | Proud | Entertainer, Artist |
| Torture Room | Intimidation | Cruel | Jailer |
| Whipping Yard | Melee | Wrathful | Mercenary |
| Guard Post | Ranged | Craven | Soldier |
| Obedience Classroom | Intimidation | Stubborn | Officer |
| Training Hall | any |  | Monk |
| Envoy’s Office | Negotiation | Honest | Merchant |

## 10. Rules and tests

**Level and star**

- **The star caps the level:** 2 a star + 10; 5★ has no cap (1596; `P.roster.starCap`). *3★: 16. 4½★: 19.*
- **Past the cap XP still comes, cut to** 0.1, 0.03, 0.01, 0.003, 0.001 for the first, second … level (1597; `pastCapXp`). *A 3★ skill at 16 is given 100: it gets 10.*
- **XP from level 1 to level L** = weeks(L) × 10 × (`mercWp`[L] − 1), rounded; weeks(L) = 1 + 0.2 (L − 1) below 11, from 11 on 3 + 0.1 (L − 11) (2734). *Level 6: 2 × 10 × 2.85 = 57. Level 11: 3 × 10 × 8 = 240. Level 20: 1,279. From 5 (39) to 6: 18.*
- **From 20 on each level costs three times the one before** (1319). *19 to 20 is 205; 20 to 21 is 615; 21 to 22 is 1,845.*
- **No XP while the level is above what Morale carries.** At exactly that level the bar fills once and waits (`xpBank` 1); the level comes when Morale does.
- **A skill not held takes no XP.**

**XP from work and quests**

- **A week of work:** bar of the skill's level ÷ `levelWeeks`[level]; **× 4 when the lower of star cap and supported level is two or more above it** (2479; `xpHeadroom`), counted again at each level gained. *3★ Cooking at 5, supported 9: 18 ÷ 15.64 = 1.151, × 4 = 4.60 a week.*
- **A quest** gives each skill used the same week's amount × (`P.quest.mult` of its difficulty ÷ easy's) × share walked, divided by the number of different skills used. Quests works out the share; none used: the fighting skill gets it.
- Lessons and items are never multiplied by 4.

**Skill and attribute**

- **Attribute as born** = rolled + race + traits. **Then injuries:** 1 a half star, never under 5.0; who is born under 5.0 stays there. **Then relic and passive** are added. *STR 12.0, arm injury 2★: 12 − 4 = 8.0. With a relic of +1.5: 9.5. STR 7.0 with the same: 5.0.*
- **Working level** = (lower of own and supported level + relic) × (1 + 0.05 × (attribute − 10) + 0.01 × (INT − 10)), the INT part only for skills that aren't combat (`skillAttr`, `intSkill`). *Cooking 6, relic +1.5, CON 12, INT 11: 7.5 × 1.11 = 8.325, so 8.33.*
- **HP** = 50 × (1 + 0.5 (L − 1)) × (1 + 0.01 (CON − 10) + relic's share), whole; L = lower of level and supported (`P.fight.wpHp`). *L 5, CON 12, relic 12%: 150 × 1.14 = 171.*

**The main skill** (1019)

- The highest star. Tied: the higher attribute as born. Still tied: dice.
- A fighting main skill is what they fight with. Any other fights **improvised:** by its attribute (STR and CON Melee, DEX Ranged, INT Magic, CHA Spirit), at a third less damage (3334), with an attack dealt at its star, without style.
- It is never forgotten, and the look shows it.
- A second combat skill gives its style as a trait and never fights. *Magic 3★ and Melee 2½★: fights with Magic, both styles listed.*

**Injuries** (1414, D-1112)

- Five kinds: arm STR, leg DEX, head INT, face CHA, chest CON; 1★ to 5★ in half stars.
- Each is new. The same kind can come twice; both count. *Two 1★ leg injuries: DEX −4.*
- **Three: laid up.** No job but a Patient bed, no quest, lesson or loan, and no fourth injury.
- Fee and worth by star (`injuryFee`): 20, 38, 74, 145, 280, 543, 1,051, 2,035, 3,939. *2★: 74.*
- Nobody dies in a fight.

**Making somebody,** in this order (v5 roster/index.ts `newMerc`; every number in `P.roster`)

1. **Leans** of the order: each holds at its chance: guaranteed 100, near sure 99, very likely 95, likely 80, probably 75, maybe 40%.
2. **Attributes:** a whole number by `attrOdds` (10 is 21.8%, 5 and 15 are 0.1%), then −0.5 to +0.4, kept in 5.0 to 15.0.
3. **Race** by weight (all equal); gender even. The setting `Shown` does not touch it: both sexes go on coming, and the player asks for one with the notices of the recruit building and the Captive Market (Finds' `SetWish`; 4030). *Claude's:* somebody found at a curio is of the sex the curio showed.
4. **How many skills with stars:** 2 to 7 at 5, 55, 37, 2.7, 0.29, 0.01%. Of them 0, 1 or 2 combat ones at 50, 35, 15%; at least one is not.
5. **Their stars:** 1½ to 5★, each half step 0.4 times as likely; a lean is a floor. A skill never gets less than its least star: 2★ Artistry, Leadership, Lore, Smithing, Roguery, Animal Handling, Doctor, Magic, Spirit; 3★ Alchemy; others 1½★. *How a skill finds its stars, as in v5:* a lean's skill gets its own throw. For the others the stars are thrown first: the first skill is any that isn't for fighting; a further one that needs 2★ or 3★ comes only while enough such stars were thrown; then the stars are handed out by chance, changed where a skill would get too few, and raised to its least where nobody can change. Combat skills come evenly, whatever they need. More leans than somebody can have skills: the highest stay.
6. **Nature and Athletics** at 1★ for everybody (D-1080: not Survival). All levels 1.
7. **Main skill.**
8. **Background:** fits their best skills (those within 1★ of the best, three at most; one fitting two counts four times); 10% fit none (1628). It follows the skills and changes none of them.
9. **Attack:** a move of the skill's class; how many mods by the star (`P.fight.modOdds`: *3★: 2, 3 or 4 at 55, 40, 5%*); at most one passive (+1 attribute) and one element. Magic has an element always. The style is thrown among all that race can have, one of the background's own first *(Claude's: also for Magic, whose element then is its style's, else any; so nobody's look depends on the AI)*. All passives together come as often as one mod; for Melee and Ranged each of the four elements does too, one at most. Natural weapons only wolfkin, catfolk, dragonkin; Beast form only humans, elves, orcs.
10. **Body traits:** 0, 1, 2 or 3 at 70, 25, 4, 1% (2914), each another attribute; a looks one is *Very* in 25%. Tall and Short are not among them: step 14.
11. **Mark** 40%. **Personality** 1, 2, 3 at 25, 50, 25%, never both ends of a pair. **Mood** 30%.
12. **Orientation:** Straight 90, Bisexual 5, Gay 4, Asexual 1 (437), changed by the settings, for later people only (3847). **Seven steps** (4077): each share is multiplied by its step, then the four are weighed against each other, so they always make 100 together and none can pass it. In whole numbers: weight = share × 3, 30, 100, 300, 900, 3,000 or 30,000. What a step gives with the other three on Default, in a hundred people:

    | | Almost none (1/100) | Far fewer (1/10) | Fewer (1/3) | Default | More (× 3) | Lots (× 10) | Extreme (× 100) |
    |---|---|---|---|---|---|---|---|
    | Straight | 8.3 | 47.4 | 75 | 90 | 96.4 | 98.9 | 99.9 |
    | Bisexual | 0.1 | 0.5 | 1.7 | 5 | 13.6 | 34.5 | 84 |
    | Gay | 0.04 | 0.4 | 1.4 | 4 | 11.1 | 29.4 | 80.6 |
    | Asexual | 0.01 | 0.1 | 0.3 | 1 | 2.9 | 9.2 | 50.3 |

    *Test:* Gay on Lots, the rest Default: 12,000 of 40,800, so 29.4%. All four on the same step, whichever: as Default.
13. **Archetype:** one that has two of their traits; if none, one that has one. Never one that clashes or has the opposite of a trait of theirs. Traits are not rolled again (3817, 3830). *Proud and Zealous: "aesthete" can come. Humble and Zealous: it can't.*
14. **Look** (3980): below, "Which look". Body type, height and sounds come with it; the height gives Tall or Short.
15. **Voice** of the first archetype, for a captive or thrall of the disposition. **Life story:** one of the two, by dice.
16. **Name:** from lists, given and family name from the same one. A source of the list first, by its share; one that has run dry is passed over. Never one used in this game (D-1186). *Which list follows the look of step 14 (4200), so a Korean face has a Korean name:*

    | People | The look's heritage → its lists |
    |---|---|
    | Northern | Nordic → `nordic`; Slavic → `slavic` |
    | Western | European → `castle`; Roman → `romangreek` |
    | Eastern | Japanese, Chinese, Korean → each its own |
    | Southern | Mediterranean → `mediterranean`; Desert → `desert`, `persian`; Island, Tribal, Beach → `polynesian`; Indian → `persian`, `desert` *(Claude's)*. |

    - Two lists: one by dice, by how many given names each has.
    - All given names of the list used: the people's other lists, both names from there. All of those too: a used one, with another family name.
    - All family names used: the one dealt longest ago, never always the first.
    - Wolfkin men: two in three from the accepted names, the rest made ones, as the shares of the list say.

    *Test:* 1,100 people of one people and gender in one game: no given name twice. Every human look has a heritage of this table, every list named here exists.

**A child of two mercs** (3998, 4001; two of one sex too, 4257; [family.md](../family.md) "Who the child is"): **rolled at the birth into a ticket** (4032), made into a merc at the return. At the birth the same steps in the same order, but

- 2: each attribute is one or the other parent's own rolled number, by a coin (`Attributes`, before race, traits, injuries and relics, so nothing counts twice).
- 3: the people by a coin between the two; gender even, or the only one the player shows; **two men always a son, two women always a daughter, whatever is shown** (4270).
- 4, 5: every skill with a star of both parents is a lean of 50% at that parent's star; one that both have gets two throws, the higher star first. If more came through than step 4 threw, they all stay (7 at most, the highest); if fewer, the rest is thrown as for anybody.
- 8: always a background that fits; never the 10% that fit none.
- 10, 11: every body trait, mark, personality and mood of both parents is a lean of 50%; of two opposites a coin takes one; never more than step 10 and 11 allow. What is still open is thrown as for anybody. *(Claude's)* Not Scarred: nobody is born with it. Orientation is thrown as for anybody.
- 16: a given name of the child's own people and gender, never one used in this game, from the `NameList` of the parent whose people it has (3); the family name of one of the two parents, by a coin. The player may change it for a child of the avatar (Relations' `NameChild`).
- Level 1, whatever the parents are.
- **The rest is rolled at the return** (4033): Relations hands the ticket to `Make` just before `ReturnDue`: gender, people, attributes, skills, traits and name stand on it at 100%, and steps 4 to 15 only fill what it leaves open, as for anybody. No throw of step 4 to 11 can take away or lower what is on the ticket. **Look** *(Claude's)*: one nobody in the company has, for a human of the heritage of its name if one is free: the table's for their first archetype if it is free, else the free one of the group with the best grade for it, tied the first; none is free: the table's, as for anybody. Now also the AI is asked for their card.
- **Their life story** *(Claude's)*: one of a merc's two, **without its last sentence,** which says why a stranger looks for a company. They lived those twenty years for real, so a former trade is right; `From` says "born here, child of Ann and Bob". So no story has to be written for them.
- **While they are away there is no unit,** only the ticket in Relations' `Children` and their person in the family tree: no bed, needs, wage, manpower, moods, no place in any list or count. `UnitJoined` begins all of it, as for anybody.

> *Example:* father Melee 4★, Cooking 2★; mother Cooking 3★, Lore 2½★. Cooking 3★ at 50%; if not, Cooking 2★ at 50%; Melee 4★ and Lore 2½★ at 50% each.
> *Test:* 10,000 children of these two: Melee of 4★ or better in at least half, Cooking of 2★ or better in at least 75%, every attribute with its race and traits taken off equal to one of the two.

> *Test:* born in week 100 and home in week 200: from 100 to 199 Units has no row for them, no bed is taken, no good is used, the paper's lists don't know them; from 200 on `Joined` is 200, so they are new here and not "here for 100 weeks".

**Which look** (3980; [unit-art.md](../unit-art.md) section 2)

- **The group** is people, gender and main skill, for a fighter the fighting style. Mercs have their groups, captives and thralls theirs.
- **Inside it** the look that [likes.jsonl](../look-likes/likes.jsonl) names for the first archetype; for a captive or thrall, for the disposition the archetype gives. *A shy elf bowwoman gets another picture than a boastful one.*
- **A background that was asked for** (a faction, a request): the look with that background and the best grade ([grades.jsonl](../look-likes/grades.jsonl)). No look of the group has it: the table's *(Claude's)*.
- **Whoever has a look keeps it,** when their archetype, disposition or standing changes and when the table changes (D-0911, 1202, 3802). So a save holds the look's key, never its place in a list, and a look once released is never taken out *(Claude's)*.
- Archetypes the AI picked before anybody saw the person bring their look and voice (1202; Asks).
- Two people may have the same one. Only a child gets one nobody has.
- **Tall** is the top fifth, **Short** the bottom fifth of the heights of all looks of that people and gender (D-1212). The tool works the two borders out and writes them into the content *(Claude's)*. *Orc men today: 175 to 200 cm, Short up to 183, Tall from 194.* `SetHeight` stays within the lowest and highest.

> *Test:* add a tenth look to a group: nobody in a saved game changes; a new recruit can get it.

**The life story** (3956, 3959, 3960, 3999; [prompts.md](../prompts.md) 4d)

- The life story (`StoryOf`, in `packages/content`) = the look's own line, the story, the last sentence. The player's or the AI's text takes the place of the whole.
- **Which story:** archetype (the first, never the disposition), background, gender, merc or captive as they were made. One of two, by dice. It stays when standing or archetype changes.
- **Its job is what the background is shown as.** *Soldier: city guard.*
- **The last sentence:** a merc's says why they look for a new company. A captive's says how they were caught: shown only if somebody else caught them (`From`: Captive Market, faction, Prestige, request), not after a quest or an event.

> *Test:* a captive aesthete, Soldier, her, first story, from the Captive Market: "She guarded a line of old royal tombs, …" and "Tomb raiders came in numbers, and took her along …". The same from a quest: without the second sentence. Shown as "Soldier: tomb guard".

**The avatar's flavor** (3996; [new-company.md](../new-company.md))

- **Before Begin the player may change, free and also after a roll:** name, title, background and what it is shown as, orientation, body type, look, archetype with its voice, life story, a few words on who they are, way of speaking. `Rewrite` changes only that field.
- **It never moves** an attribute, skill, star, trait with an effect, the attack or the points.
- **What a background does change,** as for anybody: which story and job are dealt (unless the player wrote their own), which events and epithets can fit, and liking between two people of one background (Relations). *Nothing of it is a number of theirs.*
- **Orientation** changes nothing either: the avatar has no romance but the player's own, and there only the merc's orientation counts (Relations). It is what the card and the AI say.
- **Body type** is the build that is drawn, not Strong or Frail, which cost points. The looks of that build are offered; if the group has none, only the word changes, as with `SetBody` *(Claude's)*.
- **Another look brings its body type and sounds, never its height:** that stays as it was dealt, with Tall or Short *(Claude's)*. Another voice or background leaves the look as it is.
- **Not here:** race and gender after a roll (race has a small plus and minus: roll again with a wish), and height, since Tall and Short change the fight. The Character screen has the height for everybody *(Claude's)*.
- **After Begin** the Character screen is what it is for all; background itself and orientation are fixed then *(Claude's: 3996 speaks of the creation)*.

> *Test:* roll an avatar, change every field above: attributes, skills, stars, attack, HP and damage are what they were.

**Sounds of the figures** (3920, 3934, 3940, 3947, 3977; [sound.md](../sound.md) "Made while the game runs")

- A drawn look's sounds go live with its figures (`KeepLook`) and go with them (`DropLook`).
- **The player's picks** stay when the same poses are drawn again. They go for a figure that has a new sound, the moment its picture is kept: all three once the AI wrote new poses, one where the player wrote that pose.
- **A pose the player wrote is read when it is drawn** (3925, 3927; *that it needs no button of its own: Claude's*): `AskSheet` says which poses nobody has read, and the server reads them on its way: what is in the picture, and the sound where it is attack, work or free time.
- **A name from the AI that is on no list** is turned into a listed one by code, never asked again; what is missing takes the stand-in (attack) or silence, for a rewritten pose what was there.

> *Test:* the 21 answers of `experiments/E-0758…/pose-sounds-cases.json`: each comes out as its `stored`.
> *Test:* work picked by the player, then the same poses drawn anew and kept: their pick. New poses kept: the new sound.

**Standing**

- **A captive becomes a thrall:** the first archetype's disposition; Perfectly trained and Seasoned only when the player picks them (3817, 4044). *An aesthete becomes Dramatic.*
- Changing standing keeps name, look, attributes, skills, stars, XP, traits, fighting style, attack and injuries.
- **A captive says one line when revealed,** nothing else (3847): by the disposition they would get as a thrall, main skill or fighting style and gender (3899, 3902), `experiments/E-0756…/lines.json`, its expression in `voices.json` beside it. *A Defiant cook, her: that one line, on the reveal and on Who stays.*
- **The avatar** draws no wage, has +2 Morale, is never dismissed and never leaves (904, 911).
- **Leaving:** at End week. Until then bed or cell, job and relic stay theirs (2197). Nothing is paid.
- **Retired** (4156 to 4233): out of `Here`, everything kept. *Test:* a level 12 orc with an arm wound, a given name, a drawn look and two epithets retires in week 50 and is called back in week 90: every field of `Unit`, `Skill`, `Injury`, `Attack`, `Words`, `Drawn`, `Sounds` is as it was but `BackSince` 91 and `WeeksAway` 40; `Joined` is the old week, so they are not new.
- **Gone.** *Test:* dismissed in week 60: from 61 on no list, count or whom finds them; the memory of a friend of week 30 still shows name and face; their page shows life story and attack, without a button; the save has no `Sounds` and no wounds of theirs. *Test:* a recruit tired of waiting: the report of that week still names them, in any later year.
- **A long game stays small.** *Test:* the full fort after forty years: 2,000 gone, 100 retired; the save grows by no more than the full fort allows (v6-build.md section 11), and **a week, a click and a drag take as long as in the same fort without them** (4239). *(Numbers: Claude's.)*

**Looks**

- The cast is only added to (3802): a new look never changes who has an old one.
- A drawn look, with its sounds, waits beside the old one until the player keeps it; the sheet is drawn only from a kept splash ([live-pictures.md](../live-pictures.md)).
- Fan words get ordinary names on the screen, by the text table; the AI may get them (3745).

## 11. Changed from v5

- No lists of mercs, thralls and pens: one table and a `Standing`. Nobody is deleted when they leave (v5 did).
- Shares are added together, then applied; v5 multiplies them one by one. *HP above: v5 171.36, v6 171.0. The skill: v5 8.3325, v6 8.325.*
- Improvised costs a third, not half. Three body traits are possible. 38 other backgrounds, 165 archetypes, 31 dispositions.
- The order of the two archetypes matters.
- Dismissing waits for End week.
- No Power. No star for gold (D-0632 switched it off).
- The AI may choose background, archetypes and attack only of somebody nobody has seen yet, out of what the game dealt; a late answer changes nothing (Asks).
- Hidden recruits stand in the same table, not in a second one.
- Which look somebody gets: a table by archetype and disposition, not a share of the group (3980).
- Body type is a word, no trait, and comes with the look.
- Written life stories by archetype and background in place of the template of race, background and place.
- A person's sounds can be changed; children of two mercs.

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None. *(Settled: men or women switched off in the pictures change nothing about who comes; that is what the notices are for, 4030.)*

*(Settled: body and height come from the look (D-1212, 3938). Which look: by archetype and disposition (3980), no longer by background.)*
