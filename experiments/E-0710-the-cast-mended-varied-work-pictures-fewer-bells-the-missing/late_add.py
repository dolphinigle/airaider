"""The nine heavy men whose new picture had a fault, drawn right and ADDED as looks of their own (the designer: "just ADD instea dof replace"); the old ones stay. Texts: body/held-prompts, which never had the bulge line, with the words of body/late-fixes.md.
python3 -B late_add.py -> prompts/<table>~<new id>.txt, body/late-add.json {new id: the man it is made from}"""
import json,re
F={('northerner-man/weapon-and-shield-2',5):[],
('southerner-man/weapon-and-shield-3',5):[('two nervous warriors sheltering behind him','two nervous, big, bearded grown warriors, as tall as he is, sheltering behind him')],
('dragonkin-man/thrall-nature-5',6):[('a sleeping fellow thrall on the other','a sleeping bearded grown thrall, as big as he is, on the other'),('a mounted guard riding behind','a guard walking behind')],
('catkin-man/thrall-animal-handling-2',6):[('a tiny newborn goat','a small full-grown horned goat')],
('easterner-man/animal-handling-1',6):[('brushing a sleepy small grown pig in his lap','brushing a big, sleepy, full-grown pig whose head rests in his lap')],
('southerner-man/thrall-spirit-4',6):[('knee-high ox spirit','glowing full-grown ox spirit with long horns')],
('northerner-man/throwing-4',5):[('in a town market street behind overturned wooden stalls','in a market lane of low timber houses behind overturned wooden stalls')],
('westerner-man/thrall-melee-1',6):[('painted in flaking crimson and bare steel quarters','plain bare steel with one broad flaking crimson band slanting across the chest')],
('dragonkin-man/thrall-doctor-2',6):[('in a whitewashed cellar infirmary with straw beds for the thralls','in a bare whitewashed cellar with straw beds for the sick thralls')]}
M={}
for (i,n),fix in F.items():
    k=i.replace('/','~'); new=re.sub(r'\d+$',str(n),i); t=open(f'body/held-prompts/redo-{k}.txt').read()
    for a,b in fix:
        print(('ok  ' if t.count(a)==1 else 'MISS'),i,'|',a); t=t.replace(a,b)
    open(f"prompts/{new.replace('/','~')}.txt",'w').write(t); M[new]=i
json.dump(M,open('body/late-add.json','w'),indent=0)
