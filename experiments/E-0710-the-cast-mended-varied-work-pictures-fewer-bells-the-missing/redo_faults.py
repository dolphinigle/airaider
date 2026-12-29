"""The faults of the redraw's first look, each scene said so the fault cannot come back: python3 -B redo_faults.py"""
import json,os
F={'southerner-man/two-handed-heavy-2':('while small goats climb over his armour','while two full-grown long-horned goats rub their heads on his armour'),
'wolfkin-man/thrall-magic-5':('sheltering huddled ragged thralls from the hail','sheltering three big, bearded, grown men in rags from the hail'),
'dragonkin-man/unarmed-3':('a big knocked-out bully','a big bearded bully who sleeps face down in the straw, unhurt'),
'westerner-man/weapon-and-shield-2':('two frightened villagers','two frightened old villagers, a white-bearded man and a grey-haired woman'),
'northerner-man/melee-natural-or-beast-4':('on a steep cobbled street in a hill town','on a steep cobbled street between low timber houses, pine woods behind'),
'northerner-man/weapon-and-shield-3':('at the door of a plaster pottery workshop','at the door of a plaster pottery workshop, only a wall of stacked pots beside it'),
'westerner-man/faith-3':('by a mossy stone hermitage deep in a bare winter forest','by a small mossy round stone hut with a turf roof, deep in a bare winter forest'),
'northerner-man/thrall-alchemy-1':('chained men scrubbing behind','chained grown men scrubbing behind, a tall log palisade closing the yard'),
'northerner-man/nature-4':('in a cabbage field with a wattle fence','in a cabbage field with a wattle fence, dark forest all along the horizon'),
'catkin-man/artistry-3':('in a hayloft with swallows in the rafters','in a closed hayloft with swallows in the rafters, golden light falling through the boards'),
'westerner-man/athletics-2':("a bird's nest safe on his head","a bird's nest with one grown brown thrush in it safe on his head"),
'westerner-man/thrall-cooking-1':('to reaching hands','to the hands of tall, bearded, grown prisoners'),
'northerner-man/animal-handling-1':('He sits with a small grown sheep in the crook of his huge arm, feeding it milk','He sits with his huge arm round a big, full-grown, curly-horned sheep that eats oats from his hand'),
'westerner-man/thrall-fae-2':('two small pale-blue fairy lights.','two small pale-blue fairy lights. His collar is a plain smooth band with nothing on it.')}
nm=lambda i:i.replace('/','~')
if __name__=='__main__':
    L=json.load(open('raw/redo-look.json')); 
    for i,(a,b) in F.items():
        f=f'prompts/redo-{nm(i)}.txt'; t=open(f).read(); a1=next((x for x in(a,a[:1].upper()+a[1:],a.replace('at ','At ',1),a.replace('on ','On ',1)) if x in t),None); assert a1,i
        t=t.replace(a1,b if a1==a else b[:1].upper()+b[1:]); t=t.replace('a stoneware milk bottle','a wooden bowl of oats'); open(f,'w').write(t)
        p=f'raw/pics/redo-{nm(i)}.png'; os.path.exists(p) and os.rename(p,f'raw/old-body/redo1-{nm(i)}.png'); L.pop(i,None)
    json.dump(L,open('raw/redo-look.json','w'),indent=0,ensure_ascii=False); json.dump(list(F),open('raw/redo-faults.json','w')); print(len(F))
