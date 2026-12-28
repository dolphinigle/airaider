"""The year in the mock: real events of the final list (E-0553), with their pictures; names filled in. Weeks 1 to 11: the game opens in the second week of spring."""
U = dict(Hesk='orc-man/two-handed-heavy', Tamsin='catkin-woman/bow', Maren='easterner-woman/holy', Vorn='dragonkin-man/smithing', Liswen='elf-woman/bow', Dagny='northerner-woman/smithing', Greta='wolfkin-woman/survival',
  Ama='southerner-woman/nature', Zorai='dragonkin-man/intimidation', Lark='catkin-woman/leadership', Odo='westerner-man/leadership', Gurda='orc-woman/two-handed-heavy', Bram='westerner-man/cooking', Rusk='northerner-man/survival', Kessa='westerner-woman/athletics', Brakk='northerner-man/smithing', Yuna='easterner-woman/negotiation', Isolde='elf-woman/intimidation')
S = 'Hesk Tamsin Maren'.split()
# week: (the week's event or None, [small news]); a story: (id-variant, {slot: name}, [who stands on the picture], pose of all of them when the list gives none)
W = [
 (None, [('n0219-1', {}, ['Hesk', 'Odo', 'Gurda'], 'happy'), ('n0450-2', {}, S, 'happy'), ('n0365-4', dict(A='Dagny'), ['Dagny'], ''), ('n0014-2', {}, [], '')]),
 (('e2883-4', dict(A='Greta'), ['Greta'], ''), [('n0017-1', {}, ['Brakk'], 'idle'), ('n0204-4', dict(A='Ama'), ['Ama'], '')]),
 (('e3404-4', {}, ['Odo', 'Dagny'], 'leisure'), [('n0211-2', {}, ['Hesk', 'Tamsin'], 'celebrate'), ('n0032-1', {}, ['Ama'], 'walk'), ('n0393-3', dict(A='Zorai'), ['Zorai'], '')]),
 (('e0054-3', {}, [], ''), [('n0055-1', {}, S, 'celebrate'), ('n0220-2', dict(A='Liswen'), ['Liswen'], ''), ('n0143-30', dict(A='Kessa', B='Brakk'), ['Kessa', 'Brakk'], '')]),
 (None, [('n0096-1', {}, ['Hesk', 'Zorai', 'Greta'], 'attack'), ('n0082-1', {}, S, 'attack'), ('n0135-3', dict(A='Gurda'), ['Gurda'], ''), ('n0035-1', dict(A='Yuna'), ['Yuna'], '')]),
 (('e1423-4', dict(A='Gurda'), ['Gurda'], ''), [('n0127-4', {}, ['Odo', 'Lark'], 'leisure'), ('n0474-4', dict(A='Lark'), ['Lark'], ''), ('n0154-1', {}, ['Vorn'], 'work')]),
 (('e4581-3', {}, ['Bram', 'Rusk'], 'surprised'), [('n0006-3', {}, ['Brakk'], 'surprised'), ('n0031-3', dict(A='Rusk', B='Kessa'), ['Rusk', 'Kessa'], ''), ('n0046-1', {}, ['Bram'], 'leisure')]),
 (('e5316-3', dict(A='Bram'), ['Bram'], ''), [('n0350-1', {}, S, 'walk'), ('n0123-3', dict(A='Odo', B='Kessa'), ['Odo', 'Kessa'], ''), ('n0227-1', {}, ['Yuna'], 'idle')]),
 (('e2330-3', dict(A='Rusk'), ['Rusk'], ''), [('n0201-9', {}, ['Lark', 'Greta'], 'talk'), ('n0272-5', dict(A='Liswen'), ['Liswen'], ''), ('n0033-2', {}, ['Greta'], 'surprised')]),
 (('e1941-4', {}, ['Gurda', 'Zorai'], 'rest'), [('n0243-1', {}, ['Hesk'], 'surprised'), ('n0070-3', dict(A='Vorn'), ['Vorn'], ''), ('n0200-2', dict(A='Liswen'), ['Liswen'], '')]),
 (None, [('marshal', {}, [], ''), ('n0134-2', dict(A='Kessa', B='Odo'), ['Kessa', 'Odo'], ''), ('n0179-8', dict(A='Isolde'), ['Isolde'], '')]),
]
MARSHAL = dict(star=4, title='The Hollow Marshal Falls', text='Hesk, Tamsin and Maren went down into the Necropolis, and beat the Hollow Marshal. He was our first boss.')
PEOPLE = [('hesk', 'Best Fighter', 'Hesk', '31 foes beaten'), ('vorn', 'Best Worker', 'Vorn', '84 swords made'), ('maren', 'Rising Star', 'Maren', '6 levels gained'), ('liswen', 'Most Hurt', 'Liswen', '5 wounds')]
NUM = [('9', 'quests won'), ('18,400', 'gold earned'), ('46', 'Prestige'), ('14', 'joined us'), ('1', 'raid beaten'), ('9', 'buildings')]
# the small news' titles, plain (stand-ins: the list's own are being rewritten in another session)
T = {'n0219-1': 'Mess Hall Built!', 'n0450-2': 'First Quest Won!', 'n0365-4': 'Dagny Joins Us', 'n0014-2': 'Our First Planks', 'n0017-1': 'Supply Room Built!', 'n0204-4': 'Ama Joins Us', 'n0211-2': 'Summer Is Here', 'n0032-1': 'Pasture Goods Delivered',
  'n0393-3': 'Zorai Joins Us', 'n0055-1': 'First Medium Quest Won!', 'n0220-2': 'Liswen Hurt', 'n0143-30': 'Kessa and Brakk Are Friends', 'n0096-1': 'Bandit Raid Beaten!', 'n0082-1': 'First Zombies Beaten!', 'n0135-3': 'Gurda Back From a Loan', 'n0035-1': 'Yuna Healed',
  'n0127-4': 'Autumn Is Here', 'n0474-4': 'Lark Joins Us', 'n0154-1': 'Woodshop Built!', 'n0006-3': 'Very Rare Relic Found!', 'n0031-3': 'Rusk and Kessa Are Rivals', 'n0046-1': 'Gift From the Southern Isles', 'n0350-1': 'First Hard Quest Won!', 'n0123-3': 'Odo and Kessa Engaged!',
  'n0227-1': 'Sewing Room Goods Delivered', 'n0201-9': 'Winter Is Here', 'n0272-5': 'Liswen Badly Hurt', 'n0033-2': 'Gift From the Wolfkin Tribes', 'n0243-1': 'Reading Room Built!', 'n0070-3': 'Vorn Back From a Loan', 'n0200-2': 'Liswen Healed', 'n0134-2': 'Kessa and Odo Married!', 'n0179-8': 'Isolde, a Great Fighter, Joins Us'}
# the quests of each week: (name, won, {reward: amount}); a side quest has won None. Places: the final quest list (E-0683)
Q = [[('The Farmstead', 1, dict(gold=60, hides=4))], [('The Windmill Plain', 1, dict(gold=90, grain=8))], [('The River Barges', 1, dict(gold=120, rope=6)), ('Pasture goods delivered', None, dict(gold=45))],
  [('The Cliff Watchtowers', 1, dict(gold=210, iron=5))], [('The Snowed-In Inn', 1, dict(gold=180, beer=10)), ('Gurda lent as a cook', None, dict(gold=70))], [('The Mermaid Lagoon', 0, {})], [('The Sunken City', 1, dict(gold=260, relic=1))],
  [('The Gladiator School', 1, dict(gold=420, armour=3)), ('Sewing room goods delivered', None, dict(gold=110))], [('The Glass Palace', 1, dict(gold=380, glassware=6))], [('Vorn lent as a crafter', None, dict(gold=120))], [('The Necropolis', 1, dict(gold=900, jewelry=2, relic=1))]]
