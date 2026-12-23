"""A few events at random with all their stories and plans: python3 sample_rest.py SEED N FROM_TABLE"""
import json,random,glob,collections,sys
import art_lean as A
random.seed(int(sys.argv[1])); lo=int(sys.argv[3])
FI={r['id']:r for f in glob.glob('table/art/run/r0??.jsonl') for r in A.load(f)}; R={};S={}
for f in glob.glob('table/art/rest/s*.jsonl'):
    if int(f[-9:-6])<lo: continue
    R.update({r['id']:r for r in A.load(f)}); S.update({e['id']:e for e in json.load(open(f[:-6]+'-in.json'))})
ev=collections.defaultdict(list)
for i in R: ev[i.rsplit('-',1)[0]].append(i)
for e in random.sample(sorted(ev),int(sys.argv[2])):
    f=next(x for x in FI if x.rsplit('-',1)[0]==e); print('\n##',e)
    for i in [f]+sorted(ev[e],key=lambda i:int(i.rsplit('-',1)[1])):
        r=FI.get(i) or R[i]; print(i,'(first run)' if i==f else S[i]['who']+' | '+S[i]['title']+': '+S[i]['text']); print('    ->',r['place'],[f'{p[0]}: {p[1]} {p[2]} {p[4]}'.strip() for p in r['people']],r['tone'],r['mood'],r['hour'],r['view'],sep=' | ')
