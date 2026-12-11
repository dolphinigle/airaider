# E-0496: per disposition, the raw lines by moment, the kept, "master" share, the format example copied, first words. python3 stats.py [tag]
import json, glob, re, sys, collections, os
tag = sys.argv[1] if len(sys.argv) > 1 else 'p1'
here = os.path.dirname(os.path.abspath(__file__))
tot = collections.Counter()
for f in sorted(glob.glob(f'{here}/raw/thrall-speech/{tag}/*.json')):
    r = json.load(open(f)); ls = [l.strip() for l in r['text'].split('\n') if l.strip()]
    by = collections.defaultdict(list); bad = 0
    for l in ls:
        m = re.match(r'^([^|]+?)\s*\|\s*(.+)$', l)
        if not m: bad += 1; continue
        by[m[1].strip().lower()].append(m[2].strip())
    allx = [x for v in by.values() for x in v]
    master = sum(bool(re.search(r'\bmaster\b', x, re.I)) for x in allx)
    ex = sum('where do you want me' in x.lower() for x in allx)
    fw = collections.Counter(x.split()[0].strip('.,!?').lower() for x in allx)
    tot['lines'] += len(allx); tot['master'] += master; tot['ex'] += ex
    print(f"{r['key']:20} {' '.join(f'{k}:{len(v)}' for k, v in by.items())} bad:{bad} master:{master}/{len(allx)} example:{ex} top:{fw.most_common(3)} out:{r.get('spentOut', r['tokensOut'])}")
print(dict(tot))
