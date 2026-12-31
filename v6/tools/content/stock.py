#!/usr/bin/env python3
"""Goods and seasons: what v5 knows of them, and their words from docs/design/goods.txt."""
from rows import DESIGN, key, share, stop, v5, write_balance, write_rows, write_words

V5 = v5()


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
    of_v5 = V5['params']['calendar']['seasons']
    write_rows('calendar/seasons.json', [
        {'key': key(one['name']), 'order': order, 'weeks': one['weeks']} for order, one in enumerate(of_v5, 1)], expect=4)
    write_words('calendar/seasons.json', {key(one['name']): {'name': one['name']} for one in of_v5})


if __name__ == '__main__':
    goods()
    seasons()
