"""Splashes from redraw2/prompts on the paid API, GPT Image 2.6 Sunburst High (D-1103 point 2350), then the faces cut.  python3 -B check/api_splash.py ID ..
Only on the designer's word; drawn ones are skipped; usage and $ in redraw2/cost.json"""
import base64, glob, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); R = '/mnt/work/airaider-splash/pages/redraw2'; C = R + '/cost.json'; KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open('/mnt/work/airaider/1/.env').read(), re.M)[1].strip().strip('"\'')
def one(i):
    o = f'{R}/pics/{i}.png'; k = f'{R}/keyed/{i}.png'; t = time.time()
    if os.path.exists(o): return print(i, 'is drawn')
    for f in (o, k): os.makedirs(os.path.dirname(f), exist_ok=True)
    body = json.dumps(dict(model='gpt-image-2.6-sunburst', prompt=open(f'{R}/prompts/{i}.txt').read(), size='1024x1024', quality='high', background='opaque', output_format='png', n=1)).encode()
    try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/generations', body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'}), timeout=600).read())
    except urllib.error.HTTPError as e: return print(i, e.code, re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:400]), flush=True)
    open(o + '.part', 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); os.replace(o + '.part', o); u = j['usage']
    p = subprocess.run(['python3', '-B', glob.glob(H + '/../../E-0619-*/facekey.py')[0], o, k], capture_output=True, text=True); print(i, 'faces', 'cut' if p.returncode == 0 else 'NOT CUT ' + p.stderr[-200:], flush=True)
    return i, dict(usd=(u['input_tokens'] * 5 + u['output_tokens'] * 30) / 1e6, out=u['output_tokens'], inp=u['input_tokens'], s=int(time.time() - t))
with ThreadPoolExecutor(int(os.environ.get("LANES", 4))) as ex: N = [x for x in ex.map(one, sys.argv[1:]) if x]
D = json.load(open(C)) if os.path.exists(C) else {}; D.update(N); json.dump(D, open(C, 'w'), indent=1); print(N, '$%.3f in all' % sum(x['usd'] for x in D.values()))
