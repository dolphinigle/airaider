import contextlib,io,json,os,glob,collections
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
F=json.load(open('body/final.json'))['change']; C=json.load(open('body/chubby-look.json')); W7=glob.glob('../E-0707-*')[0]; W7m='/mnt/work/airaider/1/experiments/'+os.path.basename(W7)
sheet=lambda i:os.path.exists(f"/mnt/work/airaider-splash/pages/pose10/out/{i.replace('/','--')}.png") or os.path.exists(f"raw/pics/sheet-{i.replace('/','~')}.png") or os.path.exists(f"{W7}/raw/pics/sheet-{i.replace('/','~')}.png") or os.path.exists(f"{W7m}/raw/pics/sheet-{i.replace('/','~')}.png")
keep={i for i,(m,b) in C.items() if m<=2 and b>=3}; T=collections.defaultdict(lambda:[0,0,0,0,0]); rows=[]
for i,x in F.items():
    k='thrall' if '/thrall-' in i else 'merc'; t=T[('w' if '-woman/' in i else 'm'),x['before'],x['body']]; t[0 if k=='merc' else 1]+=1
    sp,sh=bool(splash(i)),bool(sheet(i)); kp=i in keep
    t[2]+=sp and not kp; t[3]+=sh and not kp; t[4]+=kp; rows.append([i,x['before'],x['body'],k,sp and not kp,sh and not kp,kp])
for a,b in sorted(T.items()): print(a,b)
print('splashes',sum(t[2] for t in T.values()),'sheets',sum(t[3] for t in T.values()),'keep',len(keep)); json.dump(rows,open('body/net.json','w'))
print('changed clothing etc notes',[(i,x['note']) for i,x in F.items() if x['note']][:30])
