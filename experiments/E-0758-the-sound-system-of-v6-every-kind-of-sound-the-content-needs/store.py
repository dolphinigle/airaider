"""The finished recordings into the game's store, and the check that every listed name has one.
   raw/ears/venv/bin/python store.py put    copies raw/cut into assets/v6/sound/<pool>/ and writes sounds.json there: name -> files, plays, loop, seconds, made of, licence
   python3 store.py check                   every name of list.json and of the attack's layers has its files, and every file has a licence"""
import json, pathlib, shutil, sys
H = pathlib.Path(__file__).resolve().parent; ROOT = H.parents[1]; O = H / 'raw/cut'; S = (ROOT.parent / 'assets/v6/sound').resolve(); L = json.loads((H / 'list.json').read_text())
POOLS = {'effect': L['effects'], 'ambience': L['ambience']}; flat = lambda k: [n for v in L[k].values() for n in v]
def wanted(): return [f'{p}/{k}' for p in ('cry', 'fall') for k in __import__('recipes').CRIES] + [f"{p}/{x['name']}" for p, v in POOLS.items() for x in v] + [f'{p}/{n}' for p, k in (('start', 'attack starts'), ('blow', 'attack lands'), ('along', 'materials'), ('struck', 'materials')) for n in flat(k)] + [f'air/{n}' for n in ('whistle', 'whirr', 'tumble', 'flutter', 'fizz', 'rush')] + [f'element/{e} {n}' for e in ('fire', 'frost', 'lightning', 'dark', 'spirit') for n in ('cast', 'hold', 'linger', 'quick', 'piercing', 'big', 'snapping', 'long')] + [f'element/plain magic {n}' for n in ('cast', 'hold', 'quick', 'big', 'long')] + ['element/bleeding linger', 'element/poison hit', 'element/poison linger']
def licence(path):
    p = path.lower()
    if 'kenney' in p: return 'CC0 1.0 (Kenney)'
    if 'bigsoundbank' in p or '/bsb/' in p: return 'BigSoundBank (Joseph Sardin), free and royalty free'
    if 'vsco2' in p: return 'CC0 1.0 (VSCO 2 Community Edition)'
    if 'sonniss' in p: return 'Sonniss GDC Game Audio licence'
    if '/nps/' in p: return 'Public domain (US National Park Service, Yellowstone and Denali sound libraries)'
    if '/by-hand/' in p: return 'CC0 1.0 (Freesound or BigSoundBank, see README)'
    if '/oga-' in p: return 'OpenGameArt, see SOURCES.json'
    return ''
def put():
    import ears; P = {p.name: p for p in ears.files()}; G = json.loads((ROOT / 'v6/apps/game/sound/SOURCES.json').read_text()); GS = json.loads((ROOT / 'v6/apps/game/sound/sounds.json').read_text()); J = json.loads((O / 'cuts.json').read_text()); PL = {f"{p}/{x['name']}": x['plays'] for p, v in POOLS.items() for x in v}; GF = {}
    SG = 'Sonniss GDC Game Audio licence'
    for f in P:                                              # the place beds were cut from Sonniss recordings (E-0405 amb_picks.py); the shots of a later number share the note of their sound
        if '.place.' in f or f == 'wx_sandstorm_2.ogg': GF[f] = ('Sonniss, cut in E-0405 (amb_picks.py): ' + f, SG)
    for k, v in GS.items():
        a, b = G.get(k, {}).get('source') or [], G.get(k, {}).get('licence') or []
        for i, f in enumerate(v['files']): GF[f] = (a[min(i, len(a) - 1)] if a else f, b[min(i, len(b) - 1)] if b else '')
    for f in P:
        k = f.removeprefix('v6-').rsplit('-', 1)[0]
        if f not in GF and k in G and G[k]['licence']: GF[f] = (G[k]['source'][0], G[k]['licence'][0])
    GF = {f: x for f, x in GF.items() if x[1]}; T = {}; lost = set(); S.mkdir(parents=True, exist_ok=True)
    for k, v in sorted(J.items()):
        if not v: continue
        M = {}
        for d in v:
            f = S / d['f']; f.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(O / d['f'], f)
            for n in d['src']:
                p = str(P.get(n, n)); s, l = GF[n] if n in GF else (p.split('/raw/')[-1].removeprefix('lib/sound/'), licence(p)); M[s] = l; l or lost.add(n)
        T[k] = {'files': [d['f'] for d in v]} | ({'plays': PL[k]} if k in PL else {}) | {'loop': bool(v[0].get('loop')), 'seconds': [round(d['long'], 2) for d in v], 'sounds like': v[0]['say'], 'made of': M or {'made with code (synth.py)': 'ours'}}
    (S / 'sounds.json').write_text(json.dumps(T, indent=1, ensure_ascii=False) + '\n'); keep = {f for x in T.values() for f in x['files']}
    old = [f for f in S.rglob('*.ogg') if str(f.relative_to(S)) not in keep]; [f.unlink() for f in old]; print(len(T), 'sounds,', len(keep), 'files,', round(sum((S / f).stat().st_size for f in keep) / 1e6, 1), 'MB; old files out:', len(old), '; no licence known:', sorted(lost)[:20])
def check():
    T = json.loads((S / 'sounds.json').read_text()); W = wanted(); no = [k for k in W if k not in T]; gone = [f for x in T.values() for f in x['files'] if not (S / f).is_file()]; bare = [k for k, x in T.items() if not all(x['made of'].values())]
    print(f'{len(W)} names wanted, {len(W) - len(no)} have a recording'); print('without:', no); print('file missing:', gone); print('no licence:', bare); sys.exit(bool(no or gone or bare))
if __name__ == '__main__': put() if sys.argv[1:] == ['put'] else check()
