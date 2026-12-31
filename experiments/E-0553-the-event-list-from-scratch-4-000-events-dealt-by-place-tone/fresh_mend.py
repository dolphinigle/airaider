"""Another idea for the stories of the six new events that were told already: RUN=1 python3 fresh_mend.py e4329-2=what ..."""
import json, sys, gentle as g, guide
A=dict(x.split('=',1) for x in sys.argv[1:]); L=g.rd('table/cruel/fresh.jsonl'); out=''
for x in L:
    k=[c for c in x['cards'] if f"{x['id']}-{c['v']}" in A]
    if k: out+=f"\nEVENT {x['id']} | need: {x['needs']} | outcome: {x['effect']} | 1★\n"+''.join(f"  {'WRITE '+x['id']+'-'+str(c['v'])+' (told already elsewhere: '+A[x['id']+'-'+str(c['v'])]+'; quite another moment) | the old one: ' if c in k else '  stays: '}{c['title']}: {c['text']}\n" for c in x['cards'])
R={x['id']:x for x in g.lines(g.ask(g.WHO+guide.text(),g.Q+'\nCasts: -1 both men, -2 both women, -3 {A} a man and {B} a woman, -4 {A} a woman and {B} a man. Be fresh: no thunder, tooth, shared hot drink, watered plant, favourite dish from home, or buried treasure.\n'+out,'medium')[0]) if x.get('id') in A}; assert set(R)==set(A)
for x in L:
    for c in x['cards']:
        r=R.get(f"{x['id']}-{c['v']}")
        if r: c.update(g.pick(r)); c.pop('id'); print(x['id'],c['v'],c['title'],':',c['text'],c['sprites'])
open('table/cruel/fresh.jsonl','w').writelines(json.dumps(x,ensure_ascii=False)+'\n' for x in L)
