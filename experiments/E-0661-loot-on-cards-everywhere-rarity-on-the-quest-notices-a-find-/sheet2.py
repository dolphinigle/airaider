"""Round 2's small-card plans (style a) for the other accepted screens -> raw/refs/sheet2-<name>.png"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/mock')
from sheet import *
ART['ore'] = G + 'iron-ore.png'
S = {'q3': [("Robbers' Woods", 40, [('grain', 'grey', 10)]), ('Wolf Den', 70, [('hides', 'grey', 4)]), ('Old Barrow', 110, [('relic', 'green', '★★')])],
 'q4': [('Frostfang Pass', 380, [('hides', 'grey', 14)]), ('Moonwell Grove', 300, [('relic', 'blue', '★★★')]), ('Ash Hollow', 220, [('ore', 'grey', 6)]), ('Pearl Reef', 450, [('cloak', 'purple', '★★★★')]), ('Ember Lair', 900, [('box5', 'gold', '★★★★★')])],
 'cage': [("Robbers' Woods", 120, [('grain', 'grey', 20), ('cage', 'green', '★★')])], 'crypt': [('The Crypt', 184, [('book', 'green', '★★'), ('box3', 'blue', '★★★')])]}
for k, T2 in S.items(): shot('<meta charset=utf-8><style>' + CSS % (P, 205) + '</style>' + ''.join(f'<div class=r><span>{q}</span><div class=g><i></i>{g}</div>{"".join(item("a", *x) for x in L)}</div>' for q, g, L in T2), 'sheet2-' + k, 1600 if len(T2) > 1 else 1000, 205 * len(T2) + 30)
