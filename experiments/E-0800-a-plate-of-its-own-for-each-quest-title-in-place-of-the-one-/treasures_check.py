"""treasures_check.py: checks treasures-all.json (two treasures for each of the 360 places): ids, lengths, forbidden colours, people, near-copies, how often each thing is used."""
import json, re, pathlib, collections, itertools
here = pathlib.Path(__file__).parent; T = json.load(open(here / 'treasures-all.json')); P = json.load(open('/mnt/work/airaider/assets/v6/quest-ui/places.json'))
print('places', len(T), 'missing', set(P) - set(T), 'extra', set(T) - set(P), 'not two', [k for k, v in T.items() if len(v) != 2])
L = [(f'{k}-{i}', t) for k, v in T.items() for i, t in enumerate(v, 1)]
for k, t in L:
    n = len(t.split())
    if not 12 <= n <= 25: print('LENGTH', n, k, t)
    for w in re.findall(r'\b(pink|purple|magenta|violet|lilac|mauve|fuchsia|plum-coloured|transparent|see-through|glass|glassy|letters?|words?|writing|runes?|glow\w*|man|woman|men|people|child|person|hair|thin|tiny)\b', t): print('WORD', w, k, '|', t)
STOP = set('a an the of and in on with its it at to for from by as out into over under around inside full gold golden silver coins coin big small old two three one round heap up off down like lying standing sitting between top green red blue black white stone wooden'.split())
W = [(k, set(re.findall(r'[a-z]+', t)) - STOP) for k, t in L]
for (a, x), (b, y) in itertools.combinations(W, 2):
    j = len(x & y) / len(x | y)
    if j >= .3: print('ALIKE', round(j, 2), a, b, sorted(x & y))
c = collections.Counter(w for k, t in L for w in set(re.findall(r'[a-z]+', t)))
print({w: c[w] for w in 'chest box barrel keg urn jar jug pot crown sack bag purse basket bucket cauldron kettle helmet cart wagon trunk casket bowl bowls cup goblet statue idol mask shield sword drum bell lantern lamp throne skull boat nest tree egg candlestick key cushion tower shrine altar boot hat horn head pearls'.split()})
HEADS = collections.Counter()
for k, t in L: HEADS[re.split(r',| with | of | full | filled | holding | on | in ', t)[0].split()[-1]] += 1
print([x for x in HEADS.most_common(40)])
