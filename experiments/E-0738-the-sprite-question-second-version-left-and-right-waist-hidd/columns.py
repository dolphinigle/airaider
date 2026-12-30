"""The pose table's columns (rules: docs/design/sprite-columns.md; the words the AI gets: columns.md). columns(u) -> raw/columns/<u>.json, from the pose texts alone. Offline Opus fills them, medium effort: opus.py (D-1103 points 3925, 3927: Haiku is for vision only); columns() only reads what is there and stops when somebody has none. Code checks every word against its list.
told(u, g): the lines the sprite question is given for the pictures g.
  SLOTS=6 python3 -B columns.py [names]    all of the cast, resumable; raw/STOP-columns ends it; log raw/columns.log
  python3 -B columns.py export             raw/columns -> columns/<race-gender>.json"""
import os, json, re, sys, time, glob, threading
from fxlib import *; import question as Q
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/raw/' + os.environ.get('COLUMNS', 'columns'); os.makedirs(OUT, exist_ok=True)
CELLS = ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work', 'work-b', 'windup', 'attack']
SHAPES = {'blade': 'sword, dagger, saw, scythe', 'haft': 'axe, hammer, club, pick, broom, shovel, crook, a staff that is swung', 'point': 'spear, rapier, needle, quill, a bar that stabs', 'flexible': 'whip, chain, flail, rope', 'launcher': 'bow, crossbow, gun, sling', 'focus': 'staff, wand, orb, book or symbol used for magic', 'shield': '', 'thrown': 'bomb, throwing knife, star', 'vessel': 'bottle, jug, pot, cup, ladle, lantern, horn, flute', 'flat': 'book, tray, basket, board, cloth and anything that fits no other', 'unarmed': 'fist, foot, open casting hand', 'natural': 'claws, jaws, horns, a breath from the mouth', 'companion': 'an animal or spirit fighting beside the person'}
_A = json.load(open(HERE + '/../../docs/design/particles.json'))['attacks']; ATTACKS, FLYERS, PATHS = ({r['name']: r['hint'] for r in _A[g]} for g in ('ways', 'flies', 'paths'))     # the one list: E-0741 list.py
WEAPONS = {k: '' for k in 'blade knife axe spear fists claws bite whip bow crossbow gun throw flask net machine spell song'.split()} | {'blunt': 'a club, hammer, staff', 'slam': 'a shield or the whole body'}
EACH = 'hammer chop pick dig nail thump heave spar blade bow gun whip drum bell dishes coins snip slice glass chain splash magic holy'.split(); BOTH = 'saw scrub scrape grind crank stir cloth paper leaves write'.split(); STEADY = 'pour fire strings horn'.split(); VOICE = 'snore sob laugh sing eat drink growl sigh'.split()
NOTE = {'horn': 'a horn, flute or pipe', 'strings': 'a lute or harp', 'nail': 'small nails, tacks', 'thump': 'a stamp, a slap, a heavy thing set down', 'heave': 'lifting, pushing', 'spar': 'a mock fight', 'blade': 'a weapon swung, drawn or sharpened', 'magic': 'a spell that is cast', 'holy': 'a blessing that is given', 'dishes': 'cups and plates', 'crank': 'a wheel or machine'}
how = lambda w: 'each' if w in EACH else 'both' if w in BOTH else 'steady' if w in STEADY else 'voice' if w in VOICE else 'none'
SOUNDS = {k: NOTE.get(k, '') for k in EACH + BOTH + STEADY + VOICE}; LISTS = dict(SHAPES=SHAPES, ATTACKS=ATTACKS, FLYERS=FLYERS, PATHS=PATHS, EFFECTS=Q.KINDS, WEAPONS=WEAPONS, SOUNDS=SOUNDS)
SHAPE = '{"things": [{"name": "", "shape": "", "working end": ""}], "attack": "", "flies": null, "sheds": "", "weapon sound": "", "cells": {"idle": {"holds": [], "struck": "", "flies up": "", "effects": [], "pours": "", "others": [], "in the air": [], "sound": "quiet"}, ...}}'
BRIEF = open(HERE + '/columns.md').read().strip() + '\n\nThe lists:\n' + '\n'.join(f"- {k}: " + ', '.join(f'{a} ({b})' if b else a for a, b in v.items()) for k, v in LISTS.items())
def text(u):
    p = PEOPLE[u.replace('--', '/', 1)]; a = p['art']; return p, {n: a.get({'work': 'a', 'work-b': 'b'}.get(n, n)) or '' for n in CELLS}
def ask_text(u):
    p, T = text(u); return BRIEF + f"\n\nThe character: {p['name']}. Carries: {p['kit']}." + (f" There while they work: {p['art']['other']}." if p['art'].get('other') else '') + '\n' + '\n'.join(f'- {n}: {t}' for n, t in T.items()) + f'\n\nAnswer with only JSON, compact, all {len(CELLS)} pictures: {SHAPE}'
def tidy(d):
    """the answer in one form, every word on its list; what is not is put on `off` (and dropped, but for "other: ")"""
    off = []; L = lambda v: [str(x.get('name') or x.get('what') or next(iter(x.values()), '')) if isinstance(x, dict) else str(x) for x in (v if isinstance(v, list) else [v] if v else []) if x]; S = lambda v: ', '.join(L(v)).strip()
    def word(w, k, field):
        w = S(w).lower().split(' (')[0].strip()
        if not w or w in ('none', 'nothing', 'quiet', 'null'): return ''
        if w in LISTS[k]: return w
        if w.startswith('other') and k in ('EFFECTS', 'FLYERS'): return 'other: ' + w[5:].strip(': ')[:20]
        off.append(f'{field}: {w[:30]}'); return ''
    C = d['cells']; C = {next((c[k] for k in ('cell', 'name', 'picture') if c.get(k) in CELLS), CELLS[i] if len(C) == len(CELLS) else None): c for i, c in enumerate(C)} if isinstance(C, list) else C
    assert set(C) >= set(CELLS), 'pictures missing: ' + ', '.join(set(CELLS) - set(C))
    T = [{'name': S(t.get('name'))[:40], 'shape': word(t.get('shape'), 'SHAPES', 'shape') or 'flat', 'end': S(t.get('working end'))[:60]} for t in d.get('things') or [] if isinstance(t, dict) and t.get('name')][:6]; names = {t['name'].lower(): t['name'] for t in T}
    f = d.get('flies'); f = {'what': f, 'count': 1, 'together': False} if isinstance(f, str) and f else f if isinstance(f, dict) else None
    if f: w = word(f.get('what'), 'FLYERS', 'flies'); f = {'what': w, 'count': max(1, min(6, int(f.get('count') or 1))), 'together': bool(f.get('together')) and int(f.get('count') or 1) > 1, 'path': word(f.get('path'), 'PATHS', 'path') or 'straight', **({'colour': f['colour'].lower()} if re.fullmatch('#[0-9a-fA-F]{6}', str(f.get('colour'))) else {})} if w else None
    o = {'things': T, 'attack': word(d.get('attack'), 'ATTACKS', 'attack'), 'flies': f, 'sheds': word(d.get('sheds'), 'EFFECTS', 'sheds'), 'weapon': word(d.get('weapon sound'), 'WEAPONS', 'weapon'), 'cells': {}}; assert o['attack'], 'no attack'
    if not f and o['attack'] in ('shoot', 'throw', 'cast', 'breathe', 'sound', 'creature'): off.append(o['attack'] + ', but nothing flies'); o['flies'] = {'what': {'shoot': 'bolt', 'throw': 'thing', 'cast': 'ball', 'breathe': 'stream', 'sound': 'ring', 'creature': 'creature'}[o['attack']], 'count': 1, 'together': False, 'path': 'straight'}
    for n in CELLS:
        c = C[n] if isinstance(C[n], dict) else {}; h = []
        for x in L(c.get('holds')):
            k = x.lower(); q = names.get(k) or next((v for a, v in names.items() if a in k or k in a), None)
            if q and q not in h: h.append(q)
            elif not q: off.append(f'{n} holds: {x[:30]}')
        r = {'holds': h, 'struck': S(c.get('struck'))[:50], 'fliesup': word(c.get('flies up'), 'EFFECTS', n + ' flies up'), 'effects': [w for w in dict.fromkeys(word(x, 'EFFECTS', n + ' effect') for x in L(c.get('effects'))) if w][:3], 'pours': S(c.get('pours'))[:30], 'others': L(c.get('others'))[:4], 'air': L(c.get('in the air'))[:4], 'sound': word(c.get('sound'), 'SOUNDS', n + ' sound')}
        o['cells'][n] = {k: v for k, v in r.items() if v}
    foe = lambda s: re.search(r'\b(enemy|foe|opponent)\b', s.lower())
    for n, c in o['cells'].items():
        if foe(c.get('struck', '')): del c['struck']
        if 'others' in c: c['others'] = [x for x in c['others'] if not foe(x)] or c.pop('others') and None
        if n in ('windup', 'attack'): c.pop('sound', None)
        [c.pop(k) for k in list(c) if not c[k]]
    a, b = o['cells']['work'], o['cells']['work-b']; w = b.get('sound') or a.get('sound')     # one movement, one sound
    if w: a['sound'] = b['sound'] = w
    if off: o['off'] = off
    return o
def columns(u):
    f = f'{OUT}/{u}.json'
    if os.path.exists(f): return json.load(open(f))
    if not os.environ.get('LIVE'): raise RuntimeError('no columns yet: run opus.py')      # LIVE=1: a trial of what a small model does in one call
    err = best = None
    for k in range(3):
        try: d = tidy(js(call([], ask_text(u), {})))
        except Limit: raise
        except Exception as e: err = e; continue
        if best is None or len(d.get('off', [])) < len(best.get('off', [])): best = d
        if len(best.get('off', [])) <= 2: break
    if best is None: raise err
    t = f'{f}.{os.getpid()}.{threading.get_ident()}'; json.dump(best, open(t, 'w'), ensure_ascii=False, separators=(',', ':')); os.replace(t, f); return best
def lacks(u, answer):
    """a row read under older columns: is a weapon or tool held here, or a blow in the work, that nobody was asked to find?"""
    d = columns(u); sh = {x['name']: x['shape'] for x in d['things']}
    for c in answer['cells']:
        q = d['cells'].get(c.get('cell'), {}); need = [h for h in q.get('holds', []) if sh.get(h) not in ('flat', 'vessel', 'unarmed', 'natural')]
        if len([i for i in c.get('items') or [] if i]) < len(need) or c.get('cell') in ('work', 'work-b') and q.get('struck') and not c.get('contact'): return True
    return False
def struck(u, g): d = columns(u)['cells']; return [n for n in g if n in ('work', 'work-b') and (d.get(n) or {}).get('struck')]
def told(u, g):
    d = columns(u); S = {t['name']: t for t in d['things']}; L = []
    for n in g:
        c = d['cells'].get(n) or (d['cells']['idle'] if n[:4] == 'walk' else {}); b = ['holds ' + ('; '.join(f"{x} ({S[x]['shape']}" + (f", its far end is {S[x]['end']}" if S[x].get('end') else '') + ')' for x in c.get('holds', []) if x in S) or 'nothing')]
        for k, t in (('struck', 'works on or strikes'), ('fliesup', 'effect there'), ('effects', 'needs effects'), ('pours', 'pours'), ('others', 'also there'), ('air', 'in the air')):
            if c.get(k) and not (n[:4] == 'walk' and k != 'effects'): b.append(f"{t}: {', '.join(c[k]) if isinstance(c[k], list) else c[k]}")
        L.append(f'  {n}: ' + '. '.join(b) + '.')
    f = d.get('flies'); return '\nWhat was ordered for each cell is below. It tells you WHAT to look for; you find WHERE it is. The drawing decides: leave out what is not in it, add what is in it and not in the list. The first thing held is "main", the second "off"; mark the end that the list names as the far end.\n' + '\n'.join(L) + (f"\n  The attack: {d['attack']}" + (f", {f['count']} x {f['what']} at the enemy" + (' at once' if f['together'] and f['count'] > 1 else '') + {'above': ', down from the sky', 'below': ', out of the ground there', 'there': ', it simply appears there: nothing leaves the character'}.get(f.get('path'), '') if f else ', nothing flies') + '.' if 'attack' in g else '')
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[:1] == ['export']:
        os.makedirs(HERE + '/columns', exist_ok=True); D = {}
        for i in sorted(PEOPLE):
            f = f"{OUT}/{i.replace('/', '--')}.json"
            if os.path.exists(f): a, b = i.split('/', 1); D.setdefault(a, {})[b] = json.load(open(f))
        for a, d in D.items(): open(f'{HERE}/columns/{a}.json', 'w').write('{\n' + ',\n'.join(json.dumps(b) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for b, v in d.items()) + '\n}\n')
        print({a: len(d) for a, d in D.items()}, sum(map(len, D.values())), 'of', len(PEOPLE)); sys.exit()
    from concurrent.futures import ThreadPoolExecutor as X; import read; U = A or read.order(); U = [u for u in U if not os.path.exists(f'{OUT}/{u}.json')]; n = [0, 0]; wait = [0]; print(time.strftime('%d %H:%M'), len(U), 'to do', flush=True)
    def one(u):
        for _ in range(40):
            if os.path.exists(HERE + '/raw/STOP-columns'): return
            try: columns(u); n[0] += 1; n[0] % 100 or print(time.strftime('%H:%M'), n[0], flush=True); return
            except Limit as e: print(time.strftime('%H:%M'), 'LIMIT', str(e)[:100], flush=True); time.sleep(600)
            except Exception as e: n[1] += 1; print('ERR', u, repr(e)[:160], flush=True); return
    with X(int(os.environ.get('SLOTS', 6))) as ex: list(ex.map(one, U))
    print('END', time.strftime('%H:%M'), 'done', n[0], 'failed', n[1], flush=True)
