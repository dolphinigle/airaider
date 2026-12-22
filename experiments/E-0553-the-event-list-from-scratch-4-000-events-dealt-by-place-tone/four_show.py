import json,sys
P={p['n']:p for p in map(json.loads,open('table/p100/four-plan.jsonl'))}; f=sys.argv[3] if len(sys.argv)>3 else 'raw'; C=[json.loads(l) for l in open(f'table/p100/four-{f}.jsonl')]
for n in range(int(sys.argv[1]),int(sys.argv[2])+1):
    p=P[n]; print(f"\n{n}. {p['star']}★ {p['side']} | {p['general']} | {p['effect']}")
    for c in C:
        if c['n']==n: print(f"  {c['v']} {c['title']}: {c['text']}")
