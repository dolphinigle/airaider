"""Haiku over empty rooms: what reaches down into the front strip where people stand (round 46)?   python3 frontcheck.py <names file>"""
import sys, glob, re; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, from_row as F; from concurrent.futures import ThreadPoolExecutor as X
Q = 'A painted game room. People will stand anywhere along the front strip of the floor (the lowest 20% of the picture). Does a hole, pit, pool, stream, step, raised platform, table, stool, bench or crate reach down into that strip? Name each with x% to x% and its lowest y%, or say CLEAR. At most 30 words.'
def pic(n): b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); return f'raw/pics/solo-{F.slug(b, int(t), bool(u))}.png'
if __name__ == '__main__':
    N = [l.strip() for l in open(sys.argv[1]) if l.strip()]
    with X(8) as x:
        for n, a in zip(N, x.map(lambda n: L.ask([pic(n)], Q), N)): a.strip().strip('*').startswith('CLEAR') or print('==', n, '|', a.strip().replace('\n', ' ')[:260])
