"""E-0646's table with the mended lines (the same as its own table.py merge, which needs older folders)"""
import json, glob, os
V = glob.glob(os.path.dirname(os.path.abspath(__file__)) + '/../E-0646-*')[0]; Z = json.load(open(V + '/mended.json')); n = set()
for f in sorted(glob.glob(V + '/table/*.json')):
    q = json.load(open(f)); t = os.path.basename(f)[:-5]
    for x in q:
        i = f"{t}/{x['id']}"
        if i in Z['art']: ks = set(x['art']); x['art'].update({k: v for k, v in Z['art'][i].items() if k in ks}); n.add(i); assert set(Z['art'][i]) <= ks, (i, set(Z['art'][i]) - ks)
        if i in Z['concept']: x['concept'].update({k: v for k, v in Z['concept'][i].items() if k in x['concept']})
    json.dump(q, open(f, 'w'), indent=1, ensure_ascii=False)
print(len(n), 'of', len(Z['art']))
