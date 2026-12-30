"""The same 20 people as the first pilot, out of another run: python3 same20.py RUN"""
import re, sys
from stories import calls, prompt, read, H
R = re.findall(r'^(\w[\w ]*): (.+?) \| (.+?), (..) \| (.+?) \|\| (.+)$', open(H + '/raw/page8/pilot20.txt').read(), re.M); W = {}
for b, n in (('Monk', 1), ('Traveler', 19), ('Craftsman', 17), ('Healer', 0)):
    L = prompt(b, calls(b)[n])[1]
    for i, v in read(f'{H}/raw/stories/{sys.argv[1]}/{b}-{n:02d}.txt', L).items(): W[b, L[i - 1][3], L[i - 1][0], L[i - 1][1]] = v
if __name__ == '__main__':
    for b, j, a, k, *_ in R: print(f'{k} {j}, {a}: ' + ' || '.join(W[b, j, a, k]))
    w = [len((x + ' ' + y).split()) for x, y in W.values()]; print(len(w), 'words', min(w), sum(w) / len(w), max(w))
