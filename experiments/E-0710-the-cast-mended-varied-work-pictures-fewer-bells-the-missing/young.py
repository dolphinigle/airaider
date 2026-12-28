"""Young animals and mounts in undrawn pictures: into the first mending round of the poses. -> poses-read/1-young.json"""
from work_all import *
YG = re.compile(r'\b(cub|cubs|kittens?|pupp(?:y|ies)|piglets?|lambs?|(?:newborn |bull |cow |ox )?cal(?:f|ves)(?= )|ducklings?|chicks?|hatchlings?|fledgl\w+|foals?|baby|babies)\b|\bon horseback\b|\b(?:rides|riding|astride) (?:on )?(?:his|her|a|an|the) (?:[\w-]+ ){0,2}(?:horse|pony|goat|ram|boar|wolf|bear|ox|mule|donkey|camel|lizard|dragon|cat|dog|pig|stag|tortoise|spirit)', re.I)
P8 = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate']; q = []; oth = []; ident = []
for k in A:
    if drawn(k): continue
    for f in P8 + ['windup', 'attack', 'who', 'carry']:
        m = YG.search(A[k].get(f) or '')
        if m: (q if f in P8 else oth).append(dict(id=k[1], pose=f, why=f'"{m.group(0)}": no young animal and nobody riding; a grown animal or another idea'))
for k in R:
    for f in ('name', 'twist', 'work', 'kit', 'keepsake', 'before'):
        m = YG.search(str(R[k].get(f) or ''))
        if m: ident.append((k[1], f, m.group(0), str(R[k][f])[:160], 'splash drawn' if drawn(k) else ''))
os.makedirs(ME + '/poses-read', exist_ok=True); json.dump(q, open(ME + '/poses-read/1-young.json', 'w'), indent=0, ensure_ascii=False)
print(len(q), 'pictures', len(oth), 'in other lines', oth[:10], '\nin the rows', len(ident)); [print(*x) for x in ident]
