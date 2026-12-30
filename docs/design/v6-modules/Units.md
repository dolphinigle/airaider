# Units

Uses: Core, Calendar, Asks. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

Who somebody is: name, standing, attributes, skills, traits, wounds, attack, archetypes, look and voice; and how a new person is made.

A mercenary, a captive and a thrall are **one kind** with a `Standing`. Their job, Morale, Obedience, relic and love stand in other modules, by the unit's id.

## 2. Owns

**Table `Unit`,** one row for everybody in the fort, and for everybody made but not yet met.

| Field | What | Why kept |
|---|---|---|
| `Standing` | `Unmet`, `Merc`, `Captive`, `Thrall` | `Unmet`: made already, waiting unopened in Finds; no list shows them *(Claude's)* |
| `Avatar` | yes or no | the player's own merc |
| `Name`, `FamilyName` | text | rolled; the player can change it. The family name ties kin |
| `Title` | text | the avatar's, or the player's |
| `Race`, `Gender` | keys | rolled |
| `Attributes` | five numbers in hundredths, 500 to 1,500 | rolled once; a trade item moves them |
| `MainSkill` | key | chosen once, never changes (1019) |
| `Traits` | keys, in order | rolled. Background, personality, body, mark, mood, orientation, each a row of one content table |
| `Archetypes` | one or two keys, in order | rolled or picked. The first is dominant (3793) |
| `Disposition` | key, thralls only | from the first archetype; the player can change it |
| `BodyType`, `Height` | key, centimetres | see part 13 |
| `Look` | key of a look in the cast, or number of a drawn one | kept for good (D-0911) |
| `Voice` | key of a voice set, or number of a made one | |
| `Joined` | week | |
| `LevelRoseIn` | the week their level last rose | events ask for it (`JustLevelledUp`) |
| `From` | a `Line`: where they come from | 2685 |

**Table `Skill`,** by unit and skill: `Star` (in half stars, 2 to 10), `Level` (whole), `Xp` (hundredths, towards the next level).

**Table `Injury`:** unit, kind (arm, leg, head, face, chest), star in half stars, which of its four names, the week. Its number gives the age.

**Table `Attack`,** by unit: skill, star it was dealt at, style, element, move, mods, passive, weapon's name, attack's name, improvised or not. One a person, dealt when they are made, a captive's too, as in v5 (3902).

**Table `Words`,** by unit: biography, a few words on who they are, way of speaking, own instructions for pictures, the 17 look lines and four faces, 14 poses, three colours, and the lines for each moment. Each entry carries **who wrote it:** `Written` (ours), `AI`, `Player`. *The player's own are never overwritten.*

**Table `Supported`,** by unit: `Now`, the level their Morale or Terror carries, and `Next`, the one it will carry after this week. Needs, which stands above, writes both through `SetSupported`; Units only reads them for skills, HP and XP. No row, no limit: captives have none.

**Table `Leaving`:** unit, way (dismissed, let go). Taken back until End week.

**Part `Names`:** every name used in this game. It holds those who left, kin, envoys and leaders too, so none ever returns (D-1186).

**Part `PeopleSettings`:** the five steps of each orientation (None, Fewer, Default, More, Lots). It is in the state and not in the profile, because it changes what is rolled.

Not here: Morale, wage, hunger (Needs); job, bed, away (Work); relic (Relics); Obedience (Captives); friends and love (Relations); epithets (Epithets); the card of somebody who left (Records).

## 3. Commands

All are free. All but `Dismiss` and `LetGo` happen at once.

| Command | Refused when | Taking back |
|---|---|---|
| `Dismiss` a merc or thrall | it is the avatar (904); already leaving. Trade forbids it while they are lent out | until End week (2197) |
| `LetGo` a captive | not a captive; already leaving; on the run. Trade forbids it while they are set aside for a buyer | until End week |
| `Stay` | not leaving | |
| `Rename` | empty; over 24 letters | rename again |
| `SetTitle` | not the avatar (914); over its length | set again |
| `SetBody`, `SetHeight`, `SetBackgroundShown` | captive; over its length | set again |
| `SetArchetypes` | captive; none or more than two; the same twice; clashes with the other | set again |
| `SetDisposition` | not a thrall | set again |
| `SetWords` | captive; over its length | set again; clear gives the written ones back |
| `SetVoice` | captive | set again |
| `SetSounds` (attack, work, beside, leisure, loudness; 3939, 3947) | captive; a name not in its list ([sound.md](../sound.md) "The finished lists") | set again; clear gives the written ones back |
| `KeepLook`, `DropLook` | no drawn look waits | no: the old picture stays only if it was the cast's |
| `AskLook`, `AskPose`, `AskSplash`, `AskSheet`, `AskVoice` | captive; one is already running for them; `AskSheet`: no kept splash. *Credit and connection are the session's to check* | `Drop` in Asks |
| `SetOrientations` | | set again |

- Lengths: biography 1,200, instructions 1,200, a look line 600, splash pose 1,200, way of speaking 200, background and shown-as 40, weapon or attack name 32, a line 200, four lines a moment (D-1216; concept-art.md "Character").
- Moments with lines: eight for a merc, six for a thrall.
- A captive is not on the Character screen, so none of the above can be changed on them *(Claude's; v5 allows it)*. They are never drawn again (1055).
- New archetypes bring their own lines and voice; the player's own lines stay (3412).
- `SetHeight` scales the sprite and can give or take Tall and Short.
- An edit never changes attributes, skills or stars.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `Make(change, order, dice)` | Finds, NewGame, Relations (a child) | a new person, `Unmet`, from an order: standing, star promises, leans, race, gender, family; or "a child of these two" (Relations; part 10) |
| `MakeFrom(change, list)` | NewGame | one built from points |
| `Join(change, unit, standing)` | Finds, NewGame, Relations (a child who comes home) | met and taken in |
| `ChangeStanding(change, unit, standing)` | Captives | captive to thrall or merc, thrall to captive |
| `Leave(change, unit, cause)` | Needs (hunger, thirst), Trade (sold, handed over), Events (escaped), Finds (turned away), Relations (a child nobody waits for) | gone at once. For somebody still `Unmet` the row just goes: no `UnitLeft`, as they never were one of us |
| `GiveXp(change, unit, skill, xp, source)` | Work, Training, Quests, Items, Events, Trade (loans) | part 10 |
| `Wound(change, unit, injury)` | Quests | one injury |
| `Heal(change, injury)` | Work (Infirmary), Items | whole, or some stars less |
| `SetSupported(change, unit, now, next)` | Needs | |
| `LeaversGo(change)`, `TakeOverDrawn(change)` | Week | part 8 |
| `RaiseStar`, `LowerStar`, `AddSkill`, `ForgetSkill`, `MoveAttribute`, `DealAttack` | Items | the owner of the items decides who may |
| `AddTrait`, `DropTrait` | `SetHeight` here (Tall, Short); no module above today | takes the opposite away first |
| `DealName(change, race, gender, family)` | Factions (envoys, leaders), Relations (kin) | from the same used list |

**Effects** it adds to the shared language: `Wound`, `Heal`, `GiveXp`, `RaiseStar`, `LowerStar`, `AddSkill`, `ForgetSkill`, `MoveAttribute`, `DealAttack`.

**Conditions:** `StandingIs` (merc, thrall, captive); `HasSkill` (which or any, star, level, how many of them); `HasTrait` (body, personality, mood, mark); `HasBackground`; `HasDisposition`; `IsOfPeople` (race); `HasStars` (a skill of so many stars); `HasMasteredSkill` (at its star's cap); `IsHurt`; `JustLevelledUp`; `LevelAtLeast`; `IsNew` (here under 4 weeks); `HereForWeeks`; `OnlyOneOfTheirPeople`; `PeopleHere` (how many of a standing or a people live here). *(Readings of v5 `events/list/when.ts`.)*

## 5. Facts

**Tells:** `UnitJoined` (standing, from where; "the start" for the first three), `UnitLeft` (cause), `StandingChanged` (from, to), `LeavingSet`, `LeavingTakenBack`, `XpGained` (skill, how much, from what), `SkillLevelRose`, `LevelRose`, `SkillAdded`, `SkillForgotten`, `StarChanged`, `Wounded`, `LaidUp`, `Healed`, `AttackDealt`, `TraitChanged`, `ArchetypesChanged`, `LookChanged`, `Renamed`.

**Hears:** Asks `Answered` for the kinds it registered: the recruit's card, the attack's names, the thrall's words, the look, the splash, the sheet, the voice.

`UnitLeft` carries name, star, race, gender, joined week and cause, because the row is gone when others hear it. Records makes the card from it.

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Raised today by |
|---|---|---|---|
| `Attribute` | attribute as born, less injuries | none above | Relics (one, all five); the attack's passive (+1) |
| `BornAttribute` | the rolled number | none | race (±1), body and personality traits (±1, Very ±2) |
| `SkillLevel` | the lower of own level and `Supported` | never under 0 | Relics (one skill, all skills), then the shares of part 10 |
| `Hp` | part 10 | | Relics; class steps; battle items (Fight) |
| `SkillXp` | the XP a week of work or a quest gives | | nobody; the ×4 of part 10 is a rule of its own |

Traits also give bonuses to numbers above Units. They are plain bonus rows on the trait: `UnitWork` (Work), `Wage` and `TraitMood` (Needs), `QuestGold` (Quests), `Damage`, `Cooldown` and `Crit` (Fight).

## 7. Worked out

- `Level`: the highest skill level (D-1094 point 33). `Star`: the best skill's star.
- `StarCap`, `LevelNow` (lower of level and supported), `EffectiveSkill`, `AttributesNow` with reasons, `HpMax`.
- `AttackNow`; `FightSkill`; `FightLevel`: the order wherever fighters stand in a row. There is no Power (2414).
- `IsLaidUp`: three injuries. `WorstInjury`: highest star, then oldest. `Fee` of an injury.
- `LinesFor(unit, moment)`: player's own, else the AI's, else the first archetype's written ones for skill, gender and moment.
- `PairName`: name of the two archetypes in this order.
- `CanLearn`, `XpToNext`.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **`LeaversGo`:** those leaving go (`Leaving` rows, by number) | the week's work, wages and food: they still count this week *(Claude's, from "at End week")* | no |
| **`TakeOverDrawn`:** what was drawn and made lands | | no |

Everything else happens when a module above calls. HP is not kept: everybody starts a quest whole (v5 roster/index.ts, HP full at week start).

Making a person throws dice under their own purpose and number, so it is the same person whenever they are made (D-0723).

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Skills (21) | attribute, least star, combat, common or specific | `v5/src/engine/data/content.ts` `SKILL_ATTR`, `SKILL_MIN_STAR` |
| Races (9) | bonuses, weight, names, styles | `content.ts`, `P.roster.raceWeight`, `docs/design/human-races.md` |
| Traits | kind, opposite, bonuses, weight | `docs/design/mercs.md` "Traits" |
| Backgrounds (38) | the skills it suits, style hints | `docs/design/backgrounds.md` (3381); v5's list is old |
| Archetypes (165) | who, gender, races, traits, clashes, disposition | `docs/design/archetypes-data.json` |
| Dispositions (34) | who, only when picked | the same file |
| Pair names | two archetypes in order, name for man or woman | `experiments/E-0743…/names.json` (26,952) |
| Archetype lines, each with its expression (3879) | moment, skill or style, gender, lines; the expressions in the same order | `experiments/E-0684…/final/`; `experiments/E-0754…/final/` |
| Looks (6,222) | race, gender, group, pictures, background, body type, height, who gets it | cast tables E-0564 and E-0707; backgrounds `experiments/E-0710…/backgrounds/map.json`; who gets it `docs/design/look-likes/likes.jsonl` |
| Voices (383) | clips by kind of noise | `docs/design/voices.md`, E-0751 |
| Names | by people, given and family; five made races by parts | `v5/src/engine/data/names/` |
| Moves, mods, passives, styles, elements | what each does in a fight | `v5/src/engine/fight` data, `docs/design/combat.md` |
| Attack names | parts | `data/pools/move-modifiers.json`, `move-actions.json` |
| Injuries | five kinds, attribute, four names each | `content.ts` `INJURY_KINDS` |
| Biographies without AI (3959): the look's own line, then a story for each archetype, background, gender, and merc or captive. The story brings its style, the exact job, which becomes the background as shown ("Soldier: city guard", 3956). A merc's ends with why they look for a new company; a captive's has a separate captured line, shown by the `From` of the find | **written, all 47,880;** the content check refuses a combination without a story | E-0761 `final/<Background>.json`, FT-172 |
| Lines of the 13 new archetypes and five dispositions | **missing** in part | B37 |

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
3. **Race** by weight (all equal); gender even.
4. **How many skills with stars:** 2 to 7 at 5, 55, 37, 2.7, 0.29, 0.01%. Of them 0, 1 or 2 combat ones at 50, 35, 15%; at least one is not.
5. **Their stars:** 1½ to 5★, each half step 0.4 times as likely; a lean is a floor. A skill never gets less than its least star: 2★ Artistry, Leadership, Lore, Smithing, Roguery, Animal Handling, Doctor, Magic, Spirit; 3★ Alchemy; others 1½★.
6. **Nature and Athletics** at 1★ for everybody (D-1080: not Survival). All levels 1.
7. **Main skill.**
8. **Background:** fits their best skills (those within 1★ of the best, three at most; one fitting two counts four times); 10% fit none (1628).
9. **Attack:** a move of the skill's class; how many mods by the star (`P.fight.modOdds`: *3★: 2, 3 or 4 at 55, 40, 5%*); at most one passive (+1 attribute) and one element. Magic has an element always. The style fits race and background: Natural weapons only wolfkin, catfolk, dragonkin; Beast form only humans, elves, orcs.
10. **Body traits:** 0, 1, 2 or 3 at 70, 25, 4, 1% (2914), each another attribute; a looks one is *Very* in 25%.
11. **Mark** 40%. **Personality** 1, 2, 3 at 25, 50, 25%, never both ends of a pair. **Mood** 30%.
12. **Orientation:** Straight 90, Bisexual 5, Gay 4, Asexual 1 (437), changed by the settings, for later people only (3847).
13. **Archetype:** one that has two of their traits; if none, one that has one. Never one that clashes or has the opposite of a trait of theirs. Traits are not rolled again (3817, 3830). *Proud and Zealous: "aesthete" can come. Humble and Zealous: it can't.*
14. **Look** by the main skill or fighting style, race and gender; inside that group the picture the table gives the first archetype, for a captive or thrall the disposition ([likes.jsonl](../look-likes/likes.jsonl); rules: [unit-art.md](../unit-art.md) section 2). Then body, height, voice. *A shy elf bowwoman gets another picture than a boastful one.*
15. **Name:** human peoples from lists, given and family of one strand; the other five made from parts. Never one used in this game (D-1186).

**A child of two mercs** (3998, 4001; [family.md](../family.md) "Who the child is"): the same steps in the same order, but

- 2: each attribute is the father's or the mother's own rolled number, by a coin (`Attributes`, before race, traits, injuries and relics, so nothing counts twice).
- 3: the people by a coin between the two; gender even, or the only one the player shows.
- 4, 5: every skill with a star of both parents is a lean of 50% at that parent's star; one that both have gets two throws, the higher star first. If more came through than step 4 threw, they all stay (7 at most, the highest); if fewer, the rest is thrown as for anybody.
- 8: always a background that fits; never the 10% that fit none.
- 10, 11: every body trait, mark, personality and mood of both parents is a lean of 50%; of two opposites a coin takes one; never more than step 10 and 11 allow. What is still open is thrown as for anybody. *(Claude's)* Not Scarred: nobody is born with it. Orientation is thrown as for anybody.
- 14: a look nobody in the company has. 15: the family name of the father or the mother, by a coin.
- Level 1, whatever the parents are.

> *Example:* father Melee 4★, Cooking 2★; mother Cooking 3★, Lore 2½★. Cooking 3★ at 50%; if not, Cooking 2★ at 50%; Melee 4★ and Lore 2½★ at 50% each.
> *Test:* 10,000 children of these two: Melee of 4★ or better in at least half, Cooking of 2★ or better in at least 75%, every attribute with its race and traits taken off equal to one of the two.

**Standing**

- **A captive becomes a thrall:** the first archetype's disposition; Perfectly trained, Gagged defiant, Gagged obedient and Seasoned only when the player picks them (3817). *An aesthete becomes Dramatic.*
- Changing standing keeps name, look, attributes, skills, stars, XP, traits, fighting style, attack and injuries.
- **A captive says one line when revealed,** nothing else (3847): by the disposition they would get as a thrall, main skill or fighting style and gender (3899, 3902), `experiments/E-0756…/lines.json`, its expression in `voices.json` beside it. *A Defiant cook, her: that one line, on the reveal and on Who stays.*
- **The avatar** draws no wage, has +2 Morale, is never dismissed and never leaves (904, 911).
- **Leaving:** at End week. Until then bed or cell, job and relic stay theirs (2197). Nothing is paid.

**Looks**

- The cast is only added to (3802): a new look never changes who has an old one.
- A drawn look waits beside the old one until the player keeps it; the sheet is drawn only from a kept splash ([live-pictures.md](../live-pictures.md)).
- Fan words get ordinary names on the screen, by the text table; the AI may get them (3745).

## 11. Changed from v5

- No lists of mercs, thralls and pens: one table and a `Standing`.
- Shares are added together, then applied; v5 multiplies them one by one. *HP above: v5 171.36, v6 171.0. The skill: v5 8.3325, v6 8.325.*
- Improvised costs a third, not half. Three body traits are possible. 38 other backgrounds, 165 archetypes, 34 dispositions.
- The order of the two archetypes matters.
- Dismissing waits for End week.
- No Power. No star for gold (D-0632 switched it off).
- The AI may choose background, archetypes and attack only of somebody nobody has seen yet, out of what the game dealt; a late answer changes nothing (Asks).
- Hidden recruits stand in the same table, not in a second one.

## 12. Doesn't fit yet

- **A person carries a chosen body and height, and the look shows one.** Dealt apart they contradict each other. *Smallest mend:* the look's row holds body, height and background; see part 13.

## 13. Questions for the designer

None. *(Settled: height is set for each look (D-1212), and everybody drawn has a background (3381). Claude's: the body comes from the look too, since the picture shows it. The background decides among the looks for the main skill: the one that fits their skills best; the 10% who fit none stay, 1628. Where a faction or a request asked for a background, that comes first and the look follows.)*
