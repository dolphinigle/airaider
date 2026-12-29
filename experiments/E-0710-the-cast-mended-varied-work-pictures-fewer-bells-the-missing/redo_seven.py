"""Seven men whose lines are only in their old prompt: the old text with the final body words: python3 -B redo_seven.py"""
import os,re
from redo_fix import CLOTHES
ME=os.path.dirname(os.path.abspath(__file__)); V='/mnt/work/airaider/airaider-splash-v6/prompts/'
B=[('a heavy musclegut build: big muscles with a big round belly, heavy shoulders, thick forearms','a heavy musclegut build: big muscles with a round belly, heavy shoulders, thick forearms'),('a huge bear build: a broad barrel chest, thick arms, a heavy soft middle','a huge, burly build, the bear archetype: a broad barrel chest, massive thick arms, thighs like tree trunks, a wide, firm, solid middle')]
C=[('over chest and round belly','over the chest'),('over his chest and round belly','over his chest'),('baring chest and round belly','baring the chest'),('leather','hide'),('a muddy palisaded slave yard, chained captives clapping in a ring','a muddy palisaded yard, grown thralls clapping in a ring')]
for i in 'catkin-man/thrall-smithing-2 catkin-man/thrall-crafting-4 catkin-man/dual-wield-4 easterner-man/thrall-melee-natural-or-beast-2 catkin-man/survival-2 northerner-man/thrall-melee-natural-or-beast-1 westerner-man/thrall-artistry-4'.split():
    t=CLOTHES.sub('',open(V+i+'.txt').read()); assert sum(t.count(a) for a,_ in B)==1,i
    for a,b in B+C: t=t.replace(a,b)
    assert not re.search('genital|crotch|slave',t),i; open(f"{ME}/prompts/redo-{i.replace('/','~')}.txt",'w').write(t)
