"""python3 readactor.py RUN [N per file] [seed]: stories by chance out of actor.py's run, with each archetype's Who"""
import glob, os, random, re, sys
from actor import ENTRY, jobs, read, H
r = random.Random(int(sys.argv[3]) if len(sys.argv) > 3 else 4); N = int(sys.argv[2]) if len(sys.argv) > 2 else 4
def load(run):
    for f in sorted(glob.glob(f'{H}/raw/actor/{run}/*.txt')):
        a, k = os.path.basename(f)[:-4].rsplit('-', 1); a = a.replace('_', ' ').replace('~', '/'); yield a, k, jobs(a, k), read(f, jobs(a, k))
if __name__ == '__main__':
    for a, k, L, G in load(sys.argv[1]):
        print('\n##', a, k, len(G), 'of', len(L), '|', ENTRY[a].split('\n')[0])
        for i in sorted(r.sample(sorted(G), min(N, len(G)))): print(f'{L[i - 1][0]}: {L[i - 1][2]} | ' + ' || '.join(G[i]))
