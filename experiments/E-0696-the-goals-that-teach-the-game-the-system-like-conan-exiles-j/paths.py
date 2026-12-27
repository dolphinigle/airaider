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
('t','Thralls','Thralls work without a wage and take half the manpower of a merc. But they must be kept under control.'),
('f','Factions','Nine factions live around you. The more one of them likes you, the more they give: quests, gifts, and people of their own.')]
# id, name, opened by, hard, in order, steps (text, what its card explains)
PATHS=[
('q1','The first quest','',0,1,[('Pick a quest on the quest board',''),('Choose who goes','Nobody dies on a quest. People can come home hurt.'),('Press End Week',''),('Win a quest','')]),
('q2','Well prepared','q1',0,0,[('Pass a skill check on a quest','Skills also decide what the squad finds or avoids on the way.'),('Hit an enemy with an element it is weak to','The quest’s card shows what the enemy is weak to, and what it resists.'),('Build the Supply Room',''),('Win a quest with a battle item','An item uses goods from your stores every time.')]),
('q3','Three together','q2 b2',0,1,[('Buy the Region Map in a Map Room of tier II','A higher Map Room also makes every quest pay better.'),('Beat the boss of a Medium quest','Whoever stands in front takes the blows.'),('Buy the Scout Reports and choose what quests should bring','')]),
('q4','Hard quests','q3 b3',0,1,[('Buy the Danger Map in a Map Room of tier III',''),('Win a Hard quest','You can choose how many quests of each kind come.'),('Beat a complication with the item made against it','A complication makes the enemy stronger in one way. There is an item against each.')]),
('q5','The nightmare','q4',1,1,[('Buy the Nightmare Map in a Map Room of tier IV',''),('Win a nightmare quest','It waits four weeks, so you can prepare.'),('Win a nightmare quest with nobody hurt','')]),
('q6','Healing wounds','p1',0,0,[('Build the Infirmary','It needs a Mess Hall, a Taproom and a Wash House first.'),('Heal a wound in a bed there','A bed costs a fee, and heals one wound a week. A wound makes somebody weaker, and with three they can do nothing but heal.'),('Heal a wound with a healing potion','')]),
('q7','Defend the fort','p1',0,1,[('Pick a squad for the raid','The fight is in your own rooms. You know about it weeks ahead.'),('Beat the raiders','If they win, or nobody fights them, you lose gold and Morale, never people or rooms.')]),
('q8','Runaways','c1',0,0,[('Catch a captive or thrall who ran away','You have three weeks. After that they are gone.'),('Buy an upgrade against escapes','The three buildings that give Control have one each, at tier III.')]),
('s1','The first contract','q1',0,1,[('Build the Contracts Office',''),('Complete a contract','A client waits five weeks. For 10 gold you get another one instead.')]),
('s2','More contracts','s1',0,0,[('Hand over goods a client asks for',''),('Lend a merc to a client for a week','Their own job stands still that week.'),('Buy the Second Notice Board, so that two clients ask at once','')]),
('s3','Better clients','s2',0,0,[('Raise the Contracts Office to tier III','Better clients come, and they pay more.'),('Complete a contract for goods of tier III or higher',''),('Complete a contract from a faction','A faction asks only when it likes you a little.')]),
('p1','Introduction to Fame','',0,1,[('Build any Prestige building','Each needs its own skill. Its card shows which, and who has it.'),('Put somebody to work there','With nobody working there it gives no Prestige.'),('Reach rung 2 of Prestige, “Obscure”','Every rung brings a prize. You can look ahead at all of them.')]),
('p2','More Prestige','p1',0,0,[('Build a second Prestige building','Choose one whose own bonus fits your company.'),('Bring any Prestige building’s own bonus to +5%','Each grows with one thing in the company, and its page says which: one with the goods you have made, one with the enemies you have beaten, one with Morale.'),('Raise the Gate to tier II','The Gate gives Prestige with nobody working there.'),('Buy an upgrade that uses Prestige','It uses that Prestige for as long as you keep it, and you can undo it to get the Prestige back. If your upgrades use more than you have, Morale and Terror fall after a few weeks.')]),
('p3','A name for yourself','p1',1,1,[('Reach rung 5, “Familiar”','Your Prestige sets how hard quests are. If they get too hard, hold less Prestige.'),('Reach rung 10, “Popular”','Raids begin at rung 6. The paper warns you weeks ahead.'),('Reach rung 15, “Celebrated”',''),('Reach rung 20, “Legendary”','')]),
('p4','A great name','p3',1,1,[('Reach rung 21',''),('Reach rung 22',''),('Reach rung 23',''),('Reach rung 24',''),('Reach rung 25','')]),
('i1','Introduction to Production','q1',0,0,[('Choose what a building makes','Each tile makes one good, and the work fills them in order.'),('Buy more tiles','When there is more work than tiles, the rest of the work is lost.'),('Build another production building','Each makes its own goods.'),('Make a good out of another good','A good’s card shows what it is made from.')]),
('i2','Better goods','i1 b2',0,1,[('Make any good of tier II','It needs somebody of skill level 3.'),('Make any good of tier III','It needs skill level 6.'),('Make any good of tier IV','It needs skill level 10.')]),
('b1','Introduction to Building','p1',0,1,[('Open a new place','Above the fort or below it.'),('Build something','It can stand anywhere it fits. Only a few need the ground, or a place below it.')]),
('b2','The first upgrades','b1 i1',0,0,[('Buy an upgrade for a new good',''),('Buy a second place to work',''),('Move a room','It costs nothing.'),('Raise any building to tier II','The whole building works better, and new upgrades open. Its page shows the materials.')]),
('b3','Higher tiers','b2',0,0,[('Raise any building to tier III','What it costs depends on the kind of building. Make those goods ahead.'),('Let a building choose by itself what to make',''),('Raise any building to tier IV','')]),
('w1','Introduction to Efficiency','i1',0,1,[('Buy a toggle for any building','It uses up a good every week, and the building works better. When that good runs short, toggles take it before your people do.'),('Have a building work at +70% efficiency','Toggles and higher tiers both add to it. The building’s page shows everything that does.')]),
('w2','Full speed','w1',0,0,[('Buy a second toggle for the same building','What two toggles add is summed up.'),('Increase a toggle’s effect','It uses more of the good, and helps more.')]),
('w3','Gold levels','w2',0,0,[('Pay for a gold level','At tier IV a building can be made better again and again, for gold and a little Prestige.'),('Have a building work at +200% efficiency','')]),
('n1','Introduction to Morale','p1',0,0,[('Build any building that serves a need','A good gives Morale only once its building stands: food needs a Mess Hall, drinks a Taproom.'),('Have buildings for three needs','Every need you serve adds Morale. Food and drink come first: whoever goes without for three weeks in a row leaves.'),('Someone reaches level 4','Every level asks for more Morale. Without it their skills stop growing.')]),
('n2','The first winter','n1',0,1,[('Go into winter with enough food in store','The Farm rests in winter and the Market is shut.'),('Get through a winter with nobody hungry','')]),
('n3','A better life','n1 b2',0,0,[('Buy an upgrade that lets a building serve a new good','Every new good adds Morale.'),('Stop serving a good','You can switch any good off, for everybody or for one person. It gives no Morale then, but it stays in your stores.'),('Someone reaches level 7','')]),
('n4','Rising higher','n3',1,1,[('Someone reaches level 10','Higher levels ask for goods of higher tiers.'),('Someone reaches level 15',''),('Someone reaches level 20','')]),
('e1','The first recruit','p1',0,0,[('Let a new recruit stay','Everybody but you gets a wage every week, also when you have no gold left. If somebody does not fit, you can send them away.'),('Build the Hostel','New people come to the fort through it.'),('Build another room for beds','Four more people can live there.'),('Have people worth 6 manpower','Prestige raises how much manpower you can use. Whoever is too many stands idle.')]),
('e2','Looking for a skill','e1',0,0,[('Put a recruiter to work in the Hostel','They find somebody new every week. The better they are, the more stars.'),('Put up the Mercs Wanted Sign and ask for a skill',''),('Give a lesson in the Training Hall','You can also teach it to somebody you have. A teacher can only teach up to their own level.')]),
('e3','A bigger company','e1',1,1,[('Have people worth 10 manpower','A merc counts as one, a thrall as half.'),('Have people worth 20 manpower',''),('Have people worth 30 manpower',''),('Have people worth 40 manpower','')]),
('m1','The Market','q1',0,0,[('Build the Market',''),('Buy something','It sells goods you have made once before, and a few plain ones from the start.'),('Raise the Market to tier II','It then sells better goods.')]),
('o1','Introduction to Fortune','p1',0,0,[('Open a treasure chest','Its color and its stars show how good it is.'),('Open a recruit',''),('Open a relic','')]),
('o2','Five stars','o1',1,0,[('Open a 5★ treasure chest','The more stars, the more is inside.'),('Open a 5★ recruit','Stars show how far somebody can grow.'),('Open a 5★ relic','')]),
('r1','The first relic','p1',0,0,[('Build the Relic Room','Nobody works there. Every tier makes all your relics stronger.'),('Give somebody a relic','Thralls can hold one too. Some relics help in a fight, some help the building their holder works in.'),('Change a relic with an orb','One kind of orb changes what a relic does, a rarer one adds to it.'),('Make one relic out of two','It is free, once a week, and both old relics are gone.')]),
('x1','The first items','p1',0,0,[('Build the Warehouse','Goods and gold both waste away a little every week. The Warehouse slows it.'),('Make somebody better at a skill with an item','')]),
('c1','The first captive','p1',0,1,[('Build the Prison',''),('Take in a captive','Every captive needs a free pen.'),('Train a captive in the Obedience Classroom','')]),
('c2','The captive trade','c1',0,0,[('Put a trafficker to work in the Captive Market','They bring a captive every week.'),('Ask for a skill in the Captive Order Book',''),('Sell a trained captive, win one over, or hand one to a client','Whoever is won over joins you as a merc.')]),
('t1','The first thrall','c1',0,1,[('Make a captive a thrall',''),('Give a thrall a job','Thralls can do nearly every job, but not guard other thralls or trade in captives.'),('Put somebody to work in any building that gives Control','Keep Control above the thralls’ Defiance, or their Terror falls.')]),
('t2','Better thralls','t1',0,0,[('Build any building that serves the thralls’ needs','That raises their Terror.'),('A thrall reaches level 10','Every level asks for more Terror, as it asks a merc for Morale.'),('Win a quest with a thrall in the squad','At least one merc must go with them.')]),
('f1','The first gift','m1',0,1,[('Put an envoy to work in the Envoy’s Office',''),('Send a faction a wagon of gifts','Each wagon goes to one faction.'),('Win a quest a faction asked you for','')]),
('f2','Friends and enemies','f1',0,0,[('Be liked enough to get a faction’s first gift','This takes many weeks.'),('Help one of two factions who are at odds','The other will like you less. The paper tells you when they quarrel.'),('Let a recruit stay who came through a faction’s blueprint','')])]
# not taught by a goal, and why
REST=[('Each single building','Its own page says what it does, who works there and what it makes. A goal that names them would force one way to play.'),
('Raids, weddings, quarrels','Their own events explain them when they come.'),('Menus and screens','Found by using them.'),('The Bestiary','A collection. It is of no use in play.'),]
PAY=3
# Two different things (point 3017). UNLOCK: from when a family stands in the menu; inside it, a path is unlocked when the one before it is done.
UNLOCK={'q':'From the start','s':'When “The first quest” is done','p':'From the start','i':'When “The first quest” is done','b':'When “Introduction to Fame” is done','w':'When “Introduction to Production” is done',
'n':'When “Introduction to Fame” is done','e':'When your first recruit comes','m':'When “The first quest” is done','o':'When you win your first covered prize','r':'When you get your first relic','x':'When you get your first item',
'c':'When you become “Noticed”','t':'When you take in your first captive','f':'When “The Market” is done'}
# APPEAR: when the game opens a card by itself, once, unless it is completed. Only for a need or a first; every other path just waits in the menu.
# The designer's: q1, n1, m1 (any good, whether you could make it or not); none for i1 and b1. The others are Claude's.
APPEAR={'q6':'The first time somebody comes home hurt','q7':'When the first raid is announced','q8':'The first time somebody runs away','q1':'When the game starts','q2':'The first time a quest asks for a skill','p1':'When the first week is over','p2':'The first time you lack the Prestige for an upgrade',
'w1':'When a building first reaches tier II','n1':'The first time somebody could level up but lacks Morale','n2':'With the event of the first autumn',
'e1':'When your first recruit comes','e2':'The first time nobody has the skill for a job','m1':'The first time you lack a good',
'o1':'When you win your first covered prize','r1':'When you get your first relic','x1':'When you get your first item','t1':'When you take in your first captive','t2':'The first time a thrall could level up but lacks Terror','f2':'The first time two factions quarrel'}
# unlocked only when they appear; their 'opened by' is just the play-through's stand-in
EVENT=['q6','q7','q8']
