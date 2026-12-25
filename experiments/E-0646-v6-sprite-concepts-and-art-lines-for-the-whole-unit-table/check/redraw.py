"""Redraws of the picture check (faults.json, all but the bare private parts; the designer, 2026-12-25).  python3 -B check/redraw.py setup | splashes K | sheets K | late K | state
Everything lands in /mnt/work/airaider-splash/pages/redraw1 (splash/ and sheet/); nothing in the finished sets is touched here.
Prompts are the pictures' own, word for word; the men of E-0627 are drawn without its added line (NOLINE) and stay apart for the designer."""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(HERE); X = os.path.dirname(E); R = '/mnt/work/airaider-splash/pages/redraw1'; V6 = '/mnt/work/airaider-splash-v6'; P10 = '/mnt/work/airaider-splash/pages/pose10'
F = [x for x in json.load(open(HERE + '/faults.json')) if x['type'] != 'bare private parts']; SP = [x['id'] for x in F if x['kind'] == 'splash']; SH = [x['id'] for x in F if x['kind'] == 'sheet']
LATE = [i for i in SH if i in SP]   # their sheet is drawn from the new splash
LINE = re.compile(r' whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape')
q8 = lambda s: s.replace('/', '--', 1)
def setup():
    for d in ('splash/logs', 'splash/prompts', 'splash/pics', 'splash/keyed', 'sheet/out', 'sheet/prompts', 'sheet/logs'): os.makedirs(f'{R}/{d}', exist_ok=True)
    no = []
    for i in SP:
        t = open(f'{V6}/prompts/{i}.txt').read(); u = LINE.sub('', t); assert 'genital' not in u and 'crotch' not in u, i
        if u != t: no.append(i)
        os.makedirs(os.path.dirname(f'{R}/splash/prompts/{i}'), exist_ok=True); open(f'{R}/splash/prompts/{i}.txt', 'w').write(u)
    json.dump(no, open(R + '/noline.json', 'w'), indent=1); print(len(SP), 'splashes,', len(no), 'without the line:', no, '|', len(SH), 'sheets, late:', LATE)
def splashes(k):
    f = glob.glob(X + '/E-0626-*/run.py')[0]; s = open(f).read(); a = "D='/mnt/work/airaider-splash'"; assert s.count(a) == 1
    sys.argv = [f, str(k)]; exec(compile(s.replace(a, f"D='{R}/splash'"), f, 'exec'), {'__file__': f, '__name__': '__main__'})
def sheets(k, ids):
    os.environ['SET'] = 'redraw1/sheet'; os.chdir(E); sys.path.insert(0, E); import sheets as H, bulk as B
    if ids is LATE: H.S.PICS[:] = [R + '/splash/pics']
    H.prompts([(s, next(x['art'] for x in H.T.J(f"{E}/table/{s.split('/')[0]}.json") if x['id'] == s.split('/')[1])) for s in ids])
    for s in ids:
        a, b = open(f'{P10}/prompts/{q8(s)}.txt').read(), open(f'{R}/sheet/prompts/{q8(s)}.txt').read()
        if a != b: print('prompt differs from the first drawing, the first is used:', s); open(f'{R}/sheet/prompts/{q8(s)}.txt', 'w').write(a)
    B.draw(k)
def state():
    print('splashes', sum(os.path.exists(f'{R}/splash/pics/{i}.png') for i in SP), 'of', len(SP), '| sheets', sum(os.path.exists(f'{R}/sheet/out/{q8(i)}.png') for i in SH), 'of', len(SH))
if __name__ == '__main__':
    c = sys.argv[1]; k = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    {'setup': setup, 'splashes': lambda: splashes(k), 'sheets': lambda: sheets(k, [i for i in SH if i not in LATE]), 'late': lambda: sheets(k, LATE), 'state': state}[c]()
