# E-0365 the redo: the text review page of all rewritten sets (mercs and thralls), each beside its E-0293 original.
# python3 build-sets-page.py <out.html>                         the text page (all sets)
# AUDIO=raw/redo PART=men|women|thralls python3 build-sets-page.py <out.html>   a listening page: one part, each item a clip (mp3 40 kb/s, peak -3 dBFS)
import json, os, sys, glob, subprocess, base64, wave, array, re
here = os.path.dirname(os.path.abspath(__file__))
old_dir = glob.glob(os.path.join(here, '..', 'E-0293-*'))[0]
old = {s['id']: s for f in ('sets-men.json', 'sets-women.json') for s in json.load(open(os.path.join(old_dir, f)))}
AUDIO, PART = os.environ.get('AUDIO'), os.environ.get('PART')
KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
def clip(p):
    if not os.path.exists(p): return None, None
    with wave.open(p) as w: a = array.array('h', w.readframes(w.getnframes()))
    if not a: return None, None
    g = 0.708 * 32767 / max(1, max(map(abs, a)))
    b = array.array('h', (max(-32768, min(32767, int(x * g))) for x in a))
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '40k', '-f', 'mp3', '-'], input=b.tobytes(), capture_output=True, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode(), round(len(a) / 24000, 2)
FILES = {'men': [('sets-men.json', 'merc')], 'women': [('sets-women.json', 'merc')], 'thralls': [('thralls-men.json', 'thrall'), ('thralls-women.json', 'thrall')]}
rows = []
for f, kind in (FILES[PART] if PART else (('sets-men.json', 'merc'), ('sets-women.json', 'merc'), ('thralls-men.json', 'thrall'), ('thralls-women.json', 'thrall'))):
    for s in json.load(open(os.path.join(here, f))):
        o = old.get(s['id'])
        rows.append({'kind': kind, 'id': s['id'], 'voice': s['voice'], 'style': s['style'], 'direction': s['direction'],
                     'items': s['job'] + s['quest'] + s['thanks'] + list(s['sounds'].values()), 'cues': s['cues'],
                     'old': (o['job'] + o['quest'] + o['thanks'] + list(o['sounds'].values())) if o else None,
                     'oldDirection': o['direction'] if o else None})
        if AUDIO:
            c = [clip(os.path.join(here, AUDIO, s['id'], k + '.wav')) for k in KEYS]
            rows[-1]['src'], rows[-1]['secs'] = [x[0] for x in c], [x[1] for x in c]
tpl = open(os.path.join(here, 'sets-page-template.html')).read()
if PART:
    name = {'men': 'Merc Voices: Men', 'women': 'Merc Voices: Women', 'thralls': 'Thrall Voices'}[PART]
    tpl = tpl.replace('<title>Voice Sets Redo</title>', f'<title>{name}</title>').replace('<h1>Voice Sets Redo</h1>', f'<h1>{name}</h1>')
    tpl = re.sub(r'(<p class="lede">).*?(</p>)', lambda m: m.group(1) + f'The recorded redo, {len(rows)} sets: each item is its own call on the full model (gpt-realtime-2.1), with the set\'s direction and that item\'s cue. Click an item to play it, or ▶ all to play the set in order. Clips are peak-normalised. The grey text is the cue, and the struck-through text is the E-0293 line it replaced.' + m.group(2), tpl, count=1, flags=re.S)
open(sys.argv[1], 'w').write(tpl.replace('/*DATA*/', json.dumps(rows)))
print('ok', len(rows), os.path.getsize(sys.argv[1]) // 1024, 'KB')
