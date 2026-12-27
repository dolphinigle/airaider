"""The painted halves -> the page: rooms cut out and put behind the finished frame, one worker each.   python3 room6.py <the frame's page folder> <out>"""
import sys, os, json, glob, shutil; from PIL import Image; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; Q = glob.glob(H + '/../E-0674-*')[0]; sys.path[:0] = [H, Q, X]
import words as T, cast as C, assets as A
Z = 1536/3720; X0 = {'l': -420, 'r': 3100}; Y0 = -400-1028/Z/2
WHO = {'Kitchen': 'orc-man cooking work', 'Mage Tower': 'elf-woman lightning work', 'Smithy': 'westerner-woman smithing work', 'Gate': 'orc-man polearm idle', 'Brewery': 'southerner-woman roguery work', 'Torture Chamber': 'westerner-man intimidation work',
       'Library': 'easterner-man leadership idle', 'Shrine': 'elf-man faith work', 'Tavern': 'southerner-woman roguery-2 work-b', 'Farm': 'northerner-man nature work', 'Bathhouse': 'elf-man alchemy work', 'Warehouse': 'wolfkin-man crafting idle'}
WHO['Library'] = 'westerner-man lore work'
AT = {tuple(k.split('|')): v for k, v in json.load(open(H + '/raw/stand.json')).items()} if os.path.exists(H + '/raw/stand.json') else {}   # stand.py: where the worker stands, % across, and turned left
SHEET = {}
def cells():
    for h in 'lr':
        for i, b in enumerate(T.FORT[h]): yield h, b, (i % 2)+(2 if h == 'r' else 0), 1-i//2
def cut(s, t):
    R = {}
    for h, b, c, f in cells():
        p = f'{H}/raw/pics/{s}-t{t}-{h}.png'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB'); kx, ky = im.width/1536, im.height/1029; x, y = (c*1600+80-X0[h])*Z, (-f*784-720-Y0)*Z; n = f'r/{s}-t{t}-{b.split()[0].lower()}.webp'
        SHEET.setdefault(f'r/{s}-t{t}-{h}', []).append([n, round((x+5)*kx), round((y+6)*ky), round(585*kx), round(292.5*ky)]); R[f'{c},{f}'] = n   # 5 inside the wall on each side, 2:1; the page itself cuts it out of the painting
    return R
if __name__ == '__main__':
    SRC, OUT = sys.argv[1:3]; [os.makedirs(f'{OUT}/{d}', exist_ok=True) for d in 'rpk']; h = open(SRC + '/index.html').read()
    i = h.index('const D=')+8; D, e = json.JSONDecoder().raw_decode(h[i:]); S = D['people']['sprites']; who = {}; PEOPLE = []
    for b, w in WHO.items():
        k, f = C.unit(w); F, c = A.pair(k, f); n = len(S); S.append({'c': c, 'f': [[q.width, q.height, round(ax, 1), y] for q, ax, y in F]}); who[b] = n; PEOPLE.extend((f'p/{n}{"ab"[m]}.webp', q) for m, (q, _, _) in enumerate(F))
    w = max(q.width for _, q in PEOPLE)+4; t = max(q.height for _, q in PEOPLE)+4; g = Image.new('RGBA', (w*6, t*-(-len(PEOPLE)//6))); SHEET['people'] = []
    for m, (u, q) in enumerate(PEOPLE): g.paste(q, (m % 6*w, m//6*t)); SHEET['people'].append([u, m % 6*w, m//6*t, q.width, q.height])
    g.save(OUT + '/people.webp', quality=92, method=4); LOOK = [[s, v[0], v[2], {t: cut(s, t) for t in (1, 4)}] for s, v in T.STYLES.items()]
    h = h[:i] + json.dumps(D, separators=(',', ':')) + h[i+e:]
    j = h.index('const SHEETS=')+13; SH, e = json.JSONDecoder().raw_decode(h[j:]); need = [n for n, q in SH.items() if n not in ('sheet-0', 'sheet-1', 'sheet-2') and not any(u[0].startswith(('k/t2-', 'k/t3-', 'k/t5-', 'k/t6-')) for u in q)]; h = h[:j] + json.dumps({**{n: SH[n] for n in need}, **SHEET}, separators=(',', ':')) + h[j+e:]; [shutil.copy(f'{SRC}/{n}.webp', OUT) for n in need]
    for f in os.listdir(SRC + '/k'):
        if f.startswith(('ground3', 'land.', 'crown-4', 't1-crown-4', 't4-crown-4', 'flag-', 'concept.', 'concept4')) and not f.endswith('w.webp'): shutil.copy(f'{SRC}/k/{f}', f'{OUT}/k/{f}')
    LOOK = [q + [[f't{t}-{x}' for t in (1, 4) for x in 'lr' if os.path.exists(f'{H}/raw/pics/{q[0]}-t{t}-{x}.png')]] for q in LOOK if any(q[3].values())]; Image.new('RGB', (144, 72), (185, 185, 185)).save(OUT + '/r/blank.webp')
    P = {f'{c},{f}': b for _, b, c, f in cells()}; N = {t: {k: T.room(b, t, k.endswith('-1'))[0] for k, b in P.items()} for t in (1, 4)}
    for q in LOOK:
        for t in (1, 4):
            for x in 'lr':
                p = f'{H}/raw/pics/{q[0]}-t{t}-{x}.png'
                if os.path.exists(p): Image.open(p).convert('RGB').save(f'{OUT}/r/{q[0]}-t{t}-{x}.webp', quality=92, method=4)
    a, z = h.index('<main'), h.rindex('<script>', 0, h.index('const D=')); body = h[a:z]; d0 = body.index('<div class="bar" id="cmp">'); d1 = body.index('</section>', d0); old = body[d0:d1]
    body = open(H + '/page.html').read().replace('<!--OLD-->', old); h = h[:a] + body + h[z:]
    h = h.replace("use('bold');outline(SHAPES[0][1]);view('fort');", "use('bold');view('fort');").replace('<title>The fort, built from pieces</title>', '<title>Room styles in the fort</title>'); m = h.index('<meta name="claude:search"'); h = h[:m] + '<meta name="claude:search" content="A fantasy fort in cross-section whose twelve rooms are painted in several art styles. Switch the style, the tier and one worker a room, zoom from the whole fort to one room, and see the paintings as the artist made them.">' + h[h.index('>', m)+1:]
    m = h.rindex('</script>'); h = h[:m] + open(H + '/page.js').read().replace('/*LOOK*/', json.dumps(LOOK)).replace('/*WHO*/', json.dumps({k: who[b] for k, b in P.items()})).replace('/*NAMES*/', json.dumps(N)).replace('/*AT*/', json.dumps({f'{s}|{t}|{k}': v for (s, t, b), v in AT.items() for k, q in P.items() if q == b})) + h[m:]
    open(OUT + '/index.html', 'w').write(h); print(len(LOOK), 'styles', sum(len(f) for _, _, f in os.walk(OUT)), 'files', sum(os.path.getsize(os.path.join(a, x)) for a, _, f in os.walk(OUT) for x in f)//2**20, 'MB', [k for k in who])
