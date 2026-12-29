"""raw/pilot/*.wav + OpenAI's clips -> raw/page: index.html and one json of mp3s a tab. Trimmed; one volume a character and model, so a whisper stays quiet."""
import array, base64, json, subprocess, pilot, check, concurrent.futures as cf
O = pilot.H/'raw/page'; O.mkdir(parents=True, exist_ok=True); OA = pilot.R.parent/'assets/v5/public/audio/voice'; A = {}
def oa(i, k):
    f = OA/i/f'{k}.ogg'
    if not f.exists(): return None
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-f', 's16le', '-ar', '24000', '-ac', '1', '-'], capture_output=True, check=True).stdout; return array.array('h', r), 24000
def mp3(x):
    k, (a, rate, g) = x; b = array.array('h', (max(-32768, min(32767, int(v*g))) for v in a)).tobytes()
    return k, base64.b64encode(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-', '-b:a', '80k', '-f', 'mp3', '-'], input=b, capture_output=True, check=True).stdout).decode()
def group(tab, L):  # L: [(id, getter)] one voice, one model: the same gain
    got = {}
    for i, f in L:
        x = f()
        if x: a, m = check.trim(*x); got[i] = (a, x[1], m)
    pk = sorted(m for _, _, m in got.values() if m > 300); top = pk[-1] if pk else 1
    for i, (a, r, m) in got.items():
        if len(a): A.setdefault(tab, {})[i] = (a, r, 28000/top*(1 if m > .3*top else min(2, .3*top/m)))
def cell(tab, i): x = A.get(tab, {}).get(i); return dict(id=i, s=round(len(x[0])/x[1], 1)) if x else None
J = pilot.J; stem = lambda j: pilot.path(j).stem; W = lambda j: (lambda: check.pcm(pilot.path(j)) if pilot.path(j).exists() else None)
TITLE = {'tsundere--woman': 'Tsundere woman', 'genki--woman': 'Genki woman', 'ojou-sama--woman': 'Ojou-sama', 'gentle-giant--man': 'Gentle giant', 'kuudere--man': 'Kuudere man', 'chuunibyou-villain--man': 'Chuunibyou villain', 'crybaby--woman': 'Crybaby', 'hothead--man': 'Hothead', 'empty-one--man': 'Empty one'}
def table(tab, part, g, models, name=None, who='', openai=False, note=lambda j: j[6]):
    L = [j for j in J if j[0] == part and j[1] == g]
    for m in models: group(tab, [(stem(j), W(j)) for j in L if j[3] == m])
    if openai: group(tab, [(f'oa__{g}__{k}', (lambda k=k: oa(g, k))) for k in pilot.KEYS])
    keys = list(dict.fromkeys(j[2] for j in L)); by = {(j[2], j[3]): j for j in L}; rows = []
    for k in keys:
        j = by.get((k, '38')) or by[(k, '31')]
        rows.append(dict(text=j[5], note=note(j), c=([cell(tab, f'oa__{g}__{k}')] if openai else [])+[cell(tab, stem(by[(k, m)])) if (k, m) in by else None for m in models]))
    return dict(name=name or TITLE[g], who=who, cols=(['openai'] if openai else [])+models, rows=rows)
vs, new = list(pilot.S)[:6], list(pilot.S)[6:]; D = []
D.append(dict(id='against', name='Against OpenAI', lead="Six characters we already have, saying the same words. OpenAI's clips are the ones in the game now.", groups=[table('against', 'sets', g, ['38', '31'], who=pilot.V[g][1], openai=True) for g in vs]))
D.append(dict(id='new', name='New ones', lead='Three of the new personalities, chosen because they are the hardest to act.', groups=[table('new', 'sets', g, ['38', '31'], who=pilot.V[g][1]) for g in new]))
D.append(dict(id='feelings', name='Feelings', lead='First one sentence said in ten ways. Then lines whose words carry the feeling themselves.', groups=[x for g in ('tsundere--woman', 'gentle-giant--man') for x in (table('feelings', 'same', g, ['38'], TITLE[g]+', one sentence', note=lambda j: j[2]), table('feelings', 'carry', g, ['38', '31'], TITLE[g]+', words that fit', note=lambda j: j[2]))]))
D.append(dict(id='sentences', name='Whole sentences', lead='Lines from the personalities document, longer than anything we have voiced so far.', groups=[table('sentences', 'sentences', g, ['38', '31'], note=lambda j: j[2]) for g in dict.fromkeys(j[1] for j in J if j[0] == 'sentences')]))
D.append(dict(id='far', name='How far', lead='Monsters, singing, age, speed and accents. OpenAI failed at speed, age and most of these accents.', groups=[table('far', 'stretch', 'all', ['38'], 'All sorts', note=lambda j: j[2])]))
ways = []
for g in ('tsundere--woman', 'hothead--man'):
    L = [j for j in J if j[0] == 'ways' and j[1] == g]; group('sounds', [(stem(j), W(j)) for j in L]); by = {j[2]: j for j in L}
    ways.append(dict(name=TITLE[g]+', three ways to ask', who='', cols=['Spelled', 'Tag only', 'Both'], rows=[dict(text=k.capitalize(), note=by[f'{k} both'][5], c=[cell('sounds', stem(by[f'{k} {w}'])) for w in ('spelled', 'tag', 'both')]) for k in pilot.WAY]))
g2 = {}
for g in ('genki--woman', 'hothead--man'): group('sounds', [(stem(j), W(j)) for j in J if j[0] == 'sounds' and j[1] == g])
T = [j[2] for j in J if j[0] == 'sounds' and j[1] == 'genki--woman']; at = {(j[1], j[2]): stem(j) for j in J if j[0] == 'sounds'}
D.append(dict(id='sounds', name='Sounds', lead='Grunts, cries and laughs without words.', groups=ways+[dict(name='More sounds, by tag only', who='', cols=['Genki', 'Hothead'], rows=[dict(text=t.capitalize(), note='', c=[cell('sounds', at[(g, t)]) for g in ('genki--woman', 'hothead--man')]) for t in T])]))
for t in D:  # what is not recorded yet stays off the page
    for g in t['groups']: g['rows'] = [r for r in g['rows'] if any(r['c'][g['cols'][0] == 'openai':])]
    t['groups'] = [g for g in t['groups'] if g['rows']]
D = [t for t in D if t['groups']]
if __name__ == '__main__':
    (O/'index.html').write_text((pilot.H/'page.html').read_text().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
    with cf.ThreadPoolExecutor(3) as ex:
        for t, m in A.items(): (O/f'{t}.json').write_text(json.dumps(dict(ex.map(mp3, m.items()))))
    print({f.name: f.stat().st_size//1024 for f in O.iterdir()}, 'missing', sum(c is None for t in D for g in t['groups'] for r in g['rows'] for c in r['c']))
