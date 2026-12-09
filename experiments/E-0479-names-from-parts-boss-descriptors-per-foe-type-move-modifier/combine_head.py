# E-0479: random pairs of the parts a pool tag holds, for the clash read. Usage: python3 combine.py <tag> <n>
import subprocess, random, sys, re
tag, n = sys.argv[1], int(sys.argv[2])
def show(pool, key):
    out = subprocess.run(['node', '--experimental-strip-types', 'pools.mts', 'show', pool, '1000', key, '--tag', tag], cwd='tools', capture_output=True, text=True).stdout
    by, cur = {}, None
    for l in out.splitlines():
        m = re.match(r'## (.+?) \(', l)
        if m: cur = m.group(1); by[cur] = []
        elif l.startswith('- ') and cur: by[cur].append(l[2:])
    return by
random.seed(1)
WORDS = {'Insects': 'Warden Butcher Brute Glutton Hunter Tyrant Jailer'.split(), 'Cultists': 'Warden Butcher Brute Glutton Hunter Tyrant Jailer Captain Hermit Prophet Saint Smith Fool Shepherd King Baron Bishop Knight Widow Hag Matron Queen'.split()}
for k, xs in show('boss-descriptors', '.').items():
    print(f'\n### boss {k} ({len(xs)})'); print(', '.join(f'{random.choice(xs)} {random.choice(WORDS[k])}' for _ in range(n)))
mods, acts = show('move-modifiers', '.'), show('move-actions', '.')
for a, ys in acts.items():
    for m, xs in mods.items():
        print(f'\n### {m} + {a} ({len(xs)} × {len(ys)})'); print(', '.join(f'{random.choice(xs[:40])} {random.choice(ys[:40])}' for _ in range(n)))

# relics: 1-3 of the piloted mods, each a front word or (at most one) the "of" ending, around a bare object. Usage: ... <relic tag>
if len(sys.argv) > 3:
    tag = sys.argv[3]
    pre, suf, obj = show('relic-prefixes', '.'), show('relic-suffixes', '.'), show('relic-objects', '.')
    mods = [m for m in pre if m in suf]
    for o, xs in obj.items():
        print(f'\n### relic {o} ({len(xs)} objects; mods {", ".join(mods)})')
        out = []
        for _ in range(n * 2):
            ms = random.sample(mods, random.randint(1, min(3, len(mods))))
            s_at = random.randrange(len(ms)) if random.random() < 0.6 else -1
            front = [random.choice(pre[m]) for i, m in enumerate(ms) if i != s_at]
            end = [random.choice(suf[ms[s_at]])] if s_at >= 0 else []
            out.append(' '.join(front + [random.choice(xs)] + end) + f'  [{"+".join(ms)}]')
        print('\n'.join(out))
