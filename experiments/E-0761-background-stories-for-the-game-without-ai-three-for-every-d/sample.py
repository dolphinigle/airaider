"""Counts over the stories so far and N of them by chance: python3 sample.py [N] [seed]"""
import glob, os, random, re, sys
from collections import Counter
from stories import calls, prompt, read, H
R = []
for f in sorted(glob.glob(H + '/raw/stories/bulk/*.txt')):
    b, n = os.path.basename(f)[:-4].rsplit('-', 1); L = prompt(b, calls(b)[int(n)])[1]; G = read(f, L)
    R += [(b, *L[i - 1], *G[i]) for i in G]
    if len(G) < len(L): print('missing', f[-20:], len(L) - len(G))
if __name__ == '__main__':
    n = len(R); w = [len(r[5].split()) for r in R]; cap = [r for r in R if r[2][0] == 'c']; mer = [r for r in R if r[2][0] == 'm']
    print(n, 'stories; words', min(w), sum(w) // n, max(w), '; over 60:', sum(x > 60 for x in w), '; job not named:', sum(not any(x[:4] in r[5].lower() for x in re.findall(r'\w+', r[4].lower()) if len(x) > 2) for r in R))
    print('captives with slavers', f"{sum('slave' in r[6].lower() for r in cap) / len(cap):.0%}", 'cart or wagon', f"{sum(bool(re.search('cart|wagon', r[6].lower())) for r in cap) / len(cap):.0%}")
    print('openings', Counter(' '.join(r[5].split()[:3]) for r in R).most_common(8)); print('merc ends', Counter(' '.join(re.findall(r"[\w']+", r[6])[i:i + 4]) for r in mer for i in range(len(re.findall(r"[\w']+", r[6])) - 3)).most_common(10)); print('captive ends', Counter(' '.join(re.findall(r"[\w']+", r[6])[i:i + 4]) for r in cap for i in range(len(re.findall(r"[\w']+", r[6])) - 3)).most_common(8))
    bad = [r for r in R if re.search(r'\b(child|children|boy|girl|kid|son|daughter|wife|husband|brother|sister|lover|school|orphan|teenage\w*)\b', r[5] + ' ' + r[6], re.I)]; print('words to look at', len(bad), Counter(m.lower() for r in bad for m in re.findall(r'\b(child|children|boy|girl|kid|son|daughter|wife|husband|brother|sister|lover|school|orphan)\b', r[5] + ' ' + r[6], re.I)))
    for r in random.Random(sys.argv[2] if len(sys.argv) > 2 else 1).sample(R, int(sys.argv[1]) if len(sys.argv) > 1 else 20): print(f"\n{r[0]}: {r[4]} | {r[1]}, {r[2]} | {r[5]} || {r[6]}")
