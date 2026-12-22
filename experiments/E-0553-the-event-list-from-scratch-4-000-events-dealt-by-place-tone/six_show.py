"""prints cards compactly: python3 six_show.py FROM TO [cards|raw|final] [new]: 'raw' leaves out the flagged and the agreed ones"""
import json,sys,re
a,b=int(sys.argv[1]),int(sys.argv[2]); f=sys.argv[3]
P={p['n']:p for p in map(json.loads,open('table/p100/six-plan.jsonl'))}; bad=set()
if f=='raw': bad={(int(m[1]),int(m[2])) for m in re.finditer(r'^   (\d+) (\d) ',open('raw/six-check.log').read(),re.M)}
C=[json.loads(l) for l in open(f'table/p100/six-{f}.jsonl')]; n=0
for c in C:
    if not a<=c['n']<=b or c.get('keep') and f=='raw' or (c['n'],c['v']) in bad: continue
    p=P[c['n']]
    if c['n']!=n: n=c['n']; print(f"\n{n} {p['star']}*{p['side'][0]} [{p['needs']}] => {p['effect']}")
    print(f" {c['v']} {c['title']}: {c['text']}"+(' {'+' '.join(f'{k}:{v}' for k,v in c['sprites'].items())+'}'))
