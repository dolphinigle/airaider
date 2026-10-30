# E-0030: render merc cards from deals + AI picks. python3 render.py
import json
UNIV=['Farming','Construction','Woodcutting','Mining','Cooking','Crafting']
MIN={'Doctor':2,'Alchemy':2,'Research':2,'Leadership':2,'Lore':3,'Engineering':3}
deals=[json.loads(l) for l in open('samples/deals.jsonl')]
picks={}
for l in open('samples/picks.txt'):
    if l.strip(): i,j=l.split(' ',1); picks[int(i)]=json.loads(j)
st=lambda s: f'{s:g}★'
for m in deals:
    p=picks[m['id']]; sk={}
    stars=list(m['stars']); order=list(p['skills'])
    for s in order:  # stars in pick order; a skill whose min isn't met takes the best star still free that meets it
        ok=[x for x in stars if x>=MIN.get(s,0)]
        if not ok:  # the AI's order wins; a pick whose minimum star can't be met is swapped for an unpicked dealt skill
            s=next(d for d in m['deal'] if d not in order and d not in sk and MIN.get(d,0)<=stars[0]); ok=stars; print(f'   (swapped in {s})')
        x=ok[0]; stars.remove(x); sk[s]=x
    if m['wild']: sk[m['wild']['skill']]=m['wild']['star']
    print(f"== #{m['id']} merc {st(m['ms'])} == {p['who']}")
    print('   '+'  '.join(f'{k} {v}' for k,v in m['attrs'].items()))
    if m['combat']: print('   Combat: '+', '.join(f'{c} {st(s)}' for c,s in zip(p['combat'],m['combat']['stars'])))
    print('   Starred: '+', '.join(f'{k} {st(v)}'+(' (random)' if m['wild'] and k==m['wild']['skill'] else '') for k,v in sorted(sk.items(),key=lambda x:-x[1])))
    print('   1★: '+', '.join(u for u in UNIV if u not in sk))
