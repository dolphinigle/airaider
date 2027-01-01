# The second round's findings, checked

People, home and world, each looked up in the code of 8d43dab38a by Claude (read, not run; only h1's rounding was tried). Paths from `v6/packages/simulation/`.

## For folder 1: a crash, or something wrong in play

### h1. Sharing scarce wine between three needs can prevent End Week from completing

`Needs/Eating.cs:60`. **Checked:** Holds. By chance sizes of three needs on one short good, about 1 week in 1,750 throws (200,000 tries of the same rounding); the forecast while planning throws too. Two needs on a good can't.

In week 80, two mercs receive wine from the Tavern. One is on vacation, wears a 3★ Thrifty effect with a tier-1 Reliquary, and also has wine as an unlocked personal Quarters comfort. One thrall receives wine from the Thrall Mess at full Control. With ordinary consumption and no other modifiers, the three demands are 1.082, 0.082 and 1.29474. Leave 2.44 wine in stock. The forecast throws while distributing it, and End Week cannot complete with that plan. Everybody should receive their proportional share of the available 2.44.

*Proof:* Needs/Portions.cs:63–79 orders and totals the demands, giving 2.46 wanted. Eating.cs:54–64 rounds cumulative actual and wanted amounts independently. After Drink the totals are 1.07 taken and 1.08 wanted. After Quarters both totals are 1.16. The Quarters entry therefore calls Use with 0.09 taken and 0.08 wanted. Stock/Accounts.cs:30 throws ArgumentOutOfRangeException. Week/Order.cs:35,53,93–98 and Week/Foreseeing.cs:24 put this calculation inside End Week's first forecast. The three uses of wine exist in v6/content/needs/items.json:35,96 and comforts.json:61.

*Rule:* docs/design/v6-modules/Needs.md §10, sharing goods and rounding once, rules 531, 540 and 1478. Stock.md §§4 and 7, rule 1232, Wanted must never be less than Used.

### p1. A booked lesson can permanently consume two workers after the pupil forgets the skill

`Training/Lessons.cs:93`. **Checked:** Holds; h2 is the same. **One cause with h3, p5 and w5: `SkillForgotten` is told and nobody hears it.**

In week 40, book Cooking lessons for a merc whose non-main skills include Cooking. Use Forget a skill and have it remove Cooking. The teacher and pupil keep leaving their jobs every week, the pupil gains zero XP and the lesson never finishes. The player must discover the problem and cancel it manually. Asking for the lesson's forecast also throws a missing-key exception.

*Proof:* Items/UsesThatReshape.cs:46–52 permits the removal. Units/Reshaping.cs:34–36 removes the skill and emits SkillForgotten. Nothing subscribes to that fact. Lessons.cs:93–95 stops lessons on departure, standing change or incapacitation only. LearnSkill.cs:25–26 treats the missing skill as level zero, so the lesson runs. Units/Learning.cs:36 rejects its XP, and Lessons.cs:131 keeps it because zero is below the goal. Training/Prospects.cs:120 indexes the missing skill directly.

*Rule:* Training.md §§3, 7, 8 and 10 require the pupil to possess the skill and describe when the workers give up their jobs. Units.md §10 says a missing skill takes no XP. v6-rules.md point 3428 covers returning to work.

### h3. A worker who forgets the required skill keeps producing goods indefinitely

`Work/Seating.cs:43`. **Checked:** Holds. Same cause as p1.

In week 30, assign Ann to the Kitchen with Cooking as her only non-main, non-common skill. Use Risky new skill and she loses Cooking. Leave her seated with enough grain and water. An unmodified tier-1 Kitchen still gets one full work point from her and makes about 7.29 gruel each week. Removing her and trying to put her back correctly refuses the job. She should cease doing work that requires Cooking when she loses it.

*Proof:* Items/UsesThatReshape.cs:26–28 and Units/Reshaping.cs:30–41 remove the skill. Work/Seating.cs:90–102 has no SkillForgotten listener. Workers at :42–45 checks only absence, although WhyUnfit at :164–169 requires the skill for a new assignment. Units/Abilities.cs:25–27 returns level zero, Work/Effort.cs:25–26 raises work to the minimum, and Work/Tiles.cs:95 admits that worker for tier-1 goods. Work/Weeks.cs:48 merely skips XP. The gruel recipe costs 0.13720 work in v6/content/balance.json:1030.

*Rule:* docs/design/v6-modules/Work.md §§3 and 10, Who may work, v5 rules.ts:286. Cooking is explicitly required in the Kitchen. Items.md §10 says the forgotten skill goes for good.

### p5. A conversion succeeds after its teacher loses the required skill

`Captives/Converting.cs:63`. **Checked:** Holds. Same cause as p1.

In week 40 book a captive's conversion to a merc using a teacher with Leadership as a secondary skill. Before End Week, use Forget a skill and remove Leadership. The conversion still succeeds that week. The same applies to losing Intimidation before converting a thrall. Such a teacher should be ineligible.

*Proof:* Become.WhyNot at Converting.cs:17–26 checks the teacher's skill when booking. Become inherits the unconditional Waits.No from Training/State.cs:24. No module handles SkillForgotten. Units/Abilities.cs:25–27 gives a missing skill working level zero, but Work/Effort.cs:23–27 still supplies minimum work. Converting.cs:62–64 accepts the resulting worker part and converts the captive without another skill check.

*Rule:* v6-rules.md points 4088 and 4091. Captives.md §§3 and 10 require a merc with Leadership or Intimidation for the respective conversion.

### w5. A merc can forget the required skill and still be paid for a loan

`Trade/Paying.cs:73`. **Checked:** Holds. Same cause as p1.

In week 52 lend Ann for a level 9 Cooking request. Her main skill is Melee and she has enough starred skills to use Forget Skill. Use the item before End Week and let it remove Cooking. The office still closes the request and pays the level 9 wage of 58 gold at 116% effectiveness, plus its bonus. Ann receives no Cooking XP. A merc who no longer knows Cooking cannot fulfil that request.

*Proof:* Promising.cs:23 checks the level only when lending. Its UseItem guard at line 183 protects relics only. Items/UsesOnPeople.cs:18–23 permits an on-loan merc, and Items/UsesThatReshape.cs:46–52 can remove Cooking. Trade hears UnitLeft and StandingChanged but not SkillForgotten. Paying.cs:23 floors the missing skill at the requested level, and lines 70–74 pay without rechecking eligibility. Units/Learning.cs:36 returns NoSuchSkill and zero XP.

*Rule:* docs/design/v6-modules/Trade.md §§2–3, AsksLoan and Lend, and §10 rule 11, D-1019 and D-1177.

### w7. Auto with limits offers the price and command for ordinary Auto

`Views/Upgrades.cs:107`. **Checked:** Holds: both rows send the same `BuyAuto`, and the limits' row doesn't look whether the first is bought.

In week 60 raise a Farm to tier 4 without buying Auto. With 100 gold available, the Upgrades page offers both Auto and Auto with limits for 100 gold. Pressing Auto with limits spends the money and activates only ordinary Auto. Limits still cost another 1,000 gold.

*Proof:* Both rows construct the identical BuyAuto(building.Kind) command. The second row checks the building tier but never checks whether the first Auto was bought. Lines 119–125 obtain the price, availability and action for the next purchase. Fort/Tiling.cs:18–22,65 uses AutoLevel as the price index and increments it by one. The screen sends the supplied command unchanged at v6/apps/game/Fort/Page/Inside/UpgradesSheet.cs:97–100.

*Rule:* docs/design/v6-modules/Fort.md §3, BuyAuto, and docs/design/v6-modules/Views.md, What holds for all and A building from inside. v6/content/fort/numbers.json:2 specifies the two prices and tiers.

### w8. The Jobs and Data screens show work points as Prestige

`Views/RoomData.cs:88`. **Checked:** Holds.

In week 6 a tier 1 Library has one librarian working at Lore 3 with no bonuses. Its Jobs plate and Prestige data number show 2. The Library actually supplies 20 Prestige. The tier 1 Gate's data number likewise shows its generic standalone output of 1 instead of its fixed 10. The company receives 30 Prestige.

*Proof:* RoomData.cs:88 uses TurnOf(building).Output directly. Jobs.cs:186,196–197 labels that same output Prestige. Work/Turns.cs:94,115 gives a building without working jobs the minimum standalone work. Prestige/Counting.cs:54–59 instead uses the Gate's ByTier amount and multiplies earned work by ForWork. The game renders the supplied quantities directly in JobsPiece.cs:74–76 and DataLayer.cs.

*Rule:* docs/design/v6-modules/Prestige.md §10 rule 1, D-0665, D-0666 and 2738. docs/design/v6-modules/Views.md, The fort, Data view and Jobs layer. Data view point 2217.

### w9. The Jobs screen labels raw work as Control and Morale

`Views/Jobs.cs:197`. **Checked:** Holds.

In week 30 a level 6 torturer produces 3.50 WP. The Control plate shows about 4 while the fort actually receives 14 Control against 15.68 Defiance. In a tier 2 Mess Hall with one level 1 server, one merc and one thrall, the Morale plate similarly shows about 1 instead of the 6.15 staff points given to the served merc.

*Proof:* NumberOf changes the icon according to the building group but always returns OutputOf. Needs/Keeping.cs:29–30 multiplies output by four. Needs/Eating.cs:24–31 multiplies output by ten and divides by the weighted company size. Views/NeedPage.cs:67 already uses StaffPoints and FortPage.cs:119 uses Control, so the screens disagree. v6/apps/game/Fort/Page/Jobs/JobsPiece.cs:74–76 renders the raw amount beside the corresponding icon.

*Rule:* docs/design/v6-modules/Needs.md §10, staff points at line 158 and Control at lines 198–200, point 4154. docs/design/v6-modules/Views.md, The fort, Jobs layer.

### w10. Boss descriptions ignore the strength of starred modifiers

`Views/QuestShown.cs:65`. **Checked:** Holds: `AboutMod` never sees the star.

In week 80 a Hard boss has 3★ Resistant. The boss introduction says it takes 50% of damage. A neutral hit of 100 actually deals about 60.61 before other effects. The same mistake describes a 3★ Tough modifier as 100% extra health when its multiplier is 1.65, or 65% extra.

*Proof:* Mod receives the star but calls AboutMod(mod) without it. Views/FightWords.cs:24–31 reads the unscaled content value of 100%. Fight/Foes/Strength.cs:89–98,113–115 scales it by FoeNumbers.With(star) minus one. Fight/Content/FoeNumbers.cs:32–36 gives 1.65 at three stars. Battle.Hurts.cs:38 applies the resulting Takes value. v6/apps/game/Playback/BossAppears.cs:36 displays this description with the star.

*Rule:* docs/design/v6-modules/Fight.md §10 rule 29, starred modifiers. docs/design/v6-modules/Views.md, What holds for all.

### w11. Quest playback uses the pre-injury skill level for later checks

`Views/QuestShown.cs:154`. **Checked:** Holds: `Stops` reads the company as it was at departure.

In week 70 Ann starts a level 12 quest with Nature 12, Constitution 10 and Intelligence 10. She falls in the first fight and receives a 2.5★ chest wound. She remains the best at the following Nature check. Without check items, the simulation uses level 9 and a 62.5% chance. Playback shows level 12 against 12 alongside that reduced chance.

*Proof:* QuestShown.cs:27 constructs Stops with the reading from departure. Line 154 recomputes the displayed level from that unchanged reading while line 152 takes the recorded chance. Quests/Walking/Walks.cs:131–142 applies wounds before calculating the next check. Units/Abilities.cs:15–27,46–56 applies the five-point Constitution loss and the 5% skill modifier per point. v6/apps/game/Playback/CheckBand.cs:34–35 uses the stale value for both the number and its comparison colour.

*Rule:* docs/design/v6-modules/Quests.md §10 rules 23, 24 and 29, points 1321, 1079 and 1583. docs/design/v6-modules/Units.md §10, Working level.

### w13. Newest sorting puts older high-level captives first

`Views/Picking.cs:42`. **Checked:** Holds: every one is worth 0 under Newest, then the level decides.

In week 40 send a level 8 thrall back to the pens. In week 41 acquire a new level 1 captive. Opening the captive list with Newest selected puts the level 8 captive above the new arrival. The week 41 captive should be first.

*Proof:* Captives/Pens.cs:21–23 correctly orders by StandingSince and price, and Views/People.cs:82 preserves that initial order. Picking.cs:81 assigns every person zero for Newest. Line 42 then sorts all of them by descending level. Sending a thrall to the pens changes standing without resetting skills. v6/apps/game/People/PeopleList.cs:69 applies this second sort.

*Rule:* docs/design/v6-rules.md point 4127. docs/design/v6-modules/Captives.md, NewestCaptives at line 98.

### w14. A captive marked for sale never gets the SOLD stamp

`Views/People.cs:135`. **Checked:** Holds: the sale stands in `ForSale`, the stamp asks `LeavesBy`.

In week 25 mark a trained captive for sale at the Captive Market. Until End Week the captive's card looks uncommitted, even though the sale is pending and can still be cancelled. At End Week the captive disappears. There is no planning period in which the promised SOLD stamp appears.

*Proof:* Stamp looks for LeavesBy(unit) == Departure.Sold. Trade/Promising.cs:81–87 stores the pending sale in TradeState.ForSale and exposes it through IsForSale. It never sets a pending departure. Trade/Paying.cs:59–63 calls Leave directly when payment occurs. The person then drops out of CaptiveList. The game has a SOLD rendering branch in v6/apps/game/People/PersonPaper.cs:214.

*Rule:* docs/design/v6-rules.md point 2221. docs/design/v6-modules/Views.md, As built, red stamp at line 161.

### h4. The Training Hall relic effect cannot benefit any teacher

`Work/Seating.cs:106`. **Checked:** Holds: the building only teaches and has no jobs, so `MayWorkIn` is never true.

In week 50, put a 3★ Training Hall effect on a teacher working at level 5, with an unmodified tier-1 Training Hall and Reliquary. The teacher contributes 3.00 work whether wearing it or not. The promised 18% bonus should give 3.54 work and, where the pupil has sufficient room to learn, 35.40 XP instead of 30.

*Proof:* v6/content/relics/effects.json:63 requires MayWorkIn for training-ground. v6/content/balance.json:836 awards UnitWork of 6% per star. Work/Seating.cs:106 implements MayWorkIn exclusively through Jobs.Any. The building at v6/content/fort/buildings.json:49 has Teaches but no Jobs, which defaults to an empty sequence in Fort/Content/Buildings.cs:50. Work/Seating.cs:42–45 explicitly counts teachers separately. Relics/Giving.cs:55–57 excludes the effect when MayWorkIn is false, before Training/Lessons.cs:121–123 calculates XP.

*Rule:* docs/design/v6-rules.md 2562 and 2564. Relics.md §9 lists the 32 building effects and their 6% per star. Training.md §10 says the teacher's work includes their relic. The excluded building is the Exercise Yard.

### h6. Runaways can still receive items and relics

`Items/UsesOnPeople.cs:20`. **Checked:** Holds for items and relics: `WhyOnTheRun` forbids only to dismiss and to release.

In week 70, a thrall runs away and the three-week pursuit card appears. Before catching them, the player can use a skill-raising item on them, change their attributes or give them a relic. An escaped captive can also receive an Attribute trade. These commands spend real inventory and change the absent person despite the escape lock. They should be refused until the pursuit is resolved.

*Proof:* Events/Threats/Escapes.cs:19–26 sets DutyKind.Escaped without changing standing. Units/Values.cs:62–73 still treats the runaway as here. Items/UsesOnPeople.cs:18–23 checks only residence and captive eligibility. Relics/Wearing.cs:74–79 checks company membership, which an escaped thrall retains. Work/Absence.cs:25,44–49 adds the escape prohibition only to dismissal and release. Trade/Promising.cs:181–183 guards only promised relics. No additional item or relic escape guard was found.

*Rule:* docs/design/v6-modules/Captives.md §10, On the run, rule 1080. Work/State.cs:20 describes the same lock. v5-old-game/src/engine/index.ts:188–200,241–243 rejects commands naming an escaped person and removes their choices.

### h9. Rerolling a relic can consume the orb and return the identical thing

`Relics/Orbs.cs:44`. **Checked:** Holds.

In week 40, use a 2★ reroll orb on a 1★ relic with one Cooking effect and the thing cooking-2-1. The random draw can choose Cooking 1★ again and then cooking-2-1 again. The orb disappears while the relic's identity and effects remain exactly as before. The rerolled relic must become a different thing.

*Proof:* Items/Inventory.cs:60–61 consumes the orb before running its effect. Relics/Orbs.cs:43–44 deals effects and a thing without passing the previous thing as an exclusion. Relics/Making.cs:49–64 excludes only effects already drawn in this new roll. At :70–71 it picks from every thing of the strongest effect and star, including the old one. v6/content/relics/relics.jsonl:449 contains the example thing.

*Rule:* docs/design/v6-rules.md 2595 explicitly requires a different thing. Relics.md §10, Reroll versus Exalt, repeats that requirement.

### p2. The avatar can marry a step-sibling after courtship has begun

`Relations/YourMarriage.cs:24`. **Checked:** Holds: `MayPair` is asked only when the love interest is chosen.

Two unrelated mercs are parents of the avatar and another merc respectively, through the random kin system. In week 40 the avatar chooses the other merc as Love Interest. In week 41 their parents marry, making the two step-siblings. Once they are friends, Propose succeeds and the wedding goes ahead. The same gap lets existing NPC lovers proceed to marriage after becoming step-family.

*Proof:* WhyNotCourt checks MayPair at YourMarriage.cs:61, but Propose checks only the courtship state and friendship. Couples.cs:15–26 records the parents' marriage, which makes Pairing.cs:24–28 reject the children's pairing. Neither Couples.StillDue at lines 31–33 nor Marry at lines 12–20 calls MayPair again. Events/Coming/NewsToCome.cs:35 and Brought.cs:58–60 use those two methods. Couples.cs:63–74 also advances existing NPC couples without rechecking kinship.

*Rule:* v6-rules.md points 3998 and 4001 explicitly forbid couples within step-family and require the same check for the week, events and buttons. Relations.md §10 defines the children of married parents as step-family.

### p4. A merc who leaves hungry still occupies the following week's retirement event

`Retirement/Module.cs:31`. **Checked:** Holds: only `LeavingTakenBack` clears the news.

An eligible veteran has gone without food in weeks 38 and 39. Mark them for retirement in week 40, when they are the merc selected to leave hungry. They leave permanently and cannot be rehired. Nevertheless, week 41 publishes their retirement and holds back a queued or random event, even though nobody retired.

*Proof:* Records/Module.cs:115–117 writes the epilogue when retirement is ordered. Retirement/Epilogues.cs:27 and Papers.cs:15 put the leaver into next week's news. Week/Order.cs:54,63 runs hunger before scheduled departures. Needs/GoingHungry.cs:28–44 does not exclude scheduled retirees. Units/ComingAndGoing.cs:35,94–95 makes the merc Gone and drops the departure without emitting LeavingTakenBack. Retirement/Module.cs:31–35 clears the news only on that latter fact. Returning.cs:43–48 checks the speaker, not the retiree. Events/Coming/Newspaper.cs:39 suppresses ordinary news for the surviving entry.

*Rule:* v6-rules.md points 3433, 4157 and 4214 reserve the event for an actual retirement or return. Week.md §8 steps 13, 22 and 23 establish the departure order.

### p6. The child switch stays on when the avatar's spouse leaves

`Relations/YourMarriage.cs:48`. **Checked:** Holds: `Left` runs before `Part`, so the spouse is still found.

The avatar is married with Try for a child enabled. Dismiss the spouse in week 40. With no intervening departure, marry another eligible friend in week 42. From week 46 the new couple can conceive without the player ever enabling the switch for that marriage. The switch should have cleared when the first spouse left.

*Proof:* NewAndGone.cs:57–67 calls YourMarriage.Left before Part removes the marriage at line 72. At that point SpouseOf still finds the departing partner because Pairing.cs:18 and Ties.cs:20 filter by the pair's frozen state, without checking the partner's standing. Consequently the null check at YourMarriage.cs:48 fails. Married at line 42 also preserves TriesForAChild, and GrowingUp.cs:144 accepts the stale value.

*Rule:* Relations.md §2, Courtship, point 4009 explicitly says the switch goes off again when the spouse leaves. v6-rules.md points 3997–4013 require the avatar's child switch to be on.

### p7. Remarriage lets the avatar have several children away at once

`Relations/GrowingUp.cs:144`. **Checked:** Holds: only the same two parents are looked at.

The avatar's first child is sent away in week 60 and will return in week 150. Dismiss the other parent in week 61, marry another merc in week 63 and enable Try for a child. A successful roll from week 67 creates a second child while the first is still away. Repeating the sequence can create more overlapping children. The avatar should have only one outstanding child through the return event.

*Proof:* ParentLeft at GrowingUp.cs:92–101 correctly retains an Away child while one parent remains. ThrowForNew at lines 130–140 reserves one place for non-avatar couples only. MayHaveChild at line 144 checks child.Parents.Equals(two), so a different spouse bypasses the check even though the existing child has the same avatar parent.

*Rule:* v6-rules.md point 4013 and Relations.md §10, Children, specify at most one outstanding row for an ordinary couple and one for the avatar, counted from the roll until the return.

### p3. Retiring and immediately rehiring a converted merc erases years of recovery

`Captives/Pens.cs:50`. **Checked:** Holds: every `UnitLeft` drops the recovery, retirement too. Whether a retired merc should keep it is to be looked up in points 4157 and 4239.

Convert a 5★ captive in week 40 with a weak teacher and no recovery-changing traits. Recovery takes 128 weeks. Retire the merc in week 56, call them back in week 57 and have them return in week 58. More than 100 weeks of reduced work disappear. Only the ordinary return mood applies. This can be repeated with other expensive conversions.

*Proof:* Retirement/Retirees.cs:39–40 counts from StandingSince, so the merc qualifies after 16 weeks. Units/ComingAndGoing.cs:85–86 publishes UnitLeft for retirement. Pens.cs:47–50 unconditionally drops Recovery, and Needs/Module.cs:62,115 drops its mood. On return, Pens.Begin at lines 56–61 creates no recovery for a merc. Captives/Recovering.cs:44–45 applies the work penalty only while that row exists. The generic UnitLeft cleanup in Captives.md §5 conflicts with the higher-priority retention rule in this case.

*Rule:* v6-rules.md points 4089, 4091, 4093 and 4099 require recovery to wear off evenly. Points 4157, 4159 and 4239 say returning retirees keep everything except their relic. Captives.md §10 supplies the recovery durations.

### p10. A hunger departure changes vacation eligibility halfway through the same week

`Vacation/Holidays.cs:72`. **Checked:** Holds; h5 is the same cause: the guests of the week are reckoned again after somebody left in the middle of End Week.

In week 40 Ann occupies the last vacation place and Bob is the next idle merc waiting. Bob has a full level-5 XP bar and will gain enough Morale for level 6. Ann leaves after her third hungry week. Bob has already consumed his ordinary portion and received no vacation credit, yet he is now treated as vacationing when his level is settled and remains level 5. His vacation should start with the following week's allocation.

*Proof:* Week/Order.cs:51–56 runs CountIdle, consumption, hunger, then SetSpirits. Holidays.cs:77–84 records Ann and publishes WasOnVacation. Lines 67–72 remove Ann on UnitLeft and calculate Growth from the live OnVacation list. Fill at lines 103–111 immediately gives the vacancy to Bob. Units/Learning.cs:78–81 then refuses to release his full XP bar. Needs/Portions.cs already calculated consumption using the earlier UseShare.

*Rule:* Vacation.md §§8 and 10 explicitly require needs, Morale, wages and learning to use the same vacation allocation. Points 4154, 4156 and 4167 cover consumption and suspended learning.

### w2. A Cold War can ask for captives before the Obedience Classroom exists

`Trade/Dealing.cs:100`. **Checked:** Holds: only `Board.Captives` looks for the Classroom (2437 says every request).

In week 40 the company has a Prison, an untrained captive, an Embassy and a tier 2 Contracts Office. It has never built the Obedience Classroom. A Cold War begins and can immediately bring a request for that captive. The request can occupy a normal office place despite the company having no way to train the captive there. Only eligible work should be offered.

*Proof:* Office.cs:28 checks TemptsCaptiveBuyers and AllPens only for Board.Captives. Dealing.cs:58–71 and 94–110 also offer captives through the goods and loans board or Board.Extra. CanAskFor(Captive) checks only Captives().Count. Writer.cs:32,110–123 deliberately selects an untrained captive when none are trained. The Classroom alone supplies TemptsCaptiveBuyers and TrainsCaptives in v6/content/fort/buildings.json.

*Rule:* docs/design/v6-rules.md point 2437. docs/design/v6-modules/Trade.md §10 rules 7, 16 and 17.

### w3. A saved blueprint can arrive before its mandatory event

`Factions/Lanes.cs:110`. **Checked:** Holds: needs favour that falls and rises again at the right week.

At the end of week 147 the Elves' 80-favour lane has a people's blueprint at 11 of 12 weeks. Favour falls below 80 in week 148 and a second people's blueprint starts at the lower step. Favour recovers while that one finishes in week 159. Its event must wait through week 160, the first week of the year. The saved blueprint finishes during week 160 and unlocks the people's search immediately, before the waiting event delivers it.

*Proof:* Lanes.cs:54–79 saves and resumes unfinished rewards. NewPeople at line 93 uses Firsts.cs:43–44, which ignores blueprints in Saved. Both rewards can therefore be the same blueprint. Firsts.cs:36 returns false even for an untold first. The second arrival falls through to GiveBlueprint at Lanes.cs:113. Gifts.cs:61–63 checks only already delivered blueprints. Events/Coming/Newspaper.cs:39 defers ordinary news in the first week of the year.

*Rule:* docs/design/v6-rules.md points 3435 and 3419. docs/design/v6-modules/Factions.md §10 rules 8, 11 and 25.

## Small: real, can wait

### p8. An event extending the last week of recovery restores the work penalty alone

`Captives/Recovering.cs:26`. **Checked:** Holds.

A merc converted in week 40 receives 20 weeks of recovery. At the start of week 60 one week remains in Recovery, but the recovery mood has already been removed. If the bad event e7866 occurs, work recovery increases to nine weeks while the Morale penalty stays absent throughout the extension. The equivalent thrall event e7868 loses the Terror penalty.

*Proof:* Recovering.cs:32–33 creates the recovery and mood in the conversion week. Captives/Module.cs:11–12 decrements existing recoveries before adding new ones. Needs/SpiritsOf.cs:45 and Needs/MoodsOf.cs:38–44 remove the mood at the end of week 59 because WeeksLeft is one. IsRecovering at Recovering.cs:46 still accepts the merc in week 60. MoveMood in Needs/MoodsOf.cs:31–34 only changes an existing mood, whereas Recovering.cs:27 always changes Recovery.Left. The actual events are in v6/content/events/events.jsonl:7679,7681, with eight weeks in v6/content/balance.json:26.

*Rule:* v6-rules.md points 4089, 4091 and 4099 require both penalties to wear off evenly. Captives.md §§2, 5 and 10, points 4108 and 4110, cover recovery-changing events. Needs.md §10 defines the mood for the recovery duration.

### p9. Falling Morale makes a lesson consume both jobs while paying zero XP

`Training/Lessons.cs:122`. **Checked:** Holds, for one week at most: the next week the lesson waits.

In week 40 a pupil knows Melee 6, currently has support for level 8 and will have support for only level 5 after needs are counted. A level 9 teacher is booked. The lesson forecast offers progress to level 8 and both workers leave their jobs. When the lesson pays, the pupil receives zero XP because level 6 is above the newly written cap. The advertised higher-of-the-two rule is lost between seating and payment.

*Proof:* Training/Prospects.cs:94,120–123 uses max(Now, Next) both for eligibility and prospective progress. LearnSkill.cs:26 and Lessons.cs:103–113 seat the participants. Week/Order.cs:56–59 then sets spirits before lesson payment. Needs/SpiritsOf.cs:42 overwrites both values with the lower level. Lessons.cs:122 calls GiveXp, whose Units/Learning.cs:35–38 reads only that overwritten value and returns Unlearned.AboveCarried.

*Rule:* Training.md §10 and Week.md §8 step 1, point 1088, specify the higher of current and next support for lessons and agreement between the planning prospect and End Week.

### p11. Children can be born with eight or nine starred skills despite the seven-skill limit

`Units/Making/SkillDeal.cs:19`. **Checked:** Holds, and is rare: nearly all skills of both parents must pass.

At a birth in week 44, each parent passes three different starred noncombat skills. All six inheritance rolls succeed and the combat roll selects two skills. The child receives eight starred skills, which persist when they return. Seven inherited noncombat skills can similarly produce nine. The final total should never exceed seven.

*Proof:* Units/Making/Children.cs:31,45,49 passes the successful skills to Birth.Throw. SkillDeal.cs:16 limits the promises alone to seven. Lines 19–21 independently maximize the combat count and the promised noncombat count. Lines 25–29 insert all promised skills and both additional combat skills without enforcing a combined limit. The combat roll has a 15% chance of two in v6/content/units/numbers.json:2. Making.cs:41 preserves the ticket's skills.

*Rule:* Units.md §10, Making somebody steps 4–6 and A child of two mercs steps 4–5, points 3998, 4001 and 4032, set seven as the maximum including inherited skills.

### p12. The ordinary mark roll can give a newborn the forbidden Scarred trait

`Units/Making/TraitDeal.cs:33`. **Checked:** Holds: `isNotInherited` is looked at only for what parents pass on.

In week 44 a child is rolled with no inherited mark. If the 40% mark roll succeeds, Scarred is one of the two equally weighted candidates. The child can therefore be born Scarred, retain it on return and qualify for events requiring that trait. This also displaces the permitted Sharp-eyed mark and its combat bonus.

*Proof:* Children.cs:32 excludes IsNotInherited traits from parental gifts, but line 49 sends the child through the ordinary Birth.Throw. TraitDeal.cs:24,33–36 draws every plain mark without an inheritance or birth exclusion. v6/content/units/traits.json:35–36 contains Scarred and Sharp-eyed as the two marks. Making.cs:18–21,53 preserves the child's ticket traits. For example, v6/content/events/events.jsonl:193 requires Scarred.

*Rule:* Units.md §10, A child of two mercs, steps 10–11 under points 3998, 4001 and 4032, explicitly excludes Scarred because nobody is born with it.

### h7. Auto forgets the inputs that starved production needed

`Work/Weeks.cs:57`. **Checked:** Holds.

In week 33, a tier-2 Farm with a level-3 farmer needs 2.63 fertilizer for its Manure Cart. It has 2.62 and the Pasture has no worker that week. The cart correctly fails, but the book records zero fertilizer wanted. In week 34, give a two-tile Auto Pasture a level-3 worker, allow eggs, milk and fertilizer, provide sufficient milk inputs, and have 1 egg and 2 milk with no previous demand for either. Auto chooses eggs and milk. It should see fertilizer at −0.01 after demand and make it first. The Farm can consequently remain short another week.

*Proof:* Work/Turns.cs:122–129 already computes how much the toggle wanted. Work/Weeks.cs:56–57 calls Use only when it ran. The same loss occurs for stopped and partially supplied recipes at :71–75, where actual use is passed as both actual and wanted. Stock/Accounts.cs:26–31 supports recording unmet demand, including zero actual consumption. Stock/Spoiling.cs:29 closes the book. Work/Weeks.cs:37 and Work/AutoPainter.cs:45–47,63 rank goods using that book's Wanted.

*Rule:* docs/design/v6-modules/Stock.md §§4 and 7, rule 1232, requires recording what would have been consumed with enough stock. Work.md §10, Auto, ranks goods by stock minus last week's wanted amount.

### h8. Buy all missing tiles undercounts partially filled Auto tiles

`Work/Turns.cs:63`. **Checked:** Holds.

In spring of week 33, a tier-2 Auto Farm has two tiles, one level-3 farmer producing 2.00 work, and vegetables, flax, grain and fruit unlocked. Set each Make until to 3, with each good's stock equal to last week's demand. Each capped tile takes approximately 0.51955 work. The first two leave 0.96 work. MissingTiles reports one more tile, although a third capped tile leaves about 0.44 work that a fourth would use. The one-press purchase buys only one for 10 gold instead of two for 21, and productive capacity remains idle.

*Proof:* Work/Turns.cs:61–65 limits its trial to ceil(plan.Wasted) extra tiles. This assumes each additional tile consumes a full work point. Work/Tiles.cs:160–169 reduces the work taken when a limit is reached, and Work/AutoPainter.cs:45–52 then selects another good. All four recipes exist in v6/content/work/recipes.json:49–55 and take 0.19050 work per unit. Views/Tiles.cs:85 exposes the underestimated count.

*Rule:* docs/design/v6-rules.md 2165. Work.md §§7 and 10, Missing tiles, requires counting the additional tiles that would actually receive work.

### h10. An Attribute trade can throw when only one attribute can decrease

`Items/UsesThatReshape.cs:62`. **Checked:** Holds, and is very rare.

A rare recruit arrives with the five rolled attributes 5.0, 5.0, 5.0, 5.0 and 10.0. In week 60, inspect an Attribute trade for that recruit. The odds calculation divides by zero. Using the item directly can also throw if the 10.0 attribute is chosen to increase, since none of the others can decrease. Only feasible pairs of distinct attributes should be offered and drawn.

*Proof:* Units/Making/Birth.cs:27–39 rolls the five attributes independently, and v6/content/units/numbers.json:2 gives 5 a positive weight. Items/UsesThatReshape.cs:58 accepts every target. Units/Reshaping.cs:57–63 computes Part(one.Down, down - other.Down), which has a zero denominator when other is the sole possible decrease. Core/Rounding.cs:10 rejects zero. In the actual draw, Units/Reshaping.cs:48 excludes the chosen increase from the decrease weights, and Core/Dice.cs:25–26,39–41 rejects the resulting zero total. This case is possible but exceptionally rare.

*Rule:* docs/design/v6-modules/Items.md §§3 and 10, Attribute trade, requires showing the possible outcomes and moving two different attributes within 5–15.

### h11. Battle-item upkeep can be rounded down by a tenth

`Items/BattleItems.cs:26`. **Checked:** Holds: a tenth of one good.

In week 70, deal a level-7 quest with a tier-2 War Room and no other effectiveness modifiers. Its stored work is 4.64. With a tier-2 Arsenal, one whetstone should cost 4.64 × 10 × 0.33333 ÷ 1.90 ÷ 1.10 = 7.400245… stone, rounded upward to 7.5. The game charges 7.4. A squad with exactly 7.4 stone can pack and use the item despite being short.

*Proof:* Quests/Dealing/Worth.cs:15–16 and v6/content/balance.json:48,966 give 4.72 × 1.10 ÷ 1.12, stored as 4.64. Items/BattleItems.cs:24–26 rounds the intermediate gold to 15.47, then divides into an Amount of 8.14, then 7.40, before UpToTenth. Core/Amount.cs:14–17 rounds at each operator. Quests/Packing.cs:12,20–21,39 uses the result for affordability, and Quests/Walking/Walks.cs:55 pays it.

*Rule:* docs/design/v6-modules/Items.md §10, Battle items. Quests.md §10 rule 21. docs/design/v6-build.md §3 requires multiplication first and a single final division. v5-old-game/src/engine/quest/items.ts:45–51 applies the upward rounding to the complete expression.

### h13. A late epithet reply remains eligible for an extra week

`Epithets/Earning.cs:39`. **Checked:** Holds: `RoundBegins` has already counted on, then `NextRound` counts once more.

Ann earns Master of Cooking at the end of week 30. The written name is available in week 31. Leave the AI reply outstanding and end week 31. During week 32 the old request is still open and a reply can replace the name already used for the previous week. It should have expired when week 31 ended.

*Proof:* Week/Order.cs:39 raises the request round before Epithets.Look at :74. Earning.cs:39 additionally passes AskedFor.NextRound. Asks/Asking.cs:21 therefore stamps the request with the round after the one already begun. CloseOld at :45–47 tests strictly less than the current round. Epithets/FromAi.cs:31–35 accepts the surviving reply and rewrites the name. v6/apps/game/Screens/OpenGame.cs:155–158 drops requests for newly joined people and quest talk, but does not include NicknameOf.

*Rule:* docs/design/v6-modules/Asks.md §§2, 4, 8 and 10, D-0720. Requests made during End Week already belong to the coming round. Epithets.md §8 places the request during End Week for the coming week.

### w4. Last Word can be awarded when its owner fell after the boss

`Epithets/AboutQuests.cs:73`. **Checked:** Holds.

In week 90 Ann's poison alone kills a Nightmare boss while she is still standing. Another surviving enemy knocks her down a second later. Bob finishes the fight. Ann receives Last Word even though she saw the boss die. The deed requires her to have been down already when the poison killed it.

*Proof:* The WhileDown condition tests only did.Fell is not null. Quests/Walking/FightSummary.cs:74–99 records who was down at the end and the boss's killer separately, without comparing their fall order. Fight/Battles/Battle.cs:122 continues until all foes are down. A boss can have accompanying enemies under Fight/Foes/Dealing.cs:30–43. This occurs with a single poison source, independently of the known poison attribution issue.

*Rule:* docs/design/v6-rules.md points 3371 and 3731. docs/design/v6-modules/Epithets.md §9, StruckDownBoss. The precise deed is in v6/content/text/en/epithets/epithets.json:27.

### w6. Stock Up can leave an affordable winter supply behind

`Trade/Stall.cs:103`. **Checked:** Holds: one unit too few.

In week 11, immediately before the first winter, the company has 11 gold, no water and needs one water per week. Stock Up buys two water for 8 gold and leaves 3 gold. Three water cost exactly 11 gold under the Market's rounding rule. The company enters winter one water shorter than it needed to.

*Proof:* AffordedBy starts at 1100 / 190 = 5 units. Five cost 19 gold. Its next estimate is floor(5 × 1100 / 1900) = 2. Since two cost 8, the loop stops without checking three. StallPrice at lines 31–36 rounds three units costing 11.4 to 11. StoresFor uses the underestimated quantity at line 53.

*Rule:* docs/design/v6-modules/Trade.md §10 rules 3 and 6, points 1497 and 1520. docs/design/v6-modules/Calendar.md §10 puts the first winter in weeks 12–15.

### w12. Ambush is described as lasting twice as long in ordinary fights

`Views/FightWords.cs:37`. **Checked:** Holds.

In week 55 take a Hard quest with Ambush and no countering charm. The quest's modifier description says the squad is slowed for 20 seconds during its opening fight. Normal speed actually returns after 10 seconds. Only the boss fight lasts 20 seconds under Ambush.

*Proof:* AboutMod always substitutes SecondsWithBoss. Views/QuestShown.cs:34 creates one description for the whole quest, displayed in v6/apps/game/Playback/QuestSigns.cs:18. Fight/Battles/ModsInPlay.cs:30 selects Seconds or SecondsWithBoss according to the enemies in the current fight. v6/content/fight/foe-mods.json:2 sets them to 10 and 20.

*Rule:* docs/design/v6-modules/Fight.md §10 rule 23, Ambush.

## Lag: nobody has measured whether it is felt

### p13. Generating each recruit repeatedly scans and copies the company's entire name history

`Units/Making/Names.cs:17`. **Checked:** The code does what is said.

In a company with thousands of previously generated people, every new recruit or captive rebuilds lookup sets from all used names and copies the saved sequences again. This continues after those people are forgotten. Once a surname pool runs dry, finding its oldest used surname can additionally search the entire pool for each unrelated historical surname. A batch of newcomers repeats that work for every person.

*Proof:* Names.cs:17,27,34–36 rebuilds both HashSets, materializes available names and uses used.Family.First with a nested list.Family.Contains. Lines 53–54 scan and copy the histories again when recording a name. Units/ComingAndGoing.cs:59–70 deliberately retains used names during cleanup. Finds/Covering.cs:86 calls Make for each generated person. The supplied name data has 54,581 distinct given names and 32,474 distinct surnames, so history can grow far beyond the active roster. The repeated history work grows quadratically over successive distinct arrivals.

*Rule:* v6-rules.md points 1326, 2209 and 3740 establish the no-lag requirement. Units.md §§2 and 10, D-1186 and point 4239, require the name history to survive departures and cleanup.

### h14. Listing relics for a faction request recopies the entire collection for each candidate

`Relics/Wearing.cs:17`. **Checked:** The code does what is said; only while a faction asks for a relic.

By week 600, suppose the company has retained 1,000 opened relics. Listing the choices for one unpromised faction request for a relic constructs the full list once to offer the choices and again for each of the 1,000 candidate checks. That means over a million relic-row visits and repeated large array copies for a single list. The cost grows quadratically with the collection, even though the requested relic type and stock have not changed.

*Proof:* Trade/Promising.cs:167 enumerates reading.Relics() to create HandOverRelic commands. Core/Reading.cs:118–119 calls Refuse for every offered command. Trade/Promising.cs:45,67 then calls reading.Relics().Any for each ID. Relics/Wearing.cs:17 filters and materializes the complete collection before Any can short-circuit. Core/Seq.cs:36–38 copies the enumeration into arrays. There is no derived cache for Relics(), although Wearing.cs:14 provides direct lookup by ID. The operation count follows from the code. Elapsed lag was not measured.

*Rule:* docs/design/v6-rules.md 1326, 2209 and 3740. docs/design/v6-build.md §1 requires responsive clicks and lists that avoid repeating expensive work for every candidate. Trade.md §10 rule 16 supplies the relic-request path.

## Not a bug: still to be built

### w1. The Embassy has no way to assign its empty tiles to factions

`Views/Tiles.cs:79`. **Checked:** The Embassy's screen is task 6.9.

In week 20, build the Embassy and assign Ann as envoy. Its tiles start empty. Opening the building offers no faction to paint onto a tile, so Ann produces no favour. Assigning 3 WP to the Elven Woods should produce 6 favour before decay.

*Proof:* TilesView filters recipes through GoodOf(recipe.Makes) and returns null when none survive at line 80. Every Embassy recipe makes a favour/ holding, which Stock/Holdings.cs:12 cannot resolve as a Good. Work/Painting.cs:86–94 starts this building empty. Views/Inside.cs:36–39 supplies no alternative faction painting controls, and the game screen's tile commands come from TilesView.

*Rule:* docs/design/v6-modules/Views.md, Embassy row, line 82. docs/design/v6-modules/Factions.md §10 rule 5, points 377 and 352.

### h12. The AI never receives the front-page event request

`Events/Coming/Newspaper.cs:98`. **Checked:** Events told by the AI are task S4.

In week 50, with Quest stories enabled, a raid or ordinary event is selected for the newspaper. Its written title, story and front-page comment remain the only versions available. No request is made for the AI to retell the event, even if the server is ready and the player has credit. The event should produce one request containing all three parts.

*Proof:* Events/Coming/Newspaper.cs:89–100 stores the story and emits EventCame without asking. Its EventCame listener in Records/Memories/BetweenPeople.cs records memories. Records/Paper/Printing.cs:19–34 creates the front comments separately. Records/Paper/FromAi.cs:34–40,63–75 explicitly excludes the front from CommentsDealt because it expects the event's own request. No event Dealt type, Ask call or reply handler exists in the simulation. Asks/Module.cs:16–25 only handles kinds supplied by their owners.

*Rule:* docs/design/v6-rules.md 4218. Asks.md §§9–10, An event told, including 4286. Events.md §11, rule 1484, says AI retells written events.

## The same as another

### h2. Forgetting a pupil's skill can leave two people in a lesson that never progresses

`Items/UsesThatReshape.cs:27`. **Checked:** Same as p1.

In week 30, Ann has Melee as her main skill and Cooking as her only other non-common skill. Begin a Cooking lesson with a level-5 teacher, then use Risky new skill on Ann. Cooking is removed. Every subsequent week the lesson can still take both people away from their jobs, award Ann zero XP and remain unfinished. The player must discover and stop it manually. Asking for that lesson's prospect also throws because Cooking is missing.

*Proof:* Items/UsesThatReshape.cs:26–28 picks the new skill before forgetting the old one. Units/Reshaping.cs:30–41 removes Cooking and emits SkillForgotten. Training/Lessons.cs:93–95 stops lessons for three other facts but never SkillForgotten. Training/Prospects.cs:91 treats the missing skill as level 0, so Training/LearnSkill.cs:23–26 permits the lesson. Lessons.cs:100–133 seats both people and keeps the lesson while level 0 is below its target. Units/Learning.cs:36 awards zero for a missing skill. Training/Prospects.cs:120 directly indexes the removed skill.

*Rule:* docs/design/v6-modules/Items.md §10, Risky new skill. Training.md §3 prohibits teaching a skill the pupil lacks, and §§7–10 require a valid prospect, XP and an attainable end to the lesson.

### h5. A hunger departure can give thralls full Terror after they consumed goods at half Control

`Needs/SpiritsOf.cs:87`. **Checked:** Same cause as p10.

In week 50, two mercs occupy a tier-2 Holiday Room with Thralls Welcome. Two idle level-6 thralls are waiting. A level-1 torturer provides 4 Control against 7.84 Defiance. One vacationing merc leaves after a third thirsty week. With five fully stocked tier-1 thrall goods, no water, no staff bonuses or moods, each thrall consumed goods at 51.02% Control but can finish with 15.55 Terror instead of 7.93. Their carried level rises from the expected 3 to 4. The newly vacant holiday place has effectively applied retroactively to Terror alone.

*Proof:* Week/Order.cs:51–56 counts vacation, uses goods, handles hunger and then sets spirits. Needs/Portions.cs:62,69 uses the first Control share. Needs/GoingHungry.cs:43–44 immediately removes the merc. Vacation/Holidays.cs:67–71,96–115 removes their stay and dynamically fills the vacancy with both thralls. Needs/Keeping.cs:13–21 excludes them from Defiance on the next calculation. SpiritsOf.cs:87 asks for Control again, now receiving 100%. The derived value depends on the changed vacation and resident rows, so its earlier value is not retained.

*Rule:* docs/design/v6-rules.md 4154 and 4156. Needs.md §§8 and 10, rules 1433 and 1478, use the week's Control share for both consumption and Terror. Vacation.md §§8 and 10 establish the week's vacation assignments.
