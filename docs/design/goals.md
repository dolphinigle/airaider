# The goals that teach the game (the core document)

> Written by `experiments/E-0696-*/doc.py` from its `paths.py`: change that file and run it again, never this page.

**Status: ACCEPTED (2026-12-27, D-1103 point 3058; the designer: "it looks fine now").** For v6, Early Access (FT-132). The menu's name is still open. Page: https://claude.ai/artifact/RAiJ7qvXkuPSptBpxCmKyG. They stand in place of a tutorial, and they are the achievements: there is no second list (2992).

## The rules

Numbers are points of D-1103; without one, the rule is Claude's, accepted with the rest.

- **A tutorial first, achievements second; never tedious** (3013). Every step teaches something needed to play. No counting chores, no repeating.
- **No step forces a way to play** (3013): "any Prestige building", never which. A building is named only when no other does the job.
- **No step is done by itself** (3026), like serving a need. **No step needs a building or an upgrade that no step told the player to get** (3044, 3051); `needs.py` checks it.
- **Unlocked is not appearing** (3017). Unlocked: it stands in the menu. Each family has its moment (3007); inside a family a path is unlocked when the one before it is done. Appears: the game opens the card by itself, once, unless the path is completed.
- **"The first quest" is active when a game starts; up to five goals are active** at the top right with their steps (3014). A card that appears becomes active if there is room; the player can put any goal there or take it away. One card a week at most.
- **Every step counts at any time, also before its path opens, and stays done in every later company** (2987). The deeds are tallied from week 1 and kept outside the saves.
- **Every path pays the same** (2998): 3 points for making your own character, once. A company starts with 40, so any 20 paths reach the target of 100, and all 51 reach 193.
- **Hard** is only a mark. Some paths are done in any order, others in the order written (3001).
- **The paths never lock the game:** everything can be built and done without them.
- **A menu of its own; each card explains its subject** (2962). A "Show me" button lights the right place.

## Quests

The big weekly adventure. Quests bring gold, goods, people and relics. Whoever goes does not work at home that week. **Unlocked:** from the start.

**The first quest**: open from the start; in order. Appears: when the game starts.
1. Pick a quest on the quest board
1. Choose who goes. *Nobody dies on a quest. People can come home hurt.*
1. Press End Week
1. Win a quest

**Well prepared**: after The first quest; any order. Appears: the first time a quest asks for a skill.
- Pass a skill check on a quest. *Skills also decide what the squad finds or avoids on the way.*
- Hit an enemy with an element it is weak to. *The quest’s card shows what the enemy is weak to, and what it resists.*
- Build the Supply Room
- Buy an upgrade there for any battle item. *Each upgrade opens one item.*
- Win a quest with a battle item. *An item uses goods from your stores every time.*

**Three together**: after Well prepared and The first upgrades; in order.
1. Buy the Region Map in a Map Room of tier II. *A higher Map Room also makes every quest pay better.*
1. Beat the boss of a Medium quest. *Whoever stands in front takes the blows.*
1. Buy the Scout Reports and choose what quests should bring

**Hard quests**: after Three together and Higher tiers; in order.
1. Buy the Danger Map in a Map Room of tier III
1. Buy the Bombs, Scrolls, Coatings or Blessings in the Supply Room. *They open at tier III. Each is made against some of the complications.*
1. Win a Hard quest. *You can choose how many quests of each kind come.*
1. Beat a complication with the item made against it. *A complication makes the enemy stronger in one way. There is an item against each.*

**The nightmare** (hard): after Hard quests; in order.
1. Buy the Nightmare Map in a Map Room of tier IV
1. Win a nightmare quest. *It waits four weeks, so you can prepare.*
1. Win a nightmare quest with nobody hurt

**Healing wounds**: unlocked when it first happens; any order. Appears: the first time somebody comes home hurt.
- Build the Infirmary. *It needs a Mess Hall, a Taproom and a Wash House first.*
- Buy its upgrade “Patient Beds”. *Without beds it only serves medicine.*
- Heal a wound in a bed there. *A bed costs a fee, and heals one wound a week. A wound makes somebody weaker, and with three they can do nothing but heal.*
- Heal a wound with a healing potion

**Defend the fort**: unlocked when it first happens; in order. Appears: when the first raid is announced.
1. Pick a squad for the raid. *The fight is in your own rooms. You know about it weeks ahead.*
1. Beat the raiders. *If they win, or nobody fights them, you lose gold and Morale, never people or rooms.*

**Runaways**: unlocked when it first happens; any order. Appears: the first time somebody runs away.
- Catch a captive or thrall who ran away. *You have three weeks. After that they are gone.*
- Buy an upgrade against escapes. *The three buildings that give Control have one each, at tier III.*

## Side quests

Requests from clients, filled from home while the squad is away. They are how the goods you make become gold. **Unlocked:** when “The first quest” is done.

**The first contract**: after The first quest; in order.
1. Build the Contracts Office
1. Complete a contract. *A client waits five weeks. For 10 gold you get another one instead.*

**More contracts**: after The first contract; any order.
- Raise the Contracts Office to tier II. *Clients then also ask for mercs, and more upgrades open.*
- Hand over goods a client asks for
- Lend a merc to a client for a week. *Their own job stands still that week.*
- Buy the Second Notice Board, so that two clients ask at once

**Better clients**: after More contracts; any order.
- Raise the Contracts Office to tier III. *Better clients come, and they pay more.*
- Complete a contract for goods of tier III or higher
- Complete a contract from a faction. *A faction asks only when it likes you a little.*

## Prestige

How famous your company is. You need it for upgrades. As it grows it brings prizes, room for more people, and harder quests with better rewards. **Unlocked:** from the start.

**Introduction to Fame**: open from the start; in order. Appears: when the first week is over.
1. Build any Prestige building. *Each needs its own skill. Its card shows which, and who has it.*
1. Put somebody to work there. *With nobody working there it gives no Prestige.*
1. Reach rung 2 of Prestige, “Obscure”. *Every rung brings a prize. You can look ahead at all of them.*

**More Prestige**: after Introduction to Fame; any order. Appears: the first time you lack the Prestige for an upgrade.
- Build a second Prestige building. *Choose one whose own bonus fits your company.*
- Bring any Prestige building’s own bonus to +5%. *Each grows with one thing in the company, and its page says which: one with the goods you have made, one with the enemies you have beaten, one with Morale.*
- Raise the Gate to tier II. *The Gate gives Prestige with nobody working there.*
- Buy an upgrade that uses Prestige. *It uses that Prestige for as long as you keep it, and you can undo it to get the Prestige back. If your upgrades use more than you have, Morale and Terror fall after a few weeks.*

**A name for yourself** (hard): after Introduction to Fame; in order.
1. Reach rung 5, “Familiar”. *Your Prestige sets how hard quests are. If they get too hard, hold less Prestige.*
1. Reach rung 10, “Popular”. *Raids begin at rung 6. The paper warns you weeks ahead.*
1. Reach rung 15, “Celebrated”
1. Reach rung 20, “Legendary”

**A great name** (hard): after A name for yourself; in order.
1. Reach rung 21
1. Reach rung 22
1. Reach rung 23
1. Reach rung 24
1. Reach rung 25

## Production

Your buildings make goods from other goods. You need them for meals, upgrades, quests and clients. **Unlocked:** when “The first quest” is done.

**Introduction to Production**: after The first quest; any order.
- Choose what a building makes. *Each tile makes one good, and the work fills them in order.*
- Buy more tiles. *When there is more work than tiles, the rest of the work is lost.*
- Build another production building. *Each makes its own goods.*
- Make a good out of another good. *A good’s card shows what it is made from.*

**Better goods**: after Introduction to Production and The first upgrades; in order.
1. Make any good of tier II. *It needs somebody of skill level 3.*
1. Make any good of tier III. *It needs skill level 6.*
1. Make any good of tier IV. *It needs skill level 10.*

## Buildings

How to build, and what upgrades and higher tiers give you. **Unlocked:** when “Introduction to Fame” is done.

**Introduction to Building**: after Introduction to Fame; in order.
1. Open a new place. *Above the fort or below it.*
1. Build something. *It can stand anywhere it fits. Only a few need the ground, or a place below it.*

**The first upgrades**: after Introduction to Building and Introduction to Production; any order.
- Buy an upgrade for a new good
- Buy a second place to work
- Move a room. *It costs nothing.*
- Raise any building to tier II. *The whole building works better, and new upgrades open. Its page shows the materials.*

**Higher tiers**: after The first upgrades; any order.
- Raise any building to tier III. *What it costs depends on the kind of building. Make those goods ahead.*
- Let a building choose by itself what to make
- Raise any building to tier IV

## Efficiency

How much a building gets out of the people who work there. It counts for every building. **Unlocked:** when “Introduction to Production” is done.

**Introduction to Efficiency**: after Introduction to Production; in order. Appears: when a building first reaches tier II.
1. Buy a toggle for any building. *It uses up a good every week, and the building works better. When that good runs short, toggles take it before your people do.*
1. Have a production building work at +70% efficiency. *Toggles and higher tiers both add to it. The building’s page shows everything that does.*
1. Have a Prestige building work at +70% efficiency. *It then gives more Prestige with the same people.*

**Full speed**: after Introduction to Efficiency; any order.
- Buy a second toggle for the same building. *What two toggles add is summed up.*
- Increase a toggle’s effect. *It uses more of the good, and helps more.*

**Gold levels** (hard): after Full speed; any order.
- Pay for a gold level. *At tier IV a building can be made better again and again, for gold and a little Prestige.*
- Have a building work at +250% efficiency

## Morale

Morale decides how far your people can level up. It comes from their needs: the better you serve them, the higher it gets. **Unlocked:** when “Introduction to Fame” is done.

**Introduction to Morale**: after Introduction to Fame; any order. Appears: the first time somebody could level up but lacks Morale.
- Build any building that serves a need. *A good gives Morale only once its building stands: food needs a Mess Hall, drinks a Taproom.*
- Have buildings for three needs. *Every need you serve adds Morale. Food and drink come first: whoever goes without for three weeks in a row leaves.*
- Someone reaches level 4. *Every level asks for more Morale. Without it their skills stop growing.*

**The first winter**: after Introduction to Morale; in order. Appears: with the event of the first autumn.
1. Go into winter with enough food in store. *The Farm rests in winter and the Market is shut.*
1. Get through a winter with nobody hungry

**A better life**: after Introduction to Morale and The first upgrades; any order.
- Assign a worker to a Morale building
- Buy an upgrade that lets a building serve a new good. *Every new good adds Morale.*
- Stop serving a good. *You can switch any good off, for everybody or for one person. It gives no Morale then, but it stays in your stores.*
- Someone reaches level 7

**Rising higher** (hard): after A better life; in order.
1. Someone reaches level 10. *Higher levels ask for goods of higher tiers.*
1. Someone reaches level 15
1. Someone reaches level 20

## Manpower

Manpower is how many of your people can work at once. A merc takes one, a thrall half. **Unlocked:** when your first recruit comes.

**The first recruit**: after Introduction to Fame; any order. Appears: when your first recruit comes.
- Let a new recruit stay. *Everybody but you gets a wage every week, also when you have no gold left. If somebody does not fit, you can send them away.*
- Build the Hostel. *New people come to the fort through it.*
- Build another room for beds. *Four more people can live there.*
- Have people worth 6 manpower. *Prestige raises how much manpower you can use. Whoever is too many stands idle.*

**Looking for a skill**: after The first recruit; any order. Appears: the first time nobody has the skill for a job.
- Put a recruiter to work in the Hostel. *They find somebody new every week. The better they are, the more stars.*
- Put up the Mercs Wanted Sign and ask for a skill
- Build the Training Hall. *You can also teach a skill to somebody you have.*
- Give a lesson in it. *A teacher can only teach up to their own level.*

**A bigger company** (hard): after The first recruit; in order.
1. Have people worth 10 manpower. *A merc counts as one, a thrall as half.*
1. Have people worth 20 manpower
1. Have people worth 30 manpower
1. Have people worth 40 manpower

## Gold and the Market

Gold pays wages, buildings and upgrades. The Market sells what you lack. **Unlocked:** when “The first quest” is done.

**The Market**: after The first quest; any order. Appears: the first time you lack a good.
- Build the Market
- Buy something. *It sells goods you have made once before, and a few plain ones from the start.*
- Raise the Market to tier II. *It then sells better goods.*

## Fortune

What you win comes covered. It waits on Fortune until you open it. **Unlocked:** when you win your first covered prize.

**Introduction to Fortune**: after Introduction to Fame; any order. Appears: when you win your first covered prize.
- Open a treasure chest. *Its color and its stars show how good it is.*
- Open a recruit
- Open a relic

**Five stars** (hard): after Introduction to Fortune; any order.
- Open a 5★ treasure chest. *The more stars, the more is inside.*
- Open a 5★ recruit. *Stars show how far somebody can grow.*
- Open a 5★ relic

## Relics

A relic makes the one who holds it stronger. Everybody can hold one. **Unlocked:** when you get your first relic.

**The first relic**: after Introduction to Fame; in order. Appears: when you get your first relic.
1. Build the Relic Room. *Nobody works there. Every tier makes all your relics stronger.*
1. Give somebody a relic. *Thralls can hold one too. Some relics help in a fight, some help the building their holder works in.*

**Better relics**: after The first relic; any order. Appears: when you get your first orb.
- Use a reroll orb on a relic. *It changes everything the relic does.*
- Use an exalt orb on a relic. *It adds one more bonus, if the relic has room for it. These orbs are rare.*
- Build the Warehouse and raise it to tier II
- Buy its upgrade “Relic Combining Bench”
- Make one relic out of two. *It is free, once a week, and both old relics are gone.*

**The finest relics** (hard): after Better relics; any order.
- Have a 5★ relic. *The more stars, the more bonuses it can have, and the stronger they are.*
- Have a relic of 5★ Value. *Value decides which kinds of bonus a relic can get. From 4★ on it can get any of them.*

## Items

An item is used up on somebody: it heals a wound, teaches a skill, or adds a star. **Unlocked:** when you get your first item.

**The first items**: after Introduction to Fame; any order. Appears: when you get your first item.
- Build the Warehouse. *Goods and gold both waste away a little every week. The Warehouse slows it.*
- Use an item. *Some heal, some teach a skill or make somebody better at one. Orbs are used on relics.*

## Captives

People caught on quests. Train them and sell them, make them thralls, or win them over as mercs. **Unlocked:** when you become “Noticed”.

**The first captive**: after Introduction to Fame; in order.
1. Build the Prison
1. Take in a captive. *Every captive needs a free pen.*

**The captive trade**: after The first captive; in order. Appears: when you take in your first captive.
1. Build the Captive Market
1. Put a trafficker to work in it. *They bring a captive every week. With the Captive Order Book you can ask them for a skill.*
1. Build the Obedience Classroom
1. Train a captive there. *Train them in the skill they are to be sold for.*
1. Sell a trained captive. *Handing one to a client counts too. You can also win captives over, and they join you as mercs.*

**A captive request**: after The captive trade; in order.
1. Build the Contracts Office. *Its clients can also ask for captives.*
1. Buy its upgrade “Captive Buyers’ Board”. *It opens at tier II, once you have the Obedience Classroom.*
1. Fulfill a captive request. *A client asks for a skill, and pays more than the usual price.*

## Thralls

Thralls work without a wage and take half the manpower of a merc. But they must be kept under control. **Unlocked:** when “The first captive” is done.

**The first thrall**: after The first captive; in order. Appears: when you take in your first captive.
1. Build the Thrall Exercise Yard. *Captives are made thralls here.*
1. Make a captive a thrall. *Put a trainer with Intimidation to work there. It takes a week.*
1. Give the thrall a job. *They can do nearly every job, but not guard other thralls or trade in captives. They can go on quests too, with at least one merc.*

**Under control**: after The first thrall; in order. Appears: when you have your first thrall.
1. Build any building that gives Control. *The Torture Room needs somebody with Intimidation, the Whipping Yard Melee, the Guard Post Ranged. Build the one you have somebody for.*
1. Put somebody to work in it. *Every thrall has Defiance. Keep your Control above it, or their Terror falls.*

**More Control**: after Under control; any order.
- Buy a toggle for a building that gives Control. *More thralls, and thralls of a higher level, have more Defiance. A toggle makes the building give more Control.*
- Build a second building that gives Control. *The Control of all three is added up.*
- Put somebody to work in the second one too

**Introduction to Terror**: after The first thrall; any order. Appears: the first time a thrall could level up but lacks Terror.
- Build any building that serves a need of the thralls. *Terror does for thralls what Morale does for mercs. A building that gives Control opens these buildings.*
- Have buildings for all three needs of the thralls. *They are food, discipline and wellbeing. Every need you serve adds Terror.*
- A thrall reaches level 4. *Every level asks for more Terror.*

**More Terror**: after Introduction to Terror; any order.
- Buy an upgrade that lets a building serve the thralls a new good. *Every new good adds Terror.*
- Stop serving the thralls a good. *You can switch any good off, for all of them or for one. It gives no Terror then, but it stays in your stores.*
- A thrall reaches level 7

**Stronger thralls** (hard): after More Terror; in order.
1. A thrall reaches level 10. *Higher levels ask for goods of higher tiers.*
1. A thrall reaches level 15
1. A thrall reaches level 20

## Factions

Nine factions live around you. The more one of them likes you, the more they give: quests, gifts, and people of their own. **Unlocked:** when “The Market” is done.

**The first gift**: after The Market; in order.
1. Build the Envoy’s Office. *It needs the Market first.*
1. Put an envoy to work there. *Their work fills wagons with gifts.*
1. Choose which faction the gifts go to. *Each wagon goes to one faction. Whoever gets nothing slowly likes you less.*
1. Reach 10 favor with any faction. *From 10 on they ask you for help with quests.*

**Quests for factions**: after The first gift; any order. Appears: the first time two factions quarrel.
- Win a quest for a faction. *It pays favor too.*
- Win a quest from a conflict between two factions. *You choose a side. The other will like you less.*

**Gifts from factions**: after The first gift; any order.
- Receive a blueprint from a faction. *With it, more of their people come to you as recruits.*
- Receive a recruit from a faction
- Receive a gift from a faction. *The more favor you have, the better the gifts.*

**Great friends** (hard): after Gifts from factions; in order.
1. Reach 20 favor with any faction. *At 20, 80 and 320 they send people of their own, or a blueprint.*
1. Reach 40 favor with any faction. *At 40, 160 and 640 they send gifts, each time better ones.*
1. Reach 80 favor with any faction
1. Reach 160 favor with any faction
1. Reach 320 favor with any faction
1. Reach 640 favor with any faction
1. Reach 1,000 favor with any faction

**Loved by all nine** (hard): after Great friends; any order.
- 1,000 favor with the Northern Jarldom
- 1,000 favor with the Western Kingdom
- 1,000 favor with the Eastern Empire
- 1,000 favor with the Southern Isles
- 1,000 favor with the Wolfkin Tribes
- 1,000 favor with the Catfolk Bazaar
- 1,000 favor with the Elven Woods
- 1,000 favor with the Dragon Throne
- 1,000 favor with the Orc Horde

## Not taught by a goal

- **Each single building:** Its own page says what it does, who works there and what it makes. A goal that names them would force one way to play.
- **Raids, weddings, quarrels:** Their own events explain them when they come.
- **Menus and screens:** Found by using them.
- **The Bestiary:** A collection. It is of no use in play.
