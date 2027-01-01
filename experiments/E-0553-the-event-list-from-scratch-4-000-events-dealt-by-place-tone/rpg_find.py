import re,sys; from rpg_gaps import E,txt,cards
X=[(e,txt(e)) for e in E]
for p in sys.argv[1:]:
    H=[e for e,t in X if re.search(p,t,re.I)];print('##',p,len(H))
    for e in H[:2]:
        c=next((c for c in cards(e) if re.search(p,(c.get('title') or '')+'. '+c['text'],re.I)),cards(e)[0]);print('  ',e['id'],e.get('star'),c.get('title'),'|',c['text'][:130])
