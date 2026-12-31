#!/usr/bin/env python3
"""Goods and seasons: what v5 knows of them, and their words from docs/design/goods.txt."""
from rows import DESIGN, hundredths, key, share, stop, v5, write_balance, write_rows, write_words

V5 = v5()
WEEKS_IN_SEASON = 4  # Calendar.md part 10 (2001); v5 had three.
LOW_WEEKS, PILE_WEEKS = 2, 20  # Stock.md part 4: what "runs low" and "a pile" mean in events.


def goods():
    texts = {}
    for line in (DESIGN / 'goods.txt').read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            name, concept, flavor = line.split(' | ')
            texts[name] = (concept, flavor)
    # Three of v5's list were taken out of the game; only goods.txt knows it.
    listed = {good['name']: good for good in V5['goods'] if good['name'] in texts}
    if missing := texts.keys() - listed.keys():
        stop(f'v5 has no {sorted(missing)}')
    eaten, used = set(V5['foods']), set(V5['params']['base']['durableGoods'])
    write_rows('stock/goods.json', [
        {'key': key(name), 'tier': good['tier'], 'isFood': name in eaten, 'spoils': good.get('perishable', False), 'wearsOut': name in used,
         'about': texts[name][0]} for name, good in listed.items()], expect=121)
    write_words('stock/goods.json', {key(name): {'name': name[0].upper() + name[1:], 'flavor': flavor} for name, (_, flavor) in texts.items()})
    write_balance('stock/goods', {key(name): {'worth': share(V5['balance'][name]['value'])} for name in listed})


def seasons():
    calendar = V5['params']['calendar']
    of_v5 = calendar['seasons']
    write_rows('calendar/seasons.json', [
        {'key': key(one['name']), 'order': order, 'weeks': WEEKS_IN_SEASON} for order, one in enumerate(of_v5, 1)], expect=4)
    write_rows('calendar/numbers.json', [{'key': 'calendar', 'startsAt': calendar['startAt'], 'winterIsSeen': calendar['forecastWeeks']}], expect=1)
    write_words('calendar/seasons.json', {key(one['name']): {'name': one['name']} for one in of_v5})


def numbers():
    base = V5['params']['base']
    write_rows('stock/numbers.json', [
        {'key': 'stock', 'goldShrinks': share(base['decay']['gold']), 'goodsShrink': share(base['decay']['goods']), 'perishablesShrink': share(base['decay']['perishable']),
         'goldForWork': hundredths(base['wpToGold']), 'lowWeeks': LOW_WEEKS, 'pileWeeks': PILE_WEEKS}], expect=1)


if __name__ == '__main__':
    goods()
    numbers()
    seasons()
