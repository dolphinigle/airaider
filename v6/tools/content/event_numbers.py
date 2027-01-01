#!/usr/bin/env python3
"""How much an event is, and when raiders, debt collectors and runaways come (after needs.py, prestige.py):

    content/events/sizes.json       what one to five stars are: Events.md rules 4, 5, 11 and 12
    content/events/numbers.json     how often and how much: Events.md rules 3, 11, 15 to 23

The table of rule 12 is written out here; what v5's paper already says is read from there.
"""
import math

from rows import content_rows, hundredths, share, v5, write_balance, write_rows

PARAMS = v5()['params']
LIST, THREATS = PARAMS['events'], PARAMS['threats']
TIERS = content_rows('prestige/tiers.json')

# What the company gets done in a week at a level of the world (one with each tier), in weeks of work of somebody of level 1: v5's engine/events/list/give.ts, C_ROWS.
WEEKS_WORK = [(3, 11.0), (9, 85.5), (14, 283.5), (19, 859.0)]
# Of it, by stars: event-design.md "The values".
WORTH = [0.03, 0.06, 0.12, 0.25, 0.5]
RAIDERS = ['bandits', 'slavers', 'soldiers', 'tribesmen', 'beasts', 'greenskins']


def weeks_work(level):
    """Between two rows it grows by the same share each level, and past the ends as beside them."""
    at = next((number for number in range(len(WEEKS_WORK) - 2) if level <= WEEKS_WORK[number + 1][0]), len(WEEKS_WORK) - 2)
    (low, least), (high, most) = WEEKS_WORK[at:at + 2]
    return least * math.exp(math.log(most / least) * (level - low) / (high - low))


def lasting(size, weeks=1):
    return {'size': share(size), 'weeks': weeks}


# Rule 12, a column a star. Ours where no source has one: everybody's work at 1 star, a need met for nothing below 4.
OUTPUT = [lasting(0.1), lasting(1), lasting(0.8, 2), lasting(1, 3), lasting(1, 6)]
OUTPUT_OF_RUINED = [None, None, None, lasting(0.25), lasting(0.5, 2)]
WORK_OF_ONE = [lasting(0.3), lasting(0.7), lasting(0.7, 2), lasting(1, 3), lasting(1, 6)]
WORK_OF_ALL = [lasting(0.03), lasting(0.06), lasting(0.12), lasting(0.12, 2), lasting(0.25, 2)]
FREE_WEEKS = [1, 1, 1, 2, 4]
SLOWER = [lasting(0.1), lasting(0.5), lasting(0.5, 2), None, None]
FASTER = [lasting(0.1), lasting(0.5), lasting(1), lasting(1, 2), lasting(1, 4)]
QUEST_PAY = [0.2, 0.4, 0.8, 1.6, 3]
RECOVERY = [4, 8, None, None, None]
ON_QUESTS = [None, 1, 2, 3, 4]
RUINS = [None, None, None, 0.5, 0.9]  # D-1103 point 4131


def sizes():
    comes, again = LIST['listShares'], LIST['listRepeat']
    write_rows('events/sizes.json', [{'key': f'star-{star}', 'star': star} for star in range(1, 6)], 5)
    write_balance('events/sizes', {f'star-{star + 1}': {
        'comes': share(comes[star]), 'again': again['low'] if star < 2 else again['high'], 'worth': share(WORTH[star]), 'output': OUTPUT[star], 'outputOfRuined': OUTPUT_OF_RUINED[star],
        'workOfOne': WORK_OF_ONE[star], 'workOfAll': WORK_OF_ALL[star], 'freeWeeks': FREE_WEEKS[star], 'slower': SLOWER[star], 'faster': FASTER[star], 'questPay': share(QUEST_PAY[star]),
        'recovery': RECOVERY[star], 'onQuests': ON_QUESTS[star], 'ruins': share(RUINS[star]) if RUINS[star] else None,
    } for star in range(5)})


def numbers():
    write_rows('events/numbers.json', [{
        'key': 'events', 'randomFrom': next(tier['key'] for tier in TIERS if tier['order'] == LIST['fromTier']),
        'moods': {'glad': 'good-news', 'sad': 'sad-news', 'cowed': 'a-scare', 'bold': 'takes-heart', 'raided': 'raided'},
        # 4235: every 21 to 27 weeks; 4237: debt collectors about every 24, of which their card stands 3 more.
        'raids': {'by': RAIDERS, 'from': hundredths(THREATS['raidFromHeld']), 'shortest': 21, 'longest': 27, 'collectorsOneIn': 21, 'weeks': THREATS['raidWeeks'], 'atMost': 'medium',
                  'takes': share(THREATS['raidTake']), 'allShort': hundredths(THREATS['raidedShort'])},
        'escapes': {'gap': hundredths(THREATS['escapeGap']), 'oneIn': round(1 / THREATS['escapeChance']), 'weeks': THREATS['escapeWeeks'], 'atMost': 'medium'},
    }], 1)
    write_balance('events/numbers', {'events': {'good': share(LIST['listGood']), 'week': [hundredths(weeks_work(level)) for level in range(1, len(TIERS) + 1)], 'forEmbassy': hundredths(10)}})


if __name__ == '__main__':
    sizes()
    numbers()
