"""Toned and muscular women by the picture, and the whole mix old to new: python3 -B bulk_count.py"""
import contextlib,io,re,collections,os,json
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
V=json.load(open('mature.json')); M={i for i in V if V[i]>=2 or look(i)=='MATURE' and V[i]>0}
t=lambda i:(re.findall(r'TONED|MUSCULAR|NEITHER|COVERED',open(f'{H}/raw/bulk/{nm(i)}.txt').read()) or ['?'])[-1] if os.path.exists(f'{H}/raw/bulk/{nm(i)}.txt') else '-'
W=[i for i in R if '-woman/' in i]; new={}
for i in W:
    b=R[i]['body']; v=t(i); new[i]='mature' if i in M else 'muscular' if v=='MUSCULAR' else 'toned' if b=='athletic' else b
json.dump({i:n for i,n in sorted(new.items()) if n!=R[i]['body']},open('women-bodies.json','w'),indent=0)
for k in('merc','thrall'):
    w=[i for i in W if ('/thrall-' in i)==(k=='thrall')]; print('\n##',k,len(w))
    for b in('athletic','curvy','slender','voluptuous','thick'): print(' ',b,dict(collections.Counter(t(i) for i in w if R[i]['body']==b and i not in M and t(i)!='-')))
    a=collections.Counter(R[i]['body'] for i in w); n=collections.Counter(new[i] for i in w); print({b:f'{a[b]} {100*a[b]/len(w):.1f}% -> {n[b]} {100*n[b]/len(w):.1f}%' for b in('curvy','slender','voluptuous','toned','muscular','athletic','mature','thick')})
    m=[i for i in w if new[i]=='muscular']; print(' muscular by race',dict(collections.Counter(i.split('-')[0] for i in m)),'| toned',dict(collections.Counter(i.split('-')[0] for i in w if new[i]=='toned'))); print(' ',[R[i]['name'] for i in m][:14])
