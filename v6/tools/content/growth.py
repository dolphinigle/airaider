#!/usr/bin/env python3
"""How people grow: XP and weeks for each level, what stars allow, what attributes and wounds change. From v5's settled lists."""
from rows import hundredths, share, star, stop, v5, write_balance, write_rows

PARAMS = v5()['params']
ROSTER, FIGHT = PARAMS['roster'], PARAMS['fight']
HP_EACH_LEVEL = 0.5  # A week's work of level L is 1 + 0.5 (L - 1) of level 1's, and HP follow it (v5 workW).


def rounded(number):
    """Half goes up, as everywhere in v5."""
    return int(number + 0.5)


def xp_to(level):
    """All XP from level 1 to this one: the weeks a lesson takes there, for the work this level does more than the first."""
    lessons, work = PARAMS['training']['lessonWeeks'], ROSTER['mercWp']
    weeks = lessons['low'] + lessons['lowPerLevel'] * (level - 1) if level < lessons['at'] else lessons['high'] + lessons['highPerLevel'] * (level - lessons['at'])
    return rounded(weeks * PARAMS['training']['xpPerWp'] * (work[level] - work[1]))


def levels():
    cap, last = ROSTER['starCap'], ROSTER['softCap']
    if ROSTER['xpBank'] != 1:
        stop('a bar holds more than one level now')
    write_rows('units/growth.json', [{
        'key': 'units', 'levelsAtNoStar': cap['plus'], 'levelsPerHalfStar': cap['perStar'] // 2,
        'harderEachLevel': ROSTER['pastSoftXp'], 'pastStars': [share(one) for one in ROSTER['pastCapXp']],
        'headroomFrom': ROSTER['xpHeadroom']['from'], 'headroomTimes': ROSTER['xpHeadroom']['x'],
        'ordinaryAttribute': hundredths(10), 'skillEach': share(ROSTER['skillAttr']),
        'hp': hundredths(FIGHT['wpHp']), 'hpEachLevel': share(HP_EACH_LEVEL),
    }], expect=1)
    # Nought weeks stand for level 0; the last ones are those from the last level on.
    write_balance('units/growth', {'units': {
        'xpToRise': [xp_to(level + 1) - xp_to(level) for level in range(1, last)],
        'weeksToRise': [hundredths(weeks) for weeks in ROSTER['levelWeeks'][1:last + 1]],
    }})


def wounds():
    write_rows('units/wounds.json', [{
        'key': 'units', 'most': ROSTER['maxInjuries'], 'eachHalfStar': -ROSTER['injuryAttrTenths'] * 10 // 2, 'least': hundredths(ROSTER['attrRange'][0] / 10),
    }], expect=1)
    write_balance('units/wounds', {'units': {'fees': [[star(1 + half / 2), hundredths(fee)] for half, fee in enumerate(ROSTER['injuryFee'])]}})


if __name__ == '__main__':
    levels()
    wounds()
