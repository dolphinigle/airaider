"""Does each room have a focus?  python3 standout.py <picture> ...   Haiku, knowing only the rooms' names, says what the eye goes to first and how strongly"""
import sys, os, glob; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0674-*')[0]); import look as L, words as T
from concurrent.futures import ThreadPoolExecutor as X
def one(n): s, t, h = n.rsplit('-', 2); return n, L.ask([f'{H}/raw/pics/{n}.png'], 'A cut-open game fort with six rooms, two a row: ' + ', '.join(T.room(b, int(t[1]), i > 3)[0] for i, b in enumerate(T.FORT[h])) + '. For each room one line: what the eye goes to first, where it stands (left, middle, right), about how much of the room\'s height it fills in %, and how strongly the room has a focus, 1 (an even clutter) to 10 (one glance and you know where to look). Then: any people, any letters, anything unpainted?')
if __name__ == '__main__':
    with X(4) as x: [print('==', *r) for r in x.map(one, sys.argv[1:])]
