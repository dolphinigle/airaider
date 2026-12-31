"""The pilot of 20 pictures (D-1103 point 3269).  python3 -B pilot.py splash | sheet     -> prompts/, raw/in, art-table.json; then ./draw.sh"""
import glob, importlib.util, json, os, random, sys, shutil
ME = os.path.dirname(os.path.abspath(__file__)); EX = os.path.dirname(ME); LIB = '/mnt/work/airaider/1/experiments'; W7 = glob.glob(EX + '/E-0707-*')[0]; J = lambda f: json.load(open(f)); C = sys.argv[1]
def load(n, f): s = importlib.util.spec_from_file_location(n, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
ROWS = {i: {**x, 'id': i} for f in glob.glob(ME + '/rows/*.json') + glob.glob(ME + '/*/rows/*.json') for i, x in J(f).items()}
import re
for i, x in ROWS.items():   # splash.py finds his animal in "adult <animal> face"
    if i.startswith('wolfkin-man/') and not re.search(r"adult ([\w ]*?)(?:'s)? (?:face|head)", x['face']): a = re.search(r'\b((?:[a-z]+ )?(?:wolf|husky|fox|dog|hound|jackal|coyote))\b', x['face']).group(1); x['face'] = f"adult {a.replace('broad ', '')} head, " + x['face']
NB = J(ME + '/body/final.json')['change']; ROWS.update({i: {**v['row'], 'id': i} for i, v in NB.items()})   # the new bodies, over every older round
SPL = J(ME + '/pilot-splash.json')
def line(i):
    t, r = i.split('/')
    if i in NB: x = {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in NB[i]['splash'].items()}; return {**x, 'id': i, 'res': x.get('res', ''), 'ears': x.get('ears', '')}
    for f in sorted(glob.glob(ME + '/*/splash/*.json'), reverse=True):   # z-*.json, the mended ones, first
        if i in J(f): x = {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in J(f)[i].items()}; return {**x, 'res': x.get('res', ''), 'ears': x.get('ears', '')}
    for f in glob.glob(f'{EX}/E-0620-*/{t}-*/batches/*.json') + (glob.glob(EX + '/E-0614-*/batches/*.json') + glob.glob(EX + '/E-0619-*/batches/*.json') if t == 'wolfkin-man' else []) + glob.glob(f'{W7}/splash/tables/{t}.json'):
        for x in J(f):
            if x['id'] == r: x = {k: v.replace('leather', 'hide') if isinstance(v, str) else v for k, v in x.items()}; return {**x, 'id': i, 'res': x.get('res', ''), 'ears': x.get('ears', '')}
def gate(new):
    f = ME + '/art-table.json'; g = J(f) if os.path.exists(f) else {'pilot': {'ids': [], 'point': 3269, 'words': 'demo them first, pilot 20'}}; g['pilot']['ids'] = sorted(set(g['pilot']['ids']) | set(new)); assert len(g['pilot']['ids']) <= 20; json.dump(g, open(f, 'w'), indent=1); print(g['pilot']['ids'])
if C == 'splash':
    S = load('sp7', W7 + '/splash.py'); S.H = ME; S.ROW = {i: ROWS[i] for i in SPL}; S.PICK = SPL; S.OUT = ME + '/raw/pilot-lines.json'; os.makedirs(ME + '/raw', exist_ok=True); json.dump([line(i) for i in SPL], open(S.OUT, 'w'), ensure_ascii=False); _m = S.glob
    def mod(t):
        old = sys.argv; k = 'thrall' if any(i.startswith(t + '/thrall-') for i in SPL) else 'merc'; sys.argv = ['write.py', t, k]; m = load('w_' + t.replace('-', '_') + k, glob.glob(LIB + '/E-0620-*/write.py')[0]); sys.argv = old; return m
    S.mod = mod; S.prompts(); gate([i.replace('/', '~') for i in SPL])
if C == 'all':   # every splash of redraw.json (and of mercs/): prompts/<table>~<id>.txt and the full art concept table
    import contextlib, io, traceback
    S = load('sp7', W7 + '/splash.py'); S.H = ME; os.makedirs(ME + '/raw/lines', exist_ok=True); ids = [i for i in (J(sys.argv[2]) if len(sys.argv) > 2 else J(ME + '/redraw.json')['sheet_waits_for_splash'])]; MODS = {}; bad = []
    def mod(t):
        k = (t, S.K)
        if k not in MODS: old = sys.argv; sys.argv = ['write.py', t, S.K]; MODS[k] = load('w_' + t.replace('-', '_') + S.K, glob.glob(LIB + '/E-0620-*/write.py')[0]); sys.argv = old
        return MODS[k]
    S.mod = mod
    for i in ids:
        S.K = 'thrall' if '/thrall-' in i else 'merc'; S.ROW = {i: ROWS[i]}; S.PICK = [i]; S.OUT = ME + '/raw/lines/one.json'; json.dump([line(i)], open(S.OUT, 'w'), ensure_ascii=False)
        try:
            with contextlib.redirect_stdout(io.StringIO()): S.prompts()
            f = f"{ME}/prompts/{i.replace('/', '~')}.txt"; p = re.sub(r'(a furry anthro) (?:striking|handsome|rugged|noble|broad) ', r'\1 ', open(f).read()); open(f, 'w').write(p)
            if 'antlers' in ROWS[i]['face']: f = f"{ME}/prompts/{i.replace('/', '~')}.txt"; p = open(f).read().replace('two matching horns', 'two matching antlers'); open(f, 'w').write(p)
        except BaseException as e: bad.append((i, repr(e)[:230]))
    print(len(ids) - len(bad), 'prompts'); [print('BAD', *b) for b in bad]
if C == 'sheet':
    sys.path.insert(0, ME); A_ = sys.argv; sys.argv = ['x']; from work_all import T, trade, R, A, drawn, P; import work_read as WR, table as TB; sys.argv = A_; os.chdir(ME)
    ART = {f"{os.path.basename(f)[:-5]}/{x['id']}": {'id': f"{os.path.basename(f)[:-5]}/{x['id']}", **x['art']} for f in glob.glob(EX + '/E-0646-*/table/*.json') for x in J(f)}; V6 = '/mnt/work/airaider-splash-v6/pics'; WL = WR.lines(); r = random.Random(3269)
    ART.update({k[1]: {**x, 'id': k[1]} for k, x in A.items() if k[0] == 'N'})
    PO = {x['id'] for f in glob.glob(ME + '/poses/*.json') for x in J(f)}; new = set(J(ME + '/redraw.json')['sheet_waits_for_splash']); key = {k[1]: k for k in A}
    if sys.argv[2] == 'six':
        I = []
        for t in ('punisher', 'overseer', 'priest', 'mage', 'gladiator', 'job'):
            L = sorted(i for i in WL if WR.tr(i) == t and i in PO and i not in new and key[i][0] == 'O' and not drawn(key[i]) and os.path.exists(f'{V6}/{i}.png') and i.split('/')[0] not in {j.split('/')[0] for j in I}); I.append(r.choice(L))
        json.dump(I, open(ME + '/pilot-six.json', 'w'), indent=1); src = {i: f'{V6}/{i}.png' for i in I}
    elif sys.argv[2] == 'list':   # any list of ids: the newest splash of each
        I = J(sys.argv[3]); src = {}
        for i in I: src[i] = next(p for p in (f"{ME}/raw/pics/{i.replace('/', '~')}.png", f'{V6}/{i}.webp', f'{V6}/{i}.png') if os.path.exists(p))
    else: I = ['easterner-man/ranged-unorthodox-3', 'dragonkin-man/two-handed-heavy-1', 'westerner-woman/alchemy-3', 'catkin-man/thrall-polearm-2']; src = {i: next(p for p in (f"{ME}/raw/pics/{i.replace('/', '~')}.png", f'{V6}/{i}.webp') if os.path.exists(p)) for i in I}
    os.makedirs(ME + '/raw/in/src', exist_ok=True); shutil.copy('/mnt/work/airaider-splash/pages/pose10/in/template.png', ME + '/raw/in/template.png'); T.S.PICS = [ME + '/raw/in/src']; T.S.HERE = ME + '/raw/cut'; T.get = lambda s: (ROWS.get(s, R[key[s]]), line(s))
    for i in I:
        n = i.replace('/', '~'); d = f'{ME}/raw/in/src/{i}.png'; os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(src[i], d); T.S.cut(i); shutil.copy(f"{ME}/raw/cut/raw/inputs/{i.replace('/', '--')}.png", f'{ME}/raw/in/{n}.png'); open(f'{ME}/prompts/sheet-{n}.txt', 'w').write(T.text(ART[i])); print(i, R[key[i]]['name'], WL.get(i, {}).get('where'), '|', ART[i]['a'], '/', ART[i]['b'])
    if sys.argv[2] != 'list': gate(['sheet-' + i.replace('/', '~') for i in I])
