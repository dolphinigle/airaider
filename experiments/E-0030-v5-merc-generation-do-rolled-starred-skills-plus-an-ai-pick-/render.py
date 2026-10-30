# E-0030: render merc cards from deals + AI picks. python3 render.py
import json, sys
UNIV=['Farming','Construction','Woodcutting','Mining','Cooking','Crafting']
MIN={'Doctor':2,'Alchemy':2,'Research':2,'Leadership':2,'Lore':3,'Engineering':3}
deals=[json.loads(l) for l in open(sys.argv[1] if len(sys.argv)>1 else 'samples/deals.jsonl')]
picks={}
for l in open(sys.argv[2] if len(sys.argv)>2 else 'samples/picks.txt'):
    if l.strip(): i,j=l.split(' ',1); picks[int(i)]=json.loads(j)
st=lambda s: f'{s:g}★'
for m in deals:
    p=picks[m['id']]; sk={}
    # stars in the AI's order; a minimum-star skill below its minimum is raised to it (the minimum is a floor)
    order=list(p['skills']); sk={k:max(v,MIN.get(k,0)) for k,v in zip(order,sorted(m['stars'],reverse=True))}
    if m['wild']: sk[m['wild']['skill']]=m['wild']['star']
    print(f"== #{m['id']} merc {st(m['ms'])} == {p['who']}")
    print('   '+'  '.join(f'{k} {v}' for k,v in m['attrs'].items()))
    if m['combat']: print('   Combat: '+', '.join(f'{c} {st(s)}' for c,s in zip(p['combat'],m['combat']['stars'])))
    print('   Starred: '+', '.join(f'{k} {st(v)}'+(' (random)' if m['wild'] and k==m['wild']['skill'] else '') for k,v in sorted(sk.items(),key=lambda x:-x[1])))
    print('   1★: '+', '.join(u for u in UNIV if u not in sk))
