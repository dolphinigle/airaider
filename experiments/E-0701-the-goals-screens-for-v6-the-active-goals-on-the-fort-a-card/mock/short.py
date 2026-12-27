"""The steps' main text, cut short (the designer: "the description can be wordy its fine. the main text has to be efficiency"). TIP and FAM below: the few explanations left. Every short text must stand alone on the fort. Run after assets.py."""
# round 5: every step must make sense alone, out of its card (the designer: "Choose who goes" makes no sense out of context)
PR = 'Raise your Prestige to '; LV = lambda who, *n: ['Get a %s to level %d' % (who, x) for x in n]; TR = lambda b, t: 'Raise the %s to tier %s' % (b, t)
STEP = {
'q1': ['Pick a quest on the quest board', 'Choose a squad for the quest', 'End the week to send the squad', 'Win a quest'],
'q2': ['Pass a skill check on a quest', 'Hit an enemy with its weak element', 'Build the Supply Room', 'Unlock a battle item in the Supply Room', 'Win a quest with a battle item'],
'q3': ['Buy the Region Map in the Map Room', 'Beat the boss of a Medium quest', 'Buy the Scout Reports in the Map Room'],
'q4': ['Buy the Danger Map in the Map Room', 'Win a Hard quest', 'Use the right item against an enemy’s complication'],
'q5': ['Buy the Nightmare Map in the Map Room', 'Win a Nightmare quest', 'Win a Nightmare quest with nobody injured'],
'q6': ['Build the Infirmary', 'Buy the Patient Beds in the Infirmary', 'Heal an injury in the Infirmary', 'Heal an injury with a healing potion'],
'q7': ['Choose a squad to fight the raiders', 'Beat the raiders'],
'q8': ['Catch a captive or thrall who ran away', 'Buy an upgrade against escapes'],
's1': ['Build the Contracts Office', 'Complete a contract for a client'],
's2': [TR('Contracts Office', 'II'), 'Complete a contract for goods', 'Lend a merc to a client for a week', 'Buy the Second Notice Board in the Contracts Office'],
's3': [TR('Contracts Office', 'III'), 'Complete a contract for goods of tier III', 'Complete a contract for a faction'],
'p1': ['Build any Prestige building', 'Put somebody to work in a Prestige building', PR + '“Obscure”'],
'p2': ['Build a second Prestige building', 'Raise the special bonus of a Prestige building to +5%', TR('Gate', 'II'), 'Buy an upgrade that takes up Prestige'],
'p3': [PR + '“%s”' % x for x in ('Familiar', 'Popular', 'Celebrated', 'Legendary')],
'p4': [PR + '“Legends Tier %d”' % x for x in range(1, 6)],
'i1': ['Choose which good a building makes', 'Buy more tiles for a building', 'Build another production building', 'Make a good out of another good'],
'i2': ['Make a good of tier ' + x for x in ('II', 'III', 'IV')],
'b1': ['Open a new building spot in the fort', 'Build something in a new spot'],
'b2': ['Buy an upgrade that unlocks a new good', 'Give a building room for a second worker', 'Move a building to another place', 'Raise any building to tier II'],
'b3': ['Raise any building to tier III', 'Let a building choose by itself what to make', 'Raise any building to tier IV'],
'w1': ['Buy a toggle for any building', 'Reach +70% efficiency in a production building', 'Reach +70% efficiency in a Prestige building'],
'w2': ['Buy a second toggle for the same building', 'Make a toggle stronger'],
'w3': ['Buy a gold level for any building', 'Reach +250% efficiency in any building'],
'n1': ['Serve any need of your mercs', 'Serve three needs of your mercs'] + LV('merc', 4),
'n2': ['Store enough food before winter', 'Get through winter with nobody hungry'],
'n3': ['Unlock a new good that serves a need', 'Stop serving one good to your mercs'] + LV('merc', 7),
'n4': LV('merc', 10, 15, 20),
'e1': ['Take a recruit into your company', 'Build the Hostel', 'Build another Dormitory', 'Grow your company to 6 manpower'],
'e2': ['Put a recruiter to work in the Hostel', 'Ask for a skill on the Mercs Wanted Sign', 'Build the Training Hall', 'Teach somebody a skill in the Training Hall'],
'e3': ['Grow your company to %d manpower' % x for x in (10, 20, 30, 40)],
'm1': ['Build the Market', 'Buy a good at the Market', TR('Market', 'II')],
'o1': ['Open a treasure chest in Fortune', 'Reveal a recruit in Fortune', 'Reveal a relic in Fortune'],
'o2': ['Open a 5★ treasure chest', 'Reveal a 5★ recruit', 'Reveal a 5★ relic'],
'r1': ['Build the Relic Room', 'Give a relic to a merc or thrall'],
'r2': ['Use a reroll orb on a relic', 'Use an exalt orb on a relic', TR('Warehouse', 'II'), 'Buy the Relic Combining Bench in the Warehouse', 'Combine two relics into one'],
'r3': ['Own a 5★ relic', 'Own a relic with 5★ in Value'],
'x1': ['Build the Warehouse', 'Use an item on somebody'],
'c1': ['Build the Prison', 'Put a captive in the Prison'],
'c2': ['Build the Captive Market', 'Put a trafficker to work in the Captive Market', 'Build the Obedience Classroom', 'Train a captive in the Obedience Classroom', 'Sell a trained captive'],
'c3': ['Build the Contracts Office', 'Buy the Captive Buyers’ Board in the Contracts Office', 'Sell a captive to a client who asks for one'],
't1': ['Build the Thrall Exercise Yard', 'Turn a captive into a thrall', 'Give a thrall a job'],
't3': ['Build any Control building', 'Put somebody to work in a Control building'],
't6': ['Buy a toggle for a Control building', 'Build a second Control building', 'Put somebody to work in the second Control building'],
't2': ['Serve any need of your thralls', 'Serve all three needs of your thralls'] + LV('thrall', 4),
't4': ['Unlock a new good for your thralls', 'Stop serving one good to your thralls'] + LV('thrall', 7),
't5': LV('thrall', 10, 15, 20),
'f1': ['Build the Envoy’s Office', 'Put an envoy to work in the Envoy’s Office', 'Choose a faction to send gifts to', 'Reach 10 favor with any faction'],
'f2': ['Win a quest for a faction', 'Win a quest in a conflict between two factions'],
'f3': ['Receive a %s from a faction' % x for x in ('blueprint', 'recruit', 'gift')],
'f4': ['Reach %s favor with any faction' % n for n in '20 40 80 160 320 640 1,000'.split()],
'f5': ['Reach 1,000 favor with the ' + n for n in 'Northern Jarldom,Western Kingdom,Eastern Empire,Southern Isles,Wolfkin Tribes,Catfolk Bazaar,Elven Woods,Dragon Throne,Orc Horde'.split(',')]}
# every card says at its top what the player has to know for it, like the designer's own (w1, n1, q6, q1): what it is, what it does, what it costs
DESC = {
'q1': 'The big weekly adventure.', 'q2': 'Skills decide what your squad finds on a quest. Weak elements and battle items help it win fights.', 'q3': 'Medium quests are harder and pay better. The Map Room unlocks them.', 'q4': 'Hard quests pay even better, but a complication makes their enemies stronger.', 'q5': 'Nightmare quests are the hardest. Each stays on the board for four weeks, so you can prepare.',
'q6': 'Injured units have decreased attributes.', 'q7': 'Raiders attack your fort. If they win, you lose gold and Morale.', 'q8': 'Captives and thralls can run away. You have three weeks to catch them.',
's1': 'Clients pay gold for your goods.', 's2': 'Some clients want goods, others borrow a merc.', 's3': 'A higher tier brings clients who want better goods and pay more.',
'p1': 'Prestige is how famous your company is. It unlocks upgrades and brings prizes.', 'p2': 'Some upgrades take up Prestige for as long as you have them. If they take more than you have, Morale falls.', 'p3': 'Higher Prestige brings harder quests with better rewards.', 'p4': 'After “Legendary” come the Legends tiers.',
'i1': 'Each tile makes one good. With too few tiles, work is lost.', 'i2': 'Goods of higher tiers need workers with a higher skill level.', 'b1': 'You can dig below the fort or build on top of it.', 'b2': 'Upgrades unlock new goods and make room for more workers.', 'b3': 'A higher tier increases a building’s efficiency and unlocks more upgrades.',
'w1': 'Buildings have efficiency: the higher it is, the higher the production. Toggles increase efficiency at the cost of another good.', 'w2': 'The toggles of a building add up. A stronger toggle costs more goods.', 'w3': 'Gold levels increase efficiency at the cost of gold and Prestige.',
'n1': 'Morale is needed to level up. Serving needs increases it. People who go three weeks without food or drink leave.', 'n2': 'In winter the Farm makes nothing and the Market is closed.', 'n3': 'Every new good you serve increases Morale. Turn a good off to save it.', 'n4': 'High levels need a lot of Morale and goods of higher tiers.',
'e1': 'Recruits need a bed and a weekly wage. Manpower is how many units can work at once.', 'e2': 'Find a recruit with the skill you need, or teach it to a unit you have.', 'e3': 'A merc counts as 1 manpower, a thrall as half. Prestige raises the limit.', 'm1': 'The Market sells goods you lack. Most of them you must have made once before.',
'o1': 'Chests, recruits and relics you win wait in Fortune until you open them.', 'o2': 'Prizes have up to five stars.', 'r1': 'Relics make their holder stronger. Every unit can hold one.', 'r2': 'A reroll orb changes all bonuses of a relic. An exalt orb adds one.', 'r3': 'Stars give a relic more bonuses. Value gives it better ones.', 'x1': 'Items heal injuries, teach skills or give a unit a star. The Warehouse keeps goods and gold from wasting away.',
'c1': 'Captives are people caught on quests. Each needs a pen.', 'c2': 'You can sell captives for their skills. Train them first.', 'c3': 'Some clients want a captive with a certain skill, and pay more.',
't1': 'Thralls get no wage and take half the manpower of a merc.', 't3': 'Every thrall has Defiance, which grows with their level. If it is higher than your Control, Terror falls.', 't6': 'More thralls mean more Defiance, so you need more Control.', 't2': 'Terror is needed for thralls to level up. Serving their needs increases it.', 't4': 'Every new good you serve increases Terror. Turn a good off to save it.', 't5': 'High levels need a lot of Terror and goods of higher tiers.',
'f1': 'Gifts increase a faction’s favor. Without gifts it slowly falls.', 'f2': 'Quests for a faction also pay favor. In a conflict you lose favor with the other side.', 'f3': 'Factions with enough favor send blueprints, recruits and gifts.', 'f4': 'More favor brings better gifts.', 'f5': 'Become the best friend of all nine factions.'}
# a step has a text only where it leaves open what to do
TIP = {'n1': {0: 'Build the Mess Hall, Taproom or Wash House.'}, 'p1': {0: 'Build the Reading Room, Garden, Exhibit Room or another.'}, 't3': {0: 'Build the Torture Room, Whipping Yard or Guard Post.'}, 't2': {0: 'Build the Thrall Mess, Discipline Yard or Captive Yard.'}, 't1': {1: 'Put somebody with Intimidation to work in the Thrall Exercise Yard.'}, 'q6': {0: 'Build the Mess Hall, Taproom and Wash House first.'}, 'q8': {1: 'The Torture Room, Whipping Yard and Guard Post have one each.'}, 'q2': {1: 'The quest’s card shows it.'}, 'p2': {1: 'Its page shows what makes it grow.'}}
if __name__ == '__main__':
    import glob, os, sys, json; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../../E-0696-*')[0]); import paths as G
    M = STEP; assert set(DESC) == {p[0] for p in G.PATHS}
    for p in G.PATHS: assert len(M[p[0]]) == len(p[5]) and all(i < len(p[5]) for i in TIP.get(p[0], {})), p[0]
    n = lambda L: sum(len(x.split()) for x in L); print('words: explanations', n([b for p in G.PATHS for _, b in p[5]] + [f[2] for f in G.FAM]), '->', n([t for v in TIP.values() for t in v.values()] + list(DESC.values())), 'steps', n(x for v in M.values() for x in v))
    open(H + '/../raw/page/data.js', 'w').write('const FAM=%s,\nP=%s;\n' % tuple(json.dumps(x, ensure_ascii=False) for x in ([[f[0], f[1], '', G.UNLOCK[f[0]]] for f in G.FAM], [[p[0], p[1], p[2].split(), p[3], p[4], [[m, TIP.get(p[0], {}).get(i, '')] for i, m in enumerate(M[p[0]])], DESC[p[0]]] for p in G.PATHS])))
