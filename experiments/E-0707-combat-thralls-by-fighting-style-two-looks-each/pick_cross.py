"""from the last cross reads: which one of each pair is written again (never both, never a pilot picture) -> splash/reads/more-TABLE.json"""
import collections,glob,json
import all as A
D={f'{t}/{x["id"]}':x for t in A.TABLES for x in A.load(t)}; go={}
for g in ('man','woman'):
    f=sorted(glob.glob(f'{A.RD}/cross-{g}-[0-9].json'))[-1]; C=[c for v in json.load(open(f)).values() for c in v]
    for c in C:
        i=c['id']; L=[j for j in c['like'] if j in D and j!=i and j.split('/')[0]!=i.split('/')[0]]
        for j in L:
            if i in go or j in go: continue
            a,b=(i,j) if i not in A.PIL else (j,i)
            if a in A.PIL: continue
            go[a]=f'Too like a picture of another race ("{D[b]["pose"]}"): {c["why"]}. Make another picture, one that only this person would have.'
        # one that is like several stays named even when a partner already goes
        if i not in go and i not in A.PIL and any(j not in go for j in L): go[i]=f'Too like pictures of other races: {c["why"]}. Make another picture, one that only this person would have.'
N=collections.defaultdict(dict)
for i,w in go.items(): t,k=i.split('/'); N[t][k]=w
for t,v in N.items(): A.put(v,f'{A.RD}/more-{t}.json')
print(len(go),{t:len(v) for t,v in N.items()})
