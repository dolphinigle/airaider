"""The steps' main text, cut short (the designer: "the description can be wordy its fine. the main text has to be efficiency"). TIP and FAM below: the few explanations left. Every short text must stand alone on the fort. Run after assets.py."""
# round 5: every step must make sense alone, out of its card (the designer: "Choose who goes" makes no sense out of context)
PR = 'Raise your Prestige to '; LV = lambda who, *n: ['Get a %s to level %d' % (who, x) for x in n]; TR = lambda b, t: 'Raise the %s to tier %s' % (b, t)
STEP = {
'q1': ['Pick a quest on the quest board', 'Choose a squad for the quest', 'End the week to send the squad', 'Win a quest'],
'q2': ['Pass a skill check on a quest', 'Hit an enemy with its weak element', 'Build the Supply Room', 'Unlock a battle item in the Supply Room', 'Win a quest with a battle item'],
'q3': ['Buy the Region Map in the Map Room', 'Beat the boss of a Medium quest', 'Buy the Scout Reports in the Map Room'],
'q4': ['Buy the Danger Map in the Map Room', 'Buy Bombs, Scrolls, Coatings or Blessings in the Supply Room', 'Win a Hard quest', 'Use the right item against an enemy’s complication'],
'q5': ['Buy the Nightmare Map in the Map Room', 'Win a Nightmare quest', 'Win a Nightmare quest with nobody injured'],
'q6': ['Build the Infirmary', 'Buy the Patient Beds in the Infirmary', 'Heal an injury in the Infirmary', 'Heal an injury with a healing potion'],
'q7': ['Choose a squad to fight the raiders', 'Beat the raiders'],
'q8': ['Catch a captive or thrall who ran away', 'Buy an upgrade against escapes'],
's1': ['Build the Contracts Office', 'Complete a contract for a client'],
's2': [TR('Contracts Office', 'II'), 'Complete a contract for goods', 'Lend a merc to a client for a week', 'Buy the Second Notice Board in the Contracts Office'],
's3': [TR('Contracts Office', 'III'), 'Complete a contract for goods of tier III', 'Complete a contract for a faction'],
'p1': ['Build any Prestige building', 'Assign a worker to a Prestige building', PR + '“Obscure”'],
'p2': ['Build a second Prestige building', 'Raise the special bonus of a Prestige building to +5%', TR('Gate', 'II'), 'Buy an upgrade that takes up Prestige'],
'p3': [PR + '“%s”' % x for x in ('Familiar', 'Popular', 'Celebrated', 'Legendary')],
'p4': [PR + '“Legends Tier %d”' % x for x in range(1, 6)],
'i1': ['Swap a production tile with another', 'Buy more tiles for a building', 'Build another production building', 'Make a good out of another good'],
'i2': ['Make a good of tier ' + x for x in ('II', 'III', 'IV')],
'b1': ['Open a new building spot in the fort', 'Build something in a new spot'],
'b2': ['Buy an upgrade that unlocks a new good', 'Give a building room for a second worker', 'Move a building to another place', 'Raise any building to tier II'],
'b3': ['Raise any building to tier III', 'Let a building choose by itself what to make', 'Raise any building to tier IV'],
'w1': ['Buy a toggle for any building', 'Reach +70% efficiency in a production building', 'Reach +70% efficiency in a Prestige building'],
'w2': ['Buy a second toggle for the same building', 'Make a toggle stronger'],
'w3': ['Buy a gold level for any building', 'Reach +250% efficiency in any building'],
'n1': ['Serve any need of your mercs', 'Serve three needs of your mercs'] + LV('merc', 4),
'n2': ['Store enough food before winter', 'Get through winter with nobody hungry'],
'n3': ['Assign a worker to a Morale building', 'Unlock a new good that serves a need', 'Stop serving one good to your mercs'] + LV('merc', 7),
'n4': LV('merc', 10, 15, 20),
'e1': ['Take a recruit into your company', 'Build the Hostel', 'Build another Dormitory', 'Grow your company to 6 manpower'],
'e2': ['Assign a recruiter to the Hostel', 'Ask for a skill on the Mercs Wanted Sign', 'Build the Training Hall', 'Teach somebody in the Training Hall'],
'e3': ['Grow your company to %d manpower' % x for x in (10, 20, 30, 40)],
'm1': ['Build the Market', 'Buy a good at the Market', TR('Market', 'II')],
'o1': ['Open a treasure chest in Fortune', 'Reveal a recruit in Fortune', 'Reveal a relic in Fortune'],
'o2': ['Open a 5★ treasure chest', 'Reveal a 5★ recruit', 'Reveal a 5★ relic'],
'r1': ['Build the Relic Room', 'Give a relic to a merc or thrall'],
'r2': ['Use a reroll orb on a relic', 'Use an exalt orb on a relic', TR('Warehouse', 'II'), 'Buy the Relic Combining Bench in the Warehouse', 'Combine two relics into one'],
'r3': ['Own a 5★ relic', 'Own a relic with 5★ in Value'],
'x1': ['Build the Warehouse', 'Use an item on somebody'],
'c1': ['Build the Prison', 'Put a captive in the Prison'],
'c2': ['Build the Captive Market', 'Assign a trafficker to the Captive Market', 'Build the Obedience Classroom', 'Train a captive in the Obedience Classroom', 'Sell a trained captive'],
'c3': ['Build the Contracts Office', 'Buy the Captive Buyers’ Board in the Contracts Office', 'Sell a captive to a client who asks for one'],
't1': ['Build the Thrall Exercise Yard', 'Turn a captive into a thrall', 'Give a thrall a job'],
't3': ['Build any Control building', 'Assign a worker to a Control building'],
't6': ['Buy a toggle for a Control building', 'Build a second Control building', 'Assign a worker to the second Control building'],
't2': ['Serve any need of your thralls', 'Serve all three needs of your thralls'] + LV('thrall', 4),
't4': ['Unlock a new good for your thralls', 'Stop serving one good to your thralls'] + LV('thrall', 7),
't5': LV('thrall', 10, 15, 20),
'f1': ['Build the Envoy’s Office', 'Assign an envoy to the Envoy’s Office', 'Choose a faction to send gifts to', 'Reach 10 favor with any faction'],
'f2': ['Win a quest for a faction', 'Win a quest in a conflict between two factions'],
'f3': ['Receive a %s from a faction' % x for x in ('blueprint', 'recruit', 'gift')],
'f4': ['Reach %s favor with any faction' % n for n in '20 40 80 160 320 640 1,000'.split()],
'f5': ['Reach 1,000 favor with the ' + n for n in 'Northern Jarldom,Western Kingdom,Eastern Empire,Southern Isles,Wolfkin Tribes,Catfolk Bazaar,Elven Woods,Dragon Throne,Orc Horde'.split(',')]}
# a card says at its top what the player has to know for it; none where the title and the steps say it (round 6, the designer card by card), like the designer's own (w1, n1, q6, q1): what it is, what it does, what it costs
DESC = {
'q1': 'The big weekly adventure.', 'q2': '', 'q3': 'Medium quests are harder and pay better.', 'q4': 'Hard quests pay even better, but require specific battle items.', 'q5': 'Nightmare quests are the hardest. Each stays on the board for four weeks, so you can prepare.', 'q6': 'Injured units have decreased attributes.', 'q7': 'Raiders attack your fort. If they win, you lose gold and Morale.', 'q8': 'Captives and thralls can run away. You have three weeks to catch them.',
's1': 'Clients pay gold for goods or merc services.', 's2': '', 's3': '',
'p1': 'Prestige is used on upgrades, and makes quests harder and more rewarding.', 'p2': '', 'p3': '', 'p4': '',
'i1': 'Each tile makes one good. With too few tiles, work is lost.', 'i2': 'Goods of higher tiers need workers with a higher skill level.',
'b1': 'You can dig below the fort or build on top of it.', 'b2': '', 'b3': '',
'w1': 'Buildings have efficiency: the higher it is, the higher the production. Toggles increase efficiency at the cost of another good.', 'w2': 'The toggles of a building add up. A stronger toggle costs more goods.', 'w3': 'Gold levels increase efficiency at the cost of gold and, later, Prestige.',
'n1': 'Morale is needed to level up. Serving needs increases it. People who go three weeks without food or drink leave.', 'n2': 'In winter the Farm makes nothing and the Market is closed.', 'n3': 'Every new good you serve increases Morale. Turn a good off to save it.', 'n4': '',
'e1': 'Recruits need a bed and a weekly wage. Manpower is how many units can work at once.', 'e2': 'Find a recruit with the skill you need.', 'e3': 'Higher Prestige automatically increases your maximum manpower.',
'm1': 'The Market sells goods you lack, as long as you have produced them once.',
'o1': 'Chests, recruits and relics you win wait in Fortune until you open them.', 'o2': '',
'r1': 'Relics make their holder stronger. Every unit can hold one.', 'r2': '', 'r3': 'Value unlocks rarer bonuses. Stars make bonuses more likely to have high stars.',
'x1': 'Items have variable effects. Use them from the Items menu.',
'c1': 'Captives are your prisoners. Each needs a pen.', 'c2': 'Only trained captives can be sold.', 'c3': 'Some clients want a captive with a certain skill, and pay more.',
't1': 'Thralls get no wage and take half the manpower of a merc.', 't3': 'Every thrall has Defiance, which grows with their level. If it is higher than your Control, Terror falls.', 't6': 'More thralls mean more Defiance, so you need more Control.', 't2': 'Terror is needed for thralls to level up, similar to how Morale is needed by mercs to level up.', 't4': '', 't5': '',
'f1': 'The Envoy’s Office increases a faction’s favor. Favor naturally falls over time: the higher it is, the faster it falls.', 'f2': 'Quests for a faction also pay favor. In a conflict you may lose favor with the other side.', 'f3': 'Factions send blueprints, recruits and gifts, as long as you maintain their favor.', 'f4': '', 'f5': '',}
# a step has a text only where it leaves open what to do
TIP = {'e2': {3: 'New recruits start at level 1. Use the Training Hall to quickly bring them up to speed.'}, 'r2': {0: 'It changes all bonuses of the relic.', 1: 'It adds one more bonus to the relic.'}, 'n1': {0: 'Build the Mess Hall, Taproom or Wash House.'}, 'p1': {0: 'Build the Reading Room, Garden, Exhibit Room or another.'}, 't3': {0: 'Build the Torture Room, Whipping Yard or Guard Post.'}, 't2': {0: 'Build the Thrall Mess, Discipline Yard or Captive Yard.'}, 't1': {1: 'Assign a trainer with Intimidation to the Thrall Exercise Yard.'}, 'q6': {0: 'Build the Mess Hall, Taproom and Wash House first.'}, 'q8': {1: 'The Torture Room, Whipping Yard and Guard Post have one each.'}, 'q2': {1: 'The quest’s card shows it.'}, 'p2': {1: 'Its page shows what makes it grow.'}}
if __name__ == '__main__':
    import glob, os, sys, json; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../../E-0696-*')[0]); import paths as G
    M = STEP; assert set(DESC) == {p[0] for p in G.PATHS}
    for p in G.PATHS: assert len(M[p[0]]) == len(p[5]) and all(i < len(p[5]) for i in TIP.get(p[0], {})), p[0]
    n = lambda L: sum(len(x.split()) for x in L); print('words: explanations', n([b for p in G.PATHS for _, b in p[5]] + [f[2] for f in G.FAM]), '->', n([t for v in TIP.values() for t in v.values()] + list(DESC.values())), 'steps', n(x for v in M.values() for x in v))
    open(H + '/../raw/page/data.js', 'w').write('const FAM=%s,\nP=%s;\n' % tuple(json.dumps(x, ensure_ascii=False) for x in ([[f[0], f[1], '', G.UNLOCK[f[0]]] for f in G.FAM], [[p[0], p[1], p[2].split(), p[3], p[4], [[m, TIP.get(p[0], {}).get(i, '')] for i, m in enumerate(M[p[0]])], DESC[p[0]]] for p in G.PATHS])))
