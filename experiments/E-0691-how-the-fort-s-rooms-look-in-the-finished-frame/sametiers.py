"""Haiku over each building's eight rows: which two of its rooms would look alike at a glance (round 43)?   python3 sametiers.py"""
import sys, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, rows as W; from concurrent.futures import ThreadPoolExecutor as X
A, U = W.rows(), W.rows(True); B = list(dict.fromkeys(b for b, _ in A))
def go(b): s = '\n'.join(f"{g}{t}: {r['space']}. {'. '.join(x for x, _ in r['big'])}. Walls: {r['walls']}." for g, R in (('up', A), ('low', U)) for t in range(1, 5) if (r := R.get((b, t)))); return b, L.ask([], f'Eight rooms of one building in a fantasy fort, upper floors (up1 to up4) and below ground (low1 to low4), tier 1 poor to tier 4 rich. A player must see at a glance that they are different rooms. The same trade is fine. Name only pairs whose biggest main thing is the same object AND which are laid out alike, one line each: "up1 / up2: what is the same", at most 3; or answer FINE.\n\n{s}').strip()
if __name__ == '__main__':
    with X(8) as x:
        for b, a in x.map(go, B): a.startswith('FINE') or print('==', b, '|', a.replace('\n', ' ; ')[:420])
