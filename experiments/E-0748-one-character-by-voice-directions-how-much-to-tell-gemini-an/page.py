"""raw/clips -> raw/page (index.html, one json of mp3s a tab); prints length, silence and the words heard where they differ"""
import base64, json, subprocess, concurrent.futures as cf, trial, check, round2
trial.J.update(round2.J)
O = trial.H/'raw/page'; O.mkdir(parents=True, exist_ok=True); C = {}
for k in trial.J:
    p = trial.O/f'{k}.wav'
    if p.exists(): a, r = check.pcm(p); a, m = check.trim(a, r); C[k] = (a, r, m)
grp = lambda k: k.split('-')[1] if k.startswith('r2-') else ''
top = {}
for k, (_, _, m) in C.items(): top[grp(k)] = max(top.get(grp(k), 1), m)
def mp3(k):
    a, r, m = C[k]; tp = top[grp(k)]; g = 28000/tp*(1 if m > .3*tp else min(2, .3*tp/max(m, 1))); b = check.array.array('h', (max(-32768, min(32767, int(v*g))) for v in a)).tobytes()
    return k, base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(r), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=b, capture_output=True, check=True).stdout).decode()
def cell(k): t, s = trial.J[k]; x = C.get(k); return dict(id=k, text=t if '<' not in t else 'Only the tag '+t, dir=s or 'Nothing: only the line itself.', s=round(len(x[0])/x[1], 1) if x and x[2] > 300 else 0)
D = [dict(id='lines', name='Directions', lead='Eight moods, each with four kinds of direction: which kind acts best? The words stay the same.', cols=trial.HOW, rows=[dict(name=L[0], c=[cell(f'line-{i}-{k}') for k in range(4)]) for i, L in enumerate(trial.LINES)]),
 dict(id='sounds', name='Sounds', lead='Eight sounds without a sentence. The direction is the same in all four; what differs is the text she is given.', cols=trial.WAY, rows=[dict(name=S[0], c=[cell(f'sound-{i}-{k}') for k in range(4)]) for i, S in enumerate(trial.SOUNDS)]),
 dict(id='set', name='Her twelve clips', lead='Her set as it could stand in the game, by direction only and with nothing spelled out. Two takes, to hear how steady she is.', cols=['Take 1', 'Take 2'], rows=[dict(name=S[0], c=[cell(f'set-{i}-{k}') for k in (1, 2)]) for i, S in enumerate(trial.SET)])]
def cards(c, lead):
    _, name, K, L = round2.R[c]; X = [dict(cell(f'r2-{c}-{i}'), label=n) for i, n in enumerate(K)]
    G = [('The twelve clips', X[:12]), ('New situations', X[12:])] if len(X) == 20 else [('Noises', X)]
    return dict(id=c, name=name, lead=lead, cols=[], n=4, rows=[dict(name=n, c=x) for n, x in G])
D = [cards('crybaby', 'The settled way of asking on the hardest one: a few words of direction, noises spelled out, no tags.'), cards('giant', 'The same for a quiet man, with eight situations we have no clips for today.'), cards('orc', 'An enemy: twelve noises.'), cards('goblin', 'A small enemy: eight noises.')]+[dict(d, name='Tsundere: '+d['name'].lower()) for d in D]
(O/'index.html').write_text((trial.H/'page.html').read_text().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
with cf.ThreadPoolExecutor(3) as ex:
    M = dict(ex.map(mp3, C))
    for t, p in (('lines', 'line-'), ('sounds', 'sound-'), ('set', 'set-'), *((c, f'r2-{c}-') for c in round2.R)): (O/f'{t}.json').write_text(json.dumps({k: v for k, v in M.items() if k.startswith(p)}))
HF = trial.H/'raw/heard.json'; H = json.loads(HF.read_text()) if HF.exists() else {}
with cf.ThreadPoolExecutor(8) as ex: H.update(ex.map(lambda k: (k, check.hear(trial.O/f'{k}.wav')[0]), [k for k in C if k not in H]))
HF.write_text(json.dumps(H, indent=1, ensure_ascii=False))
for k in C:
  if k.startswith('r2'): print(k, round(len(C[k][0])/C[k][1], 1), 'SILENT' if C[k][2] < 300 else '', '|', trial.J[k][0], '|', ' '.join(H[k].split())[:110])
print({f.name: f.stat().st_size//1024 for f in O.iterdir()})
