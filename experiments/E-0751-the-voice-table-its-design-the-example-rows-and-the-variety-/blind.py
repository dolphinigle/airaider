"""Guess who: sets without their names, and everyone of their families to choose from -> raw/blind.txt, raw/blind-key.json"""
import random, json, sys, variety as V
S = V.read(V.E9/'sets.txt') | V.read(V.H/'table.txt'); W = list(S); random.Random(int((sys.argv[1:] or [3])[0])).shuffle(W); O = V.H/'raw'; O.mkdir(exist_ok=True)
t = 'Short things that game characters say. For each numbered person, choose who they are from the list named beside them.\n'
for f in dict.fromkeys(map(V.family, W)): t += f'\nLIST "{f}":\n'+''.join(f"- {k.replace('thrall: ', '')}: {d['who']} | Talks: {d['talks']}\n" for k, d in V.voices.DOC.items() if d['family'] == f)
for i, w in enumerate(W, 1): t += f'\nPERSON {i}, a {w[1]}, from "{V.family(w)}":\n'+''.join(f"{k}: {' / '.join(x for x, _ in S[w][k])}\n" for k in V.KINDS if k not in V.FIGHT)
(O/'blind.txt').write_text(t); (O/'blind-key.json').write_text(json.dumps({i: w for i, w in enumerate(W, 1)}, indent=1))
