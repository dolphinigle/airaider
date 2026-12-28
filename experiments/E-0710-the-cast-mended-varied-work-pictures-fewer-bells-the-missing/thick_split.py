"""The 74 old Thick women read one by one (Claude, 2026-12-29) and split: leaning to Thick for strong and fighting work and Plump for cooks, makers and gentle people, but mixed on purpose (the designer: "do vary a bit too, but yea lean towards that"). The two samples the designer called Thick (Orc fire-burst leaper, European ore-sledge hauler) are Thick too, as drawn. -> thick-split.json"""
import contextlib,io,json,glob,os
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
P='''catkin/crafting-1 catkin/intimidation-5 easterner/cooking-2 northerner/fae-4 northerner/mining-1 orc/cooking-5 orc/doctor-1 orc/magic-unorthodox-2 orc/melee-unorthodox-3 orc/negotiation-4 orc/ranged-unorthodox-2 orc/tailoring-1 orc/weapon-and-shield-4 southerner/alchemy-5 southerner/crafting-3 southerner/spirit-nature-4 westerner/faith-1 westerner/intimidation-2 westerner/spirit-nature-2 wolfkin/crossbow-1
catkin/thrall-negotiation-5 catkin/thrall-weapon-and-shield-1 dragonkin/thrall-smithing-1 easterner/thrall-tailoring-3 northerner/thrall-crossbow-2 northerner/thrall-leadership-3 orc/thrall-animal-handling-3 orc/thrall-blood-2 orc/thrall-cooking-5 orc/thrall-spirit-2 westerner/thrall-athletics-3 westerner/thrall-cooking-1 wolfkin/thrall-alchemy-1'''.split()
P={p.replace('/','-woman/') for p in P}; I=[i for i in R if '-woman/' in i and R[i]['body']=='thick']; assert P<=set(I) and len(I)==74
S={i:'plump' if i in P else 'thick' for i in sorted(I)}; S|={i:'thick' for i in('orc-woman/fire-3','westerner-woman/mining-1')}; json.dump(S,open('thick-split.json','w'),indent=0)
sh=lambda i:any(os.path.exists(f'{d}/raw/pics/sheet-{nm(i)}.png') for d in (H,W7))
for b in('thick','plump'):
    for k in('merc','thrall'):
        L=[i for i in S if S[i]==b and ('/thrall-' in i)==(k=='thrall')]; print(b,k,len(L),'splash drawn',sum(bool(splash(i)) for i in L),'sheet drawn',sum(sh(i) for i in L)); print('   ',', '.join(R[i]['name'].replace(' thrall','') for i in L))
