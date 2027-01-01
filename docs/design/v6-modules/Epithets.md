# Epithets

*Built on 1 January 2027 (6.4).* Rare nicknames, each earned by one deed.

Uses: Core, Calendar, Asks, Units, Items, Finds, Fight, Captives, Quests, Trade. (What a relic does for its holder is asked with a condition of Relics, `RelicSuits`, in the content.)

**Sources:** [epithets.md](../epithets.md) (the core document: the 107, their deeds, the names); [v6-rules.md](../v6-rules.md); FT-149, FT-150, FT-162. **v5's code (`names/epithets.ts`) is no source here:** v6 replaces all of it (3371). "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It notes the deeds people do as they do them, and once a week, when the week ends, gives everybody the epithets they have earned, each with a name.

## 2. Owns

**Table `deeds`, by unit** (`Deeds`): only what can't be seen on the person afterwards.

| Field | What | Kept until |
|---|---|---|
| `Began` | the week they became a merc or thrall | for good |
| `BestStar` | the stars of their best skill then | for good |
| `Loans`, `Quests`, `ItemsOfChange` | how often | for good |
| `QuestsInARow`, `LastQuest` | weeks in a row on a quest, up to the last of them; a quest after a week without starts at 1 again | for good |
| `Healed` | wounds healed since their last quest | the end of their next quest |
| `FirstKill` | the week they first struck down a foe; no epithet's, but events ask for it | for good |
| `Done` | the epithets whose deed was done this week | the week's end, which empties it |

**Table `epithets`, by unit** (`OwnEpithets`): all of theirs, the oldest first (epithet, week, name), and the one the player picked.

**Table `first-epithets`, by epithet** (`FirstToEarn`): who was the first in this game, and when. Kept, since that person may leave: "once" stays used up, and the Guild Hall goes on counting it (FT-149).

**A name is kept as which of the written ones it is, never as its text** *(Claude's)*: `WrittenNickname` (merc or thrall, archetype or disposition, gender, list, craft, number), `NameInTheList` when all written ones are worn, `NicknameFromAi` with its text. So a corrected or translated name is right in every old game.

*(Claude's)* `Deeds` starts when somebody becomes a merc or thrall, for a child of ours the week they come home. Who goes from thrall to merc keeps everything. When somebody leaves, `Deeds` goes and their names are free again; **what they earned stays as long as Units keeps the person** (`UnitForgotten`), so their page, an old paper and a memory still say the name. **Who retires keeps all,** their name stays taken, they earn and count nothing until they are back, and the weeks away don't count for the twenty years *(Claude's)*.

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `ShowEpithet(unit, epithet)` | They haven't earned it | nothing | Pick another |
| `ShowNewestEpithet(unit)` | Nothing was picked | nothing | |

The AI's name comes in as every AI answer does (Asks), not as a command of this module.

## 4. Calls

| Call | Gives | Asked by |
|---|---|---|
| Step `EpithetsModule.Look` | | Week |
| `EpithetOf(unit)` | the one that shows, or nothing | Views, Events, Records |
| `EpithetsOf(unit)` | all of theirs, the oldest first | Views |
| `EpithetsEarned()` | how many different ones in this game | Prestige (Guild Hall, full at 10) |
| `FirstOf(epithet)` | who and when | Views (achievements), Records |
| `DeedsOf(unit)` | what is noted of them | Records |
| `EpithetWords.NameOf(reading, name)` (`packages/content`) | the name as it is read: "Slow Simmer" | every screen |

Conditions for everybody (Events, goals): `HasEpithet`, `HasEpithets`, `FirstKillJustNow`, `DidOften` (loans, quests, quests in a row, items of change), `ServedFor`, and all of part 9.

## 5. Facts

**Tells:** `EpithetEarned(unit, epithet, isFirst)`.

- First of its kind: Events puts its event into the queue, for a merc or a thrall as fits (3343), no reward (3322).
- Not the first: Records writes small news (3305). Only the kinds several can earn come to that.
- The `Profile` ticks the achievement, once for good, merc or thrall (3723).

**Hears:**

| Fact of | For |
|---|---|
| Quests `QuestEnded` with the whole walk: fights, checks, who left with which wounds and items | nearly all deeds; `Quests`, `QuestsInARow`, `Healed`, `FirstKill` |
| Captives `Converted` | Count to Ten, Already Friends |
| Trade `SideQuestDone`, of a loan | `Loans` |
| Items `ItemUsed` | `ItemsOfChange`: `UseOnSomebody.ChangesThem` says whether it changes who somebody is (learning and getting well don't) |
| Units `Healed` | `Healed` |
| Units `UnitJoined`, `StandingChanged`, `UnitLeft`, `UnitForgotten` | the rows |
| Asks `Answered` | the AI's name takes the written one's place |

## 6. Numbers others may raise

None. Epithets give no bonus; the Guild Hall reads the count.

## 7. Worked out

Which one shows, and how many different ones were earned. Nothing is kept beside the state: nobody asks often enough.

## 8. In the week

**One step, `Look`, near the end** ([Week.md](Week.md)), after learning, loans, leaving. Those who left this week earn nothing. **Dice:** yes, to pick one of the written names. So the forecast leaves it out.

1. For every epithet, and everybody who could still have it: is the deed done? (From `Done`, or from how they stand now.)
2. *(Claude's)* **Epithets that count epithets come last** (the Show-Off), and count what was earned in this same check.
3. *(Claude's)* Two people for one "once" epithet in the same week: the one who has been here longer; then the lower id.
4. Each gets a name (part 10), the fact is told, the AI asked, for the coming week.
5. `Done` is emptied, also for who did a "once" deed too late.

**When each is looked at.** An epithet that waits for a fact (Core's condition `Told`) is looked at the moment that fact is told, for each of the squad or for the teacher, and noted in `Done`. Only `QuestEnded` and `Converted` can be waited for; the content check says so. All others are looked at only here (3731), not when a level is reached.

## 9. Content

`tools/content/epithets.py` makes all of it. Deeds, titles and "what is also true" come from the tables of [epithets.md](../epithets.md); the conditions are written by hand in the script from those sentences.

**Table `epithets/epithets`, 107 rows** (Master of a skill is 21 of them, one a skill).

| Field | What |
|---|---|
| `Order` | of the list; also the order in which they are looked at |
| `Group` | the achievements' page (E-0736): Quests 16, Skills 28, Against their nature 18, Backgrounds 38, Life at the fort 7 (Already Friends came after that page) |
| `When` | conditions, said of A, who did it |
| `OnlyFor` | mercs or thralls; none: both |
| `IsForSeveral` | else once in a game |
| `NamedBy` | what its written names go by: nothing, what they do best, what they do best besides fighting (Frying Pan, the Brains), how they fight (One Good Arm), the skill with the most stars (Late Bloomer), the one furthest beyond its stars (Never Good at It), its own skill (Master) |
| `NamesOf` | the list the names are in, where several share one (Master) |
| `SumsUpWho` | twenty years: the AI isn't told the deed |

**Words:** `name` (the achievement's title), `deed` (what the player reads), `also-true` (for the AI).

**Written names,** E-0714: 570,000 texts, two for each case, 16 MB in `content/big/en/epithets/` with a file for each of the 165 archetypes and 31 dispositions. They are read from the disk when one is needed, never held open. The check finds every missing one.

- **Combat skills go by the way of fighting** (29 styles), all others by the skill. Whoever's best combat skill isn't the one of their attack gets the first style of that skill *(Claude's)*.
- *(Claude's)* The same text stands in two lists now and then. Two people who earn the same deed with the same craft meet it in fewer than 5 of 100 cases, two others in about 1 of 10,000: left so.

**The conditions.** About a quest (true from its end until the next board):

| Condition | Epithets |
|---|---|
| `StruckDownBoss` (HP it had, by poison, while down, fighting with) | Thunderclap, Frying Pan, Last Word, One Good Arm, Not the Face, Forgot the Bag, Patchwork, the Hard Way, the 38 backgrounds (with `HasBackground`, `QuestWasAgainst`) |
| `StruckDownAll` (the boss's fight, or all) | the Whole Army, Wouldn't Hurt a Fly |
| `StoodAtTheEnd` (of the boss's fight, HP at most, alone, before any foe fell) | By a Hair, Nowhere to Run, Started Badly, Could Have Run |
| `LeftHurt` (stars, place, how many) | One Good Arm, Not the Face, Patchwork |
| `HurtThereAgain` | Same Leg Again |
| `TriedChecks` (passed, skill, chance, prize, how many) | the Brains, Against the Odds, Lucky Boot, Butterfingers, the ten "a quiet person passed a Negotiation check" |
| `NoBattleItem` (at all, or against this boss's mods: frenzied, herculean, ironclad, undying) | Forgot the Bag, the Hard Way |
| `AllBeside` (what is true of everybody else) | Only Looked at the Monster, Could Have Run |

About the person: `SkillsAtLevel`, `SkillsWithStars`, `WentBeyondTalent`, `LearnedAll`, `OutdidTalent`, `CameWithAtMost`, `ServedFor`, `DidOften`, `HasEpithets`, and Relics' `RelicSuits` (Made for Them).

## 10. Rules and tests

**Earned means the person fits too.** Every condition holds trait or background and deed together. The background is the real one, one of 38, never what it is shown as; the avatar's is the one picked before Begin (3996), so it decides which of the 38 they can earn.

> *Test:* a **Quiet** merc passes a Negotiation check on a Nightmare quest: `Done` holds the Big Speech at once, the name comes at the week's end. The same by a merc who isn't Quiet: nothing. The same on a Hard quest: nothing.

**A skill's natural cap** is 10 + 2 levels a star (mercs.md); a 5★ skill has none and counts once it is level 20.

> *Test, Never Good at It:* a 2★ skill: cap 14, so level **17**. At 16: nothing.
> *Test, Nothing Left to Learn:* skills 5★ level 20, 3★ level 16, 1★ level 12: earned. With the 3★ one at 15: not.
> *Test, the Wrong Talent:* 4★ Smithing at 20 while 5★ Melee is at 19: earned. Both reach 20 in one week: not.

**Weeks in a row.** *Test, Never Sat Down:* a Lazy merc goes on a quest in weeks 5 to 20: 16 weeks, earned at the end of week 20. With week 12 at home it starts again.

**Once.** *Test:* Ann earns the Whole Army in week 40 and leaves in week 50. Bob does the same deed in week 60: nothing, no name, no news.

**Several.** *Test:* Ann reaches Smithing 21 in week 90: name, event (she is the first). Bob does in week 120: name, small news, no event; the Guild Hall counts it once.

**Tests:** `Epithets.Tests`: each of the 107 is earned by its deed, and not by a little less (`ByTheirQuestsTests`, `ByWhoTheyAreTests`); once and several, names, picking, retiring and coming back, the AI's name (`EarningTests`).

**The name** (3281, 3304, 3622)

- AI on: the AI writes it from the deed and the person; one of the two written ones stands there until it comes. *(Claude's: that is how every Ask works.)*
- AI off: one of the two written ones, by the dice.
- **The list is by first archetype, for a thrall by disposition,** as they are now (Units); it goes on for any new one, so a new archetype or disposition brings its names.
- **No two people in the company wear the same name.** One already worn is skipped. *(Claude's)* Both worn already: the title in the list is taken, which is nobody's written name; only twenty years takes a written one twice, as its title speaks of years.
- One to four plain words, said between the first and the last name: Ann "the Rental" Baker.
- A merc's and a thrall's names never come from each other's list.
- **Twenty years:** the name sums up who they are. It never speaks of age, time or long service, and the AI isn't told of the years (3281).
- An AI name that is worn already, or longer than four words, is not taken; the written one stays. *(Claude's)*

**Which name shows** (3304): the newest, until the player picks one. *(Claude's reading, from epithets.md)* A picked one stays when a new one is earned.

> *Test:* earned in week 10 and 30: shows week 30's. The player picks week 10's; a third comes in week 50: still week 10's. `ShowNewestEpithet`: week 50's.

**The Guild Hall:** 4 kinds earned in this game: 4 of 10 (2988). The bonus itself is Prestige's.

## 11. Changed from v5

All of it: 107 rare deeds in place of 43 simple ones; checked for everybody in one go; more than one a week; no eight weeks of waiting; the newest shows, not the first; thralls earn them on a list of their own; the names of the years never speak of years.

## 12. Doesn't fit yet

Nothing. **Achievements live outside the game** (`Profile`): the module only tells its fact, the session writes the Profile, and nothing comes back into a running game.

## 13. Questions for the designer

None. (The full count of the Guild Hall, 10, was set when there were 18 epithets; epithets.md says it is to be set again. v6-rules.md says 10 of the 107, so it stands.)
