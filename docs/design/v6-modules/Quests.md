# Quests

The board of the week, the squad and what it carries, the walk through the rooms, and the chance shown before.

Uses: Core, Calendar, Stock, Asks, Units, Fort, Work, Items, Relations, Fight, Finds.

**Sources:** v5 `engine/quest/board.ts`, `run.ts`, `index.ts`, `items.ts`, `foresee.ts`, `fight/index.ts`, `roster/injury.ts`; numbers in `params.ts` `P.quest`, `P.foes`, `P.loot`; [quests.md](../quests.md), [places.md](../places.md), [effect-points.md](../effect-points.md), [currency.md](../currency.md); [v6-build.md](../v6-build.md) section 5, E-0750 README "The estimate"; [v6-rules.md](../v6-rules.md). "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder. Examples are worked out by hand from v5's code, not run.

## 1. In one sentence

Each week Quests lays out a few quests; the player sends one squad to one of them, and End Week walks it through room by room, for better or worse.

## 2. Owns

**Table `Board`, by quest id.** One row a card.

| Field | What | Why kept |
|---|---|---|
| `Difficulty`, `Level`, `Size` | easy to nightmare; 1 to 3 people | dealt |
| `Place` | id; its enemy, land and rooms are content | dealt |
| `Weather`, `Hour` | how the place looks | dealt |
| `Mods` | the foes': a counter, an elite one, or none | dealt |
| `Work` | what one of the squad gets done in such a week, as it was dealt | the battle items cost a share of it (rule 21) |
| `Rooms` | in order: what happens (below) | dealt |
| `Budget` | gold, what the card is worth | everything else is a share of it |
| `Says` | what an event calls it; nothing for the others | from the order |
| `Telling` | a number: which of the place's texts, and later which lines on the way | dealt |
| `Client` | the faction that asks, by its country, or none: handed in with the wish, as data; who speaks for it: `EnvoyOf` of Factions | `SquadLeft` and `QuestEnded` tell it |
| `Odd` | damage share of the whole squad; the skill or people that answers, and its times | from a wish (part 4) |
| `LastWeek` | the last week it stands, this one for most | |
| `Origin` | ordinary; from outside; at home | outside cards are gone after one try |
| `Conditions` | the quest conditions it was dealt under (rule 7), with what each changes | the badge on its picture and the banner as the quest starts name them; they stay with the card until it goes |

A **room** has its room of the place and one of: a **fight** (its foes, HP factor, leader or not, gold); a **check** (curio, skill, and a prize, or a hazard with its size); the **treasure** (gold, loot).

**Part `Picked`:** the quest whose squad is being chosen, and the one whose squad was **sent**; either or none. **Table `Chosen`**, by quest: up to three units in order, for each a battle item or none. Each quest keeps the squad the player left on its page, until the week ends. A chosen squad is a choice and nothing more; only as it is sent does Quests write the `Duty` *planned* in Work, so that Work and Trade know of it (D-1103 point 4789). `SquadLeaves` empties both.

**Part `Walk`:** from the squad's leaving until the next board: the card as it was, the squad with HP, battle item and how many wounds each had, rooms behind them, the strength for the next fight, gold and loot found, who used which skill, how each check went, a summary of each fight, how it ended. *Why kept: each room is one step of the week, and the next room needs it; until the next board it answers what content asks about the last quest.*

**Part `Reach`:** yes once 5 manpower were in use; then easy quests take two for good (rule 4).

**Part `Talk`:** all that is said on the last quest, in the order in which it is heard: when (to the envoy, before or after which room, at home), who, about whom, the moment, which of their lines, and the AI's own words if they came; what the AI calls the foes of each room. It stands until the next squad could leave. (rules 34, 34a)

**Part `Orders`:** next week's mix of difficulties; the kinds of loot targeted, any number; the one kind not wanted. They stand until changed.

**Part `Wishes`:** for next week's cards, handed in from above; emptied when the board is dealt.

**Table `Lying`, by number:** something that lies on the quests for some weeks. Kind (a row of content), of what (a land, a country, an enemy, or all quests), last week, the extra favour if it is a faction's region. *(Claude's: it stands here and not with Events, because only Quests can put a card there, change the foes and write the badge.)*

**Not kept:** the success chance, the injury chance, who does which check, weak and resist, the names of the rooms.

## 3. Commands

| Command | Refused when | Costs | Back |
|---|---|---|---|
| `PickQuest(quest or none)` | not on the board | nothing | yes |
| `PutInSquad(unit, place 1 to 3)`: into a free place, in somebody else's once all are full; two of the squad change places | captive; laid up by 3 injuries (1422); on a loan or otherwise away; no such place in this quest | nothing. Once they are sent they leave their job for the week, not for good | yes |
| `TakeFromSquad(unit)`, `ClearSquad` | not in the squad | | yes |
| `SendSquad(quest)` | the card is gone; already sent; not full; no Merc among them | nothing yet: they leave as the week ends, and until then do no work. In place of any other squad that was sent (4789) | `CallBackSquad` |
| `CallBackSquad` | nobody is sent | they work again; the squad stays chosen | `SendSquad` |
| `AutoSquad(squad)` | no quest picked; the squad is full or has changed since; nobody else can go; one of them can't go | nothing. Fills the empty places only (rules 39, 40); with too few people it takes those there are. **The squad comes with it,** as `Fitting.OfCard` found it beside the game: to look for it takes 50 ms with the largest company, too long for a click *(Claude's)* | yes |
| `Pack(unit, item, from another of the squad, or none)`: with *from*, it is taken from them and they get what this one had, in one step (2969) | Arsenal's item not unlocked; not their class; a second Map or rope (one of each a quest); the goods for the whole pack aren't there | shown in goods, taken when the squad leaves | `Unpack(unit)` |
| `SetMix(mix)` | not opened by the War Room yet | nothing; from next week | yes |
| `LookFor(kind, on or off)`: each kind by itself, several at once, as in v5; on takes "not wanted" off that kind (1116) | upgrade not built; gold (it is in every quest, and v5's aim at it did nothing: *Claude's*) | nothing; from next week | yes |
| `DoNotLookFor(kind or none)`; it takes the target off that kind (1116) | upgrade not built; gold | nothing; from next week | yes |

The names are those of the code: `Seat` is Work's. *(Claude's)*

- **Only Send sends** (4789, replaces 2200). End Week lets the squad leave that was sent, and no other; a full squad that wasn't sent stays at home, and the End week page says so, with its own [Send]. **A change to a squad that was sent** (people, order, items, somebody who can no longer go) takes it back: it has to be sent again. With Send the squad's one shout is heard, in the fort (4348; no scene at the gate): the app picks who shouts and the line, from what `ShoutsOf(unit)` says fits; the game keeps nothing of it *(Claude's)*. ([Week.md](Week.md))
- Thralls may go, with no penalty (1247, 1374).
- Another quest looked at: each has its own squad, as the player left it, and whoever was sent stays sent *(Claude's, after 4789)*. The same person can be chosen for two quests; only one squad goes.
- **The squad never turns back** and nobody decides anything on the way. (D-0730)
- Skip battle and Skip quest (3507, 3740) belong to the playback; they change nothing here.

## 4. Calls

| Call | Does | Asked by |
|---|---|---|
| `CardsToDeal()` | difficulties of next week's ordinary cards, before they are dealt | Factions |
| `Wish(card, wish)` | leaned skills (× 5), enemy kinds wanted or not, an own loot table, pay × 1.2, the odd rule, the client, by whom Quests chooses the text | Factions |
| `AddCard(order)` | a card from outside: place or at home, enemy kind, highest difficulty, last week, a reward in place of thrown loot (`Loot`) or for sure on top of it (`Besides`), loot table, wish | Events (raid, debt, runaway, an extra quest), Factions (a conflict's first work) |
| `RemoveCard(quest)` | takes it away | Events |
| `Lay(LyingOn)`; as an effect `BeginQuestCondition` | from this week's board on; rule 7. The last is only for a faction's region: how much for each quest won, worked out by Events | Events |
| `Quest(quest)`, its `Budget` | what it is worth in gold | Events (what raiders take), Factions |
| `SquadLeaves`, `RoomPlayed`, `SquadHome`, `QuestLearned`, `OldCardsGo`, `DealBoard` (change) | part 8 | Week |

**Effects** for the shared language: `AddCard` (weeks, at home or not, against whom, at most how hard, a sure reward; the event's own words are its name), `BeginQuestCondition` (weeks, of what, extra favour). A wound is Units' `Wound`.

**Conditions,** all about the last quest, whose `Walk` stands until the new board: `QuestWas` (somebody went; or besides, won or lost, how hard, at home), `QuestWasAt` (place), `QuestWasAgainst` (enemy), `QuestWeatherWas`; `WasInSquad`, `FellOnQuest` (a person). For goals: `NobodyWasHurt` (no wound the squad didn't leave with), `HadTheRightItem` (somebody had the item against what made the foes hard), `WeakSpotWasHit` (said of `FightEnded`), `QuestAsksForSkill` (one on the board has a check), and `QuestIsPicked`, `SquadIsSent` (to any quest; at home).

*(Claude's)* **A wish and an order are plain data.** Quests knows no faction, no raid and no event; it doesn't know who asked.

## 5. Facts

| Tells | With |
|---|---|
| `BoardDealt` | the new cards: id, budget, the number of the wish each came from. Factions hears it and stamps its deals |
| `SquadLeft` | the card, the squad with HP, items and wounds; whose item stayed at home. The envoy's scene (rule 34) comes with the talk |
| `RoomEntered` | room |
| `CheckDone` | the card, the room with its curio and what was at stake, who tried, skill, chance, passed, HP of each after it |
| `CurioMet` | curio, place. Not in a fight at home: the raiders' things are no discovery *(Claude's)* |
| `FightEnded` | what went into the fight, the record (Fight), HP of each once they have rested |
| `PrizeFound`, `TreasureFound` | loot; gold. Who is wounded, Units tells (`Wounded`) |
| `QuestEnded` | the whole `Walk`: card, how it ended (won, a check shut them out, wiped out, stalled), loot, the squad as it left, checks; **for each fight** a summary for each person: foes struck down and by what (blow, poison, striking back, bomb), the skill they fought with, HP left, who fell in which order and by what; **the last blow on the boss:** whose, its kind, the boss's HP before it. Beside it the gold that came home and why |
| `QuestWon` | quest, place, its conditions. After `QuestEnded` |
| `QuestGone` | a card is off the board: won, lost, left to its last week, removed |

**Hears:** Units `UnitLeft`, `LaidUp`, `StandingChanged` to captive, `DutyBegan` of anything but the quest: out of the plan. Nothing else. Whether a mix or target is still open (`UpgradeIsBought`) is looked at when the board is dealt (rule 1).

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| (`WorldLevel` stands in [Finds](Finds.md) part 6: finds need it too) | | | |
| `BoardCards` | 3 | | War Room from tier 2: 4 |
| `QuestGold` (whom: quest, or one of its squad) | 100% of the gold brought home | not under 0 | each Charisma point of the squad from 10: 1%; Greedy +5%, Temperate −5%; own conditions (rule 7); Events (this week's quest pays more or less, or is harder and pays more). Before they leave it is worked out for the squad that is chosen |
| `FoeHp` (whom: quest) | 100% | | own conditions (rule 7); Events (this week's quest is harder) |
| `LeadsSquad` (whom: unit) | 100%: what **the others** in the squad do because this one is there | | a relic's Squad leader |

*(Claude's)* **No `Stat`,** since nobody but Quests has a say in them: the reward (the conditions' shares are in the budget as the card is dealt), the HP they start with (rule 7), a check's chance (rule 24), the 15% after a fight. **An event that makes this week's quest harder for more pay** comes when the card and its loot are dealt: it raises `FoeHp` and `QuestGold`.

## 7. Worked out

| Value | How |
|---|---|
| `SquadFactors(quest, squad)` | what each fighter's damage is multiplied with, and why: friend +1%, rival +3% (Relations' `HasFriendAmong`, `HasRivalAmong`), the others' `LeadsSquad`, the odd rule. Works for any squad, picked or only tried; handed to Fight as data, never a bonus |
| `CheckChance(unit, skill, level, pack)` | rule 24 |
| `Chances.OfCard` (quest), `Chances.OfSquad` (quest, squad) | won, hurt and for whom, rules 38 to 45. Slow: an `Ask` of the session, never waited for; until it is there the last one stands, marked. **A screen asks for the card,** by its quest alone, so its last number stands while the player changes the squad. They alone are given Core's test dice, by quest and number of the run: every squad has the same luck, so a better one never looks worse |
| `ChecksAhead(quest, squad)` | quick: for each check who of the squad would try, and how likely they pass |
| `Fitting.OfCard` (quest) | rule 39: the squad chosen for it, its free places filled; the card's number and Auto use this one. No dice, but slow: a screen asks for it as for the chance |
| `GoesFor(check, squad)` | rule 23 |
| `ItemCost(quest, unit, item)` | rule 21 |
| `MayGo(unit)` | with the reason |
| `ConditionsNow` | what lies on the quests now, of what, how many weeks still |
| `WoundStar(quest)` | rule 32; shown on the card |

## 8. In the week

| Step | What | After | Dice | Home |
|---|---|---|---|---|
| `SquadLeaves` | the squad that was sent: its `Duty` rows in Work turn from *planned* to *on a quest*, the items' goods are taken (`Take`), `Walk` begins. An item whose goods are gone stays at home, and the report says so. Any other squad is forgotten | `ForeseeSpirits` | no | yes |
| `RoomPlayed`, once a room | rules 22 to 33, until the end or a loss | `SquadLeaves` | yes | no |
| `SquadHome` | gold and loot handed over, wounds stand, the card goes, `QuestEnded`; the talk (rule 34a) | the walk | yes, for the talk alone | no |
| `QuestLearned` | XP, rule 35 | Morale | no | no |
| `OldCardsGo` | cards nobody went on and whose last week this was go, and `QuestGone` is told: in the old week, so that Events has next week's news in time | the squad is home; before the week is over | no | no |
| `DealBoard` | conditions whose last week is over go; new cards come; `Walk` and `Wishes` emptied | the event, wars, wishes | yes | no |

**The talk** *(Claude's)*: who answers the envoy is thrown in `SquadLeaves`, as an `Unseen` part of that home step; all the rest in `SquadHome`, once it is known how it went, and there Asks is asked once for all of it (4218). The player sees the first room only after the whole week is worked out, so nothing comes later for it. The card is gone before the player has seen the first room, so the talk is a part of its own; `SquadLeaves` empties it a week later. The answer goes into it (`IsKeptByAsker`), each line by itself: what is missing or bad stays as written.

**Dice** *(Claude's)*: board: purpose `board`, subject week and card number. So another card's dice never move when one is added. A check: purpose `check`, subject quest and room. The talk has purposes of its own, so it moves nobody's luck *(tested)*.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Places, 360 | enemy, kind of place, country, land, 12 rooms, 13 curios, what is heard there | `quests/places.jsonl`; all their words but name and short text are taken from the disk when asked for (`QuestWords` in `packages/content`) |
| The map | 9 kingdoms, 44 lands (land kind, city or not, bonus), 360 places (country, land or none, point, outline). It stands here since rule 7 asks in which land or country a place lies; Factions, Events and NewGame read it | `quests/countries.json`, `lands.json`, `land-kinds.json`; points and outlines from [world-map.json](../world-map.json) |
| Rooms | name, what it is, floor, cover (outdoors, indoors, half covered), what may happen there: 10 a fight or a curio, 2 a fight or the boss | the same |
| Curios | name, thing, person or animal, 2 or 3 skills with what somebody does and in which pose, one thing it holds, in which rooms, how it looks after | the same. **A curio with a person has a second one of the other sex** (721), with a picture and words of their own, the same skills and sounds |
| Kinds of place, 10 | which weathers they may have | `quests/place-kinds.json`; 13 weathers in `quests/weathers.json` |
| Difficulties, 4 | mult, fights, checks, hazard size, pack, gold share, people, weeks, least level, mods | the four themselves `fight/difficulties.json`; what a quest of each is like `quests/difficulties.json`, by `quests.py` from `P.quest`, `P.foes`, `P.loot.questGold` |
| `QuestNumbers`, 1 row | the numbers of the rules below that hang on no difficulty | `quests/numbers.json`, the same way |
| Mixes, 7 | name, difficulties, what opens it | `quests/mixes.json` |
| Hazards, 6 | rule 27 | no table *(Claude's)*: each works in its own way, so they are the code's `Holds` |
| Quest conditions, 7 | name, of what, what each changes, its sky and hour (Blood Moon: clear, 22 h; Dread Fog: fog; v5 `questSky`), one line of text, badge, banner | `quests/conditions.json`; the line is made from the numbers of rule 7 *(Claude's)*. Badges: E-0670 `where.json`, all seven; how it looks on the screen: Blood Moon and Dread Fog ([concept-art.md](../concept-art.md) "The mid-quest screen"), and the badge on a card in `screens/quest-4-complications.jpg` |
| Notices | place, who asks, text: four from ordinary people, two from each faction but the enemy itself | `big/en/quests/notices/`, 7,740; who asks: `askers.json`, 3,823 |
| Envoys' first words; what a merc answers | place, faction, line; archetype, line with its expression | `big/en/quests/openings/`, one for each notice, 6,300, with its expression; E-0684 `final/`, expressions E-0754 `final/` |
| What is said when, 1 row | the moment for each thing below, how likely each great moment is told, and from when on something is worth a word | `quests/talk.json`, by `quests.py`; the numbers are v5's (`P.ai`, `quest/moments.ts`) |
| Wound stars and their fees | | Units; `roster/injury.ts` |

**The 13 things a curio may hold,** each once a place: gold, goods, relic *(the files say "material")*, item, chest, recruit, captive; heals the squad, next fight easier; everybody hurt, next fight harder, one wound, the quest ends.

## 10. Rules and tests

**The board**

0. **The first board of a company is for one person alone** (4403, 4408): an easy card for a squad of one is always among them, and its foes deal half the damage. Measured with `tools/first-quest` over 150 companies: 445 of 450 won with a fighting skill, 427 of 450 without.
1. **Three cards, four from War Room tier 2,** all for this week only. The mix says which are harder; easy ones fill the rest, at least one. (1244, 1839) The player chooses for next week; nobody chose, or the choice is closed again: the hardest open one.

| Mix | Harder cards | Opened by |
|---|---|---|
| Easy | none | always |
| Light medium; Medium | medium; two medium | Medium Quests |
| Light hard; Hard | medium, hard; two medium, hard | Hard Quests |
| Light nightmare; Nightmare | two medium, hard; medium, two hard; and one nightmare beside the others | Nightmare Quests |

*Test:* Light medium, War Room tier 2 (it comes with Medium Quests, a tier 2 upgrade, 1839): three easy, one medium.
2. **Level = Prestige tier held.** (1603) **Nightmare never under 20.** (3339) *Test:* tier 9, a nightmare: Lv 20. **Places open with that level** (4776, 4780; not with a nightmare's 20): each of the 360 has the level it opens at (`from`; source [quest-levels.json](../quest-levels.json)), and an enemy turns up once one of its ten is open. So do a bounty on an enemy, "on the rise" and what lies on a land: their event comes only when quests lead there, and no card is dealt there for them before. Whoever is wished for (a nation's collectors, the enemy in a war) comes at any level, and then to the place that opens soonest. Cards that hang stay. *Test:* level 1, 150 boards: no place above level 1.
3. **A nightmare stands four weeks** and has one try; a new one comes when it is gone, never a second beside it. It stays even if the War Room stops. (`nightmareWeeks`)
4. **Size:** easy 1, and 2 for good once 5 manpower are in use; all others 3. (`squadManpower`)
5. **Place:** first the enemy: every general kind weighs 1, a faction's own people 0.1; a wish may name or forbid one. Then one of its ten places by chance. **No place twice on a board.** (338, 2703) *Test:* the same enemy may come twice, at two places.
6. **Weather** evenly from its land's list, hour evenly 0 to 23; a condition's weather goes first. It changes nothing but the look.
7. **What lies on the quests** (`QuestConditions`; brought by Events, for 1 to 4 weeks: Events rule 12):

| Condition | Quests | Foes' HP | Squad starts with | Reward | Gold home | A card for sure |
|---|---|---|---|---|---|---|
| Blood Moon | all | +40% | | +40% | | |
| Dread Fog | all | | −50% | +100% | | |
| A land in danger | in that land | +25% | | +25% | | yes (1012) |
| A land's good week | in that land | | | | +40% | yes (1012) |
| An enemy on the rise | against it | +25% | | +25% | | yes |
| A bounty on an enemy | against it | | | | +40% | yes |
| A faction's region | in that country | | | extra favour, Factions rule 28 | | yes (3989) |

   Sources: [events.md](../events.md), rows 12, 13, 41 to 43 (3971, 3974, 3989). *The numbers of the enemy on the rise and of the bounty stand in no source; Claude's: as a land in danger and as a land's good week, until the balancer sets them. That the rise has a sure card is Claude's too: else most weeks nobody would notice it.*
   - **A card takes on what runs when it is dealt, and keeps it until it goes** *(Claude's; v5 stamped it on the card too)*. So a nightmare from last week stays as it was, and one dealt under a Blood Moon keeps it. Several add up as every `Stat` does. *Test:* a Blood Moon, and the card lies in the land in danger: foes 100 + 40 + 25 = 165%, reward 165%.
   - **The sure card** *(how: Claude's)*: is there no new ordinary card that fits, one moves there: the first that no other condition needs and whose wish the new place's enemy fulfils (a war's quest stays with its enemy); is there none, the condition goes without this week. For a land or country it gets a place there; for an enemy one of its ten places. It keeps difficulty, wish and pay. Each week again, as long as the condition runs. Oldest condition first; when no card is left to move, the youngest goes without. *Test:* three cards, none on the coast, none against vampires; a danger on the grey coast and a bounty on vampires: the first card moves to the coast, the second to the vampires.
   - **A card at home** (a raid) takes what lies on all quests and on its enemy, never what lies on a land or country *(Claude's)*.
   - **What the texts promise is what the card shows:** the reward on the notice has the shares in it already.
8. **Fights and checks:**

| | Fights | Checks | Counter mod | Elite mod | Leaders |
|---|---|---|---|---|---|
| easy | 1 | 1, before the fight | | | an elite |
| medium | 2 | 1 or 2 | | | boss last; half of them an elite in the first |
| hard | 2 or 3, evenly | 2 or 3 | 1 of 12 | | boss last, an elite in each other fight |
| nightmare | 3 | 2 or 3 | 1 of 12 | 1 of 4 | the same |

Checks lie between fights, spread out, never after the boss. The treasure is last, in the boss's room. (51, 158, 310; `P.foes.fights`, `checkCount`)
9. **Every room of the place is used once.** The boss needs one of the two boss rooms, a check a room where its curio stands.

**What it is worth**

10. **Budget** = (people × WP of one at that level + the usual pack's worth ÷ Items' `BattleItemUpkeep`) × mult (2.15, 2.45, 2.75, 3.05) × 10 gold, less or more for its hazards (they average to 1). WP of one = (1 + 0.5 × (level − 1)) × the War Room's Effectiveness against what is expected at that level. (`questBudget`, `rowPay`, `hazardPay`) *Test:* medium, Lv 10, three people, War Room as expected (WP 5.5 × 1.3992 = 7.696), three plain items worth ⅓ each: (3 + 1) × 7.696 × 2.45 × 10 = 754. No hazard × 0.923 = 696; one × 1.077 = 812.
11. **Its own chance:** 0.95 to 1.05, the same on foes and reward. (628) An odd quest pays × 1.2.
12. **Part of it is gold:** 70, 60, 50, 40%. The rest is one pull of loot at that difficulty and level (Finds). *Test:* 812: 487 gold, 325 loot.
13. **The first check guards the prize:** the most valuable piece of loot, at most 40% of the budget; a dearer one lies in the treasure. **A Mythic piece is always the prize.** (v6-build section 8, "Lucky Boot") No piece at all: 30% of the budget in gold, taken from the gold. *Test:* 812: limit 325; no piece: 244 gold.
14. **The remaining gold is shared evenly among the fights.** Each pays when won; the last one's share lies in the treasure with the other pieces. (154)
15. **A find names the quest and place it comes from.** (2685)

**The checks**

16. **The prize's curio** is the one of the place that holds that kind of thing.
17. **Other checks are hazards.** Hard and nightmare: 15% the quest ends (**Gate**). All: 15% **Wound**. Else evenly Healing (only after a fight), Injure, Strengthen, Weaken. **Who could pass it is never asked** (4074; v5 dealt a Gate again that its squad passed less than half the time). (212, 216; `checkFailChance`)
18. *(Claude's)* **No kind of hazard twice in one quest,** as a place has one curio for each. **The curio that holds a recruit or a captive has a version for each sex** (3965, 3966; the other sex of the 721 is being drawn, E-0676): the one that is switched on is dealt, and with both on one of the two by dice *(by dice: Claude's)*. Another curio with a person of the sex switched off is passed over (3845) for another hazard, or for a prize the curio with gold; where nobody else has the gold (10 of 360 places without women, 48 without men) that person stands there all the same *(Claude's)*. The setting is Units' (`PeopleSettings`, `Shown`); it is read when a card is dealt, and covers the enemies too (273): of a kind's pictures only those of the sex that is switched on are dealt; a kind without one keeps what it has.
19. **Size h:** medium 0.5, hard 0.75, nightmare 1, each ± 0.1. If Strengthen or Weaken comes right before the boss, it is made smaller so that it matters as much (`bossShare`). *Test:* medium, h 0.5 before the boss of a two-fight quest: 0.097.
20. **Which skill:** one of the curio's by chance, one not yet used in this quest first. **Never by what the company can do** (4074, replaces 1064: v5 leaned to skills its squad passes). The chance on the card tells the player whom the quest suits. A wish's skills weigh 5; an odd quest asks for its skill three times in four, at a curio that has it if one is there; at another it is asked all the same, and who tries takes that curio's first pose *(Claude's)*. (1064, 1122)

**Against v5** *(tested)*: 80 quests of every difficulty, level and number of hazards are worth what v5's own code says, to 0.4%; a hazard before the boss is as much smaller (24 cases). Over 400 quests, all there is to win comes to 95 to 105% of the budgets.

**The items**

21. **One a person,** by class and Arsenal (Items). It costs its share of the quest's work in goods: tier 1 and 2 a third of one person's WP, tier 3 1.3, tier 4 4.2, ÷ `BattleItemUpkeep`, up to the next tenth; tier 4 half in each of its two goods. (`itemWp`, `items.ts`) *Test:* Lv 10, tier 1, WP 7.7, Arsenal at tier 1, a good worth 1 WP: 2.57 → 2.6. Easy quests may carry items too.

**The walk**

22. **Everybody starts with full HP** (× `StartHp`). *Test:* under a Dread Fog 171 max HP: 85.50 at the first room. HP stays from room to room.
23. **A check is done by the one best at it,** at the same level the first in the squad; level with their attributes counted. Somebody who fell in a fight can still do it.
24. **Chance** = 85% + 90% × (level ÷ quest's level − 1), 1 to 100%; a rope adds 25 points; then a Map doubles it; 1 to 100% again. (1321, 1079, 1583) *Test, quest Lv 10:* level 10: 85%. 5: 40%, with a rope 65%, with both 100%. 12: 100%. No skill: 1%.
25. **1% and 100% are thrown honestly:** 100% never fails. (1321)
26. **Prize:** passed, it is banked; failed, it is lost. Nothing else.
27. **Hazards:**

| Hazard | Passed | Failed |
|---|---|---|
| Gate | nothing | the quest is over |
| Wound | nothing | who tried is wounded |
| Injure | nothing | everybody loses h × 15% of max HP, never under 1 |
| Healing | the squad gets h × 15% of its whole max HP, the most hurt first | nothing |
| Strengthen | next fight: damage × (1 + h) | nothing |
| Weaken | nothing | next fight: damage ÷ (1 + h) |

*Test:* hard, h 0.75, 300 max HP: Injure costs 33.75. The fight a Healing or Strengthen belongs to has h more foe HP, so a pass makes up for it.
28. **A fight** is Fight's (`Run`). Won: its gold is banked, then everybody gets 15% of max HP back. *Test:* 26 of 50 left: 33.5.
29. **Who is down when a fight ends** is wounded once, stands up after a won fight with 1 HP, then gets the 15%. (D-0305, D-0324)
30. **All down, the fight too long (240 s) or a Gate failed: the quest is lost and over.** What was banked stays theirs, gold and loot. (D-0561)
31. **Nobody dies.** (D-0305)
32. **How bad a wound:** the highest star whose fee is at most two thirds × (1 − 1 ÷ mult) of the budget. (`dealtStar`) *Test:* 812, medium: two thirds × 0.592 = 39.5% = 320 gold; 3★ costs 280, 3½★ 543: 3★. Somebody with three wounds takes no more. (1422)
33. **Home:** gold × `QuestGold`; loot to its owners; people at full HP, wounds stay. *Test:* Charisma 12, 10, 14 and one Greedy: + 6% + 5%: 487 → 541.
34. **The envoy** speaks as the squad sets out and one merc of the squad answers, by their archetype; a quest from ordinary people has none. (3712, 3722) Which Merc answers is thrown *(Claude's)*. Envoy and faction come with the wish as data. **They speak one after the other, and each line is heard** (3891), the envoy's too, by its expression (FT-178, later than 3881; [voices.md](../voices.md) section 11). The words at the homecoming are the same kind of scene: who says what, with which expression.
34a. **Who speaks on the way, and about what** (v5 `quest/dialogue.ts`, `quest/moments.ts`; D-0358, 153, 312, 1072, 1155; flavor only). Which of several is said is thrown for show and moves no luck. The words: the archetype's lines of that moment (E-0684; the groups are `units/moments.json` in [v6-content.md](../v6-content.md)).

   | When | Who | What |
   |---|---|---|
   | **As they leave** | one of the squad, by dice, says one line, and nobody answers (4339). It is heard in the fort as the player sends them, not in a scene (4348) | group `out`: by dice the general shout or one of all that is true; a plain job only if nothing is *(by dice and not always the first: Claude's, or a company that takes hard quests would hear the same every week)*. What lies on the quest, each foe mod and what an odd quest asks for have moments of their own (`leave/mod`, `leave/odd`), true beside the general ones; the kind of land (`leave/land`) is always in the draw and doesn't keep a plain job from being one *(Claude's)* |
   | **As it starts**, always, before the first room and after the envoy (4596) | two of the squad, never the one who shouted at Send; a squad of one speaks again, with another line. Whoever answered the envoy comes last | one of what they could have shouted about the quest, each another one while there are enough; else the plain job |
   | **Before a room:** each with a check, the last one, and each of the others half the time | at a fight the front one; at a check whoever does it | `boss` or `foes`, by the enemy; before the first room, if it is a fight, as often `lands`, by the kind of place *(Claude's: those lines are about getting there)*; at a check `curio` |
   | **After a room:** the same ones, and each where somebody fell or a one-off item was used up | one or two: the one it is about, or a mate who names them | group `after`, the first that are true: to the first who fell; the boss felled; the fight's great moment; a one-off item that helped; very close; who did most (nobody fell, or it was half of all); I got hurt; another item that helped; then one of nobody hurt, long, quick, a plain win. Lost: I got hurt, we ran |
   | **At home** | each of the squad one line | group `home`, one of all that is true, by dice: no two on the same thing, one at most on the pay, nobody praises their own fighting |

   - **What is special as they leave:** the fort attacked, a hard or nightmare quest, Blood Moon, Dread Fog or a land in danger, foes with mods; an odd quest that asks for their skill or people, or for others; no fighter, a packed item, standing in the wrong place, good or bad against these foes. **The danger:** the quest is walked without luck, as for the chance (rule 41): somebody falls even against softer foes: *surely*; as it is: *likely*; only against harder ones: *could get rough*.
   - **Own people, their enemies, a side in a conflict:** Factions knows that (`WhoSpeaksUp(quest, squad)`): that one shouts then instead (`Views/Shouter.cs` puts both together).
   - **The great moment** (`FightSummary.Great`), one a won fight, by weight: several felled with one blow 6, blocked for another 6, stands with under 5% 6, healed another who was about to fall 5, the last one felled with the last strength 4, a perfect blow that fells 3, three or more felled 3, a perfect blow 2, all struck 2, worn down by poison 2, a perfect blow taken 2, a huge blow taken 1.
   - **At a check** (4339): before it, half and half *(Claude's)*, a line to what stands there or one by the skill and the chance, `check/<skill>/likely` from 60% on (`QuestTalk.Sure`), else `risky`. After it a wound first, then what the one who tried says, `worked` or `failed`, then a rope or map that helped.
   - **Nobody says the same line twice** on one quest, nor does another with the same archetype. **Stepping up to a curio** (2787) has two moments, one for a person and one for everything else, animals too, by the curio's `is`; 8 and 12 lines a voice. Whoever tries a second one speaks again.
   - **A treasure** alone has no line. **The AI** writes the lines before and after the rooms and at home in its own words, for exactly these speakers and moments, and names the foes ([Asks.md](Asks.md)); the answer to the envoy and the shout stay written.

   *Test:* four rooms, checks in 1 and 3, the boss in 4: 1, 3 and 4 always speak, 2 in half of the walks. *Test:* 36 quests with the AI silent: everybody finds words, each with its expression. *Measured on 600 quests:* about ten lines a quest.
35. **What they learn:** each skill used (fighting, checks) gets a share of what a week's work at its level gives: × mult ÷ easy's mult, × the share of rooms played (all if won), ÷ the number of skills used. The fallen too. (`weeklyXp`; [Units.md](Units.md)) *Test:* medium won, two skills: 2.45 ÷ 2.15 ÷ 2 = 57% of a week each.

**Cards from outside**

36. **They stand beside the ordinary ones** until their last week, one try. A raid or runaway is at most medium. (1513) Difficulty else: the hardest the War Room has open, never nightmare (501).
37. **At home** the rooms are the fort's own, by chance, each once while there are enough (887). The curios are those of a place of that enemy, as in v5: the raiders' own things. There is no way back.

**Against v5** *(tested)*: 250 squads that v5's own code took through quests of one to three fights with every hazard. With the same outcome of each fight and check, ours have the same HP, strength and gold after every room, and end the same way; a wound has as many stars at 36 budgets.

**The success chance** (3125, 3740, 3749; v6-build section 5)

38. **Won means: every fight won and no Gate failed.** A lost prize doesn't count against it.
39. **The squad it is worked out for** *(Claude's, after v6-build)*: whoever is chosen for this quest stays; the free places are filled. Each who could go gets a quick score: HP × damage a second against this enemy (weak × 2, resist × ½, half through Ethereal for Melee and Ranged, a third less with no fighting skill, the odd rule). The best six, the best at each check, and the best merc if there is none among them. Whoever lies in the Infirmary comes only when there are too few others. Every squad of these with a Merc in it walks the quest once *on average* (Fight, "Average"). First those who win; of them, whoever keeps the most of their HP × the chance at the gates (a gate they hardly pass is as bad as a fight they hardly win); of those who lose, whoever comes furthest, then does the most damage in the lost fight. Then fewest old wounds, then the lowest ids. **Card and Auto use this one.** *The dealing of a quest never asks for it* (4074).
40. **Order in the squad:** whoever is at their best in front stands in front (Melee), whoever is at their best at the back at the back (Ranged), by the places' own numbers; of the same, most HP first. Those the player put in keep their order among themselves.
41. **Is it clear?** The average quest once more with foes who **hit** 1.5 times as hard: still won: **safe**. Two thirds as hard: still lost: **hopeless**. Else **close**. *(E-0750: at 1.5 times, squads win 2% on average, 25% at most; at two thirds 95%; 80 of 90 quests lie outside. It made only the hits harder, so we do.)*
42. **Only close ones get test walks,** the whole quest with test dice: 24, and if they neither all won nor all lost, up to 64 (`oddsFirstRuns`, `oddsRuns`; off by 4 points on average). They go by the rules of the real walk, the same code (`OnTheWay`). One thing is left out: a wound taken on the way doesn't weaken anybody in the next fight.
43. **Number:** from fights: safe 100%, hopeless 0%, close (won + ½) ÷ (runs + 1). Times the chance of each Gate. *Test:* a safe quest behind a Gate at 85%: 85%; with a rope 100%. Hazards that change HP or damage are thrown inside each test walk, and taken by their average in the average quest.
44. **Injury chance:** share of test walks where anybody was wounded, a gate that stayed shut counted. A quest is safe without test walks only if nobody fell even against the harder foes; hopeless, only if somebody falls even against the softer ones. Then a Wound check adds its own chance. *Test:* Gate at 85%, then a Wound check at 85%: 85% × 15% = 12.75%.
45. **It stays** until squad, order, items, wounds, levels, relics or the quest change. An item counts only as long as its goods are there: what would stay at home as they leave helps nobody (rule of `SquadLeaves`). **The card's number before a squad is chosen counts no battle items.** No number: the card is gone, or no full squad with a Merc could go.
46. *Test of the whole (the margin is Claude's):* **tried on v6's own fights** with 700 quests of all difficulties, squads from far too weak to far too strong; each of the 279 that were neither sure nor hopeless was walked 40 times for real. Shown and true agree within 4 points in every range of ten (shown 73.5%, true 75.5%), but for the 80s, which had only two quests; one quest is off by 6 to 10 points where it is most open, which is what 64 tries allow; of 421 shown as sure or hopeless none went otherwise. The standing test does the same with 80 quests: at most 4 points off on average over all close ones, 8 for one.

## 11. Changed from v5

- **360 places with one enemy each.** v5: a place could host several. So the enemy comes first, then the place. (2703)
- The chance counts the checks and is worked out for the fitting squad, not the strongest by Power; no Power at all. (3125, 2414)
- Only real quests have texts; no sentence on requests. (2598) Texts are written beforehand; the AI's titles and hooks are gone. The talk on the way stays an AI kind, with written lines as its stand-in ([Asks.md](Asks.md)).
- The answer to the odd rule: 3.75 times for a skill, since no fighting skill now costs a third: 0.6 × 3.75 × ⅔ = 1.5, as before. A people stays 4. (3334; [balancer-todo.md](../../balancer-todo.md); the numbers are Factions' content)
- A won chest is not opened on the way. (2356)
- Seven conditions lie on the quests, for one to four weeks; v5 had four, always for one. Their numbers are above.
- No "confirm the plan", no phases quest and reward: one command, then playback.
- HP is kept in hundredths, not rounded to whole numbers after each room.

## 12. Doesn't fit yet

1. **The seven conditions' badges are drawn as one set** (E-0670 `where.json`, "Quest conditions / …"; accepted, point 4061). The banner is one torn cloth for all, with the game's text and the badge on it, in the badge's colour *(Claude's)*: land in danger dark red, good week pale blue, enemy on the rise orange, bounty dark green, faction's region violet, Blood Moon dark red with the red moon, Dread Fog blue-grey.
2. **"Material" in the curio files** means relic. The import renames it once.
3. **v5's regions** (north, dry lands ...) are groups of its own biomes. The new map has 44 lands with a biome each. Events must name its regions by those.

## 13. Questions for the designer

None. *(Settled, Claude's: the chance on the card is that of completing the quest, with its gates and hazards. The first check, where the prize can still be lost, shows its own chance beside it.)*
