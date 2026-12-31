"""Haiku looks at each sheet: python3 ask.py K ... (faults only; which is prettier is the designer's)"""
import sys; from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, '../../../tools'); from art_vision import read_haiku
from prompts import SHEETS
def one(k):
    L = '\n'.join(f'{i + 1}. {r[0]}: {r[2]}' for i, r in enumerate(SHEETS[k]))
    q = f"""The picture shows four game icons, left to right, large on light paper (top row), the same four on a dark panel (middle row), and small below. They were asked for as:
{L}
For each of the four, one line: what you see in a few words; then OK, or the fault. A fault is: a part cut off by a straight edge where it should go on, something asked for that is missing or wrong, an extra object, letters, a leftover background, a face that looks under 18, a Christian cross. Last line: which of the four cannot be known at the smallest size, or "all readable"."""
    return k, read_haiku([f'raw/look/{k}.jpg'], q, 'You check game art for faults. Report only what you see.')
with ThreadPoolExecutor(3) as ex:
    for k, a in ex.map(one, map(int, sys.argv[1:])): print(f'== {k}\n{a}\n')
