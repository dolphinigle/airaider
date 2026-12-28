"""All rounds: every find that no merc or at most one merc has -> raw/missing.json {skill:[...]}, and counts. python3 -B jobs2/pool.py [show]"""
import json,glob,collections,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..'); G=collections.defaultdict(list); T=collections.Counter()
for f in sorted(glob.glob('raw/storm/[0-9]*.json')):
    n=f.split('/')[-1][:-5]; has=collections.defaultdict(set)
    for c in glob.glob(f'raw/check/{n}/*.json'):
        for j,v in json.load(open(c)).items(): has[j]|=set(v)
    for x in json.load(open(f)):
        v=has[x['job']]; m=[i for i in v if '/thrall-' not in i]; T[n,'all']+=1
        if len(m)<=1: x.update(round=int(n),mercs=m,thralls=len(v)-len(m)); G[x['skill']].append(x); T[n,'missing' if not v else 'thrall only' if not m else 'one merc']+=1
json.dump(G,open('raw/missing.json','w'),ensure_ascii=False,indent=0); print(dict(T),sum(map(len,G.values())))
if len(sys.argv)>1:
    for s in sorted(G): print(s+':',', '.join(x['job'] for x in G[s] if x['round']>2))
