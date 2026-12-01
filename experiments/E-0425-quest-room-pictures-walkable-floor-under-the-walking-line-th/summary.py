"""E-0425: the Haiku reads summed up: suspects by share band and by location type, the read cost, the code numbers' agreement,
and suspects.tsv (id, share, what; worst first) for the record.   python3 summary.py"""
import collections, glob, json, os

here = os.path.dirname(os.path.abspath(__file__))
R = {r['id']: r for r in (json.load(open(f)) for f in glob.glob(os.path.join(here, 'raw/floor/*.json')))}
M = {m['id']: m for m in json.load(open(os.path.join(here, 'raw/measure.json')))}
sus = sorted([r for r in R.values() if r.get('floats') is True], key=lambda r: (-(r.get('share') or 0), r['id']))
print(f'{len(R)} read of {len(M)} rooms; {len(sus)} suspects ({100 * len(sus) / max(1, len(R)):.0f}%); Haiku ${sum(r.get("cost", 0) for r in R.values()):.2f}')
bands = collections.Counter('80-100' if (r.get('share') or 0) >= 80 else '50-79' if (r.get('share') or 0) >= 50 else '20-49' if (r.get('share') or 0) >= 20 else '0-19' for r in sus)
print('by share of the width:', dict(sorted(bands.items(), reverse=True)))
tot = collections.Counter(i.split('/')[0] for i in R); bad = collections.Counter(r['id'].split('/')[0] for r in sus)
print('by location type:'); [print(f'  {t}: {bad[t]} of {tot[t]} ({100 * bad[t] / tot[t]:.0f}%)') for t in sorted(tot, key=lambda t: -bad[t] / tot[t])]
words = collections.Counter()
for r in sus:
    w = str(r.get('what', '')).lower()
    for k in ['front', 'face', 'cliff', 'water', 'wall', 'rubble', 'rock', 'boulder', 'pier', 'deck', 'post', 'pit', 'dark', 'checker', 'ledge', 'edge']:
        if k in w: words[k] += 1
print('what (word counts in the answers):', dict(words.most_common()))
for k in ['clear', 'water', 'dark', 'ledge', 'shift']:
    a = [M[i][k] for i in R if R[i].get('floats') is True and i in M]; b = [M[i][k] for i in R if R[i].get('floats') is False and i in M]
    if a and b: print(f'code {k}: suspects mean {sum(a) / len(a):.3f}, clean mean {sum(b) / len(b):.3f}')
with open(os.path.join(here, 'suspects.tsv'), 'w') as f:
    f.write('id\tshare\twhat\n')
    for r in sus: f.write(f"{r['id']}\t{r.get('share')}\t{str(r.get('what', '')).replace(chr(9), ' ')}\n")
