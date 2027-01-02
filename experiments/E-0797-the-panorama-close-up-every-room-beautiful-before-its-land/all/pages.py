"""pages.py: an artifact holds 256 MiB, so the lands stand on three pages with one menu: site/<n>/lands.json (its own lands with their seasons, the others with their page) and site/<n>/files.txt (what it is made of)"""
import json,os
R='/mnt/work/airaider/airaider-data/panorama-near/'; L=json.load(open(R+'lands.json')); U='https://claude.ai/artifact/'
P=[('N4T54xrCCGLWPCVNdeZipp',['taiga','forest','hills','mountains','plains']),(open(R+'page2.txt').read().strip() if os.path.exists(R+'page2.txt') else '',['jungle','savanna','waterside','wasteland']),(open(R+'page3.txt').read().strip() if os.path.exists(R+'page3.txt') else '',['riverlands','tundra','volcanic','desert','marsh'])]
at={l:u for u,ls in P for l in ls}; assert not set(L)-set(at)
for n,(u,ls) in enumerate(P,1):
    os.makedirs(R+f'site/{n}',exist_ok=True); own={l:L[l] for l in ls if l in L}
    json.dump({**own,**{l:{'name':v['name'],'page':U+at[l]+'#'+l} for l,v in L.items() if l not in own}},open(R+f'site/{n}/lands.json','w'))
    F=[R+f'pack/{l}-{s}.bin' for l in own for s in own[l]['seasons']]; open(R+f'site/{n}/files.txt','w').write('\n'.join(F)); print(n,sum(map(os.path.getsize,F+[R+'pack/fort.bin']))/2**20,'MiB',list(own))
