"""One room done, its rows, what the artist gets and the result -> the page.   python3 room9.py <the frame's page folder> <out>   the smithy stands in the fort of round 3's rooms"""
import sys, os, json, glob, shutil; from PIL import Image; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; Q = glob.glob(H + '/../E-0674-*')[0]; sys.path[:0] = [H, Q, X]
import one_room as R1, words as T, cast as C, assets as A, focus as F, layout as Y, numpy as np
Z = 1536/3720; X0 = {'l': -420, 'r': 3100}; Y0 = -400-1028/Z/2
WHO = {'Kitchen': 'orc-man cooking work', 'Mage Tower': 'elf-woman lightning work', 'Smithy': 'westerner-woman smithing work', 'Gate': 'orc-man polearm idle', 'Brewery': 'southerner-woman roguery work', 'Torture Chamber': 'westerner-man intimidation work',
       'Library': 'easterner-man leadership idle', 'Shrine': 'elf-man faith work', 'Tavern': 'southerner-woman roguery-2 work-b', 'Farm': 'northerner-man nature work', 'Bathhouse': 'elf-man alchemy work', 'Warehouse': 'wolfkin-man crafting idle'}
WHO['Library'] = 'westerner-man lore work'
AT = {tuple(k.split('|')): v for k, v in json.load(open(H + '/raw/stand.json')).items()} if os.path.exists(H + '/raw/stand.json') else {}   # stand.py: where the worker stands, % across, and turned left
SHEET = {}; HALF = 'lr'
LOOKS = {'lay': ('Each room its own layout', '', '')}
SLOT = {}
for t in (1, 2, 3, 4):
    for b in Y.LAY[1]: SLOT[f'lay|{t}|{b}'] = Y.slots(1 if t < 3 else 4, b)
    r = R1.table()['Smithy', t]; SLOT[f'lay|{t}|Smithy'] = {'people': r['people'], 'deco': r['deco']}
def cells():
    for h in HALF:
        for i, b in enumerate(T.FORT[h]): yield h, b, (i % 2)+(2 if h == 'r' else 0), 1-i//2
def cut(s, t):
    R = {}
    for h, b, c, f in cells():
        p = f'{H}/raw/pics/{s}-t{t}-{h}.png'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB'); kx, ky = im.width/1536, im.height/1029; x, y = (c*1600+80-X0[h])*Z, (-f*784-720-Y0)*Z; n = f'r/{s}-t{t}-{b.split()[0].lower()}.webp'
        SHEET.setdefault(f'r/{s}-t{t}-{h}', []).append([n, round((x+5)*kx), round((y+6)*ky), round(585*kx), round(292.5*ky)]); R[f'{c},{f}'] = n   # 5 inside the wall on each side, 2:1; the page itself cuts it out of the painting
    return R
import html as HT
none = 'none'
LAB = [('space', 'Space'), ('big', 'What stands out, and where'), ('things', 'A few of its things'), ('walls', 'Walls'), ('mood', 'Mood'), ('people_at', 'People stand'), ('doors', 'Doors')]
def where(r):
    say = lambda x, d='': f"{x}% across" + {'near': ', near', 'mid': ', halfway back', 'far': ', farther back', '': ''}[d]; P = [p.split() for p in r['places'].split('; ')]; return '<br>'.join(f'{i+1}. {say(p[0], p[1])}, facing {"right" if p[2] == "r" else "left"}' for i, p in enumerate(P[:5])), say(P[5][1])+', facing '+('right' if P[5][2] == 'r' else 'left')
def rows():
    up = lambda x: HT.escape(x[0].upper()+x[1:]); ups = lambda v: '<br>'.join(up(x) for x in v.split('; ')); L = ['<tr><th></th>'+''.join(f'<th>Tier {t}<br>{TAB[t]["name"]}</th>' for t in TI)+'</tr>']
    for k, n in LAB: L.append(f'<tr><th>{n}</th>'+''.join(f'<td>{ups(TAB[t].get(k, none))}</td>' for t in TI)+'</tr>')
    for j, n in ((0, 'Five workers'), (1, 'Decoration')): L.append(f'<tr><th>{n}</th>'+''.join(f'<td>{where(TAB[t])[j]}</td>' for t in TI)+'</tr>')
    return '<div class="sc"><table>'+''.join(L)+'</table></div>'
def feed(out):
    R = []
    for t in TI:
        for s, q in ((f'raw/plan/solo-{SL}-t{t}', f'in-t{t}'), (f'raw/pics/solo-{SL}-t{t}', f'out-t{t}')): Image.open(f'{H}/{s}.png').convert('RGB').save(f'{out}/n/{q}.webp', quality=92, method=4)
        w = HT.escape(open(f'{H}/prompts/solo-{SL}-t{t}.txt').read().strip()); R.append(f'<article data-ft="{t}"><div class="two"><figure><img src="n/in-t{t}.webp" width="1774" height="887" alt="Tier {t}: plain grey with the people and the decoration as pale shapes"><figcaption>In: the one picture the artist gets. People and a bust as sizes and places only</figcaption></figure><figure><img src="n/out-t{t}.webp" width="1774" height="887" alt="Tier {t}: the room as the artist painted it"><figcaption>Out: as painted, the room and nothing else. Pink is cut away, so the land shows through</figcaption></figure></div><details><summary>The words the artist gets</summary><pre>{w}</pre></details></article>')
    return ''.join(R)
ROOM, AT, TI = 'Smithy', '0,0', (1, 2, 3, 4); SL = 'smithy'; TAB = {t: r for (b, t), r in R1.table().items() if b == ROOM}
def cutroom(t, out):   # the whole picture, its outdoors see-through (E-0651 open.py)
    import pathlib; sys.path.insert(0, glob.glob(H + '/../E-0651-*')[0]); import importlib.util as U; q = U.spec_from_file_location('opn', glob.glob(H + '/../E-0651-*/open.py')[0]); O = U.module_from_spec(q); q.loader.exec_module(O)
    D = pathlib.Path(H)/'raw'/'open'; (D/'pics/rooms').mkdir(parents=True, exist_ok=True); im = Image.open(f'{H}/raw/pics/solo-{SL}-t{t}.png').convert('RGB').resize((1774, 887), Image.LANCZOS); im.save(D/f'pics/rooms/t{t}-{SL}.png'); O.RAW = D; O.GLASSLESS = ('t1',); r, a, l = O.cut(f't{t}-{SL}'); r.save(out, quality=94, method=4); print('tier', t, f'see-through {a:.1%}, magenta left {l:.2%}')
if __name__ == '__main__':
    SRC, OUT = sys.argv[1:3]; [os.makedirs(f'{OUT}/{d}', exist_ok=True) for d in 'rkn']; h = open(SRC + '/index.html').read()
    i = h.index('const D=')+8; D, e = json.JSONDecoder().raw_decode(h[i:]); S = D['people']['sprites']; who = {}; PEOPLE = []
    def add(G, c): n = len(S); S.append({'c': c, 'f': [[q.width, q.height, round(ax, 1), y] for q, ax, y in G]}); PEOPLE.extend((f'p/{n}{"ab"[m]}.webp', q) for m, (q, _, _) in enumerate(G)); return n
    cast = C.cast()
    for b in T.FORT['l']+T.FORT['r']: L = C.five(b, cast); k, f = C.unit(WHO[b]); L.sort(key=lambda u: u[0] != k); who[b] = [add(*A.pair(*u)) for u in L]
    im = Image.open(H + '/raw/pics/deco.png').convert('RGBA'); a = np.array(im); a[..., 3] = np.clip((a[..., 3].astype(int)-12)*255//218, 0, 255); im = Image.fromarray(a); deco = []
    for v in range(8): q = im.crop((v % 4*384, v//4*512, v % 4*384+384, v//4*512+512)); q = q.crop(q.getbbox()); q.thumbnail((330, 400)); deco.append(add([(q, q.width/2, q.height)], q.height/185))
    w = max(q.width for _, q in PEOPLE)+4; t = max(q.height for _, q in PEOPLE)+4; g = Image.new('RGBA', (w*6, t*-(-len(PEOPLE)//6))); SHEET['people'] = []
    for m, (u, q) in enumerate(PEOPLE): g.paste(q, (m % 6*w, m//6*t)); SHEET['people'].append([u, m % 6*w, m//6*t, q.width, q.height])
    g.save(OUT + '/people.webp', quality=92, method=4); LOOK = [[s, v[0], v[2], {t: {**cut(s, 1 if t < 3 else 4), AT: f'r/{SL}-t{t}.webp'} for t in TI}] for s, v in LOOKS.items()]
    h = h[:i] + json.dumps(D, separators=(',', ':')) + h[i+e:]
    j = h.index('const SHEETS=')+13; SH, e = json.JSONDecoder().raw_decode(h[j:]); need = [n for n, q in SH.items() if n not in ('sheet-0', 'sheet-1', 'sheet-2') and not any(u[0].startswith(('k/t5-', 'k/t6-')) for u in q)]; h = h[:j] + json.dumps({**{n: SH[n] for n in need}, **SHEET}, separators=(',', ':')) + h[j+e:]; [shutil.copy(f'{SRC}/{n}.webp', OUT) for n in need]
    for f in os.listdir(SRC + '/k'):
        if f.startswith(('ground3', 'land.', 'crown-4', 't1-crown-4', 't2-crown-4', 't3-crown-4', 't4-crown-4', 'flag-', 'concept.', 'concept2', 'concept3', 'concept4')) and not f.endswith('w.webp'): shutil.copy(f'{SRC}/k/{f}', f'{OUT}/k/{f}')
    [cutroom(t, f'{OUT}/r/{SL}-t{t}.webp') for t in TI]; LOOK = [q + [[f't{t}-{x}' for t in (1, 4) for x in HALF if os.path.exists(f'{H}/raw/pics/{q[0]}-t{t}-{x}.png')]] for q in LOOK if any(q[3].values())]; Image.new('RGB', (144, 72), (185, 185, 185)).save(OUT + '/r/blank.webp')
    P = {f'{c},{f}': b for _, b, c, f in cells()}; N = {t: {k: T.room(b, t, k.endswith('-1'))[0] for k, b in P.items()} for t in TI}
    for q in LOOK:
        for t in (1, 4):
            for x in HALF:
                p = f'{H}/raw/pics/{q[0]}-t{t}-{x}.png'
                if os.path.exists(p): Image.open(p).convert('RGB').save(f'{OUT}/r/{q[0]}-t{t}-{x}.webp', quality=92, method=4)
    a, z = h.index('<main'), h.rindex('<script>', 0, h.index('const D=')); body = h[a:z]; d0 = body.index('<div class="bar" id="cmp">'); d1 = body.index('</section>', d0); old = body[d0:d1]
    body = open(H + '/page4.html').read().replace('<!--OLD-->', old).replace('<!--ROWS-->', rows()).replace('<!--FEED-->', feed(OUT)); h = h[:a] + body + h[z:]
    h = h.replace("use('bold');outline(SHAPES[0][1]);view('fort');", "use('bold');view('fort');").replace('<title>The fort, built from pieces</title>', '<title>One room, start to finish: the smithy</title>'); m = h.index('<meta name="claude:search"'); h = h[:m] + '<meta name="claude:search" content="One room of a fantasy fort, the smithy, at four tiers: its table rows, the picture and words the artist gets, and the finished room standing in the fort with its smiths and a decoration.">' + h[h.index('>', m)+1:]
    m = h.rindex('</script>'); h = h[:m] + open(H + '/page4.js').read().replace('/*LOOK*/', json.dumps(LOOK)).replace('/*WHO*/', json.dumps({k: who[b] for k, b in P.items()})).replace('/*NAMES*/', json.dumps(N)).replace('/*SLOT*/', json.dumps({f"{'|'.join(q.split('|')[:2])}|{k}": v for k, b in P.items() for q, v in SLOT.items() if q.endswith('|'+b)})).replace('/*DECO*/', json.dumps(deco)) + h[m:]
    open(OUT + '/index.html', 'w').write(h); print(len(LOOK), 'styles', sum(len(f) for _, _, f in os.walk(OUT)), 'files', sum(os.path.getsize(os.path.join(a, x)) for a, _, f in os.walk(OUT) for x in f)//2**20, 'MB', [k for k in who])
