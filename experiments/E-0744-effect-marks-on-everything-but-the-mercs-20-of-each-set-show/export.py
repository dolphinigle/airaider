"""The marks of a finished set in the one form of docs/design/particles.md section 8 (v6-todo B35), checked before they are written.
  python3 -B export.py fort|land     -> v6/fort/rooms/effects.json, v6/land/effects.json (assets repo)"""
import json, glob, os, re, sys, collections; H = os.path.dirname(os.path.abspath(__file__)); W = os.path.realpath(H + '/../..'); K = {k['name']: k for k in json.load(open(W + '/docs/design/particles.json'))['kinds']}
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
def check(name, E):
    for e in E: assert e['kind'] in K, (name, e); assert all(0 <= e[k] <= 1 for k in 'xywh') and e['w'] > 0 and e['h'] > 0, (name, e); assert re.fullmatch('#[0-9a-f]{6}', e.get('color', '#000000')), (name, e); assert e.get('when') in (None, 'works', 'burst') and e.get('strength', 2) in (1, 2, 3), (name, e)
    return E
def fort():
    R = json.load(open(W + '/v6/fort/rooms/rooms.json')); O = {}
    for s in ('fort', 'season'):
        for f in sorted(glob.glob(f'{H}/raw/bulk/{s}/*.json')):
            for o in json.load(open(f)): assert os.path.exists(f"{W}/{o['pic']}"), o['pic']; O[o['id']] = {'effects': check(o['id'], [mark(e) for e in o['marks']['effects']]), **({'ground': o['told']['ground']} if o['told'].get('ground') else {})}
    assert set(R) <= set(O), sorted(set(R) - set(O))[:5]; S = {f'{r}-{z}' for r, v in R.items() for z in v.get('seasons', [])}; assert S == set(O) - set(R), (S ^ (set(O) - set(R))); return W + '/v6/fort/rooms/effects.json', {'about': 'What moves in each room: airaider docs/design/particles.md section 8. By the picture\'s name; "layer": "front" lies on the -front picture. Made by airaider E-0744 export.py, never by hand.', 'rooms': dict(sorted(O.items()))}
def land():
    M = json.load(open(H + '/raw/lands-seasons.json')); L = ('spring', 'summer', 'autumn', 'winter'); O = {}
    for l, v in M.items():
        for k, E in v.items():
            if E: O.setdefault(l, {})[k] = check(f'{l} {k}', [mark(e, **({'seasons': [s for s in L if s in e['seasons']]} if set(e['seasons']) != set(L) else {})) for e in E if e['seasons']])
    win = [[round(x / 3840, 5), round(y / 1663, 5), round(w / 3840, 5), round(h / 1663, 5)] for x, y, w, h in json.load(open(H + '/raw/wasteland-windows.json'))]
    return W + '/v6/land/effects.json', {'about': 'What moves in the lands, by land and layer (cutouts: on the sheet): airaider docs/design/particles.md section 8 and land-and-sky.md "Polish for v6". "seasons": left out, all four. "windows": the dead city\'s, on the whole canvas of 3840 x 1663 at rest. Made by airaider E-0744 export.py, never by hand.', 'lands': O, 'windows': {'wasteland': win}}
if __name__ == '__main__':
    for s in sys.argv[1:]:
        p, d = globals()[s](); json.dump(d, open(p, 'w'), ensure_ascii=False, separators=(',', ':')); E = [e for v in (d.get('rooms') or {}).values() for e in v['effects']] + [e for v in (d.get('lands') or {}).values() for x in v.values() for e in x]; print(s, os.path.getsize(p) // 1024, 'KB', len(E), 'marks', collections.Counter(e.get('light') for e in E if e['kind'] == 'glow'), 'works', sum(e.get('when') == 'works' for e in E), 'front', sum(e.get('layer') == 'front' for e in E))
