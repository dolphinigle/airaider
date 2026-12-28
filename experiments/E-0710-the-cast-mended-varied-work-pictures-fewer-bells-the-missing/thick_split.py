"""The 74 old Thick women read one by one (Claude, 2026-12-29) and split: Thick = strong, active or fighting work, and those who show skin; Plump = cooks, growers, makers, gentle people. -> thick-split.json"""
import contextlib,io,json,glob,os
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
P='''catkin/cooking-5 catkin/crafting-1 easterner/cooking-2 easterner/faith-2 elf/melee-unorthodox-2 northerner/fae-4 orc/cooking-5 orc/doctor-1 orc/magic-unorthodox-2 orc/melee-unorthodox-3 orc/nature-3 orc/negotiation-4 orc/tailoring-1 southerner/cooking-3 southerner/crafting-3 westerner/alchemy-3 westerner/faith-1 westerner/spirit-nature-2
catkin/thrall-negotiation-5 dragonkin/thrall-smithing-1 easterner/thrall-tailoring-3 elf/thrall-doctor-1 northerner/thrall-crossbow-2 northerner/thrall-leadership-3 northerner/thrall-nature-4 orc/thrall-animal-handling-3 orc/thrall-cooking-5 orc/thrall-nature-2 orc/thrall-spirit-2 southerner/thrall-cooking-2 westerner/thrall-cooking-1'''.split()
P={p.replace('/','-woman/') for p in P}; I=[i for i in R if '-woman/' in i and R[i]['body']=='thick']; assert P<=set(I) and len(I)==74
S={i:'plump' if i in P else 'thick' for i in sorted(I)}; json.dump(S,open('thick-split.json','w'),indent=0)
sh=lambda i:any(os.path.exists(f'{d}/raw/pics/sheet-{nm(i)}.png') for d in (H,W7))
for b in('thick','plump'):
    for k in('merc','thrall'):
        L=[i for i in S if S[i]==b and ('/thrall-' in i)==(k=='thrall')]; print(b,k,len(L),'splash drawn',sum(bool(splash(i)) for i in L),'sheet drawn',sum(sh(i) for i in L)); print('   ',', '.join(R[i]['name'].replace(' thrall','') for i in L))
