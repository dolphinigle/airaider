# The findings, checked

Each was looked up in the code of 172bbcb482 by Claude (read, not run). e8 is the same as q3. Paths from `v6/packages/` unless they begin with `v6/`.

## For folder 1: a crash, a save, or something the player can't finish or gets wrongly

### q1. Dealing a hazard with no available room can stop End Week

`simulation/Quests/Dealing/Checks.cs:55`. At the end of week 40, with only women enabled, the board deals a Hard quest with three checks at the Forest Camp. The gold prize takes r6 and Healing takes r4. Both rooms available for Wound are now occupied. The other mild hazards have male-only curios. A roll of 50% for the remaining check forces Wound and throws an exception while dealing week 41. A permitted Gate still has three available rooms, so the board could have been completed.

*Proof:* Throw returns `grave ?? Holds.Wound` whenever `mild.Count == 0`, bypassing CanBe. Stand at lines 69–70 then calls `_dice.Pick` on an empty array. Core/Dice.cs:25,35 rejects a zero count. The room and gender combinations are present in v6/content/quests/places.jsonl:101. The three-check Hard shape is in v6/content/quests/difficulties.json:3. Filling.cs:91–100 allocates the prize before the hazards.

*Rule:* docs/design/v6-modules/Quests.md §10 rules 9, 17 and 18. Each check needs a suitable unused room and unavailable hazards must be passed over. docs/design/v6-rules.md points 273 and 3845 govern the picture setting.

*Test:* No targeted case. Quests.Tests/WayTests.cs tests room uniqueness and samples 150 Hard quests with women enabled in WhoIsNotToBeSeenIsNotMet. It does not force this room allocation.

### q2. The quest board throws when nobody in the company can go

`simulation/Quests/Trying/Fitting.cs:43`. In week 30 the company's three remaining mercs each have two wounds. They lose a fight, each takes a third wound, and none receives treatment. Opening the next board asks for the best squad even though everybody is laid up. The calculation throws instead of showing no chance and allowing Auto to report that nobody can go.

*Proof:* Squads.cs:22–27 excludes laid-up units. With zero candidates and an empty plan, Choose at Fitting.cs:100 returns one empty combination. The `!hasMerc` branch at line 44 admits it and line 46 scores it. Attempt.cs:40 calls ChecksAhead, which calls `squad.MaxBy` in Walking/Skills.cs:16,39. Its element type is a nonnullable Id<Unit> struct, so an empty sequence throws. Chances.cs:20 checks CanLeave only after fitting. BoardPage.cs:52 requests this calculation and v6/packages/session/Session/Answers.cs:27–30 rethrows the worker failure.

*Rule:* docs/design/v6-modules/Quests.md §3, AutoSquad, and §10 rules 39 and 45. A card has no estimate when no full squad with a merc can go. See also docs/design/v6-rules.md points 3125 and 3749.

*Test:* No. Quests.Tests/AutoTests.cs ItTakesWhoeverThereIs leaves two eligible people. ChanceTests.cs ACardShowsItForThoseWhoWouldGo also leaves eligible people when testing an incomplete squad.

### e1. Two companies with the same name overwrite each other's saves

`session/Session/Saves.cs:38`. Play the Mudlarks to week 80 and save as Home. Start another company called Mudlarks and save twice as Home. The first company's manual save and its backup are gone. Both companies also share the current autosave and the three-week retention limit.

*Proof:* PathOf uses NameFor(about.Company) for the folder and the kind or title for the filename. DropOldWeekStarts at lines 45–48 uses the same folder. GameSession.cs:48–53 creates a distinct random company number, but neither path uses it. SaveFile.cs:31–32 replaces the previous generation. The CLI even uses the same name, New company, at every launch in v6/apps/cli/Cli/Program.cs:23.

*Rule:* v6-rules.md 1288 and v6-build.md §9. SaveFile.cs:11 explicitly states that two companies of one name are still two.

*Test:* No. SessionTests.TwoTitlesThatLookAlikeInAFileNameStayTwoSaves checks different titles. PostTests.TwoCompaniesOfOneNameNeverShareAnAnswer checks AI answers only.

### e5. Replaying an older save immediately deletes the new week's automatic save

`session/Session/Saves.cs:48`. Reach week 60 with automatic starts for weeks 58, 59 and 60. Load a personal save from week 20 and play through week 23. Each newly written start for weeks 21, 22 and 23 is immediately deleted. The player cannot return to any of the last three starts on the replayed timeline.

*Proof:* GameSession.cs:194–195 writes the new start. Lines 252–253 immediately call DropOldWeekStarts, which sorts filenames in descending lexical order and deletes everything after the first three. The older timeline's higher week numbers always win, regardless of when the player actually reached them.

*Rule:* v6-rules.md 1288. v6-build.md §9, 1288 and 4149.

*Test:* No. SessionTests.TheStartsOfTheLastThreeWeeksStay checks only uninterrupted forward play through week 6.

### e4. An interrupted save replacement can hide both valid copies

`session/Session/SaveFile.cs:31`. In week 50 overwrite a manual save. If the game stops after moving the old save to .before and before moving .new into place, the save disappears from Load on restart. Both generations can still be intact on disk.

*Proof:* Write performs two separate moves at lines 31–32. Saves.cs:18–19 enumerates only files ending in .save. Neither remaining file matches. Even opening the original path directly calls File.ReadAllBytes at SaveFile.cs:45, whose missing-file exception is outside the UnreadableSave fallback in Saves.cs:25–26.

*Rule:* v6-build.md §9 requires the last good save to be kept through replacement. v6-foundations.md §6 specifies crash recovery.

*Test:* No. SessionTests.ABrokenSaveOpensAsTheOneBeforeItAndOneAloneIsRefused corrupts an existing primary file. It never removes the primary between the two moves.

### e6. Missing content can silently load an older generation of the selected save

`session/Session/Saves.cs:26`. Save Home in week 20, build the Smithy, and overwrite Home in week 30. Open it with changed content that no longer contains the Smithy. If the week-20 backup needs no missing content, the game silently opens week 20 instead of refusing the selected week-30 save and identifying the missing building.

*Proof:* GameSession.cs:76–83 puts both reading the file and checking for dead content keys inside Saves.Open. Missing content throws UnreadableSave, exactly the exception caught by Saves.Open to retry .before. The fallback does not distinguish damaged data from incompatible content or tell the caller which generation opened.

*Rule:* v6-foundations.md §6 requires a save with a missing content key to be refused with the key's name.

*Test:* No. SessionTests.ASaveThatNeedsSomethingContentNoLongerHasIsRefused creates only one generation. The separate backup test covers damaged data.

### e2. Well prepared can never register a hit against an elemental weakness

`simulation/Records/Goals/Awaited.cs:38`. In week 6 Ann hits an enemy with its weak element. She later satisfies every other step of Well prepared. The weakness step stays unfinished indefinitely, withholding the decoration and keeping Three together locked even after The first upgrades is done.

*Proof:* v6/content/records/goals.json:57 specifies WeakSpotWasHit alone. Quests/Walking/Conditions.cs:49 requires cast.Told to be FightEnded. Walks.cs:135 emits that fact, but Core/Languages/Casting.cs:35–40 indexes only Told and nested AnyOf conditions. Awaited.cs:46 therefore checks this step only with Cast.Nobody. No path supplies the required fight. The dependent goal is at goals.json:55.

*Rule:* Records.md §§9–10, 2987. v6-rules.md 2566, 3186 and 3770.

*Test:* No. Quests.Tests/AskingTests.cs:46 supplies FightEnded directly. Records.Tests/GoalTests.cs checks individual conditions, and FollowingTests does not exercise this fight through goal dispatch.

### q3. New raids inherit quest conditions that expired last week

`simulation/Quests/Dealing/Filling.cs:22`. A two-star Blood Moon event occurs in week 30 and lasts that week only. Raiders arrive in week 31. Their new card receives 40% more enemy HP and approximately 40% more reward, while the ordinary cards correctly lose the Blood Moon. The raid keeps those changes through week 34. Losing or ignoring it also increases the amount plundered. The new raid should have been dealt without the expired condition.

*Proof:* Week/Order.cs:78–84 advances the week, creates threats and news, then deals the ordinary board. Events/Threats/Raids.cs:29 immediately calls AddCard, which fills the card at Quests/Boards.cs:49,122. Filling.cs:22 reads all conditions from Lying.cs:21, and Touches checks applicability but never LastWeek. The only expiry call is Boards.cs:82, after the raid was filled. Filling.cs:31,39 stores the increased budget and condition. Events/Threats/Raids.cs:78 bases plunder on that budget. The one-week Blood Moon exists in v6/content/events/events.jsonl:6909.

*Rule:* docs/design/v6-modules/Quests.md §10 rule 7, conditions active when a card is dealt. docs/design/v6-modules/Events.md §10 rules 12, 16 and 17, condition duration, raid lifetime and plunder.

*Test:* No. Quests.Tests/LyingTests.cs ABloodMoonLiesOnAll checks expiry on the ordinary board, ACardKeepsWhatItWasDealtUnder checks existing cards, and AFightAtHomeIsInNoLand checks location filtering. None deals a new raid between WeekTurns and DealBoard.

### e7. The Embassy opening grants the first faction favour twice

`simulation/Events/Coming/Newspaper.cs:97`. At world level 9, with elves forming the largest group of mercs, open the Embassy in week 40. When its opening is published, the Elven Woods receive 20 favour instead of 10. That can immediately reach an additional faction threshold.

*Proof:* Newspaper.Tell first runs Bring at line 94, then doing.All at line 97. Brought.cs:16–19 adds the fixed 10. The matching Embassy row e1384 in v6/content/events/events.jsonl:1338 also contains MovesFavour for the Elven Woods. ToTheFort.cs:60–64 adds another rounded 85.5 × 6% ÷ 0.5 = 10. All nine Embassy opening rows have this second effect.

*Rule:* Events.md §10 rules 11 and 23. Rule 23 fixes the Embassy's opening at +10 favour.

*Test:* No. DoingsTests.FavourComesAndGoes selects a random favour event. It does not combine an Embassy opening fact with its event row.

### e9. Two factions' debt collectors can arrive without mandatory news

`v6/content/events/events.jsonl:2775`. In week 50 the Southern Isles are owed at least 10 favour, their may-raid event has happened, and their collectors arrive. Most mercs are elves. The collectors' four-week quest appears without its mandatory front-page warning, and a queued or random event can take its place. A victory also fails to count as a raid beaten on the year's page. The Wolfkin Tribes have the same problem.

*Proof:* The only Southern Isles arrival row, e2870, and Wolfkin row e5162 at line 4993 require SendsFirstEnvoy. Factions/InContent.cs:49,57–58 checks the largest group of mercs, unrelated to the collecting creditor. Events/Threats/Raids.cs:39–44 has already created the card. Events/Coming/Newspaper.cs:51–60 drops the uncast announcement and returns false. Records/Report/Report.cs:104 identifies a raid solely from its published story. Events.md §12's acknowledged missing story concerns losing to collectors, not their arrival.

*Rule:* v6-rules.md 3433 and 4237. Events.md §10 rules 1, 19 and 22.

*Test:* No. ThreatsTests.WhoWeOweCollectsAboutEvery24Weeks uses the Orc Horde and checks the arrival fact and quest, without checking publication. YearPageTests supplies a raid story explicitly.

### e3. The running game never writes achievements or completed goals to the profile

`session/Session/GameSession.cs:227`. Finish The first quest in week 2 and earn a first epithet in week 30. The current company's state records both, but neither enters the player's permanent profile. Loading an earlier save or moving to another company leaves no permanent record of these accomplishments or their four points.

*Proof:* Accept only enters facts through _place.ProfileRules, which defaults to an empty sequence at line 12. Neither production constructor supplies any rules, in v6/apps/game/Screens/OpenGame.cs:267 or v6/apps/cli/Cli/Program.cs:20. The only ProfileRule.On registration in the repository is a test fixture. This affects writing achievements now, independently of the planned replacement for the new-company screen.

*Rule:* v6-rules.md 2920, 2998, 3723 and 3741. Records.md §§5, 10 and 12. v6-foundations.md §6.

*Test:* No. SessionTests.TheProfileKeepsTheFirstTimeOfAllGamesAndLosesNothing supplies its own Made rule at SessionTests.cs:55. FollowingTests supplies earlier progress directly to BeginGoals.

## Small: real, can wait

### q5. Undying discards later poison damage in the second a foe rises

`simulation/Fight/Battles/Battle.Hurts.cs:124`. In a week 80 Nightmare fight an Undying boss has 5 of 1,000 HP left. Two mercs have poison ticks due in the same second, worth 6 and 9 damage after modifiers. The first tick kills its first life. The second is consumed against zero HP, then the boss rises with 1,000 HP. It should rise after the first tick and take the second one, leaving 991 HP. This can change whether the squad survives the next attack.

*Proof:* SufferVenoms calls venom.Next for every poison before calling After once at line 129. Hurt at lines 28–29 caps each payment at current HP. After at lines 50–54 is where Undying restores HP. Combatant.cs:22–26 advances the payment even when no damage lands. The corresponding v5-old-game/src/engine/fight/sim.ts:425–426 resolves downFoe inside the loop and explicitly continues ticking after an Undying foe rises.

*Rule:* docs/design/v6-modules/Fight.md §10 rules 16 and 24. The combined Ticked entry in §5 describes recording one second of damage. The earlier game's resolution order is explicit in v5-old-game/src/engine/fight/sim.ts:425–426.

*Test:* No targeted case. Fight.Tests/BattlesTests.cs PoisonIsPaidInThreeWholeSeconds uses one poison. FoeModsTests.cs TheUndyingRiseOnce uses direct hits. V5FightsTests.cs compares a fixed collection of fights.

### q6. The largest poison tick receives credit for another merc's killing tick

`simulation/Fight/Battles/Battle.Hurts.cs:129`. In week 90 a Nightmare boss has 10 HP left. Ann's poison deals 7, then Bob's deals the remaining 3. Bob has already fallen. Ann is recorded as killing the boss, and Bob misses the Last Word epithet and its Glass Serpent Cup reward. Bob's poison delivered the killing damage. Ann should remain the largest contributor in the combined damage entry.

*Proof:* Lines 120–129 select `worst` by the largest individual damage and pass it to After, which emits Fell with that person's identity at line 65. Quests/Walking/FightSummary.cs:72,99 uses Fell.By for the boss killer. Epithets/AboutQuests.cs:71–73 and v6/content/epithets/epithets.json:27 award Last Word using that identity. Fight/Battles/Blows.cs:61–69 distinguishes the largest contribution in Ticked from the cause of Fell. v5-old-game/src/engine/fight/sim.ts:426 records the actual lethal poison's owner in downBy.

*Rule:* docs/design/v6-modules/Fight.md §5, Ticked and Fell, and §10 rule 16. docs/design/v6-modules/Quests.md §5, QuestEnded. docs/design/v6-rules.md point 3731 governs recording deeds for epithets.

*Test:* No. Epithets.Tests/ByTheirQuestsTests.cs TheLastWord supplies an already attributed boss kill. Quests.Tests/FeatsTests.cs uses a single synthetic Ticked entry. Neither checks ownership across overlapping poisons.

### q4. The board counts battle items whose goods have already been spent

`simulation/Quests/Trying/Chances.cs:20`. In week 45 Ann packs a climbing rope for an otherwise safe Hard quest. The best squad member's effective skill equals the Gate's level, so the rope raises the displayed chance from 85% to 100%. The player then promises the remaining rope stock to a goods request. The board still shows 100%. At departure the climbing rope stays home and the Gate has a real 15% failure chance. The estimate should reflect the items that can actually leave with the squad.

*Proof:* Packing.cs checks affordability when Pack is issued. Trade/Promising.cs:58,148–151 and Stock/Accounts.cs:61–64 allow a later delivery to consume those goods. Fitting.cs:12–13 retains the planned items. Chances.cs:20 and Attempt.cs:29–40 pass that unadjusted squad to the estimate, and Walking/Skills.cs:35 counts every planned item. Walking/Walks.cs:51–57 independently removes unaffordable items before the real walk. Stock availability is absent from the estimate path.

*Rule:* docs/design/v6-modules/Quests.md §8 SquadLeaves and §10 rules 24, 42, 43 and 45. The estimate uses the walk's rules and counts the equipment taken. docs/design/v6-rules.md points 2221, 3125 and 3749.

*Test:* No combined test. Quests.Tests/WalkTests.cs WhatIsGoneStaysAtHome verifies departure without missing items. ChanceTests.cs AGateIsAllThatCanGoWrongOnASureQuest verifies the rope's odds without spending its goods afterwards.

### e10. A large XP award can erase a skill milestone and give the first to the wrong merc

`simulation/Records/Memories/WhatTheyDid.cs:74`. In week 41, at world level 9, Ann receives event e0456 after winning a quest. Her main skill is level 9 with zero XP, adequate stars and morale carrying at least level 11. The 103 XP pays 45 and 53 for two levels, leaving her at 11 with 5 XP. She gets no Rare first-at-10 memory. Bob can later reach exactly 10 and receive Ann's first.

*Proof:* Events/Doings/ToPeople.cs:72–78 gives the whole award at once. Units/Learning.cs:101–115 crosses as many levels as the XP permits, but PutSkill at line 93 emits only the final SkillLevelRose. ReachLevel checks only rose.Level and returns when 11 has no memory kind. Its separate NoteLevels scan runs on joining or changing standing, not on this gain. The XP costs are in v6/content/balance.json under units/growth/units.

*Rule:* v6-rules.md 4163, 4254 and 4256. Records.md §§2 and 10. Events.md §10 rule 12 specifies 103 XP for this award.

*Test:* No. MemoryTests.OnlyTheFirstMercAtALevelIsTheFirst explicitly emits a separate SkillLevelRose for every integer level. DoingsTests checks shared XP without crossing this milestone.

### e11. Repeat master epithets lose their person and never make the small news

`simulation/Records/Report/Heard.cs:45`. Ann reaches Cooking 21 in week 90 and earns the first Master of Cooking event. Bob reaches Cooking 21 in week 120. He earns the epithet, but the following newspaper has no small news about him. The same failure affects the other master-of-skill epithets.

*Proof:* The shared news row n0888 at v6/content/records/news.jsonl:730 places all its Told conditions naming A inside AnyOf. Core/Languages/Casting.cs:46–54 binds roles only from top-level Told conditions. Lines 86–88 test nested matches as booleans and discard the resulting cast. Heard therefore saves a null A. Every story in n0888 requires a gendered A, so Events/Coming/Stories.cs:15–18 and Records/Paper/PickNews.cs:47–49 eliminate all of them. NewsToCome.cs:34 correctly excludes repeats from the front.

*Rule:* v6-rules.md 2989 and 3322. Epithets.md §10 explicitly describes the second master receiving small news.

*Test:* No. Epithets.Tests/EarningTests.AMasterOfSomethingCanBeSeveral verifies the two earning facts. NewspaperTests.AnEpithetEarnedAgainIsNoEvent verifies that repeats skip the front. Neither checks the resulting small news.

### e12. A thrall alone can complete the merc vacation goal

`v6/content/records/goals.json:50`. Build the Holiday Room and buy Thralls Welcome before any merc takes a vacation. In week 35 keep every merc working and leave one thrall idle. That thrall's first vacation week completes Have a merc on vacation for a week, finishes The first vacation, and awards the Potted Palm.

*Proof:* The goal's condition is just Told(WasOnVacation), with no unit binding or StandingIs check. Vacation/Holidays.cs:100–106 admits thralls after the upgrade and line 84 emits the same fact for every guest. Records/Goals/Awaited.cs:50–51 accepts it and Following.cs:59–64 completes the goal and grants its reward. The English step explicitly specifies a merc in v6/content/text/en/records/goals.json:50.

*Rule:* Records.md §§9–10, 2987, and the stated condition of The first vacation. Vacation.md §10 distinguishes the two standings.

*Test:* No. GoalTests.AWeekOfAFullFortGoesIntoTheGoals uses a fort with mercs already on vacation. HolidaysTests checks thrall admission separately.

### e13. The Embassy can jump ahead of other openings from the same week

`simulation/Events/Coming/NewsToCome.cs:28`. With no older news waiting, build the Embassy first and the Inn second during week 20. In ordinary weeks 21 and 22 the Embassy is announced and paid first, then the Inn. The Inn's opening should come first even though the player built it second.

*Proof:* Every BuildingBuilt fact receives Rank.BuildingOpens. Events/State.cs:16 has no separate Embassy rank. NewsToCome.cs:46–47 sorts equal weeks and ranks by the waiting row's ID, preserving construction order. Both buildings have qualifying opening events, and the rewards are delivered only when each is told.

*Rule:* Events.md §10 rules 2 and 3, 3433 and 3435. The specified same-week order puts other building openings before the Embassy.

*Test:* No. NewspaperTests.TheQueueHasItsOrder compares an Inn, an epithet and a Prison from another week. It never queues the Embassy alongside another opening.

### e14. The paper reports XP that a vacationing person never received

`simulation/Events/Doings/ToPeople.cs:78`. At world level 9 in week 42, Ann and Bob are the only two cooks and Ann is on vacation. Event e7015 splits its award into 26 XP each. Bob receives his share and Ann receives zero, but the saved event says Ann gained 26 Cooking XP too.

*Proof:* Teach calls GiveXp and discards its returned counted amount, then puts the proposed amount each into the deed at line 79. Units/Learning.cs:37 returns zero for Resting, and Vacation/Holidays.cs:72 sets growth to zero. Newspaper.cs:97–98 stores that incorrect deed in the permanent story. The split itself follows the vacation rule.

*Rule:* v6-rules.md 4167 and 4192. Vacation.md §10 explicitly says those on vacation receive none of an event's XP. Events.md §2 defines the stored deeds as what the event did.

*Test:* No. DoingsTests.WhatIsLearnedIsSharedByThoseWhoCan checks four active cooks. HolidaysTests.TheyUseATenthAndLearnNothing checks learning eligibility without checking event text.

## Lag: the code does what is said, whether it is felt nobody has measured

### e16. The session serializes the whole company three times per completed week

`session/Session/GameSession.cs:194`. End week 640 in an old company. The entire history is serialized and flushed before the week calculation can begin. On returning to the fort, the same resulting state is serialized twice more for the current save and the week start. Ending another week quickly queues it behind those writes. The wait grows with accumulated papers, memories and retained people.

*Proof:* BeginWeek queues Write at line 145 ahead of the calculation at line 149 on the same FIFO Worker. ArriveHome calls Write twice at lines 194–195. Each invocation independently calls _rules.Save(state) at line 252. Core/Save.cs:26–37 serializes every part and copies the finished buffer. SaveFile.cs:29 flushes each file to disk. The two post-week saves have identical simulation state.

*Rule:* v6-rules.md 1326, 2209 and 3740. v6-build.md §§1 and 9 require responsive week processing and the automatic saves.

*Test:* Partly. FullFortTests measures simulation work and save size separately. SessionTests verifies the save sequence using a small fixture. Neither covers the full old company's serialization and disk queue during repeated End Week commands.

### e15. Each new event rebuilds indexes over the entire newspaper history

`simulation/Events/Coming/Newspaper.cs:13`. After forty years, printing a new event requires revisiting hundreds of old stories to find this week's front. On a quest week, finding the story for the quest can require a second pass over the history. The cost of ordinary weeks grows with every year retained.

*Proof:* ByWeek and ByCard at lines 13–15 both derive from the complete EventState.Told table. Tell replaces that immutable table at line 98. Core/Read.cs:19 invalidates the prior whole-table result, and Core/Index.cs:12,25–32 rebuilds the dictionary by enumerating every row. Records/Paper/Printing.cs:20 immediately requests ByWeek. Records/Memories/WhatTheyDid.cs:65 and Records/Report/Report.cs:104 request ByCard. Repeated appends and rebuilds incur quadratic cumulative work across the company's lifetime.

*Rule:* v6-rules.md 1326, 2209 and 3740. v6-build.md §1 requires old companies to avoid additional weekly cost.

*Test:* Partly. FullFortTests compares allocations for selected weeks of a young and old fort, and NewspaperTests.TheSharesOfAThousandYears checks event frequencies. Neither isolates the cost of index reconstruction after each append.

### e17. Two-person event casting tries every ordered pair even when nobody qualifies

`simulation/Events/Coming/Casts.cs:26`. In a full fort with 21 mercs and 42 thralls, medicine served and no sworn enemies, a week-200 draw that tries e0342 examines 3,906 ordered pairs before rejecting the event. Each similar relationship event tried in the draw pays that cost again, even in a company with very few relationships.

*Proof:* v6/content/events/events.jsonl:329 allows either standing in both roles and asks AreTied. Core/Languages/Casting.cs:64–81 fills A and then B from the roster, excludes only the same person, and builds lookups during each recursive call. AreTied is evaluated only once both roles are filled. Casts.Find materializes all qualifying casts and their story arrays before picking one. The cached single-person conditions do not narrow the pair relation.

*Rule:* v6-rules.md 1326, 2209 and 3740. v6-build.md §1 uses this 63-person fort as the performance case.

*Test:* Partly. CastsTests.WhoPlaysFitsAndIsHere checks correctness with eight people. FullFortTests does not force a draw through unsuccessful two-person relationship events or bound the number of pair checks.
