# The goals: a tutorial first, achievements second (point 3013). Rules for a step: it teaches something needed to play; it never
# names which building or good to pick when the game leaves that open ("any ..."); no repeating, no counting; never tedious.
# FAM: key, name, text
FAM=[
('q','Quests','The big weekly adventure. Quests bring gold, goods, people and relics. Whoever goes does not work at home that week.'),
('s','Side quests','Requests from clients, filled from home while the squad is away. They are how the goods you make become gold.'),
('p','Prestige','How famous your company is. You need it for upgrades. As it grows it brings prizes, room for more people, and harder quests with better rewards.'),
('i','Production','Your buildings make goods from other goods. You need them for meals, upgrades, quests and clients.'),
('b','Buildings','How to build, and what upgrades and higher tiers give you.'),
('w','Efficiency','How much a building gets out of the people who work there. It counts for every building.'),
('n','Morale','Morale decides how far your people can level up. It comes from their needs: the better you serve them, the higher it gets.'),
('e','Manpower','Manpower is how many of your people can work at once. A merc takes one, a thrall half.'),
('m','Gold and the Market','Gold pays wages, buildings and upgrades. The Market sells what you lack.'),
('o','Fortune','What you win comes covered. It waits on Fortune until you open it.'),
('r','Relics','A relic makes the one who holds it stronger. Everybody can hold one.'),
('x','Items','An item is used up on somebody: it heals a wound, teaches a skill, or adds a star.'),
('c','Captives','People caught on quests. Train them and sell them, make them thralls, or win them over as mercs.'),
('t','Thralls','Completely optional: the whole game can be played with only mercs. Thralls take half the manpower of a merc, get no wage and use fewer goods. But without enough Control they lose Terror and work badly.'),
('f','Factions','Nine factions live around you. The more one of them likes you, the more they give: quests, gifts, and people of their own.')]
# id, name, opened by, hard, in order, steps (text, what its card explains)
PATHS=[
('q1','The first quest','',0,1,[('Pick a quest on the quest board',''),('Choose a squad for the quest',''),('End the week to send the squad',''),('Win a quest','')]),
('q2','Well prepared','q1',0,0,[('Pass a skill check on a quest',''),('Hit an enemy with its weak element','The quest’s card shows it.'),('Build the Supply Room',''),('Unlock a battle item in the Supply Room',''),('Win a quest with a battle item','')]),
('q3','Three together','q2 b2',0,1,[('Buy the Region Map in the Map Room',''),('Beat the boss of a Medium quest',''),('Buy the Scout Reports in the Map Room','')]),
('q4','Hard quests','q3 b3',0,1,[('Buy the Danger Map in the Map Room',''),('Buy Bombs, Scrolls, Coatings or Blessings in the Supply Room',''),('Win a Hard quest',''),('Use the right item against an enemy’s complication','')]),
('q5','The nightmare','q4',1,1,[('Buy the Nightmare Map in the Map Room',''),('Win a Nightmare quest',''),('Win a Nightmare quest with nobody injured','')]),
('q6','Healing wounds','p1',0,0,[('Build the Infirmary','Build the Mess Hall, Taproom and Wash House first.'),('Heal an injury in the Infirmary',''),('Heal an injury with a healing potion','')]),
('q7','Defend the fort','p1',0,1,[('Choose a squad to fight the raiders',''),('Beat the raiders','')]),
('q8','Runaways','c1',0,0,[('Catch a captive or thrall who ran away',''),('Buy an upgrade against escapes','The Torture Room, Whipping Yard and Guard Post have one each.')]),
('s1','The first contract','q1',0,1,[('Build the Contracts Office',''),('Complete a contract for a client','')]),
('s2','More contracts','s1',0,0,[('Raise the Contracts Office to tier II',''),('Complete a contract for goods',''),('Lend a merc to a client for a week',''),('Buy the Second Notice Board in the Contracts Office','')]),
('s3','Better clients','s2',0,0,[('Raise the Contracts Office to tier III',''),('Complete a contract for goods of tier III',''),('Complete a contract for a faction','')]),
('p1','Introduction to Fame','',0,1,[('Build any Prestige building','Build the Reading Room, Garden, Exhibit Room or another.'),('Assign a worker to a Prestige building',''),('Raise your Prestige to “Obscure”','')]),
('p2','More Prestige','p1',0,0,[('Build a second Prestige building',''),('Raise the special bonus of a Prestige building to +5%','Its page shows what makes it grow.'),('Raise the Gate to tier II',''),('Buy an upgrade that takes up Prestige','')]),
('p3','A name for yourself','p1',1,1,[('Raise your Prestige to “Familiar”',''),('Raise your Prestige to “Popular”',''),('Raise your Prestige to “Celebrated”',''),('Raise your Prestige to “Legendary”','')]),
('p4','A great name','p3',1,1,[('Raise your Prestige to “Legends Tier 1”',''),('Raise your Prestige to “Legends Tier 2”',''),('Raise your Prestige to “Legends Tier 3”',''),('Raise your Prestige to “Legends Tier 4”',''),('Raise your Prestige to “Legends Tier 5”','')]),
('i1','Introduction to Production','q1',0,0,[('Swap a production tile with another',''),('Buy more tiles for a building',''),('Build another production building',''),('Make a good out of another good','')]),
('i2','Better goods','i1 b2',0,1,[('Make a good of tier II',''),('Make a good of tier III',''),('Make a good of tier IV','')]),
('b1','Introduction to Building','p1',0,1,[('Open a new building spot in the fort',''),('Build something in a new spot','')]),
('b2','The first upgrades','b1 i1',0,0,[('Buy an upgrade that unlocks a new good',''),('Give a building room for a second worker',''),('Move a building to another place',''),('Raise any building to tier II','')]),
('b3','Higher tiers','b2',0,0,[('Raise any building to tier III',''),('Let a building choose by itself what to make',''),('Raise any building to tier IV','')]),
('w1','Introduction to Efficiency','i1',0,1,[('Buy a toggle for any building',''),('Reach +70% efficiency in a production building',''),('Reach +70% efficiency in a Prestige building','')]),
('w2','Full speed','w1',0,0,[('Buy a second toggle for the same building',''),('Make a toggle stronger','')]),
('w3','Gold levels','w2',1,0,[('Buy a gold level for any building',''),('Reach +250% efficiency in any building','')]),
('n1','Introduction to Morale','p1',0,0,[('Serve any need of your mercs','Build the Mess Hall, Taproom or Wash House.'),('Serve three needs of your mercs',''),('Get a merc to level 4','')]),
('n2','The first winter','n1',0,1,[('Store enough food before winter',''),('Get through winter with nobody hungry','')]),
('n3','A better life','n1 b2',0,0,[('Assign a worker to a Morale building',''),('Unlock a new good that serves a need',''),('Stop serving one good to your mercs',''),('Get a merc to level 7','')]),
('n4','Rising higher','n3',1,1,[('Get a merc to level 10',''),('Get a merc to level 15',''),('Get a merc to level 20','')]),
('e1','The first recruit','p1',0,0,[('Take a recruit into your company',''),('Build the Hostel',''),('Build another Dormitory',''),('Grow your company to 6 manpower','')]),
('e2','Looking for a skill','e1',0,0,[('Assign a recruiter to the Hostel',''),('Ask for a skill on the Mercs Wanted Sign',''),('Build the Training Hall',''),('Teach somebody in the Training Hall','New recruits start at level 1. Use the Training Hall to quickly bring them up to speed.')]),
('e3','A bigger company','e1',1,1,[('Grow your company to 10 manpower',''),('Grow your company to 20 manpower',''),('Grow your company to 30 manpower',''),('Grow your company to 40 manpower','')]),
('m1','The Market','q1',0,0,[('Build the Market',''),('Buy a good at the Market',''),('Raise the Market to tier II','')]),
('o1','Introduction to Fortune','p1',0,0,[('Open a treasure chest in Fortune',''),('Reveal a recruit in Fortune',''),('Reveal a relic in Fortune','')]),
('o2','Five stars','o1',1,0,[('Open a 5★ treasure chest',''),('Reveal a 5★ recruit',''),('Reveal a 5★ relic','')]),
('r1','The first relic','p1',0,1,[('Build the Relic Room',''),('Give a relic to a merc or thrall','')]),
('r2','Better relics','r1',0,0,[('Use a reroll orb on a relic','It changes all bonuses of the relic.'),('Use an exalt orb on a relic','It adds one more bonus to the relic.'),('Build the Warehouse and raise it to tier II',''),('Buy the Relic Combining Bench in the Warehouse',''),('Combine two relics into one','')]),
('r3','The finest relics','r2',1,0,[('Own a 5★ relic',''),('Own a relic with 5★ in Value','')]),
('x1','The first items','p1',0,0,[('Build the Relic Room',''),('Build the Warehouse',''),('Use an item on somebody','')]),
('c1','The first captive','p1',0,1,[('Build the Prison',''),('Put a captive in the Prison','')]),
('c4','Changing sides','c1',0,1,[('Build the Training Hall',''),('Assign a merc to convert a captive to a merc','Choose a trainer with Leadership in the Training Hall.'),('Wait a week for the conversion to complete','')]),
('c5','One of us','c4',1,0,[('Have a converted merc who has fully recovered',''),('Convert a captive to a merc who needs 4 weeks or less to recover','You see the weeks before you start.')]),
('c2','The captive trade','c1',0,1,[('Build the Captive Market',''),('Assign a trafficker to the Captive Market',''),('Build the Obedience Classroom',''),('Train a captive in the Obedience Classroom',''),('Sell a trained captive','')]),
('c3','A captive request','c2',0,1,[('Build the Contracts Office',''),('Buy the Captive Buyers’ Board in the Contracts Office',''),('Sell a captive to a client who asks for one','')]),
('t1','Introduction to thralls','c1',0,1,[('Build the Thrall Exercise Yard',''),('Assign a merc to convert a captive to a thrall','Choose a trainer with Intimidation in the Thrall Exercise Yard.'),('Wait a week for the conversion to complete','')]),
('t7','Thrall recovery','t1',1,0,[('Have a thrall who has fully recovered',''),('Convert a captive to a thrall who needs 4 weeks or less to recover','You see the weeks before you start.'),('Convert a thrall back into a captive','Use “Back to the pens” on the thrall’s page. It needs a free pen.')]),
('t3','Under control','t1',0,1,[('Build any Control building','Build the Torture Room, Whipping Yard or Guard Post.'),('Assign a worker to a Control building','')]),
('t6','More Control','t3',0,0,[('Buy a toggle for a Control building',''),('Build a second Control building',''),('Assign a worker to the second Control building','')]),
('t2','Introduction to Terror','t1',0,0,[('Serve any need of your thralls','Build the Thrall Mess, Discipline Yard or Captive Yard.'),('Serve all three needs of your thralls',''),('Get a thrall to level 4','')]),
('t4','More Terror','t2',0,0,[('Unlock a new good for your thralls',''),('Stop serving one good to your thralls',''),('Get a thrall to level 7','')]),
('t5','Stronger thralls','t4',1,1,[('Get a thrall to level 10',''),('Get a thrall to level 15',''),('Get a thrall to level 20','')]),
('f1','The first gift','m1',0,1,[('Build the Envoy’s Office',''),('Assign an envoy to the Envoy’s Office',''),('Choose a faction to send gifts to',''),('Reach 10 favor with any faction','')]),
('f2','Quests for factions','f1',0,0,[('Win a quest for a faction',''),('Win a quest in a conflict between two factions','')]),
('f3','Gifts from factions','f1',0,0,[('Receive a blueprint from a faction',''),('Receive a recruit from a faction',''),('Receive a gift from a faction','')]),
('f4','Great friends','f3',1,1,[('Reach 20 favor with any faction',''),('Reach 40 favor with any faction',''),('Reach 80 favor with any faction',''),('Reach 160 favor with any faction',''),('Reach 320 favor with any faction',''),('Reach 640 favor with any faction',''),('Reach 1,000 favor with any faction','')]),
('f5','Loved by all nine','f4',1,0,[('Reach 1,000 favor with the Northern Jarldom',''),('Reach 1,000 favor with the Western Kingdom',''),('Reach 1,000 favor with the Eastern Empire',''),('Reach 1,000 favor with the Southern Isles',''),('Reach 1,000 favor with the Wolfkin Tribes',''),('Reach 1,000 favor with the Catfolk Bazaar',''),('Reach 1,000 favor with the Elven Woods',''),('Reach 1,000 favor with the Dragon Throne',''),('Reach 1,000 favor with the Orc Horde','')])]
# not taught by a goal, and why
REST=[('Each single building','Its own page says what it does, who works there and what it makes. A goal that names them would force one way to play.'),
('Weddings, quarrels','Their own events explain them when they come.'),('Menus and screens','Found by using them.'),('The Bestiary','A collection. It is of no use in play.'),]
PAY=3
# Two different things (point 3017). UNLOCK: from when a family stands in the menu; inside it, a path is unlocked when the one before it is done.
UNLOCK={'q':'From the start','s':'When “The first quest” is done','p':'From the start','i':'When “The first quest” is done','b':'When “Introduction to Fame” is done','w':'When “Introduction to Production” is done',
'n':'When “Introduction to Fame” is done','e':'When your first recruit comes','m':'When “The first quest” is done','o':'When you win your first covered prize','r':'When you get your first relic','x':'When you get your first item',
'c':'When you become “Noticed”','t':'When “The first captive” is done','f':'When “The Market” is done'}
# APPEAR: when the game opens a card by itself, once, unless it is completed. Only for a need or a first; every other path just waits in the menu.
# The designer's: q1, n1, m1 (any good, whether you could make it or not), c2 and t1; none for i1 and b1. The others are Claude's.
APPEAR={'q6':'The first time somebody comes home hurt','q7':'When you first reach Prestige rung 6','q8':'The first time somebody runs away','q1':'When the game starts','q2':'The first time a quest asks for a skill','p1':'When the first week is over','p2':'The first time you lack the Prestige for an upgrade',
'w1':'When a building first reaches tier II','n1':'The first time somebody could level up but lacks Morale','n2':'When your first autumn begins',
'e1':'When your first recruit comes','e2':'The first time nobody has the skill for a job','m1':'The first time you lack a good',
'o1':'When you win your first covered prize','r1':'When you get your first relic','r2':'When you get your first orb','x1':'When you get your first item','c2':'When you take in your first captive','c4':'When you take in your first captive','t1':'When you take in your first captive','t3':'When you have your first thrall','t2':'The first time a thrall could level up but lacks Terror','f2':'The first time two factions quarrel'}
# unlocked only when they appear; their 'opened by' is just the play-through's stand-in
EVENT=['q6','q7','q8','n2'] # q7, the raid: raids start at rung 6 (point 3190). n2, the first winter: with the first autumn, whether Introduction to Morale is done or not (point 3186)
# TOP: what a card says at its top, under its name; none where the name and the steps say it. Its words and the steps' are the designer's or accepted by them (E-0701, points 3077 to 3088).
# FAM's texts are not shown in the game: they say what each subject is for whoever works on this. Every step must make sense alone, out of its card.
TOP={'q1': 'The big weekly adventure.', 'q2': '', 'q3': 'Medium quests are harder and pay better.', 'q4': 'Hard quests pay even better, but require specific battle items.', 'q5': 'Nightmare quests are the hardest. Each stays on the board for four weeks, so you can prepare.', 'q6': 'Injured units have decreased attributes.', 'q7': 'From now on, raiders sometimes come for your gold. A raid waits on the quest board for four weeks: send a squad to fight it off. If you lose or do nothing, you lose gold and Morale.', 'q8': 'Captives and thralls can run away. You have three weeks to catch them.',
's1': 'Clients pay gold for goods or merc services.', 's2': '', 's3': '',
'p1': 'Prestige is used on upgrades, and makes quests harder and more rewarding.', 'p2': '', 'p3': '', 'p4': '',
'i1': 'Each tile makes one good. With too few tiles, work is lost.', 'i2': 'Goods of higher tiers need workers with a higher skill level.',
'b1': 'You can dig below the fort or build on top of it.', 'b2': '', 'b3': '',
'w1': 'Buildings have efficiency: the higher it is, the higher the production. Toggles increase efficiency at the cost of another good.', 'w2': 'The toggles of a building add up. A stronger toggle costs more goods.', 'w3': 'Gold levels increase efficiency at the cost of gold and, later, Prestige.',
'n1': 'Morale is needed to level up. Serving needs increases it. People who go three weeks without food or drink leave.', 'n2': 'Winter comes after autumn and lasts four weeks. The Farm grows no food then, and the Market is closed. Food does not spoil, so fill your stores in autumn.', 'n3': 'Every new good you serve increases Morale. Turn a good off to save it.', 'n4': '',
'e1': 'Recruits need a bed and a weekly wage. Manpower is how many units can work at once.', 'e2': 'Find a recruit with the skill you need.', 'e3': 'Higher Prestige automatically increases your maximum manpower.',
'm1': 'The Market sells goods you lack, as long as you have produced them once.',
'o1': 'Chests, recruits and relics you win wait in Fortune until you open them.', 'o2': '',
'r1': 'Relics make their holder stronger. Every unit can hold one.', 'r2': '', 'r3': 'Value unlocks rarer bonuses. Stars make bonuses more likely to have high stars.',
'x1': 'Items have variable effects. Use them from the Items menu.',
'c1': 'Captives are your prisoners. Each needs a pen.', 'c2': 'Only trained captives can be sold.', 'c4': 'A captive can leave the cell and join your company as a merc. It takes one week.', 'c5': 'Mercs who were your captives need time to get over their captivity and make new friends. Until then they are unhappy and do only half their usual work. A more skilled trainer makes this time shorter; rare captives need longer.', 'c3': 'Some clients want a captive with a certain skill, and pay more.',
't1': 'Thralls are completely optional: you can play the whole game with only mercs. A thrall takes half the manpower of a merc, gets no wage and uses fewer goods, but needs Thrallmasters to be kept under control.', 't7': 'Newly converted thralls need time to adjust. Until then they have less Terror and do only half their usual work. A more skilled trainer makes this time shorter; rare captives need longer.', 't3': 'Every thrall has Defiance, which grows with their level. If it is higher than your Control, Terror falls.', 't6': 'More thralls mean more Defiance, so you need more Control.', 't2': 'Terror is needed for thralls to level up, similar to how Morale is needed by mercs to level up.', 't4': '', 't5': '',
'f1': 'The Envoy’s Office increases a faction’s favor. Favor naturally falls over time: the higher it is, the faster it falls.', 'f2': 'Quests for a faction also pay favor. In a conflict you may lose favor with the other side.', 'f3': 'Factions send blueprints, recruits and gifts, as long as you maintain their favor.', 'f4': '', 'f5': '',}
