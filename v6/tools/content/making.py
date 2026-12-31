#!/usr/bin/env python3
"""How new people turn out: the odds of v5's settled lists, with what Units.md part 10 changed of them."""
from rows import key, share, star, stop, v5, write_rows, write_words

V5 = v5()
ROSTER, TICKETS, FIGHT = V5['params']['roster'], V5['params']['tickets'], V5['params']['fight']

BODY_TRAITS = [[0, 70], [1, 25], [2, 4], [3, 1]]  # Point 2914: up to three, for everybody. v5's list stops at two.
STORIES = 2  # Point 3999: two for each kind of person.
LONGEST_NAME, MOST_LINES, LONGEST_LINE = 24, 4, 200  # Units.md part 3.
NEW_FOR_WEEKS = 4  # Units.md part 4, IsNew.
# Of how many the AI may pick, of somebody nobody has seen (v5: three backgrounds, six archetypes, three moves); how many skills it is told, how long a line of its may be, and what the player may say of a voice (v6-ai.md part 5).
FROM_AI = {'backgrounds': 3, 'archetypes': 6, 'attacks': 3, 'bestSkills': 3, 'longestLine': 140, 'longestVoiceWish': 600}
NAMES = {'guaranteed': 'Guaranteed', 'nearSure': 'Near sure', 'veryLikely': 'Very likely', 'likely': 'Likely', 'probably': 'Probably', 'maybe': 'Maybe'}
# Point 4077: what the share of an orientation counts for, against the others. Whole numbers: 3 is a hundredth, 300 is as it is.
COMMONNESS = [('Almost none', 3), ('Far fewer', 30), ('Fewer', 100), ('Default', 300), ('More', 900), ('Lots', 3000), ('Extreme', 30000)]


def whole(odds):
    """Per cents with decimals, as whole numbers beside each other."""
    times = next(times for times in (1, 10, 100, 1000) if all(abs(weight * times - round(weight * times)) < 1e-9 for _, weight in odds))
    return [[what, round(weight * times)] for what, weight in odds]


def each(odds):
    return [[number, weight] for number, weight in enumerate(odds)]


def stars():
    """1.5 to 5 stars: every half star comes 0.4 times as often as the one before, and that goes on in whole numbers."""
    steps = 8
    odds = [5 ** (steps - 1 - step) * 2 ** step for step in range(steps)]
    if TICKETS['curveQ'] != 0.4:
        stop('the stars are no longer 0.4 times as likely each')
    return [[star((3 + step) / 2), weight] for step, weight in enumerate(odds)]


def numbers():
    lowest, highest = ROSTER['attrRange']
    odds = [[tenths * 10, weight] for tenths, weight in whole(ROSTER['attrOdds'])]
    if [odds[0][0], odds[-1][0]] != [lowest * 10, highest * 10]:
        stop('attributes are thrown beyond their limits')
    less, more = ROSTER['attrSpread']
    write_rows('units/numbers.json', [{
        'key': 'units', 'attributes': odds, 'tenthsLess': -less, 'tenthsMore': more,
        'starredSkills': whole(ROSTER['starredCount']), 'combatSkills': each(ROSTER['battleCount']), 'stars': stars(),
        'background': {'skills': ROSTER['storySkills'], 'halfStars': ROSTER['storyStars'] * 2, 'suitsTwo': ROSTER['twoSkillBackground'], 'suitsNone': share(ROSTER['offBackground'])},
        'traits': [
            {'groups': ['body', 'looks'], 'howMany': BODY_TRAITS},
            {'groups': ['mark'], 'howMany': whole([[0, 1 - ROSTER['markChance']], [1, ROSTER['markChance']]])},
            {'groups': ['personality'], 'howMany': [[number, weight] for number, weight in enumerate(ROSTER['personalityCount'], 1)]},
            {'groups': ['mood'], 'howMany': whole([[0, 1 - ROSTER['moodChance']], [1, ROSTER['moodChance']]])},
        ],
        'stronger': share(ROSTER['veryLooksChance']), 'short': 'short', 'tall': 'tall',
        'mods': [[star(stars), [one for one in each(odds) if one[1]]] for stars, odds in sorted(FIGHT['modOdds'].items(), key=lambda one: float(one[0]))],
        'stories': STORIES, 'longestName': LONGEST_NAME, 'mostLines': MOST_LINES, 'longestLine': LONGEST_LINE, 'newForWeeks': NEW_FOR_WEEKS, 'fromAi': FROM_AI,
    }], expect=1)


def promises():
    write_rows('units/strengths.json', [{'key': key(NAMES[one]), 'chance': share(chance)} for one, chance in TICKETS['strength'].items()], expect=6)
    write_words('units/strengths.json', {key(name): {'name': name} for name in NAMES.values()})


def commonness():
    write_rows('units/commonness.json', [
        {'key': key(name), 'order': order, 'weight': weight, 'isDefault': name == 'Default'} for order, (name, weight) in enumerate(COMMONNESS, 1)], expect=7)
    write_words('units/commonness.json', {key(name): {'name': name} for name, _ in COMMONNESS})


if __name__ == '__main__':
    numbers()
    promises()
    commonness()
