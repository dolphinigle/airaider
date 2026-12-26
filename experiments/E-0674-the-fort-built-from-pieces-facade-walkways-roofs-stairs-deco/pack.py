"""Rooms and people into a few sheets, the page made to read them, all copied to a folder for the artifact.  python3 pack.py <out>"""
import sys, os, glob, json, shutil; from PIL import Image; from multiprocessing import Pool; import build as B
O, D = B.O, sys.argv[1]; shutil.rmtree(D, ignore_errors=True); os.makedirs(D + '/k')
def sheets(fs, w, h):
    S, x, y, row = [[]], 0, 0, 0
    for f in fs:
        i = Image.open(f'{O}/{f}'); a, b = i.size
        if x+a > w: x, y, row = 0, y+row+4, 0
        if y+b > h: S.append([]); x = y = row = 0
        S[-1].append([f, x, y, a, b]); x += a+4; row = max(row, b)
    return S
def save(j):
    n, s = j; im = Image.new('RGBA', (max(q[1]+q[3] for q in s), max(q[2]+q[4] for q in s)))
    for f, x, y, a, b in s: im.paste(Image.open(f'{O}/{f}').convert('RGBA'), (x, y))
    im.save(f'{D}/{n}.webp', quality=86, method=3)
if __name__ == '__main__':
    r = sorted(f'r/{os.path.basename(f)}' for f in glob.glob(O + '/r/*')); p = sorted(f'p/{os.path.basename(f)}' for f in glob.glob(O + '/p/*')); six = len(sys.argv) > 2; h = open(O + ('/index2.html' if six else '/index.html')).read(); w = []
    if six: import styles as T, build2 as B2; w = [f'w/{s}-{q}.webp' for s in T.ALL for q in T.ROOMS]; r = [f'r/{q}.webp' for q in T.ROOMS]; u = {str(q[0]) for L in B.J('people')['rooms'].values() for q in L if L in [B.J('people')['rooms'][z] for z in T.ROOMS]} | {str(v) for v in B.J('people')['walk']}; p = [f for f in p if f[2:-6] in u]
    k = sorted({f'k/{n}.webp' for n in json.load(open(B.H + '/raw/kit/kit.json')) if n not in ('ground', 'land', 'earth') and any(t in h for t in (f'"{n}"', n[:-1], n.split('-')[0]+'-')) and not n.startswith(('parts', 'roof', 'grass', 'deck-end', 'post-b', 'brace-b', 'crest', 'banners-1')) and os.path.exists(f'{O}/k/{n}.webp')}, key=lambda f: -Image.open(f'{O}/{f}').height); J = [(f's{i}', s) for i, s in enumerate(sheets(r, 3860, 2900) + sheets([f.replace('r/', 'o/') for f in r], 3860, 2900) + sheets(w, 3210, 3300) + sheets(p, 4000, 4000) + sheets(k, 4000, 4000))]
    with Pool(3) as q: q.map(save, J)
    k = "layout();setWalk();view('fort');"; assert h.count(k) == 1
    h = h.replace(k, 'const SHEETS=' + json.dumps({n: s for n, s in J}, separators=(',', ':')) + ";for(const n in SHEETS){for(const q of SHEETS[n])IM[q[0]]={complete:false};const S=new Image();S.onload=()=>{for(const [u,x,y,w,h] of SHEETS[n]){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(S,x,y,w,h,0,0,w,h);c.complete=true;c.naturalWidth=w;c.naturalHeight=h;IM[u]=c}};S.src=n+'.webp'}\n" + k)
    open(D + '/index.html', 'w').write(h)
    for n in ('ground', 'land', 'concept', 'plan-strips2', 'drawn-strips2') + (tuple(os.path.basename(f)[:-5] for f in glob.glob(O + '/k/side-*.webp')) if six else ()): shutil.copy(f'{O}/k/{n}.webp', D + '/k')
    print(len(J), 'sheets,', sum(len(f) for _, _, f in os.walk(D)), 'files,', sum(os.path.getsize(os.path.join(a, x)) for a, _, f in os.walk(D) for x in f)//2**20, 'MB')
