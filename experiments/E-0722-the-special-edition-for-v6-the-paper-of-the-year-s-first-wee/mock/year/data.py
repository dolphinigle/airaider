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
# who, their pose, the title, the count, what was counted, what they say (points 3477, 3478)
PEOPLE = [('Hesk', 'idle', 'Best Fighter', '31', 'foes beaten', 'I just hit them until they stay down.'), ('Vorn', 'work', 'Best Worker', '84', 'swords made', 'Eighty-four swords. My arm still hurts.'), ('Maren', 'celebrate', 'Rising Star', '6', 'levels gained', "Last spring I couldn't even heal a scratch."), ('Liswen', 'hurt', 'Most Hurt', '5', 'wounds', 'Next year somebody else goes first.')]
PEOPLE2 = [('Maren', 'serious', 'Best Fighter', '58', 'foes beaten', 'They never expect it from a healer.'), ('Hesk', 'work', 'Best Worker', '121', 'swords made', 'I would rather be out fighting.'), ('Vorn', 'celebrate', 'Rising Star', '5', 'levels gained', 'Not bad for a smith.'), ('Liswen', 'hurt', 'Most Hurt', '6', 'wounds', "Don't say a word.")]
# the awards of the people of the year (points 3518, 3544): [the heading, its people]; the sheet ?people. The last field is the award's own woodcut pedestal (E-0726 cut_pedestals.py)
AWARDS = [('The Seven', [('Hesk', 'idle', 'Best Fighter', '14,200', 'damage dealt', 'I just hit them until they stay down.', 'fighter'), ('Vorn', 'work', 'Best Worker', '310', 'work done', 'My arm still hurts.', 'worker'), ('thrall', 'idle', 'Best Thrall', '265', 'work done', 'Do I get a day off now?', 'thrall'), ('Gurda', 'idle', 'Toughest', '9,800', 'damage taken', 'Somebody has to stand in front.', 'tough'),
  ('Odo', 'idle', 'Quick Thinker', '14', 'skill checks passed', 'It was locked. Now it is not.', 'thinker'), ('Bram', 'celebrate', 'Rising Star', '2,450', 'XP gained', 'I practised every evening.', 'star'), ('Liswen', 'hurt', 'Most Hurt', '5', 'injuries', 'Next year somebody else goes first.', 'hurt')]),
 ('New Ones to Choose From', [('Brakk', 'celebrate', '1. Boss Slayer', '3', 'bosses struck down', 'Big ones just take longer.', 'boss'), ('Greta', 'idle', '2. Never Hurt', '9', 'quests, no injury', 'I stand at the back.', 'never'), ('Dagny', 'celebrate', '3. Hero of the Raid', '12', 'raiders beaten', 'They woke me up.', 'raid'), ('Maren', 'idle', '4. Best Teacher', '8', 'levels taught', 'They only had to listen.', 'teacher'),
  ('Vorn', 'idle', '5. Best Earner', '640', 'gold, hired out', 'They paid me to carry chairs.', 'earner'), ('Zorai', 'idle', '6. Best Newcomer', '1,900', 'XP gained', 'I only came in to get warm.', 'new'), ('Gurda', 'celebrate', '7. Happiest', '94', 'average Morale', 'What is there to complain about?', 'happy'), ('Rusk', 'serious', '8. Grumpiest', '31', 'average Morale', 'The beds are too short.', 'grumpy')])]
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
# the small news of each week, what has no event of its own (points 3446, 3492): (who, kind, the fact); the kinds are the table KIND in game.js
N = [[('Odo', 'level', 'leadership', 2)],
  [('Hesk', 'injured', 2), ('Odo', 'learned', 'negotiation')],
  [('Hesk', 'healed', 2), ('Tamsin', 'level', 'ranged', 3), ('goods', 'sold', 45)],
  [('Liswen', 'injured', 3), ('Kessa', 'level', 'athletics', 3), ('Tamsin', 'star', 'ranged', 4)],
  [('Maren', 'level', 'spirit', 4), ('Vorn', 'level', 'smithing', 4)],
  [('Zorai', 'injured', 2), ('Greta', 'injured', 3), ('Liswen', 'healed', 3), ('Hesk', 'level', 'melee', 5), ('Rusk', 'level', 'survival', 5), ('Maren', 'level', 'spirit', 5), ('Odo', 'learned', 'intimidation'), ('thrall', 'made', 'roguery'), ('Gurda', 'hired', 70)],
  [('Zorai', 'healed', 2), ('Tamsin', 'level', 'ranged', 5), ('Bram', 'learned', 'survival')],
  [('Tamsin', 'injured', 2), ('Greta', 'healed', 3), ('goods', 'sold', 110), ('Maren', 'star', 'spirit', 5)],
  [('Liswen', 'injured', 5), ('Tamsin', 'healed', 2), ('Vorn', 'level', 'smithing', 5)],
  [('Maren', 'level', 'spirit', 7), ('Gurda', 'learned', 'cooking'), ('Vorn', 'hired', 120), ('Hesk', 'star', 'melee', 4)],
  [('Maren', 'injured', 3), ('Hesk', 'level', 'melee', 7)]]
# each week's quest: 1 easy, 2 medium, 3 hard (its headline is as large as a story of that many stars)
DIF = [1, 1, 2, 2, 2, 2, 2, 3, 3, 0, 3]
