# v5 features as a player meets them, read from the code

All paths are under /mnt/work/airaider/5/v5/src. ◆ = Prestige held. T1 to T4 = a building's tier. "First winter" = game weeks 9 to 11, so "before the first winter" = weeks 1 to 8.
"Any Prestige building" = one of Library, Colosseum, Salon, Tournament Grounds, Museum, Garden, Zoo, Guild Hall, Armory, Port (the Gate does not count).
The "roughly when" column is my estimate from the gates and prices in the code; no game was run. "by gold" = nothing but its price holds it back.

Format: name | what the player does | what must be there first | roughly when | file:line

## Start of game

1. New company | Names the company and picks its difficulty (Hard, Normal, Easy) on the title screen. | nothing | week 1 | web/shell.tsx:579
2. Your own character, the Captain | Plays with one founder who is the player: 4★ fighting skill, no wage, +2 Morale, never dismissed, never leaves. | nothing | week 1 | engine/params.ts:31
3. The Prestige building guide | Follows the one built-in hint, "Prestige building next", until any Prestige building stands. | shown only while no Prestige building stands | week 1 | web/screens/common.tsx:70
4. The week's turn | Plans (squad, jobs, building), presses End week, reads the report, starts the next week. | nothing | week 1 | engine/week/index.ts:285
5. Moving around the hold | Pans and zooms the fort, clicks a room to open it, right-clicks for its card, and uses the row of doors to the other screens. | nothing | week 1 | web/hold/Hold.tsx:42
6. The hold's layers | Switches the fort view between Rooms, Jobs, Toggles, Build and Decorate. | nothing | week 1 | web/hold/Hold.tsx:355
7. Cards for everything | Presses a unit's face or a good's icon to open its card over any screen. | nothing | week 1 | web/goodcard.tsx:30

## Quests and fights

8. Quest board | Picks one quest of the week from the cards (3; 4 from War Room T2), each with its level, place, foes and reward. | War Room (start) | week 1 | engine/quest/board.ts:563
9. Squad | Puts units into the squad by click or drag; the front one takes the blows, so the order matters. | nothing | week 1 | engine/quest/index.ts:190
10. Auto-pick and Clear | Fills the squad with one press, or empties it. | enough free units | week 1 | engine/quest/index.ts:197
11. Send, or skip the week | Sends the squad, or chooses no quest so that everyone works. | a full squad with at least one merc | week 1 | engine/quest/index.ts:204
12. Away from the job | Sees that a squad member's own work stops for the week. | a job and a quest | week 1 | engine/base/actions.ts:279
13. Easy squad grows from 1 to 2 | Uses 5 manpower (mercs 1, thralls 0.5) once; easy quests then ask 2 for good. | 5 manpower in use | first weeks | engine/quest/board.ts:114
14. Watching the quest | Watches the squad walk, fight and check; speed, Pause, Auto, Skip, meter, log. | a quest sent | week 1 (after the first End week) | web/screens/Run.tsx:477
15. Foe card | Clicks a foe during the fight to pause and read its stats. | a running quest | week 1 | web/screens/RunFoe.tsx:1
16. Matching fighters to foes | Reads the foes' traits on the card (weak to, resists) and picks fighters whose attack suits them. | nothing | first weeks | engine/fight/matchup.ts:14
17. Skill checks on a quest | Brings units with the skill a check asks: a won reward check keeps the prize, a failed hazard hurts or ends the quest. | nothing | first weeks | engine/quest/board.ts:702
18. Reward screen | Sees the gold, goods, Unknowns, items, lootboxes and skill XP the quest gave. | a finished quest | week 1 or 2 | web/screens/Reward.tsx:60
19. Injuries | A merc struck down comes home hurt (lower attributes, no death); with 3 injuries it can do nothing but heal. | a lost or hard fight | first weeks | engine/roster/injury.ts:42
20. Medium quests | Buys "Medium quests" so that stronger, better paid quests appear (squad of 3). | War Room T2 | first year | engine/quest/board.ts:35
21. Hard quests | Buys "Hard quests". | War Room T3 and Medium quests | later | engine/quest/board.ts:33
22. Nightmare quests | Buys "Nightmare quests"; one stands 4 weeks and all its foes carry one elite mod. | War Room T4 and Hard quests | later | engine/quest/board.ts:83
23. Next board's mix | Chooses how hard next week's cards are (light or full medium, hard, nightmare). | the War Room upgrade of that difficulty | first year | engine/quest/index.ts:213
24. Reward targeting | Ticks what the quests should pay more of (gold, recruits, captives, relics, goods); later Strong and Super lean. | War Room T2; T3 Strong; T4 Super | first year | engine/quest/index.ts:224
25. Do not drop | Names one kind (never gold) to be rarer in the rewards. | War Room T3 | later | engine/quest/index.ts:219
26. Battle items | Gives each squad member one item (whetstone, padded jack, rope); its goods are paid as the squad leaves. | Arsenal (after any Prestige building); the three T1 items come with it, easy quests take them too | first year | engine/quest/items.ts:157
27. More battle items | Buys the Map, Healing draught and Smelling salts (T2), and the counters to foe mods: Bombs, Scrolls, Coatings, Blessings (T3), four elite answers (T4). | Arsenal at that tier | first year (T2), later (T3, T4) | engine/data/battleItems.ts:70
28. Send thralls on quests | Puts thralls in the squad beside at least one merc. | a thrall | later | engine/quest/index.ts:84

## Side quests (filled from home)

29. Goods orders | Delivers a good to a client for gold, on the board or at the office. | Contracts Office (by gold, after any Prestige building); T1 asks T1 goods, each tier one more | first weeks or later, by gold | engine/contracts/index.ts:336
30. Lend a merc | Sends a merc to a client for one week for gold and skill XP; can be cancelled. | Contracts Office T2 | first year | engine/contracts/index.ts:343
31. Second offer | Buys a second standing offer (offers stand 5 weeks). | Contracts Office T2 | first year | engine/contracts/index.ts:82
32. Change an offer | Pays 10 gold for a new offer or captive request next week. | Contracts Office or Broker's Hall | first year | engine/contracts/index.ts:367
33. Captive requests | Hands a trained captive with the asked skill and stars to a client for more than its price. | Broker's Hall and Prison | first year or later | engine/contracts/broker.ts:228
34. Train a captive for a request | Points the Broker's Hall at one captive for one request. | Broker's Hall, an open request | later | engine/contracts/broker.ts:235
35. Second request | Buys a second standing captive request. | Broker's Hall T2 | later | engine/contracts/broker.ts:34

## Prestige

36. First Prestige building | Builds any one and seats a worker in it; every other kind of building and every upgrade waits for it. | an open slot, goods and gold | week 1 | engine/base/actions.ts:55
37. Prestige held | Raises ◆ by staffing Prestige buildings and raising the Gate; seeing each source on the Prestige screen. | any Prestige building (the Gate gives 10 from the start) | week 1 | web/screens/Prestige.tsx:176
38. Prestige ladder | Reaches a rung and is paid a prize on the spot; the whole ladder can be read ahead. | ◆11 first small lootbox, ◆22 first rung | first weeks | engine/base/ladder.ts:314
39. Prestige tiers and world level | Reaches a named tier (Obscure ◆22, Noticed ◆28, Mentioned ◆34, Familiar ◆50 ...), which also raises the level of quests and foes by one. | the ◆ named | first weeks | engine/base/ladder.ts:204
40. Tier celebration and its gift event | Sees the full-screen celebration; next week an event brings that tier's big gift. | a new tier | first weeks | engine/events/tiers.ts:49
41. First recruit prize | Gets a 5★ recruit Unknown from the tier 3 event. | ◆28 | first weeks (the code says week 3 to 4) | engine/params.ts:549
42. Manpower limit | Fits everyone who works under the limit (5 at start on Hard, 6 Normal, 7 Easy); ladder rungs raise it; End week is blocked while over. | nothing; more from ◆28 on | week 1 | engine/base/manpower.ts:60
43. Prestige in use | Sees that Gatherers' and Workshops' upgrades hold Prestige; if more is in use than held, Morale and Terror are cut. | an upgraded Gatherer or Workshop | before the first winter | engine/base/rules.ts:35
44. Grace weeks | Loses no manpower for up to 3 weeks after Prestige falls (one week comes back every 12). | Prestige under a paid rung | first year | engine/params.ts:626
45. A Prestige building's special bonus | Raises the thing each one also counts (Library Prestige spent, Garden kinds of goods made, Museum relic stars, Guild Hall mercs, Colosseum thralls, Salon favour, Zoo Morale, Armory 5★ skills, Port gold earned, Tournament Grounds average level). | that building | first weeks | engine/base/bonus.ts:42

## Needs and Morale

46. Morale and levels | Meets needs so that Morale is high enough for the next level; Morale caps level and skill. | nothing | week 1 | web/screens/Needs.tsx:409
47. Food and Drink from stock | Keeps vegetables and water in stock even with no building; three short weeks in a row and a merc leaves. | nothing | week 1 (start stock lasts a few weeks) | engine/roster/hunger.ts:51
48. Need buildings | Builds Mess Hall (Food), Tavern (Drink), Bathhouse (Hygiene), then Laundry (Clothing), Infirmary (Medicine), Common Room (Entertainment). | any Prestige building; the last three need the first three | first weeks (first three), before the first winter to first year (last three) | engine/data/research.json:16
49. More and better items for a need | Buys and switches on item toggles (two at T1, better ones each tier) so that one need gives more Morale. | the building at that tier, and the good | before the first winter (T1 second item), later | engine/base/actions.ts:862
50. Quarters | Serves blankets, bunks and furniture in the Dormitory for Morale. | Dormitory (start) and hides or planks | first weeks | engine/data/ledger.json:2810
51. Own comforts | Lets mercs have their own pick of comforts in their rooms. | Dormitory T2, T3, T4 | first year | engine/base/tree.ts:263
52. Who gets what | Sets each good to everyone, nobody or a picked list, and what new recruits get. | the need served or a basic good | first weeks | engine/base/actions.ts:1078
53. Server's place | Buys a worker's place in a need building and seats someone for more Morale. | that building at T2 | before the first winter to first year | engine/params.ts:296
54. Healing in bed | Puts an injured unit in a Patient bed: one injury healed a week, for a gold fee. | Infirmary and its "Patient beds" upgrade (T1) | before the first winter to first year | engine/base/week.ts:175
55. Morale from other things | Reads the unit's list of what lifts or lowers it (traits, relationships, events, a tiny weekly story). | nothing | first weeks | engine/relations/moodlets.ts:1

## Production and goods

56. Seat a worker | Puts a unit into a job by drag, click or list; the job uses one skill. | a building with a job (Work Yard at start) | week 1 | engine/base/actions.ts:1038
57. Jobs board | Sees every building's jobs at once and who fits best. | nothing | week 1 | web/screens/Jobs.tsx:59
58. Tiles | Paints each tile of a producer with the good it should make; workers' work fills the tiles. | a Gatherer or Workshop | week 1 (Work Yard) | engine/base/actions.ts:959
59. Buy tiles | Buys another tile (10 gold, then 1 more each) when there is more work than tiles; End week offers it too. | a producer | first weeks | engine/base/actions.ts:1015
60. New goods (yields) | Buys a yield so that the building can make one more good (water and clay at the Work Yard, grain and flax at the Farm). | any Prestige building; the building at the good's tier | first weeks | engine/base/actions.ts:778
61. Skill needed for better goods | Has a worker of skill 3, 6 or 10 for T2, T3, T4 goods. | that skill level | before the first winter | engine/base/tiles.ts:108
62. Chains of goods | Feeds one building's goods into another (flax to linen, ore to iron). | a Workshop and its supplier | before the first winter | web/goodcard.tsx:37
63. Another worker's seat | Buys more worker places at a producer, Inn, Control building and so on (three at T1, two at each later tier). | any Prestige building; the tier for that copy | first weeks | engine/params.ts:295
64. Output toggles | Switches on an extra that eats a good for more output (one each at T2, T3, T4). | the building at T2 | first year | engine/base/actions.ts:862
65. Fine and Lavish supplies | Raises how much the output toggles use and give, step by step for each toggle. | the building at T3, then T4 | later | engine/base/tree.ts:252
66. Make until | Sets a stock amount at which a good stops being made. | a producer | first weeks | engine/base/actions.ts:949
67. Auto tiles | Lets a building paint its own tiles; Auto tiles II adds lower limits and priorities per good. | the building at T2 and 100 gold; T4 and 1,000 gold | first year; later | engine/base/actions.ts:977
68. Gold levels | Pays gold again and again for +10% each. | the building at T4 | later | engine/base/actions.ts:813
69. Stock screen | Sees every good, what made and used it, and how many weeks it lasts. | nothing | week 1 | web/screens/Stock.tsx:48
70. Goods bar | Reads the stock at the left edge, grouped by the building that makes it. | nothing | week 1 | web/shell.tsx:493
71. Spoiling | Loses a small share of stock and gold each week (gold 2.3%, goods 0.6%, perishables 3.5%). | nothing | first weeks | engine/base/decay.ts:43
72. Guild Vaults | Buys levels that slow spoiling. | Warehouse T4 | later | engine/params.ts:305
73. The land's effect | Sees that the fort's biome gives one Gatherer +10% and another -10%. | nothing (random spot) | week 1 | engine/world/map.ts:90

## Buildings and building the fort

74. Build menu | Picks a building from the tree, sees what it needs and becomes, and builds it. | an open slot; its parent; any Prestige building first | week 1 | web/screens/BuildMenu.tsx:180
75. Dig and frame rooms | Pays 10 gold a floor away from the ground for a new slot, above or below (10 up, 10 down, 5 wide). | the slot beside or under it open | first weeks | engine/base/actions.ts:897
76. Where buildings may stand | Puts Farm and Pasture on the ground, the Mine below, the Port on the ground or below. | the right open slot | first weeks | engine/base/hold.ts:60
77. Buy missing goods and build | Builds or upgrades with the goods it lacks bought at the Market in the same press. | Market, goods on its stall | first year | engine/base/actions.ts:807
78. Upgrade screen | Opens a building's board and buys its upgrades; every tier step opens the next column. | any Prestige building | first weeks | web/screens/Research.tsx:272
79. Raise a building's tier | Buys T2, T3, T4. | the tier before it | before the first winter (first T2) | engine/base/tree.ts:213
80. T5 upgrade | Buys a building's last upgrade (all but the Market and the Gate). | T4 and that building's faction blueprint (favour 1,000) | later | engine/base/tree.ts:256
81. More beds | Builds another Dormitory room of 4 beds (3 rooms a tier); a recruit needs a bed. | an open slot; T1 holds 12 beds | first weeks | engine/base/actions.ts:343
82. More cells | Builds another Prison room: 4 cells for thralls and 4 pens for captives. | Prison, an open slot | later | engine/base/actions.ts:343
83. Move a room | Drags a room to another slot, or swaps two, for free. | an open or built slot | first weeks | engine/base/actions.ts:907
84. Take a room down | Removes a Dormitory or Prison room. | a second such room | first year | engine/base/actions.ts:914
85. Move the stairs | Slides a stair along its floor (looks only). | two floors | any time | engine/base/actions.ts:929

## People: recruiting

86. Unknowns | Opens a recruit, captive or relic card with a drumroll, one or all; its promised points are ticked or missed. | an Unknown | first weeks | engine/roster/index.ts:1320
87. Hire or dismiss a Stranger | Hires the person met (wage each week), or lets them go; they wait 3 weeks. | a free bed; manpower is only a warning | first weeks | engine/roster/index.ts:1338
88. The Inn | Seats Recruiters (Leadership, mercs only) for one recruit Unknown a week. | Inn (after any Prestige building) | first weeks to before the first winter, by gold | engine/roster/index.ts:937
89. Wanted notice | Has the Inn or Captive Market look for one skill. | its T1 upgrade | before the first winter | engine/base/actions.ts:868
90. Kin notice | Leans newcomers to a gender, and to a race once its faction sent the blueprint; for this notice's tickets only or for all. | its T1 upgrade; the race blueprint | before the first winter; races later | engine/base/actions.ts:876
91. Sharp and Exact notices | Makes the Kin notice's leaning stronger. | T3, then T4 | later | engine/base/tree.ts:180
92. Dismiss a merc | Sends one away for good (not the Captain). | nothing | any time | engine/roster/index.ts:1302
93. Wages | Pays each merc weekly; higher level, higher wage. | a merc other than the Captain | first weeks | engine/roster/index.ts:186

## People: growth

94. Merc card | Reads a unit's level, Morale, attributes, attack, skills, traits, injuries and relic. | nothing | week 1 | web/screens/Merc.tsx:195
95. Roster | Sees everybody as cards or rows, sorts them, and finds the fallen and the chronicle. | nothing | week 1 | web/screens/Roster.tsx:159
96. Company list | Uses the list at the right edge to filter, sort and pick up units on any screen. | nothing | week 1 | web/tray/Tray.tsx:215
97. Skills by doing | Raises a skill by working its job, fighting, or passing checks; stars set how high it goes. | nothing | week 1 | engine/roster/index.ts:1198
98. Lessons | Has a better unit teach another one skill; both leave their jobs for the week. | Training Ground (needs the Inn, T2 price) | first year | engine/base/training.ts:405
99. Second Trainer | Seats two Trainers on one trainee. | Training Ground or Training Pit T3 | later | engine/base/training.ts:91
100. Epithets | Earns a title (skill level 20, a 5★ skill, 20 years; never before 8 weeks in the company) and picks which to show. | a milestone | later | engine/names/epithets.ts:28

## Relationships and talking

101. Relationships | Watches friends, rivals, lovers, married couples and family form from quests and work together. | two mercs | first weeks (first opinions at once) | engine/relations/index.ts:275
102. Put friends together | Seats or sends friends together for better work and damage, and keeps rivals apart. | a tie | before the first winter | engine/relations/index.ts:349
103. Talk with a unit | Writes to a merc or thrall as the Captain and gets an answer with a face; sets context and memory, edits lines. | AI writer on | any time | engine/roster/index.ts:1361
104. What they say | Reads the comments of units in the report and hears their voices. | nothing (richer with AI on) | week 1 | web/screens/Report.tsx:521

## Relics

105. Relics are found | Gets relic Unknowns from quests, from the ladder (first at ◆34), from events. | nothing; they wait until the Reliquary | first weeks to before the first winter | engine/base/ladder.ts:155
106. Give relics | Builds the Reliquary and gives each merc and thrall one relic, or takes it off again. | Reliquary (after any Prestige building) | before the first winter, by gold | engine/base/actions.ts:1108
107. Best fit | Hands out all relics in the best way with one press; pins units to leave alone. | Reliquary, a relic | first year | engine/base/actions.ts:1101
108. Stronger relics | Raises the Reliquary's tier so that all relics do more. | Reliquary T2 to T4 | first year | engine/roster/relics.ts:106
109. Reroll and Exalt orbs | Rerolls a relic's mods, or fills an empty slot. | Reliquary, an orb of the relic's star or more | first year | engine/roster/relics.ts:248
110. Hunt a mod | Spends reroll orbs in a row until the wanted mod comes. | Reliquary, reroll orbs | first year to later | engine/inventory/index.ts:448
111. Combine two relics | Puts two loose relics on the combinator; one new relic comes at the week's end. | Warehouse T2 and "Combinator" | first year to later | engine/inventory/combine.ts:47
112. Sell a relic | Sells it at half its value. | Reliquary for the Relic menu | first year | engine/quest/index.ts:241

## Captives and thralls

113. Prison | Builds the Prison: quests, ladder and events may now give captives; the next week's event brings a first 1★ captive. | any Prestige building | first year, by choice | engine/events/data.ts:239
114. Keep or free a captive | Keeps a met captive in a pen (4 a Prison room), or lets it go. | Prison, a free pen | first year | engine/roster/index.ts:1327
115. Make a thrall | Has a Trainer with Intimidation turn a captive into a thrall in one week. | Training Pit (needs the Prison), a free cell | first year to later | engine/roster/convert.ts:60
116. Win over as a merc | Has a Trainer with Leadership win a captive over, in some weeks. | Training Pit, a free bed | first year to later | engine/roster/convert.ts:60
117. Thralls work | Seats thralls in most jobs; no wage and half the manpower of a merc. | a thrall | later | engine/params.ts:383
118. Teach a thrall | Teaches a thrall skills at the Training Pit. | Training Pit | later | engine/base/training.ts:115
119. Terror | Raises the thralls' Terror (their Morale) with Food, Discipline and Wellbeing. | a thrall, or the Prison for the screen | later | engine/base/rules.ts:152
120. Thrall need buildings | Builds Thrall Mess, Discipline Yard and Captive Yard and picks their goods. | Torture Chamber, Pillory Hall or Watchtower (any one) | later | engine/data/research.json:115
121. Control over Defiance | Seats mercs in the Torture Chamber, Pillory Hall or Watchtower so that thralls stay obedient. | Training Pit first | later | engine/base/manpower.ts:202
122. Iron Locks, Leg Irons, Night Patrols | Buys locks that put escapes 12 weeks further apart, each. | that Control building at T3 | later | engine/params.ts:268
123. Captive Market | Seats Traffickers for one captive Unknown a week; sells trained captives there. | Prison | later | engine/roster/index.ts:942
124. Train captives to sell | Seats up to 3 Handlers; the hall trains captives one after another. | Broker's Hall (Prison, T2 price) | later | engine/contracts/broker.ts:141
125. Mark captives | Marks each captive: train only, train then sell, or do not train; or puts one first. | Broker's Hall | later | engine/contracts/broker.ts:246
126. Sell a captive | Sells a fully trained captive at its whole price. | Captive Market and Broker's Hall | later | engine/roster/index.ts:733
127. Thrall back to the pens | Sends a thrall back to be a captive again. | a free pen | later | engine/roster/convert.ts:214

## Factions and map

128. World map | Looks at the fort, the week's quests, the places won and the factions' homes. | nothing | week 1 | web/screens/Map.tsx:167
129. Embassy and favour | Seats Envoys (Negotiation) and paints tiles with a faction to gain its favour; the opening gives 10 favour with the company's most common people. | Embassy (needs the Market, T2 price) | first year | engine/factions/keys.ts:19
130. Faction steps | Reaches 10 (their quests), 20, 80, 320 (a unit of their people or the race blueprint), 40, 160, 640 (gifts), 1,000 (T5 blueprint). | Embassy and the favour named | first year; 320 up later | engine/factions/index.ts:201
131. Favour falls | Keeps up the work, because favour above 20 drops each week. | favour above 20 | first year | engine/factions/index.ts:49
132. Faction quests and orders | Takes quests and orders that also pay favour; half of the quests have a strange rule. | favour 10 | first year | engine/factions/deals.ts:58
133. Conflicts and alliances | Picks a side, or works for both, while two factions are at war or allied for 8 to 12 weeks; some of their orders buy a captive or a relic. | Embassy | first year to later | engine/factions/relations.ts:77
134. Debt | Pays back favour below 0 at the Embassy, or debt collectors come. | favour at -10 or lower | later | engine/factions/index.ts:230

## Events, calendar and winter

135. The week's paper | Reads the week's event, its reason and effect, news and what is coming. | nothing | first weeks | web/screens/Paper.tsx:46
136. Opening events | Gets a gift the week after a first Inn (2 recruits), Warehouse (a consumable), Embassy (10 favour) and Prison (a 1★ captive). | that building | first weeks to first year | engine/events/data.ts:229
137. Random events | Has one good or bad event almost every week, drawn from about 2,000. | Prestige tier 4 reached (◆34) | before the first winter | engine/events/list/fire.ts:193
138. Conditions | Sees the good and bad effects in force and their weeks left. | an event with a lasting effect | before the first winter | web/screens/Paper.tsx:239
139. Calendar | Sees the 12-week year, its four seasons and what is due. | nothing | week 1 | web/screens/Paper.tsx:271
140. Winter | Stores food, as the Farm makes none for 3 weeks. | game weeks 9 to 11, then every 12 weeks | forecast from about week 5 | engine/params.ts:502
141. The Market shuts in winter | Buys before it shuts; "Stock up" buys 4 weeks of use in one press. | Market; warned 3 weeks ahead | before the first winter | engine/week/index.ts:638
142. Winter Stall | Keeps the Market open in winter at double price. | Market T4 | later | engine/base/tree.ts:249

## Raids and threats

143. Raids | Fights raiders in the fort's own rooms within 4 weeks, or loses gold and Morale; then again every 15 to 21 weeks. | ◆83 held, or any faction's favour below 0 | first year | engine/events/threats.ts:79
144. Debt collectors | Fights a faction's soldiers at home. | favour -10 or lower (1 in 15 a week) | later | engine/events/threats.ts:98
145. Escape | Catches a captive or thrall who broke out within 3 weeks, or loses them; nobody can touch them until then. | someone held and Prestige tier 4; 36 weeks between escapes | later | engine/events/threats.ts:89

## Market and gold

146. Market | Buys any amount of any good on the stall. | Market (after any Prestige building; the War Room is there from the start) | first weeks to before the first winter, by gold | engine/base/stall.ts:45
147. More goods on the stall | Raises the Market's tier; a good is for sale from the week after the company first makes it (water, vegetables, wood, hides and stone at once). | Market T2 to T4; the good made once | first year | engine/base/stall.ts:27
148. Running short list | Buys 1 or 4 weeks of whatever runs out, and buys the whole order at once. | Market | before the first winter | web/screens/Market.tsx:106

## Items and lootboxes

149. Lootboxes | Watches a box open by itself from the ladder or a quest. | nothing; the ladder's first at ◆11 | first weeks | web/BoxReveal.tsx:1
150. Consumables | Uses an item on a unit or an Unknown: raise a skill's stars, add a skill, give XP, heal, trade attributes, reroll an attack, remove a skill. | Warehouse (items won before wait for it) | before the first winter, by gold | engine/inventory/index.ts:448
151. Sell a consumable | Sells one at half its value. | Warehouse | first year | engine/inventory/index.ts:437

## Report, week plan

152. Week report | Reads what the week gave: gold, Prestige, Morale, levels, work, needs, who is unhappy; can be reread. | an ended week | week 1 | web/screens/Report.tsx:718
153. Week plan and warnings | Reads what is wrong (idle units, short goods, someone leaving) with a button that goes to the fix. | nothing | week 1 | engine/week/plan.ts:43
154. End week check | Confirms the week after seeing who does what, the expected gold and goods, and what runs short. | nothing | week 1 | web/screens/EndWeekConfirm.tsx:162

## Company history

155. Chronicle, memories and memorial | Reads the company's story by season, each merc's own memories, and those who are gone. | nothing | first weeks | web/screens/Chronicle.tsx:43

## Decorating and looks

156. Decorations | Drags trophies from the chest onto the walkways (looks only). | a ladder prize; the first at ◆34 | first weeks to before the first winter | engine/base/actions.ts:935
157. Edit a unit | Changes name, title, height, archetype, story, look and voice lines. | nothing | any time | engine/roster/index.ts:1398
158. Redraw a unit | Has the AI draw a new splash or sprites and keeps the new or old one. | Art AI on | any time | web/screens/MercArt.tsx:289
159. A room's theme | Writes a theme for a building and gets a short text. | AI writer on; not the Dormitory | any time | web/screens/Building.tsx:340
160. View settings of the hold | Chooses painted or chibi art, labels, and how much of the front is shown. | nothing | any time | web/hold/Hold.tsx:356

## Settings

161. Saves | Saves, loads, exports and imports; the last weeks are saved by themselves. | nothing | any time | web/SaveSlots.tsx:56
162. Lower the difficulty | Moves to an easier setting; never back up. | a game not on Easy | any time | engine/week/index.ts:274
163. Company name | Changes the name later. | nothing | any time | engine/week/index.ts:273
164. AI writer, art AI and AI log | Picks which AI writes and draws, and reads every call. | nothing | any time | web/shell.tsx:69
165. Sound | Sets music, effects and voices, or mutes; sees what is playing. | nothing | any time | web/sound.tsx:189

# What opens what

## Rules that hold for everything
- Standing at the start, all T1: Gate, Dormitory, Work Yard, War Room (engine/params.ts:35).
- **One Prestige building must stand first.** Until then no other kind of building and no upgrade can be bought. Any of the ten will do; the Gate does not count (engine/base/actions.ts:55, :75, :106).
- Every build needs an open slot. Farm and Pasture: ground floor. Mine: dug slot. Port: ground floor or dug slot.
- Building costs goods and gold, never Prestige. Only Gatherers' and Workshops' upgrades hold Prestige.
- An upgrade marked T2 needs the building at T2. A tier step needs only the tier before it.

## Building order (engine/data/research.json)
- No parent (only the rule above): the ten Prestige buildings, Farm, Prison, Inn, Reliquary, Contracts Office, Warehouse.
- From the Dormitory (start): Mess Hall, Tavern, Bathhouse. All three of them: Laundry, Infirmary, Common Room.
- From the Work Yard (start): Hunter's Lodge, Workshop, Mine, Shrine, Mage Tower. Mine: Smithy.
- From the War Room (start): Market, Arsenal. Market: Embassy (T2 price).
- Farm: Pasture, Kitchen, Brewery, Tailor, Alchemy Lab, Scriptorium. Tailor: Apothecary. Scriptorium: Atelier.
- Inn: Training Ground (T2 price).
- Prison: Training Pit, Captive Market, Broker's Hall (T2 price). Training Pit: Torture Chamber, Pillory Hall, Watchtower. Any one of these three: Thrall Mess, Discipline Yard, Captive Yard.

## Upgrade chains inside a building
- War Room: T2 Medium quests, Reward targeting, fourth quest card; T3 Hard quests, Strong lean, Do not drop; T4 Nightmare quests, Super lean.
- Inn and Captive Market: T1 Wanted notice, Kin notice; T3 Sharp; T4 Exact.
- Arsenal: T1 rope, whetstone, padded jack (free with the building); T2 Map, Healing draught, Smelling salts; T3 Bombs, Scrolls, Coatings, Blessings; T4 four elite answers.
- Contracts Office: T1 goods orders; T2 merc loans, Second Offer. Broker's Hall: T2 Second Request.
- Warehouse: T1 consumables; T2 Combinator; T4 Guild Vaults. Market: each tier its goods; T4 Winter Stall.
- Need buildings: T1 a second item, and Patient beds in the Infirmary; T2 the server's place. Dormitory: own comforts T2 to T4.
- Training Ground and Training Pit: second Trainer at T3. Control buildings: locks at T3.
- Producers: Auto tiles T2, Auto tiles II T4, gold levels T4. Output toggles T2, T3, T4; Fine supplies T3, Lavish T4.
- T5 upgrade: T4 plus the building's faction blueprint (favour 1,000).

## Prestige gates
- ◆11 first lootbox (1★). ◆22 tier 2. ◆28 tier 3, the 5★ recruit, first +1 manpower. ◆34 tier 4: first relic Unknown, first decoration, **random events and escapes begin**. ◆50 tier 5, second recruit. ◆76 tier 6. ◆83 **raids begin**. ◆101 tier 7. ◆148 tier 8. The last open tier is 21.
- Quest and foe level = Prestige tier.
- A captive prize pays a recruit while no Prison stands. Orbs drop only with a Reliquary, captives only with a Prison.

## Week gates
- About week 5: winter forecast. About week 6: "the Market will shut". Weeks 9 to 11: first winter; then every 12 weeks.
- No other fixed weeks. The old rule "no events before week 10" is still in params but switched off.
- Weeks between: a met Stranger waits 3; an offer stands 5; a raid card 4; an escape card 3; a nightmare quest 4.

## Other gates
- Squad: easy 1; easy 2 for good once 5 manpower is used; medium, hard and nightmare 3.
- Factions (Embassy): 10 quests and orders; 20, 80, 320 a unit or the race blueprint; 40, 160, 640 gifts; 1,000 T5 blueprint. Below 0 raids run; -10 debt collectors. Conflicts bring work at any favour once the Embassy stands.
- Skill for goods: T2 3, T3 6, T4 10.

# Special to the first weeks

- Buildings: Gate, Dormitory (4 beds), Work Yard, War Room, all T1. The ground floor's other two slots are open (engine/base/hold.ts:19).
- People: 3 mercs. The Captain has a 4★ skill in Melee, Ranged or Magic. Cooking and Leadership are covered among the starters. One bed is free, so one recruit fits.
- Gold 200. Goods: vegetables 35, water 25, wood 30, clay 10; herbs and linen 0.
- Prestige: the Gate gives 10. ◆11 is the first lootbox, so the first staffed Prestige building pays at once.
- Manpower limit 5 on Hard, 6 on Normal, 7 on Easy.
- Work: the Work Yard makes wood; water and clay are yields to buy after the first Prestige building.
- Week 1: a board of 3 easy quests for one merc each; the guide says "Prestige building next".
- First weeks: vegetables and water run down with nothing making them, so a Farm and the water yield come next. Then Mess Hall, Tavern, Bathhouse.
- About week 3 to 4: ◆28 and the 5★ recruit. Then a second Dormitory room, because the beds are full.
- By about week 5 the winter forecast shows. Random events start at ◆34.

# Built but hidden, off or unreachable

- Skill star-up (`starUp`): off by a switch, engine/params.ts:722. Stars rise only through consumables.
- Spending more of a need good (`level`, "servings"): off, engine/params.ts:417.
- `disable` and `enable` of a Prestige entry: the engine takes them, no screen lists them, engine/base/actions.ts:835.
- `research`: always refused; the build menu replaced it, engine/base/actions.ts:774.
- The old event list (engine/events/director.ts), with its rumours and moods: replaced by the new list.
- The factions' first-time event texts: engine/data/faction-events.json is empty, so those events show plain lines.
- Legends Tier 2 to 10: shown on the ladder, locked, engine/params.ts:607.
- `aiText`, `lookWritten`, `artDrawn`: commands the AI sends, never the player.
- `Stub` (web/screens/Stub.tsx): every screen has its own file now, so it never shows.
- Comments that no longer match the code: "thralls hold relics from the Reliquary's tier 2" (the number is T1, engine/params.ts:735); the Market "reveals Unknowns" and sells (it only sells goods to the player).
