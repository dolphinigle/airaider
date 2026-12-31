"""After the drawing.  python3 finish.py cut [sheet ...] | look | points [id ...] | export
cut: sheets.json -> raw/all/<id>.webp.  look: Haiku holds each against its words -> look.json.  points: Haiku reads the places of the parts in game.txt -> points-all.json.
export: assets v6/decorations/<id>.webp + decorations.json"""
import json, os, re, shutil, subprocess, sys, epic, table as A, points as Q; from concurrent.futures import ThreadPoolExecutor as T; from PIL import Image
SH=json.load(open('sheets.json')); R={r['id']:r for r in A.rows()}; R['star-globe']={'id':'star-globe','paint':'A globe of dark blue glass on a golden stand','parts':[('glass ball',False,'')],'motion':None}; O='raw/all/'; os.makedirs(O,exist_ok=True); base=lambda i:i.split('~')[0]
LEG={A.slug(v[2]):k for k,v in epic.L.items()}|{'star-globe':'globe'}
def jl(p): return json.load(open(p)) if os.path.exists(p) else {}
def cut(only=None):
    def one(n):
        r=subprocess.run(['python3','cut9.py',n],capture_output=True,text=True); return n,r.returncode,(r.stdout.split('\n')[0] if not r.returncode else r.stderr.strip().split('\n')[-1])
    with T(3) as p:
        for n,c,s in p.map(one,[n for n in only or SH if os.path.exists(f'raw/pics/{n}.png')]):
            print(s if not c else f'BAD {n}: {s}')
            if not c:
                for i,k in enumerate(SH[n]): shutil.copy(f'raw/page/img/{n}-{i+1}.webp',f'{O}{k}.webp')
    if only: return
    for i,k in enumerate(A.DAY): shutil.copy(f'raw/page/img/day1-{i+1}.webp',f'{O}{k}.webp')
    for i,k in LEG.items():
        if k!='globe': shutil.copy(f'raw/page7/img/t-{k}.webp',f'{O}{i}.webp')
def look():
    J=jl('look.json')
    def one(f):
        w=R[base(f)]['paint'] if base(f) in R else 'A globe of dark blue glass on a carved golden stand, golden stars shining inside it.'
        im=Image.open(f'{O}{f}.webp').convert('RGBA'); b=Image.new('RGBA',(im.width+40,im.height+40),'#8c8c8c'); b.alpha_composite(im,(20,20)); p=f'{Q.S}lk-{f}.png'; b.convert('RGB').resize((b.width*2,b.height*2),Image.LANCZOS).save(p)
        return f,Q.read_haiku([p],f'The painter was asked for: "{w}" Is the drawing right? First word: OK (it shows that thing, whole and well drawn; small differences are fine), WRONG (an important part is missing, broken, cut off, or it is another thing) or WRITING (it has letters, numbers, a clock face, a portrait). Then at most 20 words why.','You check game drawings.')
    with T(8) as p:
        for f,a in p.map(one,[f for n in SH for f in SH[n] if os.path.exists(f'{O}{f}.webp') and f not in J]): J[f]=a.strip()
    json.dump(J,open('look.json','w'),indent=0); print(len(J)); print('\n'.join(f'{f}: {a}' for f,a in J.items() if not re.match(r'\W*OK',a)))
def parts(r):
    L=[(a,m) for a,m,_ in r['parts']]
    if r['motion']:
        k,n=r['motion'].split(' ',1); m=n.endswith('*'); n=n.rstrip('*')
        if n not in [a for a,_ in L] and not n.startswith('whole'): L.append((n,m))
    return L
def points(only):
    J=jl('points-all.json'); ids=only or [i for i in R if i not in J and os.path.exists(f'{O}{i}.webp')]
    def one(i):
        ask='; '.join(f'every {a} (a box each, name "{a}")' if m else f'the {a} (1 box, name "{a}")' for a,m in parts(R[i])); f='all-'+i; shutil.copy(f'{O}{i}.webp',f'raw/page/img/glow-{f}.webp'); need={a for a,_ in parts(R[i])}; best=[]
        for _ in range(3):
            t=Q.read_haiku([Q.grid(f)],f'A drawing of "{R[i]["paint"]}" with a grid over it. The numbers along the top (0 to 100, left to right) and along the left side (0 to 100, top to bottom) are percent of the drawing. Give the place of: {ask}. Read the numbers carefully from the grid lines. Answer with JSON only: [{{"name":"..","x":centre x,"y":centre y,"w":width,"h":height}}], all in percent, the names exactly as given.','You read places on a grid exactly.')
            try: L=[q for q in json.loads(re.search(r'\[.*\]',t,re.S)[0]) if q['w']>0 and q['h']>0]
            except Exception: continue
            for q in L: q['name']=q['name'].strip(); q['name']=next((n for n in need if n.lower()==q['name'].lower()),None) or next((n for n in need if n.lower() in q['name'].lower() or q['name'].lower() in n.lower()),q['name'])
            if len({q['name'] for q in L}&need)>=len({q['name'] for q in best}&need): best=L
            if need<={q['name'] for q in L}: break
        os.remove(f'raw/page/img/glow-{f}.webp'); return i,best,need-{q['name'] for q in best}
    with T(8) as p:
        for i,L,miss in p.map(one,ids):
            J[i]=L; json.dump(J,open('points-all.json','w'),indent=0)
            if miss: print('no place for',i,miss)
    json.dump(J,open('points-all.json','w'),indent=0); print(len(J),'read')
if __name__=='__main__': {'cut':lambda:cut(sys.argv[2:]),'look':look}.get(sys.argv[1],lambda:points(sys.argv[2:]))()
