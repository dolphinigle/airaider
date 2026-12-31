#!/usr/bin/env python3
"""What traits do to feelings: v5's tables, and family.md for how often a couple has a child."""
from rows import key, share, v5, write_rows

RELATIONS = v5()['params']['relations']
HAS_CHILDREN = {'Lustful': 2, 'Chaste': 0.5}  # family.md, "The chance of a pregnancy".
FOR_A_WOMAN = {'Beautiful': 'Handsome', 'Very Beautiful': 'Very Handsome'}  # One trait here, with a word for each.


def main():
    rows = {}
    for field, table, write in (('looks', RELATIONS['looks'], round), ('manner', RELATIONS['manner'], round), ('fallsInLove', RELATIONS['romance']['traits'], share),
                                ('breaksUp', RELATIONS['breakup']['traits'], share), ('hasChildren', HAS_CHILDREN, share)):
        for name, number in table.items():
            trait = key(FOR_A_WOMAN.get(name, name))
            rows.setdefault(trait, {'key': trait, 'trait': trait})[field] = write(number)
    write_rows('relations/traits.json', list(rows.values()), expect=14)


if __name__ == '__main__':
    main()
