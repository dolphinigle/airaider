"""The Pasture is a barn now, half outdoors, on any floor and below ground (D-1103 points 4414, 4429, 4430, 4434): its news with the new names, and no meadow under its roof. Repeatable."""
import json
NAMES=[('Green Pasture','Warm Barn'),('Lush Pasture','Fine Barn'),('our new Ranch','our new Livestock Hall'),('into a Ranch','into a Livestock Hall'),('is a Ranch','is a Livestock Hall')]
HEAD={'PASTURE BUILT':'BARN BUILT','GREEN PASTURE BUILT':'WARM BARN BUILT','LUSH PASTURE BUILT':'FINE BARN BUILT','RANCH BUILT':'LIVESTOCK HALL BUILT'}; TO={'Green Pasture':'Warm Barn','Lush Pasture':'Fine Barn','Ranch':'Livestock Hall'}
WORDS=[('short cut across our new','short cut through our new'),('worked on the stone wall of','worked on the pen wall in'),('The grass in our new Fine Barn is so tall that','The hay in our new Fine Barn is piled so high that'),
('took the grand stable in our new Fine Barn for',"took the grand door of our new Fine Barn for"),('shut the stable every night','shut the door every night'),('She crossed the meadow on her stomach','She crossed the whole barn on her stomach'),
('A trader stopped his cart this morning to let them cross the road.','A trader stopped his cart at our gate this morning to let them go in first.'),('A merc picked flowers at our new Livestock Hall for a friend who was ill.','A merc carried flowers through our new Livestock Hall to a friend who was ill.')]
TITLE={'Lost in the Tall Grass':'A Sheep on His Legs','Lost in the Hay':'A Sheep on His Legs'}
def put_in(p='table/final/one.jsonl'):
    L=[json.loads(l) for l in open(p)]; n=0
    for e in L:
        if not (e['id'].startswith('n0293') or e['id']=='n0781'): continue
        e['head']=HEAD.get(e['head'],e['head']); 
        if 'to' in e: e['to']=TO.get(e['to'],e['to'])
        for c in e['cards']:
            for a,b in NAMES+WORDS: c['text']=c['text'].replace(a,b)
            c['title']=TITLE.get(c['title'],c['title']); n+=1; assert 'Ranch' not in c['text'] and 'Pasture' not in c['text'],c['text']
    open(p,'w').write(''.join(json.dumps(e,ensure_ascii=False)+'\n' for e in L)); print(n,'barn stories')

OUT={'e0675-4':[('and the whole {pasture} shines','and the meadow outside our {pasture} shines')],'e1210-1':[('across the {pasture}','through the {pasture}')],'e1540-3':[('walked onto our {pasture}','walked into our {pasture}')],
'e1754-4':[('ate most of the grass','ate most of the hay')],'e2483-4':[('The grass at our {pasture} was eaten short.','The meadow by our {pasture} was eaten bare.')],'e3095-1':[('noon on our {pasture}','noon outside our {pasture}')],'e3095-4':[('is out over our {pasture}','is out over the meadow by our {pasture}')],
'e3726-1':[('It rained on our {pasture} all day, and nobody remembered to cover the salt lick.','It rained into the open side of our {pasture} all day, and nobody remembered to cover the salt lick.')],'e3827-2':[('afternoon on the {pasture}','afternoon at the {pasture}')],'e3827-3':[('the animals on our','the animals at our')],
'e4081-1':[('Warm Rain on the {pasture}','Warm Rain at the {pasture}'),('falls on our {pasture}','falls outside our {pasture}')],'e4081-2':[('burns down on our {pasture}','burns down on the meadow by our {pasture}')],'e4081-3':[('Fireflies on the {pasture}','Fireflies at the {pasture}'),('float over our {pasture}','float over the meadow by our {pasture}')],'e4081-4':[('eat supper on the {pasture}','eat supper outside the {pasture}')],
'e4785-1':[('lay so low on our {pasture}','lay so low outside our {pasture}')],'e4785-3':[('came down on our {pasture}','came down outside our {pasture}')],'e4785-4':[('across our {pasture}','through our {pasture}')],'e5038-3':[('The dry grass on our {pasture} caught fire.','The dry meadow by our {pasture} caught fire.')],
'e6628-1':[('to graze on our {pasture}','to graze outside our {pasture}')],'e6628-4':[('is resting on our {pasture}','is resting in our {pasture}')],'e6720-4':[('have landed on our {pasture}','have landed outside our {pasture}')],'e7909-3':[('all the way round our {pasture}','all the way round the meadow by our {pasture}')]}
def four(p='table/final/four.jsonl'):
    import re
    L=[json.loads(l) for l in open(p)]; n=0; done=set()
    for e in L:
        for i,c in enumerate(e['cards'],1):
            if '{pasture}' not in c['title']+c['text']: continue
            k=f"{e['id']}-{c.get('v',i)}"; a=(c['title'],c['text'])
            for o,w in OUT.get(k,[]):
                if o in c['title'] or o in c['text']: done.add((k,o))
                elif w in c['title'] or w in c['text']: done.add((k,o))
                c['title']=c['title'].replace(o,w); c['text']=c['text'].replace(o,w)
            c['text']=re.sub(r'\bon (our|the) \{pasture\}',r'at \1 {pasture}',c['text']); n+=a!=(c['title'],c['text'])
        if '{pasture}' in e.get('general',''): e['general']=re.sub(r'\bon (our|the) \{pasture\}',r'at \1 {pasture}',e['general'])
    print(n,'event stories; not found:',[(k,o) for k,v in OUT.items() for o,_ in v if (k,o) not in done]); open(p,'w').write(''.join(json.dumps(e,ensure_ascii=False)+'\n' for e in L))

def outside(p='table/final/one.jsonl'):
    """Two stories whose pictures show the open meadow stay there, behind the barn (asked by folder 4, 2 January 2027)."""
    T={('n0293t3',4):('Lost in the Tall Grass','The grass behind our new Fine Barn is so tall that the herder lost her helper in it. He was lying close by, but did not dare to answer her, because a sheep was asleep on his legs.'),
       ('n0293t3b',4):('As Strong as a Horse','A merc said she was as strong as any horse in our new Fine Barn. The herder gave her a rope with his best horse on the other end. She crossed the meadow behind it on her stomach, but never let go.')}
    L=[json.loads(l) for l in open(p)]
    for e in L:
        for c in e['cards']:
            if (e['id'],c.get('v')) in T: c['title'],c['text']=T[e['id'],c['v']]
    open(p,'w').write(''.join(json.dumps(e,ensure_ascii=False)+'\n' for e in L))
def captives(p='table/final/four.jsonl'):
    """A captive comes only once the Prison stands (D-0428; docs/design/v6-modules/Finds.md, "Conditions of rows")."""
    L=[json.loads(l) for l in open(p)]; n=0
    for e in L:
        if e.get('slot')!='random' or not any(d.get('t')=='captive' for d in e.get('does',[])) or 'prison' in json.dumps(e.get('when') or []): continue
        e['when']=(e.get('when') or [])+[{'t':'building','is':'prison'}]; e['needs']='; '.join(x for x in (e.get('needs'),'our {prison} stands') if x and x!='none'); n+=1
    print(n,'captive events wait for the Prison'); open(p,'w').write(''.join(json.dumps(e,ensure_ascii=False)+'\n' for e in L))
def all_(): put_in(); outside(); four(); captives()
if __name__=='__main__': all_()
