"""The year in the mock: real events of the final list (E-0553), with their pictures; names filled in. Weeks 1 to 11: the game opens in the second week of spring."""
U = dict(Hesk='orc-man/two-handed-heavy', Tamsin='catkin-woman/bow', Maren='easterner-woman/holy', Vorn='dragonkin-man/smithing', Liswen='elf-woman/bow', Dagny='northerner-woman/smithing', Greta='wolfkin-woman/survival',
  Ama='southerner-woman/nature', Zorai='dragonkin-man/intimidation', Lark='catkin-woman/leadership', Odo='westerner-man/leadership', Gurda='orc-woman/two-handed-heavy', Bram='westerner-man/cooking', Rusk='northerner-man/survival', Kessa='westerner-woman/athletics', Brakk='northerner-man/smithing', Yuna='easterner-woman/negotiation', Isolde='elf-woman/intimidation')
S = 'Hesk Tamsin Maren'.split()
# week: (the week's event or None, [small news]); a story: (id-variant, {slot: name}, [who stands on the picture], pose of all of them when the list gives none)
W = [
 (None, [('n0219-1', {}, ['Hesk', 'Odo', 'Gurda'], 'happy'), ('n0450-2', {}, S, 'happy'), ('n0365-4', dict(A='Dagny'), ['Dagny'], ''), ('n0014-2', {}, [], '')]),
 (('e0727-3', {}, [], ''), [('n0017-1', {}, ['Brakk'], 'idle'), ('n0204-4', dict(A='Ama'), ['Ama'], '')]),
 (('e2592-4', {}, [], ''), [('n0211-2', {}, ['Hesk', 'Tamsin'], 'celebrate'), ('n0032-1', {}, ['Ama'], 'walk'), ('n0393-3', dict(A='Zorai'), ['Zorai'], '')]),
 (('e0054-3', {}, [], ''), [('n0055-1', {}, S, 'celebrate'), ('n0143-30', dict(A='Kessa', B='Brakk'), ['Kessa', 'Brakk'], '')]),
 (None, [('n0096-1', {}, ['Hesk', 'Zorai', 'Greta'], 'celebrate'), ('n0082-1', {}, S, 'idle'), ('n0135-3', dict(A='Gurda'), ['Gurda'], '')]),
 (('e1423-4', dict(A='Gurda'), ['Gurda'], ''), [('n0127-4', {}, ['Odo', 'Lark'], 'leisure'), ('n0474-4', dict(A='Lark'), ['Lark'], ''), ('n0154-1', {}, ['Vorn'], 'work')]),
 (('e4581-3', {}, ['Bram', 'Rusk'], 'surprised'), [('n0031-3', dict(A='Rusk', B='Kessa'), ['Rusk', 'Kessa'], ''), ('n0046-1', {}, ['Bram'], 'leisure')]),
 (('e5316-3', dict(A='Bram'), ['Bram'], ''), [('n0350-1', {}, S, 'walk'), ('n0123-3', dict(A='Odo', B='Kessa'), ['Odo', 'Kessa'], ''), ('n0227-1', {}, ['Yuna'], 'idle')]),
 (('e2856-4', {}, [], ''), [('n0201-9', {}, ['Lark', 'Greta'], 'talk'), ('n0033-2', {}, ['Greta'], 'surprised')]),
 (('e2892-3', {}, [], ''), [('n0243-1', {}, ['Hesk'], 'surprised'), ('n0070-3', dict(A='Vorn'), ['Vorn'], '')]),
 (('marshal', {}, [], ''), [('n0134-2', dict(A='Kessa', B='Odo'), ['Kessa', 'Odo'], ''), ('n0179-8', dict(A='Isolde'), ['Isolde'], '')]),
]
MARSHAL = dict(star=4, title='The Hollow Marshal Falls', text='Hesk, Tamsin and Maren went down into the Necropolis, and beat the Hollow Marshal. He was our first boss.')
PEOPLE = [('hesk', 'Best Fighter', 'Hesk', '31 foes beaten'), ('vorn', 'Best Worker', 'Vorn', '84 swords made'), ('maren', 'Rising Star', 'Maren', '6 levels gained'), ('liswen', 'Most Hurt', 'Liswen', '5 wounds')]
NUM = [('9', 'quests won'), ('18,400', 'gold earned'), ('46', 'Prestige'), ('14', 'joined us'), ('1', 'raid beaten'), ('9', 'buildings')]
# the quests of each week: (name, enemy, place's picture in v5/public/loc, enemies' types, who went, won, who was hurt, {reward: amount}); the names and enemies are the final quest list's (E-0683)
H, M4 = 'Hesk Tamsin Maren'.split(), 'Hesk Tamsin Maren Greta'.split()
Q = [
 [('The Farmstead', 'Beasts', 'settlement/beasts/farmyard', 'heavyweight hexer area-damage-wizard', H, 1, [], dict(gold=60, hides=4))],
 [('The Toll Pass', 'Bandits', 'mountains-frozen-north/bandits/toll-barrier-road', 'balanced-fighter shooter thrower', M4, 1, ['Hesk'], dict(gold=90, grain=8))],
 [('The River Barges', 'Ensorcelled Thralls', 'waterside/ensorcelled-thralls/barge-deck', 'heavyweight rogue hexer', M4, 1, [], dict(gold=120, rope=6))],
 [('The Cliff Watchtowers', 'Gargoyles', 'mountains-frozen-north/gargoyles/tower-top', 'thrower shooter balanced-fighter', ['Hesk', 'Liswen', 'Maren', 'Zorai'], 1, ['Liswen'], dict(gold=210, iron=5))],
 [('The Dead Village', 'Zombies', 'settlement/skeletons/village-street', 'area-damage-wizard shooter guardian', M4, 1, [], dict(gold=180, beer=10))],
 [('The Mermaid Lagoon', 'Mermen', 'waterside/mermen/grotto-mouth', 'frontline-mage paladin heavyweight', ['Hesk', 'Tamsin', 'Zorai', 'Greta'], 0, ['Zorai', 'Greta'], {})],
 [('The Sunken City', 'Mermen', 'ruins/mermen/drowned-palace-steps', 'paladin frontline-mage', ['Hesk', 'Liswen', 'Maren', 'Tamsin'], 1, [], dict(gold=260, relic=1))],
 [('The Gladiator School', 'Slavers', 'stronghold/slavers/walled-yard', 'heavyweight balanced-fighter rogue', ['Hesk', 'Zorai', 'Maren', 'Tamsin'], 1, ['Tamsin'], dict(gold=420, armour=3))],
 [('The Frozen Battlefield', 'Skeletons', 'mountains-frozen-north/skeletons/snowfield-of-the-fallen', 'guardian balanced-fighter shooter', ['Zorai', 'Liswen', 'Maren', 'Greta'], 1, ['Liswen'], dict(gold=380, iron=6))],
 [],
 [('The Necropolis', 'Skeletons', 'ruins/skeletons/great-mausoleum', 'balanced-fighter--boss shooter balanced-fighter', H + ['Zorai'], 1, ['Maren'], dict(gold=900, jewelry=2, relic=1))]]
# side quests: (what, {reward: amount})
SQ = [[], [], [('Pasture goods delivered', dict(gold=45))], [], [('Gurda lent as a cook', dict(gold=70), 'Gurda')], [], [], [('Sewing Room goods delivered', dict(gold=110))], [], [('Vorn lent as a crafter', dict(gold=120), 'Vorn')], []]
# plain lines at the foot of a week: what is no small news (point 3446): (who, what)
N = [[('Odo', 'reached level 2')], [('Hesk', 'injured, 1 week'), ('Odo', 'learned Negotiation')], [('Hesk', 'healed'), ('Tamsin', 'reached level 3')], [('Liswen', 'injured, 2 weeks'), ('Kessa', 'reached level 3')], [('Maren', 'reached level 4'), ('Vorn', 'reached level 4')],
  [('Zorai', 'injured, 1 week'), ('Greta', 'injured, 2 weeks'), ('Liswen', 'healed')], [('Zorai', 'healed'), ('Hesk', 'reached level 5'), ('Bram', 'learned Brewing')], [('Tamsin', 'injured, 1 week'), ('Greta', 'healed')], [('Liswen', 'badly injured, 4 weeks'), ('Tamsin', 'healed'), ('Rusk', 'reached level 5')],
  [('Maren', 'reached level 7'), ('Gurda', 'learned Cooking')], [('Maren', 'injured, 2 weeks'), ('Hesk', 'reached level 7')]]
# each week's quest: 1 easy, 2 medium, 3 hard (its headline is as large as a story of that many stars)
DIF = [1, 1, 2, 2, 2, 2, 2, 3, 3, 0, 3]
