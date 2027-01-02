"""The marks of a finished set in the one form of docs/design/particles.md section 8 (v6-todo B35), checked before they are written.
  python3 -B export.py fort|land|quest|deco|hall -> v6/fort/rooms/effects.json, v6/land/effects.json, v6/quests/effects.json, v6/decorations/effects.json, v6/foyers/effects.json (assets repo)"""
import json, glob, os, re, sys, collections; H = os.path.dirname(os.path.abspath(__file__)); W = os.path.realpath(H + '/../..'); A = os.path.realpath(W + '/../assets'); K = {k['name']: k for k in json.load(open(W + '/docs/design/particles.json'))['kinds']}
src = open(H + '/page.py').read(); exec(re.search(r'^LAMP = .*$', src, re.M)[0]); exec(re.search(r'^def light\(q\):.*?(?=^def )', src, re.M | re.S)[0])     # one rule for how a glow lives, page.py's
def mark(e, **more):
    o = {'kind': e['kind'], **{k: round(float(e[k]), 4) for k in 'xywh'}}; s = e.get('start')
    if s and max(abs(s[0] - o['x']), abs(s[1] - o['y'])) > .004: o['start'] = [round(v, 4) for v in s]
    if e.get('color'): o['color'] = e['color'].lower()
    if e.get('strength', 2) != 2: o['strength'] = e['strength']
    if e['kind'] == 'glow': o['light'] = light(e)
    for k in ('when', 'layer'):
        if e.get(k): o[k] = e[k]
    if e.get('on'): o['on'] = str(e['on']).strip(' ,-')
    return {**o, **more}
def check(name, E, big=1):
    for e in E: assert e['kind'] in K, (name, e); assert all(0 <= e[k] <= big for k in 'xywh') and e['w'] > 0 and e['h'] > 0, (name, e); assert re.fullmatch('#[0-9a-f]{6}', e.get('color', '#000000')), (name, e); assert e.get('when') in (None, 'works', 'burst') and e.get('strength', 2) in (1, 2, 3), (name, e)
    return E
def fort():
    R = json.load(open(A + '/v6/fort/rooms/rooms.json')); O = {}
    for s in ('fort', 'season'):
        for f in sorted(glob.glob(f'{H}/raw/bulk/{s}/*.json')):
            for o in json.load(open(f)): assert os.path.exists(f"{A}/{o['pic']}"), o['pic']; O[o['id']] = {'effects': check(o['id'], [mark(e) for e in o['marks']['effects']]), **({'ground': o['told']['ground']} if o['told'].get('ground') else {})}
    assert set(R) <= set(O), sorted(set(R) - set(O))[:5]; S = {f'{r}-{z}' for r, v in R.items() for z in v.get('seasons', [])}; assert S == set(O) - set(R), (S ^ (set(O) - set(R))); return A + '/v6/fort/rooms/effects.json', {'about': 'What moves in each room: airaider docs/design/particles.md section 8. By the picture\'s name; "layer": "front" lies on the -front picture. Made by airaider E-0744 export.py, never by hand.', 'rooms': dict(sorted(O.items()))}
def land():
    M = json.load(open(H + '/raw/lands-seasons.json')); L = ('spring', 'summer', 'autumn', 'winter'); O = {}
    for l, v in M.items():
        for k, E in v.items():
            if E: O.setdefault(l, {})[k] = check(f'{l} {k}', [mark(e, **({'seasons': [s for s in L if s in e['seasons']]} if set(e['seasons']) != set(L) else {})) for e in E if e['seasons']])
    win = [[round(x / 3840, 5), round(y / 1663, 5), round(w / 3840, 5), round(h / 1663, 5)] for x, y, w, h in json.load(open(H + '/raw/wasteland-windows.json'))]
    return A + '/v6/land/effects.json', {'about': 'What moves in the lands, by land and layer (cutouts: on the sheet): airaider docs/design/particles.md section 8 and land-and-sky.md "Polish for v6". "seasons": left out, all four. "windows": the dead city\'s, on the whole canvas of 3840 x 1663 at rest. Made by airaider E-0744 export.py, never by hand.', 'lands': O, 'windows': {'wasteland': win}}
def bulk(s): return [o for f in sorted(glob.glob(f'{H}/raw/bulk/{s}/*.json')) for o in json.load(open(f))]
def quest():
    """rooms by the picture's name; curios of both sexes by their sheet's name: <sheet>a before, <sheet>b after"""
    R, C = {}, {}
    for o in bulk('quest'): assert os.path.exists(f"{A}/{o['pic']}"), o['pic']; R[o['id']] = {'effects': check(o['id'], [mark(e) for e in o['marks']['effects']]), **({'ground': o['told']['ground']} if o['told'].get('ground') else {})}
    for o in bulk('curio') + bulk('other'):
        assert os.path.exists(f"{A}/{o['pic']}") and os.path.exists(f"{A}/{o['pic2']}") and o['id'] not in C, o['id']; m = o['marks']; T = []
        for h in m['hits']: assert (not h['burst'] or h['burst'] in K) and 0 <= h['x'] <= 1 and 0 <= h['y'] <= 1, (o['id'], h); T.append({'skill': h['skill'], 'x': h['x'], 'y': h['y'], **({'burst': h['burst']} if h['burst'] else {})})
        C[o['id']] = {'name': o['name'], **{s: check(o['id'], [mark(e) for e in m[s]['effects']]) for s in ('before', 'after')}, 'hits': T}
    want = {v['sheet'] for p in json.load(open(glob.glob(W + '/experiments/E-0676-*/points.json')[0])).values() for c in p.values() if isinstance(c, dict) and 'sheet' in c for v in (c, c.get('other')) if v}
    assert want == set(C), (len(want), len(C), sorted(want ^ set(C))[:5]); os.makedirs(A + '/v6/quests', exist_ok=True)
    return A + '/v6/quests/effects.json', {'about': 'What moves in the quest rooms (by the picture\'s name) and on the curios (by the sheet\'s name; "before" on <sheet>a, "after" on <sheet>b; "hits": where each skill touches it, "burst": what that sets off): airaider docs/design/particles.md section 8. Made by airaider E-0744 export.py, never by hand.', 'rooms': dict(sorted(R.items())), 'curios': dict(sorted(C.items()))}
def deco():
    """from decorations.json (E-0740), the old names turned into the new; a box may be larger than the picture"""
    OLD = dict(motes='rays', window='glow', fungi='glow', haze='heat', water='ripples', rime='frost', fumes='poison', swarm='flies', debris='grit', flock='birds', arcs='lightning', hex='curse'); D = json.load(open(A + '/v6/decorations/decorations.json'))
    O = {k: {'effects': check(k, [mark({**{a: b for a, b in e.items() if a != 'type'}, 'kind': OLD.get(e['type'], e['type'])}) for e in v['effects']], 2), **({'motion': v['motion']} if v['motion'] else {})} for k, v in D.items()}
    return A + '/v6/decorations/effects.json', {'about': 'What moves on each decoration: airaider docs/design/particles.md section 8. A box may be larger than the picture. Made by airaider E-0744 export.py from decorations.json, never by hand.', 'decorations': O}
def hall():
    """from hall/hall.json, in pixels of 1672 x 941: each flame, the lanterns whose flame nobody sees, the orbs, moonbeams, stars in the windows, and the runes of the sixth"""
    FW, FH, MOON = 1672, 941, '#c8dcff'; O = {}
    def box(kind, x0, y0, x1, y1, **more): x0, x1, y0, y1 = max(0, x0), min(FW, x1), max(0, y0), min(FH, y1); return mark({'kind': kind, 'x': (x0 + x1) / 2 / FW, 'y': (y0 + y1) / 2 / FH, 'w': (x1 - x0) / FW, 'h': (y1 - y0) / FH, 'color': more.pop('color', None) or ''}, **more)
    def round_(l, r, **more): return box('glow', l['x'] - r, l['y'] - r, l['x'] + r, l['y'] + r, on=l['on'], **more)
    for t, d in json.load(open(H + '/hall/hall.json')).items():
        E = [box('flame', x - w / 2 - 2, y - 3, x + w / 2 + 2, y + h, on=l['on']) for l in d['lights'] for x, y, w, h in l['flames']]
        E += [round_(l, 30, color='#ffbe5a', light='flicker') for l in d['lights'] if l.get('core')] + [round_(l, 46, color='#78c3ff', light='breathe') for l in d['lights'] if l.get('orb')]
        E += [box('rays', a, 200, b, 700, color=MOON, on='moonbeam') for a, b in d['shafts']] + [box('stars', a, c, b, min(z, 310), color='#dcebff', strength=1, on='window') for a, b, c, z in d['windows'] if b - a > 60]
        if d['runes']: E.append(box('glow', 222, 60, 1450, 575, color='#78c3ff', light='breathe', on='runes'))
        O[f't{t}'] = {'effects': check(f't{t}', E)}
    return A + '/v6/foyers/effects.json', {'about': 'What moves in the hall of the reveal, by the picture\'s name: airaider docs/design/particles.md section 8. Made by airaider E-0744 export.py, never by hand.', 'rooms': O}
if __name__ == '__main__':
    for s in sys.argv[1:]:
        p, d = globals()[s](); json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':')); E = [e for v in (d.get('rooms') or {}).values() for e in v['effects']] + [e for v in (d.get('lands') or {}).values() for x in v.values() for e in x] + [e for c in (d.get('curios') or {}).values() for s in ('before', 'after') for e in c[s]] + [e for v in (d.get('decorations') or {}).values() for e in v['effects']]; print(s, os.path.getsize(p) // 1024, 'KB', len(E), 'marks', collections.Counter(e.get('light') for e in E if e['kind'] == 'glow'), 'works', sum(e.get('when') == 'works' for e in E), 'front', sum(e.get('layer') == 'front' for e in E))
