#!/usr/bin/env python3
"""What the Market and the Contracts Office go by (after fort.py, which says what each of them can do)."""
from rows import hundredths, key, share, star, stop, v5, write_balance, write_rows

PARAMS = v5()['params']
QUEST, OFFICE, BUYERS = (PARAMS[one] for one in ('quest', 'contracts', 'broker'))
MORE_OR_LESS = 1      # Point 1172: "side quest expiration should be a random -1 0 +1 duration".
STORES_FOR = 4        # Point 1520: a whole winter.
SAID_AHEAD = 3        # Trade.md rule 4.


def numbers():
    tiers = OFFICE['byTier']
    if [row['goodTier'] for row in tiers] != [1, 2, 3, 4] or [row['offers'] for row in tiers] != [1] * 4 or BUYERS['places'] != 1:
        stop('the office takes goods of other tiers than its own now, or has other places')
    loans_from = next(tier for tier, row in enumerate(tiers, 1) if 'loan' in row['kinds'])
    write_rows('trade/numbers.json', [{
        'key': 'trade',
        'stall': {'fromStart': sorted(key(good) for good in QUEST['stallBasics']), 'shut': 'winter', 'saidAhead': SAID_AHEAD, 'storesFor': STORES_FOR},
        'office': {'weeks': OFFICE['weeks'], 'moreOrLess': MORE_OR_LESS, 'lettingGo': hundredths(OFFICE['reroll']), 'loansFrom': loans_from, 'aboveOurs': share(OFFICE['loanOver']), 'paysAs': 'easy'},
        'captives': {'never': 'intimidation', 'least': star(BUYERS['minStar']), 'most': [star(one) for one in BUYERS['askStar']], 'likeOurs': share(BUYERS['fromPens']), 'choosy': share(BUYERS['harderShare']),
                     'pays': share(BUYERS['mult']), 'choosyPays': share(BUYERS['harderMult'])},
    }], expect=1)
    write_balance('trade/numbers', {'trade': {'bonus': [hundredths(wp) for wp in OFFICE['surplusWp']], 'markup': [share(times) for times in QUEST['goodsMarkup']], 'goodsPay': [share(times) for times in OFFICE['supplyMult']]}})


if __name__ == '__main__':
    numbers()
