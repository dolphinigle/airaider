# E-0365: the listening page: per set, its 12 items as one take cut (E-0293, shipped), per item on mini, per item on full.
# Every clip is peak-normalised per set and method to -3 dBFS (as port-voices.mjs does) and embedded as mp3 data URIs.
# python3 build-page.py <out.html>
import json, sys, os, base64, subprocess, wave, array, html
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, '..', 'E-0293-voice-sets-251-archetype-and-gender-sets-on-openai-realtime-')
SETS = {s['id']: s for s in json.load(open(f'{src}/sets-men.json')) + json.load(open(f'{src}/sets-women.json'))}
IDS = ['tsundere--man', 'grump--man', 'blood-knight--man', 'flatterer--man', 'masochist--man', 'genki--woman', 'onee-san--woman', 'nerd--woman']
KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
METHODS = [('take', 'One take, cut', f'{src}/raw/full/cut/{{id}}/{{k}}.wav'), ('mini', 'Per item, mini', f'{here}/raw/mini/{{id}}/{{k}}.wav'), ('full', 'Per item, full', f'{here}/raw/full/{{id}}/{{k}}.wav')]
def read(p):
    if not os.path.exists(p): return None
    with wave.open(p) as w: return array.array('h', w.readframes(w.getnframes()))
def mp3(a):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=a.tobytes(), capture_output=True, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode()
take = {i: json.load(open(f'{src}/raw/full/{i}.json')) for i in IDS}
data = []
for i in IDS:
    s = SETS[i]; row = {'id': i, 'voice': s['voice'], 'style': s['style'], 'direction': s['direction'], 'items': [], 'flags': take[i]['bad']}
    texts = s['job'] + s['quest'] + s['thanks'] + [s['sounds'][k] for k in KEYS[6:]]
    clips = {m: {k: read(p.format(id=i, k=k)) for k in KEYS} for m, _, p in METHODS}
    gain = {}
    for m in clips:
        peak = max([max(map(abs, a)) for a in clips[m].values() if a] or [1])
        gain[m] = 0.708 * 32767 / max(peak, 1)
    for n, k in enumerate(KEYS):
        it = {'key': k, 'text': texts[n], 'cue': s['cues'][n]}
        for m in clips:
            a = clips[m][k]
            it[m] = mp3(array.array('h', (max(-32768, min(32767, int(x * gain[m]))) for x in a))) if a else None
            it[m + 's'] = round(len(a) / 24000, 2) if a else None
        it['takeBad'] = any(b.startswith(k + ' ') for b in take[i]['bad'])
        row['items'].append(it)
    data.append(row)
tpl = open(os.path.join(here, 'page-template.html')).read()
open(sys.argv[1], 'w').write(tpl.replace('/*DATA*/', json.dumps(data)))
print('ok', os.path.getsize(sys.argv[1]) // 1024, 'KB')
