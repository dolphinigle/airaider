# E-0365 rounds 2 and 3: the listening page. Sections: cast.json's categories (the same cedar and coral as different characters),
# the onee-san "Ara, ara~" fix, and the round-2 same-line quality grid. Each clip peak-normalised to -3 dBFS, mp3 embedded.
# python3 build-cast-page.py <out.html>
import json, sys, os, base64, subprocess, wave, array, re
here = os.path.dirname(os.path.abspath(__file__))
slug = lambda t: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', t.lower()))
def clip(p):
    if not os.path.exists(p): return None
    with wave.open(p) as w: a = array.array('h', w.readframes(w.getnframes()))
    if not a: return None
    g = 0.708 * 32767 / max(1, max(map(abs, a)))
    b = array.array('h', (max(-32768, min(32767, int(x * g))) for x in a))
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=b.tobytes(), capture_output=True, check=True)
    return {'src': 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode(), 's': round(len(a) / 24000, 1)}
CAST = os.environ.get('CAST', 'cast.json'); OUT = 'cast' if CAST == 'cast.json' else CAST[:-5]
C = json.load(open(os.path.join(here, CAST)))
cats = []
for cat in C['categories']:
    rows = []
    for e in cat['entries']:
        row = {'tag': e['tag'], 'cols': []}
        for v, g in C['voices']:
            d = (e.get(g, {}).get('direction') or e['direction']).replace('G', f'an adult {g}', 1)
            items = e.get(g, {}).get('items') or e['items']
            base = f'{here}/raw/{OUT}/{slug(e["tag"])}--{v}'
            said = lambda n: json.load(open(f'{base}/{n}.json'))['said'] if os.path.exists(f'{base}/{n}.json') else '?'
            # a described sound has no text: label it with the model's own transcript of what it made
            row['cols'].append({'voice': v, 'g': g, 'direction': d, 'items': [{'line': f'→ {said(n)}' if e.get('mode') == 'described' else l, 'cue': c, **(clip(f'{base}/{n}.wav') or {})} for n, (l, c) in enumerate(items)]})
        rows.append(row)
    cats.append({'name': cat['name'], 'rows': rows})
# the ara fix: the shipped one-take clip, the first per-item cue, then the two new cue wordings (two takes each)
src = os.path.join(here, '..', 'E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-', 'raw', 'full', 'cut', 'onee-san--woman')
sys.path.insert(0, here)
ara = [{'name': 'Shipped (one take, cut)', 'cue': "slow and sweet, a teasing, drawn-out 'Ara ara~'", 'clips': [clip(f'{src}/job-1.wav'), clip(f'{src}/thanks-1.wav')], 'lines': ['Ara ara~', 'Ara ara~ Mine?']},
       {'name': 'Per item, first cue', 'cue': "slow and sweet, a teasing, drawn-out 'Ara, ara~': each 'ara' falls: high on 'A', dropping low on 'ra' (high-low, high-low), never rising", 'clips': [clip(f'{here}/raw/full/onee-san--woman/job-1.wav'), clip(f'{here}/raw/full/onee-san--woman/thanks-1.wav')], 'lines': ['Ara, ara~', 'Ara, ara~ Mine?']}]
sm = open(os.path.join(here, 'sampler.mjs')).read()
for tag in ['ara-notes', 'ara-mymy']:
    cue = re.search(r"\['%s', \"(.*?)\"\]" % tag, sm).group(1)
    ara.append({'name': f'Per item, cue "{tag}" (take 1, take 2)', 'cue': cue, 'lines': ['Ara, ara~', 'Ara, ara~', 'Ara, ara~ Mine?', 'Ara, ara~ Mine?'], 'clips': [clip(f'{here}/raw/sampler/{tag}--marin/{n}.wav') for n in range(4)]})
# the round-2 grid: one shared line set, 28 qualities
grid = []
Q = re.findall(r"\['([a-z-]+)', '(baseline|retest|new|accent|thrall)', '(.*?)'\]", sm)
for tag, group, words in Q:
    grid.append({'tag': tag, 'group': group, 'words': words, 'cols': [[clip(f'{here}/raw/sampler/{tag}--{v}/{n}.wav') for n in range(3)] for v in ['cedar', 'coral']]})
if OUT != 'cast': ara, grid = [], []
tpl = open(os.path.join(here, 'cast-template.html')).read()
if os.environ.get('TITLE'): tpl = tpl.replace('One Voice, Many Characters', os.environ['TITLE'])
if C.get('lede'): tpl = re.sub(r'(<p class="lede">).*?(</p>)', lambda m: m.group(1) + C['lede'] + m.group(2), tpl, count=1, flags=re.S)
open(sys.argv[1], 'w').write(tpl.replace('/*DATA*/', json.dumps({'cats': cats, 'ara': ara, 'grid': grid, 'gridLines': ["Fine. I'll do it.", "Me? Alright, let's go.", 'Heh heh.']})))
print('ok', os.path.getsize(sys.argv[1]) // 1024, 'KB')
