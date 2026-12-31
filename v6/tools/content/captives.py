#!/usr/bin/env python3
"""How long a captive needs who was made a merc or thrall, and what traits change of it: the tables of Captives.md part 10."""
import math
import re

from rows import DESIGN, hundredths, key, share, stop, v5, write_balance, write_rows

PAGE = (DESIGN / 'v6-modules' / 'Captives.md').read_text()
AT_LEVEL_ONE = [8, 12, 16, 24, 32, 48, 64, 96, 128]
LEVELS, TIMES_FASTER = 21, 8


def recovery():
    """The rule makes the numbers; the page shows them. Both must say the same."""
    shown = {int(row[0]): [int(weeks) for weeks in row[2:]] for row in (re.findall(r'[\d.]+', line) for line in PAGE.splitlines() if re.match(r'\| \d+ \| \d+\.\d\d \|', line))}
    rows = []
    for level in range(1, LEVELS + 1):
        faster = TIMES_FASTER ** ((level - 1) / (LEVELS - 1))
        weeks = [math.ceil(round(longest / faster, 9)) for longest in AT_LEVEL_ONE]
        if weeks != shown.get(level):
            stop(f'level {level}: the rule says {weeks}, the page {shown.get(level)}')
        rows.append({'key': f'level-{level}', 'teacherLevel': level, 'weeks': weeks})
    write_rows('captives/recovery.json', rows, expect=LEVELS)
    # The key table's Merc WP of each level, which the paper writes there as a thrall's Defiance.
    work = v5()['params']['captives']['defiance'][1:]
    write_balance('captives/recovery', {f'level-{level}': {'work': hundredths(wp)} for level, wp in enumerate(work, 1)})


def traits():
    rows = {}
    for field, label in {'weeks': 'Weeks', 'work': 'Work lost', 'mood': 'Morale or Terror lost'}.items():
        line = next(line for line in PAGE.splitlines() if line.startswith(f'| **{label}** |'))
        to_merc, to_thrall = [cell.strip() for cell in line.split('|')[2:4]]
        for becomes, cell in {'merc': to_merc, 'thrall': to_merc if to_thrall == 'the same' else to_thrall}.items():
            for trait, times in re.findall(r'(\w+) × ([\d.]+)', cell):
                one = f'{key(trait)}/{becomes}'
                rows.setdefault(one, {'key': one, 'trait': key(trait), 'becomes': becomes})[field] = share(float(times))
    # Six for the weeks, six for the work, six for the mood; no trait is in two of them.
    write_rows('captives/traits.json', list(rows.values()), expect=2 * 18)


def numbers():
    prices = v5()['params']['captives']['price']
    write_rows('captives/numbers.json', [{'key': 'captives', 'workForGold': share(1 / 10), 'workLost': share(0.5)}], expect=1)
    write_balance('captives/numbers', {'captives': {'prices': [hundredths(price) for price in prices]}})
    # Who teaches it with what: 4088 to 4099.
    write_rows('captives/conversions.json', [{'key': 'to-merc', 'as': 'merc', 'with': 'leadership', 'mood': 'taken-prisoner'}, {'key': 'to-thrall', 'as': 'thrall', 'with': 'intimidation', 'mood': 'recently-converted'}], expect=2)


if __name__ == '__main__':
    recovery()
    traits()
    numbers()
