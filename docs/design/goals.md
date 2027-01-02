# The goals that teach the game (the core document)

> Written by `experiments/E-0696-*/doc.py` from its `paths.py`: change that file and run it again, never this page.

**Status: ACCEPTED (2026-12-27, D-1103 point 3058; the designer: "it looks fine now").** For v6, Early Access (FT-132). **The words are accepted too (point 3088, E-0701).** The menu is called "Goals" (3077). How it looks: [concept-art.md](concept-art.md); to click: https://claude.ai/artifact/5d5bYCfiw9egtYtvByG2Fv. They stand in place of a tutorial, and pay points for making your own character; the 107 achievements are a list of their own (3723).

## The rules

Numbers are points of D-1103; without one, the rule is Claude's, accepted with the rest.

- **A tutorial first, achievements second; never tedious** (3013). Every step teaches something needed to play. No counting chores, no repeating.
- **No step forces a way to play** (3013): "any Prestige building", never which. A building is named only when no other does the job.
- **No step is done by itself** (3026), like serving a need. **No step needs a building or an upgrade that no step told the player to get** (3044, 3051); `needs.py` checks it.
- **Unlocked is not appearing** (3017). Unlocked: it stands in the menu. A path is unlocked once its building can be built (`OPENS`, by Prestige) and the path before it is done (4435). Appears: the game opens the card by itself, once, unless the path is completed.
- **"The first quest" is active when a game starts; up to five goals are active** at the top right with their steps (3014). A card that appears becomes active if there is room; the player can put any goal there or take it away. **A card comes at its moment** (4435, 4437); where several are due, they open one after the other in the same week (4748).
- **Every step counts at any time, also before its path opens, and stays done in every later company** (2987). The deeds are tallied from week 1 and kept outside the saves.
- **Every path pays the same** (2998): 3 points for making your own character, once. A company starts with 40, so any 20 paths reach the target of 100, and all 67 reach 241.
- **Hard** is only a mark. Some paths are done in any order, others in the order written (3001).
- **The paths never lock the game:** everything can be built and done without them.
- **A menu of its own, "Goals"** (3077): the open goals as cards, scrolling, and the player's list of up to five at the side; a finished goal is gone from it (3074).
- **One card for a goal everywhere**, the same when it opens by itself, from the fort and from the menu (3069). A green arrow on each step leads to the right place.
- **The words** (3077, 3082, 3085): at the top one plain line on what the thing is or does, none where the name and the steps say it; every step makes sense out of context; an explanation under a step only where it leaves open what to do. The lines in italics under a subject here are for whoever works on this and are not shown in the game.
- **Every goal has its own woodcut** (3088): E-0701 `goal-pictures.py`.

## Quests

*The big weekly adventure. Quests bring gold, goods, people and relics. Whoever goes does not work at home that week.* **Unlocked:** from the start.

**The first quest**: open from the start; in order. Appears: when the game starts.
"The big weekly adventure."
1. Build the Map Room
1. Pick a quest on the quest board
1. Choose a squad for the quest
1. End the week to send the squad
1. Win a quest

**A real fighter**: after Introduction to Production; any order. Appears: when “Introduction to Production” is done.
- Bring a merc with a combat skill on a quest. *Anyone can fight, but without Melee, Ranged, Magic or Spirit they deal a third less damage.*

**Well prepared**: after The first quest; any order.
- Pass a skill check on a quest
- Hit an enemy with its weak element. *The quest’s card shows it.*

**Battle items**: from 51 Prestige; any order. Appears: when you reach 51 Prestige.
- Build the Supply Room
- Unlock a battle item in the Supply Room
- Win a quest with a battle item

**Three together**: after Well prepared and The first upgrades; in order.
"Medium quests are harder and pay better."
1. Buy the Region Map in the Map Room
1. Beat the boss of a Medium quest
1. Buy the Scout Reports in the Map Room

**Hard quests**: after Three together and Higher tiers and Battle items; in order.
"Hard quests pay even better, but require specific battle items."
1. Buy the Danger Map in the Map Room
1. Buy Bombs, Scrolls, Coatings or Blessings in the Supply Room
1. Win a Hard quest
1. Use the right item against an enemy’s complication

**The nightmare** (hard): after Hard quests; in order.
"Nightmare quests are the hardest. Each stays on the board for four weeks, so you can prepare."
1. Buy the Nightmare Map in the Map Room
1. Win a Nightmare quest
1. Win a Nightmare quest with nobody injured

**Healing wounds**: unlocked the first time somebody is hurt once the Morale buildings are open; any order. Appears: the first time somebody is hurt once the Morale buildings are open.
"Injured units have decreased attributes."
- Build the Infirmary. *Build the Mess Hall, Taproom and Wash House first.*
- Heal an injury in the Infirmary
- Heal an injury with a healing potion

**Defend the fort**: unlocked when you first reach Prestige rung 6; in order. Appears: when you first reach Prestige rung 6.
"From now on, raiders sometimes come for your gold. A raid waits on the quest board for four weeks: send a squad to fight it off. If you lose or do nothing, you lose gold and Morale."
1. Choose a squad to fight the raiders
1. Beat the raiders

**Runaways**: unlocked the first time somebody runs away; any order. Appears: the first time somebody runs away.
"Captives and thralls can run away. You have three weeks to catch them."
- Catch a captive or thrall who ran away
- Buy an upgrade against escapes. *The Torture Room, Whipping Yard and Guard Post have one each.*

## Side quests

*Requests from clients, filled from home while the squad is away. They are how the goods you make become gold.* **Unlocked:** when you reach 102 Prestige.

**The first contract**: from 102 Prestige; in order. Appears: when you reach 102 Prestige.
"Clients pay gold for goods or merc services."
1. Build the Contracts Office
1. Complete a contract for a client

**More contracts**: after The first contract; any order.
- Raise the Contracts Office to tier II
- Complete a contract for goods
- Lend a merc to a client for a week
- Buy the Second Notice Board in the Contracts Office

**Better clients**: after More contracts; any order.
- Raise the Contracts Office to tier III
- Complete a contract for goods of tier III
- Complete a contract for a faction

## Prestige

*How famous your company is. You need it for upgrades. As it grows it brings prizes, room for more people, and harder quests with better rewards.* **Unlocked:** when “The first recruit” is done.

**Introduction to Fame**: after The first recruit; in order. Appears: when “The first recruit” is done.
"Prestige is used on upgrades, and makes quests harder and more rewarding."
1. Build any Prestige building. *Build the Reading Room, Garden, Exhibit Room or another.*
1. Assign a worker to a Prestige building

**More Prestige**: after Introduction to Fame; any order. Appears: the first time you lack the Prestige for an upgrade.
- Raise your Prestige to “Obscure”
- Build a second Prestige building
- Raise the special bonus of a Prestige building to +5%. *Its page shows what makes it grow.*
- Buy an upgrade that takes up Prestige

**A name for yourself** (hard): after Introduction to Fame; in order.
1. Raise your Prestige to “Familiar”
1. Raise your Prestige to “Popular”
1. Raise your Prestige to “Celebrated”
1. Raise your Prestige to “Legendary”

**A great name** (hard): after A name for yourself; in order.
1. Raise your Prestige to “Legends Tier 1”
1. Raise your Prestige to “Legends Tier 2”
1. Raise your Prestige to “Legends Tier 3”
1. Raise your Prestige to “Legends Tier 4”
1. Raise your Prestige to “Legends Tier 5”

**A better Gate**: from 77 Prestige; in order. Appears: when you reach 77 Prestige.
"The Gate gives Prestige for free: nobody has to work there. Each tier gives 10 more."
1. Raise the Gate to tier II. *Opens at 77 Prestige.*
1. Raise the Gate to tier III. *Opens at 376 Prestige.*
1. Raise the Gate to tier IV. *Opens at 1,546 Prestige.*

## Production

*Your buildings make goods from other goods. You need them for meals, upgrades, quests and clients.* **Unlocked:** when “Introduction to Fame” is done.

**Introduction to Production**: after Introduction to Fame; in order. Appears: when “Introduction to Fame” is done.
"Buildings make goods every week."
1. Build the Work Yard
1. Assign a worker to the Work Yard
1. Produce wood by ending the week

**Production Tiles**: after Introduction to Production; any order. Appears: when “Introduction to Production” is done.
"Each tile makes one good. With too few tiles, work is lost."
- Swap a production tile with another
- Buy more tiles for a building

**More production**: from 22 Prestige, after Introduction to Production; any order. Appears: when you reach 22 Prestige.
"Workshops turn goods into other goods."
- Build another production building
- Make a good out of another good

**Better goods**: after More production and The first upgrades; in order.
"Goods of higher tiers need workers with a higher skill level."
1. Make a good of tier II
1. Make a good of tier III
1. Make a good of tier IV

## Buildings

*How to build, and what upgrades and higher tiers give you.* **Unlocked:** when you reach 15 Prestige.

**Introduction to Building**: from 15 Prestige; in order. Appears: when you reach 15 Prestige.
"You can dig below the fort or build on top of it."
1. Open a new building spot in the fort
1. Build something in a new spot

**The first upgrades**: after Introduction to Building and Introduction to Production; any order.
- Buy an upgrade that unlocks a new good
- Give a building room for a second worker
- Move a building to another place
- Raise any building to tier II

**Higher tiers**: after The first upgrades; any order.
- Raise any building to tier III
- Let a building choose by itself what to make
- Raise any building to tier IV

## Efficiency

*How much a building gets out of the people who work there. It counts for every building.* **Unlocked:** when “Introduction to Production” is done.

**Introduction to Efficiency**: after Introduction to Production; in order. Appears: when a building first reaches tier II.
"Buildings have efficiency: the higher it is, the higher the production. Toggles increase efficiency at the cost of another good."
1. Buy a toggle for any building
1. Reach +70% efficiency in a production building
1. Reach +70% efficiency in a Prestige building

**Full speed**: after Introduction to Efficiency; any order.
"The toggles of a building add up. A stronger toggle costs more goods."
- Buy a second toggle for the same building
- Make a toggle stronger

**Gold levels** (hard): after Full speed; any order.
"Gold levels increase efficiency at the cost of gold and, later, Prestige."
- Buy a gold level for any building
- Reach +250% efficiency in any building

## Morale

*Morale decides how far your people can level up. It comes from their needs: the better you serve them, the higher it gets.* **Unlocked:** when “Introduction to Building” is done.

**Introduction to Morale**: after Introduction to Building; any order. Appears: when “Introduction to Building” is done.
"Morale is needed to level up. Serving needs increases it."
- Serve any need of your mercs. *Build the Mess Hall, Taproom or Wash House.*
- Serve three needs of your mercs
- Get a merc to level 2

**Goods for your needs**: after Introduction to Morale; any order. Appears: when “Introduction to Morale” is done.
"Serving needs uses up goods every week. You can produce these goods in your own buildings."
- Produce 10 wood. *The Work Yard makes wood.*
- Produce 10 vegetables. *The Farm grows vegetables, but not in winter.*
- Produce 10 water. *Unlock water in the Work Yard, then paint a tile with it.*

**The first winter**: unlocked when your first autumn begins; in order. Appears: when your first autumn begins.
"Winter comes after autumn and lasts four weeks. The Farm grows no food then, and the Market is closed. Food does not spoil, so fill your stores in autumn."
1. Store enough food before winter
1. Get through winter with nobody hungry

**A better life**: after Goods for your needs; any order. Appears: when “Goods for your needs” is done.
"Every new good you serve increases Morale. Higher levels need more of it."
- Unlock a new good in a Morale building. *For example, buy “Fruit Basket” in the Mess Hall. Then produce fruit in the Farm.*
- Serve five needs of your mercs
- Get a merc to level 4

**Morale workers**: from 77 Prestige; in order. Appears: when you reach 77 Prestige.
"A worker in a Morale building raises the Morale of everybody it serves. Only buildings of tier II and higher have room for one."
1. Buy a worker slot in a Morale building. *Raise a Morale building to tier II, then buy its worker upgrade, such as “One more: Server”.*
1. Assign a worker to a Morale building

**Rising higher** (hard): after A better life; in order.
1. Stop serving one good to your mercs. *Turn a good off to save it. You can turn it on again at any time.*
1. Get a merc to level 7
1. Get a merc to level 10
1. Get a merc to level 15
1. Get a merc to level 20

## Manpower

*Manpower is how many of your people can work at once. A merc takes one, a thrall half.* **Unlocked:** when you reach 10 Prestige.

**The first recruit**: from 10 Prestige; in order. Appears: when your first recruits come.
"Recruits you win wait in Fortune until you open them. Each needs a bed and a weekly wage."
1. Reveal a recruit in Fortune
1. Take a recruit into your company

**More recruits**: from 22 Prestige, after The first recruit; any order. Appears: when you reach 22 Prestige.
"Manpower is how many units can work at once."
- Build the Hostel
- Build another Dormitory
- Grow your company to 6 manpower

**Looking for a skill**: after More recruits; any order. Appears: the first time nobody has the skill for a job.
"Find a recruit with the skill you need."
- Assign a recruiter to the Hostel
- Ask for a skill on the Mercs Wanted Sign

**Learning a skill**: from 77 Prestige; any order. Appears: when you reach 77 Prestige.
- Build the Training Hall
- Teach somebody in the Training Hall. *New recruits start at level 1. Use the Training Hall to quickly bring them up to speed.*

**A bigger company** (hard): after More recruits; in order.
"Higher Prestige automatically increases your maximum manpower."
1. Grow your company to 10 manpower
1. Grow your company to 20 manpower
1. Grow your company to 30 manpower
1. Grow your company to 40 manpower

**The first vacation**: from 271 Prestige; in order. Appears: when you reach 271 Prestige.
"Mercs without a job still use goods. On vacation they use almost none, but can’t level up."
1. Build the Holiday Room. *Build the Hostel first.*
1. Raise the Holiday Room to tier II. *The first vacation place comes with tier II.*
1. Have a merc on vacation for a week

**Old friends**: from 143 Prestige; in order. Appears: when you reach 143 Prestige.
"When you run out of manpower, you can retire a merc instead of dismissing them. A merc who retires leaves the fort, but stays in touch. You can rehire them later."
1. Build the Mail Room. *Build the Hostel first.*
1. Retire a merc. *Only mercs who have been with you for 16 weeks can retire.*
1. Rehire a retired merc

**Avatar Romance**: open from the start; in order. Appears: when you first reach 271 Prestige; in every later game from the first day.
"Your own character never falls in love by chance: you choose the person."
1. Declare someone your Love Interest. *The button is on a merc’s page.*
1. Marry someone. *Once you two are friends, the button on their page becomes “Propose”.*

**A Family of Your Own**: after Avatar Romance; in order. Appears: when “Avatar Romance” is done.
"Your child grows up with their own people, and may come back to you one day."
1. Try for a baby. *Switch on “Try for a child” on your own page.*
1. Recruit your grown-up child into your company. *Children grow up with their own people. You get word when yours is old enough to come back.*

## Gold and the Market

*Gold pays wages, buildings and upgrades. The Market sells what you lack.* **Unlocked:** when you reach 25 Prestige.

**The Market**: from 25 Prestige; any order. Appears: when you reach 25 Prestige.
"The Market sells goods you lack, as long as you have produced them once."
- Build the Market
- Buy a good at the Market
- Raise the Market to tier II

## Fortune

*What you win comes covered. It waits on Fortune until you open it.* **Unlocked:** when you reach 28 Prestige.

**Introduction to Fortune**: from 28 Prestige, after The first recruit; any order. Appears: when you reach 28 Prestige.
"Chests and relics you win wait in Fortune, like recruits."
- Open a treasure chest in Fortune
- Reveal a relic in Fortune

**Five stars** (hard): after Introduction to Fortune; any order.
- Open a 5★ treasure chest
- Reveal a 5★ recruit
- Reveal a 5★ relic

## Relics

*A relic makes the one who holds it stronger. Everybody can hold one.* **Unlocked:** when you reach 34 Prestige.

**The first relic**: from 34 Prestige; in order. Appears: when you reach 34 Prestige.
"Relics make their holder stronger. Every unit can hold one."
1. Build the Relic Room
1. Give a relic to a merc or thrall

**Better relics**: after The first relic and The first items; any order. Appears: when you get your first orb.
- Use a reroll orb on a relic. *It changes all bonuses of the relic.*
- Use an exalt orb on a relic. *It adds one more bonus to the relic.*
- Raise the Warehouse to tier II
- Buy the Relic Combining Bench in the Warehouse
- Combine two relics into one

**The finest relics** (hard): after Better relics; any order.
"Value unlocks rarer bonuses. Stars make bonuses more likely to have high stars."
- Own a 5★ relic
- Own a relic with 5★ in Value

## Items

*An item is used up on somebody: it heals a wound, teaches a skill, or adds a star.* **Unlocked:** when you reach 28 Prestige.

**The first items**: from 28 Prestige; any order. Appears: when you reach 28 Prestige.
"Items have variable effects. Use them from the Items menu."
- Build the Warehouse
- Use an item on somebody

## Captives

*People caught on quests. Train them and sell them, make them thralls, or win them over as mercs.* **Unlocked:** when you reach 77 Prestige.

**The first captive**: from 77 Prestige; in order. Appears: when you reach 77 Prestige.
"Captives are your prisoners. Each needs a pen."
1. Build the Prison
1. Put a captive in the Prison

**Changing sides**: after The first captive; in order. Appears: when a captive has been with you for a week.
"A captive can leave the cell and join your company as a merc. It takes one week."
1. Build the Training Hall
1. Assign a merc to convert a captive to a merc. *Choose a trainer with Leadership in the Training Hall.*
1. Wait a week for the conversion to complete

**One of us** (hard): after Changing sides; any order.
"Mercs who were your captives need time to get over their captivity and make new friends. Until then they are unhappy and do only half their usual work. A more skilled trainer makes this time shorter; rare captives need longer."
- Have a converted merc who has fully recovered
- Convert a captive to a merc who needs 4 weeks or less to recover. *You see the weeks before you start.*

**The captive trade**: after The first captive; in order. Appears: when you take in your first captive.
"Only trained captives can be sold."
1. Build the Captive Market
1. Assign a trafficker to the Captive Market
1. Build the Obedience Classroom
1. Train a captive in the Obedience Classroom
1. Sell a trained captive

**A captive request**: after The captive trade and The first contract; in order.
"Some clients want a captive with a certain skill, and pay more."
1. Build the Contracts Office
1. Buy the Captive Buyers’ Board in the Contracts Office
1. Sell a captive to a client who asks for one

## Thralls

*Completely optional: the whole game can be played with only mercs. Thralls take half the manpower of a merc, get no wage and use fewer goods. But without enough Control they lose Terror and work badly.* **Unlocked:** when “The first captive” is done.

**Introduction to thralls**: after The first captive; in order. Appears: when you take in your first captive.
"Thralls are completely optional: you can play the whole game with only mercs. A thrall takes half the manpower of a merc, gets no wage and uses fewer goods, but needs Thrallmasters to be kept under control."
1. Build the Thrall Exercise Yard
1. Assign a merc to convert a captive to a thrall. *Choose a trainer with Intimidation in the Thrall Exercise Yard.*
1. Wait a week for the conversion to complete

**Thrall recovery** (hard): after Introduction to thralls; any order.
"Newly converted thralls need time to adjust. Until then they have less Terror and do only half their usual work. A more skilled trainer makes this time shorter; rare captives need longer."
- Have a thrall who has fully recovered
- Convert a captive to a thrall who needs 4 weeks or less to recover. *You see the weeks before you start.*
- Convert a thrall back into a captive. *Use “Back to the pens” on the thrall’s page. It needs a free pen.*

**Under control**: after Introduction to thralls; in order. Appears: when you have your first thrall.
"Every thrall has Defiance, which grows with their level. If it is higher than your Control, Terror falls."
1. Build any Control building. *Build the Torture Room, Whipping Yard or Guard Post.*
1. Assign a worker to a Control building

**More Control**: after Under control; any order.
"More thralls mean more Defiance, so you need more Control."
- Buy a toggle for a Control building
- Build a second Control building
- Assign a worker to the second Control building

**Introduction to Terror**: after Introduction to thralls; any order. Appears: the first time a thrall could level up but lacks Terror.
"Terror is needed for thralls to level up, similar to how Morale is needed by mercs to level up."
- Serve any need of your thralls. *Build the Thrall Mess, Discipline Yard or Captive Yard.*
- Serve all three needs of your thralls
- Get a thrall to level 4

**More Terror**: after Introduction to Terror; any order.
- Unlock a new good for your thralls
- Stop serving one good to your thralls
- Get a thrall to level 7

**Stronger thralls** (hard): after More Terror; in order.
1. Get a thrall to level 10
1. Get a thrall to level 15
1. Get a thrall to level 20

## Factions

*Nine factions live around you. The more one of them likes you, the more they give: quests, gifts, and people of their own.* **Unlocked:** when you reach 102 Prestige.

**The first gift**: from 102 Prestige; in order. Appears: when you reach 102 Prestige.
"The Envoy’s Office increases a faction’s favor. Favor naturally falls over time: the higher it is, the faster it falls."
1. Build the Envoy’s Office
1. Assign an envoy to the Envoy’s Office
1. Choose a faction to send gifts to
1. Reach 10 favor with any faction

**Quests for factions**: after The first gift; any order. Appears: the first time two factions quarrel.
"Quests for a faction also pay favor. In a conflict you may lose favor with the other side."
- Win a quest for a faction
- Win a quest in a conflict between two factions

**Gifts from factions**: after The first gift; any order.
"Factions send blueprints, recruits and gifts, as long as you maintain their favor."
- Receive a blueprint from a faction
- Receive a recruit from a faction
- Receive a gift from a faction

**Great friends** (hard): after Gifts from factions; in order.
1. Reach 20 favor with any faction
1. Reach 40 favor with any faction
1. Reach 80 favor with any faction
1. Reach 160 favor with any faction
1. Reach 320 favor with any faction
1. Reach 640 favor with any faction
1. Reach 1,000 favor with any faction

**Loved by all nine** (hard): after Great friends; any order.
- Reach 1,000 favor with the Northern Jarldom
- Reach 1,000 favor with the Western Kingdom
- Reach 1,000 favor with the Eastern Empire
- Reach 1,000 favor with the Southern Isles
- Reach 1,000 favor with the Wolfkin Tribes
- Reach 1,000 favor with the Catfolk Bazaar
- Reach 1,000 favor with the Elven Woods
- Reach 1,000 favor with the Dragon Throne
- Reach 1,000 favor with the Orc Horde

## Not taught by a goal

- **Each single building:** Its own page says what it does, who works there and what it makes. A goal that names them would force one way to play.
- **Weddings, quarrels:** Their own events explain them when they come.
- **Menus and screens:** Found by using them.
- **The Bestiary:** A collection. It is of no use in play.
