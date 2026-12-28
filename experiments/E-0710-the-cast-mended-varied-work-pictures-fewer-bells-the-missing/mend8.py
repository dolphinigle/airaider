"""The reader's finds and mine in picks/rows, by hand."""
import json,glob
M={'southerner-woman/negotiation-4':{'clothes':"a magenta silk sari with a broad gold border, wrapped close at the hips and draped over one shoulder, a fitted gold brocade blouse with short sleeves and a narrow bare waist, spotless white silk gloves to the elbow, a round gold-rimmed loupe set over one eye on a fine chain, a slim gold belt and gold-embroidered slippers",'clothingSubtype':'silk sari'},
'dragonkin-man/negotiation-1':{'clothes+':('only the masked face, wings and tail show','only the masked face, horns and tail show')},
'catkin-man/crafting-3':{'kit':"a round iron-bound mallet, a steel point chisel, and a small marble nobleman's head, half out of its rough block, that fits under one arm"},
'easterner-man/crafting-1':{'kit':'a broad flat chisel, a heavy wooden mallet, a polishing stone, and a melon-sized sleeping marble bear half out of its block'},
'orc-woman/crafting-3':{'kit':"a square iron stone hammer, a toothed claw chisel, and a small marble head of an old orc woman emerging from its block"},
'easterner-woman/unarmed-4':{'name':'Korean drunken master'}}
n=0
for f in glob.glob('picks/rows/*.json'):
    q=json.load(open(f))
    for i in set(q)&set(M):
        for k,v in M[i].items():
            if k.endswith('+'): assert v[0] in q[i][k[:-1]]; q[i][k[:-1]]=q[i][k[:-1]].replace(*v)
            else: assert k in q[i],k; q[i][k]=v
        n+=1
    json.dump(q,open(f,'w'),indent=0,ensure_ascii=False)
print(n)
