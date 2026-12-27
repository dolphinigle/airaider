"""Round 7's page for the artifact: the small pieces in sheets, the wide roofs and the ground as files of their own.  python3 pack4.py <out>"""
import sys, os, json, shutil; from PIL import Image; from multiprocessing import Pool; import build as B, styles as T, pack as K
O, D = B.O, sys.argv[1]
def grp(f): n = f[2:-5]; t = n[:2] if n[0] == 't' and n[1].isdigit() and n[2:3] == '-' else 't0'; return t+('w' if n[-1] == 'w' else '')   # each tier, each season on sheets of its own
def solo(n): im = Image.open(f'{O}/k/{n}.webp'); im.save(f'{D}/k/{n}.webp', quality=86, method=3)
if __name__ == '__main__':
    h = open(O + '/index3.html').read(); P = B.J('people'); u = {str(q[0]) for z in [*T.ROOMS, *B.J('tall')['grid'].values()] for q in P['rooms'][z]} | {str(v) for v in P['walk']}; p = [f'p/{f}' for f in sorted(os.listdir(O + '/p')) if f[:-6] in u]
    old = [n for n in B.J('kit') if n.startswith(('post-a', 'post-deep', 'brace-a', 'brace-deep', 'deck-a', 'deck-b', 'rail', 'stair', 'wrap', 'lamp', 'kind', 'decor'))]; new = [n for n in B.J('kit3') if not n.startswith(('r-', 'rim-1', 'rim-2', 'side-', 'finial', 'stub'))]; size = lambda n: Image.open(f'{O}/k/{n}.webp').size
    one = [n for n in new if size(n)[0] > 1500 and n.split('-', n[0] == 't')[-1].startswith(('crown', 'slope', 'vale'))]; k = sorted((f'k/{n}.webp' for n in old+new if n not in one), key=lambda f: -Image.open(f'{O}/{f}').height)
    J = [(f'sheet-{i}', s) for i, s in enumerate(K.sheets([f'w/bold-{q}.webp' for q in T.ROOMS], 3210, 3300) + K.sheets(p, 4000, 4000) + [q for g in sorted({grp(f) for f in k}) for q in K.sheets([f for f in k if grp(f) == g], 4000, 4000)] + K.sheets(sorted((f'n/{f}' for f in os.listdir(O + '/n') if f[0] == 's' and f[1].isdigit()), key=lambda f: -Image.open(f'{O}/{f}').height) if os.path.isdir(O + '/n') else [], 4000, 4000))]
    with Pool(2) as q: q.map(K.save, J); q.map(solo, one)
    a = "use('bold');outline(SHAPES[0][1]);view('fort');"; assert h.count(a) == 1
    LOAD = "const AT={},ASKED={};for(const n in SHEETS)for(const q of SHEETS[n])AT[q[0]]=n;LAZY=u=>{const n=AT[u];if(!n)return false;if(!ASKED[n]){ASKED[n]=1;for(const q of SHEETS[n])IM[q[0]]={complete:false};const S=new Image();S.onload=()=>{for(const [u,x,y,w,h] of SHEETS[n]){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(S,x,y,w,h,0,0,w,h);c.complete=true;c.naturalWidth=w;c.naturalHeight=h;IM[u]=c}dirty=true};S.src=n+'.webp'}return true};\n"   # a sheet comes only when a piece on it is first drawn: six tiers at once would lag the PC
    h = h.replace(a, 'const SHEETS=' + json.dumps({n: s for n, s in J}, separators=(',', ':')) + ';' + LOAD + a)
    open(D + '/index.html', 'w').write(h)
    for n in ('ground3', 'land', 'landw', 'concept', 'concept2', 'concept3', 'concept4', 'concept5', 'concept6', 'flag-flying', 'flag-hanging', 'flag-pole', 'plan-strips2', 'drawn-strips2'): shutil.copy(f'{O}/k/{n}.webp', D + '/k')
    shutil.copytree(O + '/t', D + '/t', dirs_exist_ok=True)
    if os.path.isdir(O + '/n'): shutil.copytree(O + '/n', D + '/n', dirs_exist_ok=True, ignore=lambda d, fs: [f for f in fs if f[0] == 's' and f[1].isdigit()])   # the new rooms (E-0691 infort.py)
    os.makedirs(D + '/w', exist_ok=True); [shutil.copy(f'{O}/w/{s}-{q}.webp', D + '/w') for s in ('rich', 'film', 'gouache', 'chunky', 'woodcut') for q in T.ROOMS]; [shutil.copy(f'{O}/w/sprite-{q}.webp', D + '/w') for q in ('smithy', 'cookhouse', 'mage-s-study')]   # round 26: the rooms in every style
    shutil.copytree(O + '/art', D + '/art', dirs_exist_ok=True)
    print(len(J), 'sheets,', sum(len(f) for _, _, f in os.walk(D)), 'files,', sum(os.path.getsize(os.path.join(a, x)) for a, _, f in os.walk(D) for x in f)//2**20, 'MB')
