"""The envoys' clips into the game: v6/voices/envoy-<faction>-<him|her>/<kind>-<n>.ogg, as tools/voices/to_ogg.py does it. Only finished sets."""
import sys, json, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.path[:0] = [str(H), str(H.parents[1]/'tools/voices')]; import to_ogg as T, envoys
ST = json.loads((H/'raw/envoys/state.json').read_text()); R = envoys.read(); S = {}; Z = []
for (f, g), r in R.items():
    n = f"{f}-{'him' if g == 'man' else 'her'}"
    if not ST.get(n, {}).get('done'): print('not finished:', n); continue
    for (k, i), (t, _) in r['clips'].items():
        c = f"{k.lower().replace(' ', '-')}-{i}"; a = H/f'raw/envoys/{n}/{c}.wav'; b = T.OUT/f'envoy-{n}/{c}.ogg'; b.parent.mkdir(exist_ok=True); S.setdefault('envoy-'+n, dict(archetype='envoy: '+f, gender=g, clips={}))['clips'][c] = t
        if not a.exists(): print('MISSING', a); continue
        if not b.exists() or b.stat().st_mtime_ns != a.stat().st_mtime_ns: Z.append(T.one(a, b))
I = json.loads((T.OUT/'index.json').read_text()); I.update(S); (T.OUT/'index.json').write_text(json.dumps(dict(sorted(I.items())), ensure_ascii=False, indent=1) + '\n')
print(len(S), 'sets;', len(Z), 'clips made;', [z for z in Z if z['bad']], 'at fault; quieter than wanted:', [(z['file'], round(float(z['short']), 1)) for z in Z if z['short'] > 3])
