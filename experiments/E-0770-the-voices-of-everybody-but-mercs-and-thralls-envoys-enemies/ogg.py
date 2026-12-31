"""python3 ogg.py [enemies]: the recorded grunts, and with the word the enemy voices too (once the designer has heard them), into the game: v6/voices/curio-<manner>-<him|her>/ and enemy-<type>-<him|her>/, as tools/voices/to_ogg.py does it (loudness of a plain word; battle cry +2)."""
import sys, json, pathlib
H = pathlib.Path(__file__).resolve().parent; sys.path[:0] = [str(H), str(H.parents[1]/'tools/voices')]; import to_ogg as T
WITH = 'enemies' in sys.argv; src = (H/'record.py').read_text().split("if sys.argv[1] ==")[0]; ns = {'__file__': str(H/'record.py'), '__name__': 'x'}; exec(src, ns); T.KIND.update(cry=2, threat=0)
J = {**ns['curios'](), **(ns['enemies'](list(ns['etable'].read())) if WITH else {})}; S = {}; Z = []
for k, (_, words, _) in J.items():
    a = H/f'raw/{k}.wav'
    if not a.exists(): continue
    g, who, c = k.split('/'); who = who.replace('-woman', '-her').replace('-man', '-him') if g == 'enemies' else who; n = ('curio-' if g == 'curios' else 'enemy-') + who
    S.setdefault(n, dict(archetype=('curio: ' if g == 'curios' else 'enemy: ') + who.rsplit('-', 1)[0], gender={'him': 'man', 'her': 'woman'}[who.rsplit('-', 1)[1]], clips={}))['clips'][c] = words
    b = T.OUT/n/f'{c}.ogg'; b.parent.mkdir(exist_ok=True)
    if not b.exists() or b.stat().st_mtime_ns != a.stat().st_mtime_ns: Z.append(T.one(a, b))
I = json.loads((T.OUT/'index.json').read_text()); I.update(S); (T.OUT/'index.json').write_text(json.dumps(dict(sorted(I.items())), ensure_ascii=False, indent=1) + '\n')
print(len(S), 'sets;', len(Z), 'clips made;', [z for z in Z if z['bad']], 'at fault; quieter than wanted:', [(z['file'], z['short']) for z in Z if z['short'] > 3])
