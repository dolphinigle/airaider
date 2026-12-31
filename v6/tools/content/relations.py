#!/usr/bin/env python3
"""Who likes whom, and family: v5's tables, with what docs/design/v6-modules/Relations.md and family.md changed."""
from rows import key, share, stop, v5, write_rows, write_words

RELATIONS = v5()['params']['relations']
MOODS = v5()['params']['moodlets']['kinds']
HAS_CHILDREN = {'Lustful': 2, 'Chaste': 0.5}  # family.md, "The chance of a pregnancy".
# None of these is in v5: Relations.md part 10, "Children" (D-1103 points 4000 to 4013, 4030, 4284).
CHILDREN = {'marriedFor': 4, 'forOpinion': share(0.001), 'bornAfter': 9, 'oneYearAfter': 16, 'awayAtLeast': 60, 'awayAtMost': 120, 'heavyFor': 3, 'heavyWork': share(0.75), 'opinionExpecting': 40, 'opinionAsParents': 20}
CHILD_MOODS = {'pregnant': 'pregnant', 'wifeIsPregnant': 'my-wife-is-pregnant', 'tryingForABaby': 'trying-for-a-baby', 'childIsBorn': 'our-child-is-born', 'childIsOne': 'our-child-is-one', 'childIsHome': 'our-child-is-home',
               'birthInTheCompany': 'a-birth-in-the-company', 'childCameHome': 'a-child-came-home'}
FOR_A_WOMAN = {'Beautiful': 'Handsome', 'Very Beautiful': 'Very Handsome'}  # One trait here, with a word for each.

# Up from somebody to the ancestor both share, and down from there to the other; their words; v5's opinion and weight.
TIES = {
    'parent': (1, 0, 'father', 'mother', 'parent', 'parent'), 'child': (0, 1, 'son', 'daughter', 'parent', 'child'), 'sibling': (1, 1, 'brother', 'sister', 'sibling', 'sibling'),
    'grandparent': (2, 0, 'grandfather', 'grandmother', 'grand', 'grandparent'), 'grandchild': (0, 2, 'grandson', 'granddaughter', 'grand', 'grandchild'),
    'parent-s-sibling': (2, 1, 'uncle', 'aunt', 'uncle', 'uncle'), 'sibling-s-child': (1, 2, 'nephew', 'niece', 'uncle', 'nephew'), 'cousin': (2, 2, 'cousin', None, 'cousin', 'cousin'),
    'further': (None, None, 'relative', None, 'further', None),
}
STATUSES = {'sworn-enemies': '-2', 'rivals': '-1', 'friends': '1', 'good-friends': '2', 'best-friends': '3'}
STAGES = {'lovers': 'lovers', 'engaged': 'engaged', 'married': 'married', 'formerLovers': 'exLovers', 'formerSpouses': 'exSpouses'}
MOOD_OF = {'withAFriend': 'friend', 'besideARival': 'rival', 'myLove': 'love', 'fellInLove': 'fellInLove', 'gotMarried': 'married', 'atTheWedding': 'wedding', 'dumped': 'dumped', 'divorced': 'divorced',
           'brokeItOff': 'brokeOff', 'partnerGone': 'heartbroken', 'friendGone': 'friendGone', 'relativeGone': 'familyGone', 'rivalGone': 'riddance', 'kinInChains': 'kinChains'}


def traits():
    rows = {}
    for field, table, write in (('looks', RELATIONS['looks'], round), ('manner', RELATIONS['manner'], round), ('fallsInLove', RELATIONS['romance']['traits'], share),
                                ('breaksUp', RELATIONS['breakup']['traits'], share), ('hasChildren', HAS_CHILDREN, share)):
        for name, number in table.items():
            trait = key(FOR_A_WOMAN.get(name, name))
            rows.setdefault(trait, {'key': trait})[field] = write(number)
    seldom, never_quite = share(RELATIONS['romance']['mismatch']), share(RELATIONS['romance']['asexual'])
    rows['straight'] = {'key': 'straight', 'sameGender': seldom}
    rows['gay'] = {'key': 'gay', 'otherGender': seldom}
    rows['asexual'] = {'key': 'asexual', 'sameGender': never_quite, 'otherGender': never_quite}
    write_rows('relations/traits.json', list(rows.values()), expect=17)


def ties():
    opinion, weight = RELATIONS['family'], RELATIONS['kinWeights']
    if set(weight) != {of for *_, of in TIES.values() if of}:
        stop(f'other ties have a weight: {sorted(weight)}')
    write_rows('relations/ties.json', [
        {'key': name, 'up': up, 'down': down, 'opinion': opinion[liked], 'weight': round(weight[often] * 2) if often else None}
        for name, (up, down, _, _, liked, often) in TIES.items()], expect=9)
    write_words('relations/ties.json', {name: {'name': man, **({'woman': woman} if woman else {})} for name, (_, _, man, woman, _, _) in TIES.items()})


def numbers():
    chemistry, love, engage, end = RELATIONS['chem'], RELATIONS['romance'], RELATIONS['engage'], RELATIONS['breakup']
    write_rows('relations/numbers.json', [{
        'key': 'numbers',
        'chemistry': {'sharedTrait': chemistry['shared'], 'oppositeTraits': chemistry['opposite'], 'sameBackground': chemistry['background'], 'samePeople': chemistry['race'], 'kin': chemistry['kin'],
                      'couple': chemistry['couple'], 'formerCouple': chemistry['exes'], 'courting': 5, 'expecting': 10, 'childTogether': 3, 'most': chemistry['cap'], 'sidesOfADie': chemistry['dice']},
        'meetings': {'good': share(RELATIONS['goodBase']), 'goodByChemistry': share(RELATIONS['goodPerChem']), 'worth': RELATIONS['size'] * 100, 'fades': RELATIONS['fadeWeeks'],
                     'atWork': share(RELATIONS['buildingChance']), 'beginsByTies': [share(chance) for chance in RELATIONS['startByTies']],
                     # Two to the power of half the chemistry, so that nobody works out a root in the game.
                     'weightByChemistry': [round(2 ** (much / 2) * 100) for much in range(chemistry['cap'] + 1)],
                     'opinionForWeight': RELATIONS['weightOpinion'] * 100, 'busyTies': RELATIONS['busyTies'], 'busy': share(RELATIONS['busyMult'])},
        'statuses': [{'status': name, 'from': RELATIONS['status'][rank] * 100} for name, rank in STATUSES.items()],
        'holds': RELATIONS['hold'] * 100,
        'opinionByRomance': {stage: RELATIONS['romanceOpinion'][of] for stage, of in STAGES.items()},
        # From friends on, not from good friends as in v5: D-1103 point 4001.
        'love': {'from': 'friends', 'chance': share(love['chance']), 'engagedAbove': engage['line'] * 100, 'engagedAfter': engage['weeks'], 'engaged': share(engage['chance']), 'weddingAfter': engage['wedding']},
        'breakUp': {'lovers': end['lovers'] * 100, 'married': end['married'] * 100, 'chance': share(end['chance']), 'whenMarried': share(end['marriedMult']), 'notBefore': end['grace'],
                    'noLoveFor': end['cooldown'], 'calmAbove': end['rearm'] * 100},
        'children': CHILDREN,
        'kinChance': share(RELATIONS['kinChance']),
        'workBesideAFriend': share(RELATIONS['effects']['friendEff']), 'workBesideARival': share(RELATIONS['effects']['rivalEff']),
        'justMet': RELATIONS['justMet'], 'onTerms': RELATIONS['terms'] * 100,
        # A point of opinion is a tenth of a point of mood, ten at most: Relations.md part 10.
        'loveForOpinion': share(MOODS['love']['perOpinion']), 'loveAtMost': 1000,
        'moods': {field: key(MOODS[of]['label']) for field, of in MOOD_OF.items()} | CHILD_MOODS,
    }], expect=1, may_be_empty=('married',))


if __name__ == '__main__':
    traits()
    ties()
    numbers()
