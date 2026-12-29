"""The tab "16 people": every picture of E-0738 demo16.py's people with its columns and Haiku's marks -> i/p-*.webp, people16.json. python3 -B people16_data.py"""
import sys, glob, json, os, re
X = glob.glob('/mnt/work/airaider/4/experiments/E-0738-*')[0]; OUT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, X); os.chdir(X)
from demo16 import *; from pairs import pair, torso_x; from weapons_data import flying; from sounds import sounds, HOWTO
V6 = '/mnt/work/airaider/4/v6/apps/game/sound/'; SJ = json.load(open(V6 + 'sounds.json')); WJ = json.load(open(V6 + 'work.json')); UJ = json.load(open(V6 + 'units.json')); USED = {'body-bone'}
def weapon(u, w):
    return (UJ['looks'].get(u.replace('--', '/', 1)) or {}).get('weapon') or w
CALM = ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate']; r = lambda p: [round(float(v), 1) for v in p]; O = []
def style(u, how, what, shape):
    if how in ('swing', 'slam'): return 'heavy' if how == 'slam' or 'heavy' in u or 'jarg' in u else 'sword'
    if how == 'shoot': return {'bullet': 'gun', 'bolt': 'crossbow'}.get(what, 'bow')
    return {'thrust': 'spear', 'lash': 'whip', 'push': 'shield', 'strike': 'fist', 'claw': 'claw', 'bite': 'claw', 'throw': 'throw', 'cast': 'ball', 'breathe': 'breath', 'creature': 'creature'}.get(how, 'sword')
for u in list(GAME) + CAST:
    fr = load(u)[0]; D = json.loads(json.dumps(build(u, '-d', fr), default=float)); fs = D['frames']; P = pair(u, fr, fs, '-d'); T = fields(u); a = fs['attack']; k = re.sub(r'\W+', '-', u)
    def one(n):
        f = fs[n]; im = fr[n]['im']; im.save(f'{OUT}/i/p-{k}-{n}.webp', quality=82); W, H = im.size; low = float(np.where((np.asarray(im)[..., 3] > 40).any(1))[0].max()); c = T['cells'].get(n) or {}
        return {'size': [W, H], 'low': low, 'ground': r(f['points']['ground']), 'points': {a: r(b) for a, b in f['points'].items()}, 'eyes': [r(e[:2]) for e in f['eyes'] if len(e) > 1] if f.get('eyes') else [], 'shut': [r(e) for e in f.get('shut') or []],
            'fx': [{**e, 'at': r(e['at']), 'w': round(e['w']), 'h': round(e['h'])} for e in f['effects'] if -.1 * W < e['at'][0] < 1.1 * W and -.3 * H < e['at'][1] < 1.1 * H], 'contact': {'at': r(f['contact']['at']), 'flies': f['contact']['flies']} if f['contact'] and f['contact']['at'] else None, 'stream': {'what': f['stream']['what'], 'path': [r(p) for p in f['stream']['path']]} if f['stream'] and len(f['stream']['path']) == 3 else None,
            'air': [{'what': b['what'], 'box': r(b['box'])} for b in f['air']], 'others': [{'what': b['what'], 'box': r(b['box'])} for b in f['others']], 'loose': [[r(l['root']), r(l['end'])] for l in f['loose'] if l.get('root') and l.get('end')],
            'items': [{'slot': i['slot'], 'shape': i['shape'], 'ok': i['ok'], **{q: r(i[q]) for q in ('grip', 'base') if i.get(q)}, **({'end': r(i[F.END[i['shape']]])} if i.get(F.END[i['shape']]) else {})} for i in f['items']],
            'table': {q: c.get(q) for q in ('holds', 'struck', 'flies up', 'effects', 'pours', 'others', 'in the air') if c.get(q)}}
    how = a['attack'] or T['attack']; L = [{'at': r(l['at']), 'what': l['what']} for l in a['leaves']]; ch = (a['points'].get('chest') or a['points']['ground'])[0]; back = L and L[0]['at'][0] < ch
    if how in ('throw', 'shoot', 'cast', 'breathe') and not L and T.get('flies'): L = [{'at': r(next((i['emit'] for i in a['items'] if i.get('emit')), a['points'].get('mouth' if how == 'breathe' else 'handR') or a['points'].get('handL') or a['points']['chest'])), 'what': T['flies']}]      # the table fills what Haiku left out
    if how == 'throw' or back:
        box = [[(b['box'][0] + b['box'][2]) / 2, (b['box'][1] + b['box'][3]) / 2] for b in a['air'] if b['box'][0] > ch]; fly = flying(fr['attack']['im'], ch); L = [{'at': r(p), 'what': L[0]['what'] if L else 'ball'} for p in (fly if len(fly) >= len(box) else box)] or L
    Z = sounds(u); a0, b0 = u.split('--', 1); word = {**Z['cells']}; w0 = WJ.get(a0, {}).get(b0); word.update({n: w0 for n in ('work', 'work-b')} if w0 else {n: Z['cells']['work-b'] for n in ('work',)}); wp = weapon(u, Z['weapon']); EL = {'Physical': 'physical', 'Fire': 'fire', 'Frost': 'frost', 'Lightning': 'storm', 'Dark': 'dark', 'Spirit': 'spirit'}
    USED.update('work-' + w for n, w in word.items() if n != 'attack' and 'work-' + w in SJ); USED.update(['cast-' + e for e in EL.values()] + ['land-spell-' + e for e in EL.values()] if wp in ('spell', 'song') else ['swing-' + wp, 'land-' + wp])
    st = style(u, how, L[0]['what'] if L else '', ''); ty = 'Frost' if 'frost' in u else 'Spirit' if 'spirit' in u else 'Physical'
    row = PEOPLE[u.replace('--', '/', 1)]; O.append({'k': k, 'name': row['name'], 'game': u in GAME, 'style': st, 'type': ty, 'calm': [n for n in CALM if n in fs], 'f': {n: one(n) for n in CALM + ['work', 'work-b', 'windup', 'attack'] if n in fs}, 'work': P['work']['shift'], 'shift': P['windup']['shift'], 'how': how, 'weapon': wp, 'sound': {n: [w, HOWTO(w)] for n, w in word.items() if n != 'attack'}, 'leaves': L, 'arc': next((v for q, v in D['arcs'].items() if q.startswith('work-b')), None), 'told': {'attack': T['attack'], 'flies': T.get('flies'), 'things': [[t['name'], t['shape'], t.get('working end')] for t in T['things']]}})
    print(f"{u:42} {how}/{T['attack']} -> {st} {ty} leaves {[l['what'] for l in L]} | fx", {n: [e['kind'] for e in O[-1]['f'][n]['fx']] for n in O[-1]['f'] if O[-1]['f'][n]['fx']}, '| contact', {n: f['contact']['flies'] for n, f in O[-1]['f'].items() if f['contact']}, '| pours', {n: f['stream']['what'] for n, f in O[-1]['f'].items() if f['stream']}, '| missing', D['missing'])
import base64; json.dump({k: {'v': sum(SJ[k]['volume']) / 2, 'p': SJ[k]['pitch'], 'f': [base64.b64encode(open(V6 + 'audio/' + f, 'rb').read()).decode() for f in SJ[k]['files'][:3]]} for k in sorted(USED) if k in SJ}, open(OUT + '/sounds16.json', 'w'), separators=(',', ':')); print('no sound file for', sorted(k for k in USED if k not in SJ), 'kb', os.path.getsize(OUT + '/sounds16.json') // 1000)
json.dump(O, open(OUT + '/people16.json', 'w'), separators=(',', ':'), ensure_ascii=False)
