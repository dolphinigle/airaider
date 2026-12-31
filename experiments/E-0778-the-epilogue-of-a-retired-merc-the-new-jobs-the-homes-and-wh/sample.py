"""Whole letters put together by chance as the game does it, from texts/ and ends/. python3 sample.py [how many] [seed]"""
import glob, json, random, re, sys
from letters import FILL, WHO, MEM
n, seed = (int(x) for x in (sys.argv[1:] + ['6', '1'][len(sys.argv) - 1:])[:2]); R = random.Random(seed)
Z = ['Western Kingdom', 'Northern Jarldom', 'Eastern Empire']; N = ['Silvan', 'Brakka', 'Rusk', 'Liswen', 'Tamsin', 'Odo', 'Dagg', 'Hild']
ALSO = 'best-friends', 'sold-close', 'retired-close', 'love', 'enemies', 'level-high', 'years', 'award'   # not Epic, but told all the same (4261)
LAST = 'raid', 'won-nightmare', 'lost-nightmare'   # one of them at most, and only when nothing better is there (4262)
for f in R.sample(sorted(glob.glob('ends/*.json')), n):
    B = json.load(open(f)); f = f.replace('ends/', 'texts/'); T = json.load(open(f)); g = R.choice(sorted({t[0] for t in T})); T = [t for t in T if t[0] == g]; names = R.sample(N, 8)
    def fill(t): v = {k: R.choice(x) for k, x in FILL.items()} | dict(name=names.pop(), zone=R.choice(Z)); return re.sub(r'(^|[.!?…] )?\{(\w+)\}', lambda m: v[m[2]] if m[1] is None else m[1] + v[m[2]][0].upper() + v[m[2]][1:], t)   # a filled word that begins a sentence gets a capital
    one = lambda p: R.choice([t for t in T if p(t)]); life = one(lambda t: t[1][0] in 'LH'); s, lv, _, job, pose = life[2].split('|')
    # what this one lived through, by chance; then the rule of point 4251: 3 to 5 memories, Epic (4) and rarer, the rarest first
    had = ['joined'] + R.sample(['best-friends', 'love', 'married', 'engaged', 'divorced', 'raid', 'won-nightmare', 'lost-nightmare', 'first-easy', 'first-hard', 'first-nightmare', 'level', 'level-high', 'level-first', 'new-skill', 'star', 'award', 'years', 'epithet', 'retired-close', 'sold-close', 'left-close', 'made-up', 'first-good', 'caught-squad', 'enemies'], R.randint(3, 9))
    R.shuffle(had); last = [k for k in had if k in LAST][:1]; had = [k for k in had if k not in LAST] + last; good = lambda k: MEM[k][1] > 3 or k in ALSO   # at most one of the three
    had.sort(key=lambda k: (not good(k), -MEM[k][1], k not in LAST)); epic = sum(good(k) for k in had); kinds = sorted(had[:min(5, max(3, epic))], key=lambda k: (-MEM[k][1], list(MEM).index(k)))
    print(f'\n== {f[6:-5]}, {WHO[g]}: {job} ({s}, {lv}, pose {pose}); had {len(had)} memories, {epic} fit for a letter; tells {", ".join(kinds)}')
    own = next(b for b in B if b[:2] == [g, life[1]]); common = [t[3] for t in T if t[1][0] == 'G'] + [b[2] for b in B if b[0] == g and b[1][0] == 'C']
    hello = R.choice([own[2], R.choice(common)])
    for t in [[0, 0, 0, hello], life] + [one(lambda t: t[2] == k) for k in kinds] + [[0, 0, 0, own[3]]]: print(fill(t[3]))
