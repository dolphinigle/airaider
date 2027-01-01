# Epithets

Rare nicknames, each earned by one deed.

Uses: Core, Calendar, Asks, Units, Work, Items, Relics, Training, Captives, Quests, Trade.

**Sources:** [epithets.md](../epithets.md) (the core document: the 107, their deeds, the names); [v6-rules.md](../v6-rules.md); FT-149, FT-150, FT-162. **v5's code (`names/epithets.ts`) is no source here:** v6 replaces all of it (3371). "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It notes the deeds people do as they do them, and once a week, when the week ends, gives everybody the epithets they have earned, each with a name.

## 2. Owns

**Table `Deeds`, by unit.** Only what can't be seen on the person afterwards.

| Field | What | Kept until |
|---|---|---|
| `Done` | the epithets whose deed of a moment happened this week | the week's check, which empties it |
| `Loans` | weeks out on loan | for good |
| `Quests` | quests they went on | for good |
| `QuestWeeksInARow` | weeks in a row on a quest | 0 after a week without |
| `ItemsOfChange` | items given to them that change who they are | for good |
| `BestStarOnArrival` | the stars of their best skill when they came | for good |
| `HealedWounds` | places of 5★ wounds healed since their last quest | the end of their next quest |
| `FirstKill` | the week they first struck down a foe; no epithet's, but events ask for it | for good |

**`Began`, by unit:** the week `Deeds` began.

**Table `Earned`, by unit:** a list of (epithet, week, name). **`Picked`:** the one the player chose, or nothing.

**Part `Kinds`:** epithet → the first person to earn it and the week, in this game. Kept, since that person may leave: "once" stays used up, and the Guild Hall goes on counting it (FT-149).

*(Claude's)* `Deeds` starts when somebody becomes a merc or thrall, for a child of ours the week they come home: `BestStarOnArrival` is what they come with, the twenty years count from then (`Began`). Who goes from thrall to merc keeps `Deeds` and `Earned`. When somebody leaves, `Deeds` goes and their names are free again; **`Earned` and `Picked` stay as long as Units keeps the person** (`UnitForgotten`), so their page, an old paper and a memory still say the name. **Who retires keeps all,** wears their name on, which stays taken, earns nothing and counts nothing until they are back, and the weeks away don't count for the twenty years *(Claude's)*.

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `ShowEpithet(unit, epithet)` | They haven't earned it | nothing | Pick another |
| `ShowNewestEpithet(unit)` | Nothing was picked | nothing | |

The AI's name comes in as every AI answer does (Asks), not as a command of this module.

## 4. Calls

| Call | Gives or does | Asked by |
|---|---|---|
| `Check(change)` | The weekly step | Week |
| `NameOf(unit)` | The epithet that shows, or nothing | Views, Events, Records |
| `All(unit)` | All of theirs, with name, deed and week | Views |
| `KindsEarned` | How many different ones in this game | Prestige (Guild Hall, full at 10) |
| `FirstOf(epithet)` | Who and when | Views (achievements), Records |
| Condition `HasEpithet` (which; the first of its kind) | true or false | Events |
| Condition `FirstKillJustNow` | `FirstKill` was in the week that ended | Events |

## 5. Facts

**Tells:** `EpithetEarned(unit, epithet, firstOfKind)`.

- First of its kind: Events puts its event into the queue, for a merc or a thrall as fits (3343), no reward (3322).
- Not the first: Records writes small news (3305). Only four kinds can come to that.
- The `Profile` ticks the achievement, once for good, merc or thrall (3723).

**Hears:**

| Fact of | For |
|---|---|
| Quests `QuestEnded` with its summary of each fight | nearly all deeds of a moment; `Quests`, `QuestWeeksInARow`, `HealedWounds`, `FirstKill` |
| Quests `CheckDone` (unit, skill, chance, passed, difficulty, prize) | the deeds with a skill check |
| Trade `SideQuestDone`, of a loan | `Loans` |
| Captives `Converted` to a merc (captive, teacher, weeks to recover) | Count to Ten, Already Friends |
| Items `ItemUsed` (unit, item) | `ItemsOfChange`: the item's row says whether it changes who somebody is |
| Units `Healed` | `HealedWounds` |
| Asks `Answered` | the AI's name takes the written one's place |
| Units `UnitJoined`, `StandingChanged`, `UnitLeft` | the rows |

## 6. Numbers others may raise

None. Epithets give no bonus; the Guild Hall reads the count.

## 7. Worked out

`NameOf`, `All`, `KindsEarned`; and the condition of each epithet about a person as they stand.

## 8. In the week

**One step, `Check`, near the end** ([Week.md](Week.md)), after learning, loans, leaving. Those who left this week earn nothing. **Dice:** yes, to pick one of the written names. So the forecast leaves it out.

1. For everybody and every epithet they could still have: is the deed done? (From `Done`, or from how they stand now.)
2. *(Claude's)* **the Show-Off comes last,** and counts what was earned in this same check.
3. *(Claude's)* Two people for one "once" epithet in the same week: the one who has been here longer; then the lower id.
4. Each gets a name (part 10), `Kinds` and `Earned` are written, the facts told, the AI asked.
5. `Done` is emptied, also for who did a "once" deed too late.

**Nothing is checked at any other time** (3731), not when a level is reached and not after a quest.

## 9. Content

**Table `Epithets`, 107 rows.** Today: the tables of [epithets.md](../epithets.md); no data file exists yet.

| Field | What |
|---|---|
| `Id`, `WorkingName` | "By a Hair"; the achievement's title |
| `For` | mercs, thralls or both |
| `Once` | yes, or several people |
| `Deed` | the text the player reads, and "what is also true" for the AI |
| `When` | a **condition** in the shared language: over the person (Units' words), a deed (Core's `Told` with the fields of `QuestEnded` or `CheckDone`), what they hold (Relics' `EffectHelpsHolder`), or a count in `Deeds` |
| `Moment` | yes: tested when the fact comes; no: tested at the check |
| `NameBy` | which list of written names: by skill (the first 18), or not (all others) |
| `Group` | the achievements' page: Quests 16, Skills 28, Against their nature 18, Backgrounds 38, Life at the fort 6 |

**Written names,** E-0714 `final/`: `mercs.json` 433,440 and `thralls.json` 85,312 (the first 18 deeds, by gender, skill or fighting style, archetype or disposition), `mercs-once.json` 42,840 and `thralls-once.json` 8,060 (the 68 others, by gender, archetype or disposition). Two names for each case. Half a million texts: *(Claude's)* read from the file when one is needed, never held open.

**Whole** since 31 December 2026: all 165 archetypes and all 31 dispositions, Protector, Snitch and Still in charge too; "Captured noble" is out. Broken will and the two gagged ones are out of the files too (point 4044).

**What each deed needs,** so that the conditions have all the words (the deeds in full: epithets.md):

| Words of the condition | Epithets |
|---|---|
| **The Nightmare boss's last blow is theirs,** and of a quest's record: enemies each one struck down, the boss's health before the blow, their HP left, who still stood, wounds from before the quest, battle items brought, their skill or fighting style | the Whole Army, By a Hair, Thunderclap, Frying Pan, One Good Arm, Not the Face, Forgot the Bag, Patchwork, the Hard Way |
| the same, with a background and the kind of enemy | the 38 backgrounds |
| **Who fell, and in which order; poison's last tick** | Last Word, Nowhere to Run, Started Badly, Could Have Run, Wouldn't Hurt a Fly |
| **The quest won, and something about the squad** | First Day, Only Looked at the Monster |
| **A skill check:** skill, chance, passed, difficulty, prize's rarity; how many of theirs passed or failed in this quest | Against the Odds, Lucky Boot, the Brains, Butterfingers, and ten of the kind "a quiet person passed a Negotiation check": the Big Speech, Had a Thought, Raised Their Voice, Steady Hands, Even the Dog Likes Them, Trusted the Science, Sang From the Heart, Picked the Lock, Follow Me I’m Honest, Took a Step Back |
| **A wound:** place, stars, healed since the last quest | Same Leg Again |
| **Skills as they stand:** level, stars, natural cap | Never Good at It, Late Bloomer, Master of a skill (21), the Genius, Jack of All Trades, Nothing Left to Learn, the Wrong Talent, All Theory, Too Much Talent |
| **Counts** | the Rental 50 loans, For Rent 20, Never Sat Down 16 weeks in a row, Just One More 10 items |
| **What they hold** | Made for Them |
| **Time** | twenty years: 20 × 16 = 320 weeks |
| **Something they did to somebody** | Count to Ten, Already Friends |
| **Epithets** | the Show-Off: three others; the Genius: has a Master's |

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

**The name** (3281, 3304, 3622)

- AI on: the AI writes it from the deed and the person; one of the two written ones stands there until it comes. *(Claude's: that is how every Ask works.)*
- AI off: one of the two written ones, by the dice.
- **The list is by first archetype, for a thrall by disposition,** as they are now (Units); it goes on for any new one, so a new archetype or disposition brings its names.
- **No two people in the company wear the same name.** One already worn is skipped. *(Claude's)* Both worn already: the working name is taken.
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
