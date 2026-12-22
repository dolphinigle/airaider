"""prints finished cards of a table compactly for my read: python3 run_show.py f01 FROM TO"""
import json,sys
t,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); D='table/run/'
if t[0]=='f':
    P={p['n']:p for p in map(json.loads,open(f'{D}{t}-events.jsonl'))}; n=0
    for c in map(json.loads,open(f'{D}{t}-cards.jsonl')):
        if not a<=c['n']<=b: continue
        p=P[c['n']]
        if c['n']!=n: n=c['n']; print(f"\n{n} {p['star']}*{p['side'][0]} [{p['needs']}] => {p['effect']} | {p['general']}")
        print(f" {c['v']} {c['title']}: {c['text']}"+' {'+' '.join(f'{k}:{v}' for k,v in c['sprites'].items())+'}'+(' !! '+'; '.join(c['left']) if c['left'] else ''))
else:
    for c in map(json.loads,open(f'{D}{t}.jsonl')):
        if a<=c['n']<=b: print(f"{c['n']} {c['star']}* [{c['row'][:34]} | {c['needs']}] {c['title']}: {c['text']} => {c['effect']} {c['sprites']}"+(' !! '+'; '.join(c['left']) if c['left'] else ''))
