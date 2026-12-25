"""Draws event pictures again on the paid API, GPT Image 2.6 Sunburst High (D-1103 point 2350), their prompts verbatim; the old pictures stay until take-over. python3 redraw_api.py ID .. | all  -> /mnt/work/airaider-events/redraw/ID.png, usage and $ in redraw/cost.json; drawn ones are skipped"""
import base64, json, os, re, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
B = '/mnt/work/airaider-events/'; O = B + 'redraw/'; os.makedirs(O, exist_ok=True); C = O + 'cost.json'; lock = threading.Lock()
KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open('/mnt/work/airaider/1/.env').read(), re.M)[1].strip().strip('"\'')
def one(i):
    if os.path.exists(f'{O}{i}.png'): return print(i, 'is drawn')
    body = json.dumps(dict(model='gpt-image-2.6-sunburst', prompt=open(next(p for p in (f'{O}prompts/{i}.txt', f'{B}prompts/{i}.txt') if os.path.exists(p))).read(), size='1536x1024', quality='high', background='opaque', output_format='png', n=1)).encode(); t = time.time()
    for k in range(4):
        try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/generations', body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'}), timeout=600).read()); break
        except urllib.error.HTTPError as e:
            m = re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:300]); print(i, e.code, m, flush=True)
            if e.code not in (429, 500, 502, 503): return
            time.sleep(20 * (k + 1))
    else: return
    open(f'{O}{i}.tmp', 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); os.replace(f'{O}{i}.tmp', f'{O}{i}.png'); u = j['usage']; ii = (u.get('input_tokens_details') or {}).get('image_tokens', 0)
    usd = ((u['input_tokens'] - ii) * 5 + ii * 8 + u['output_tokens'] * 30) / 1e6
    with lock: D = json.load(open(C)) if os.path.exists(C) else {}; D[i] = dict(usd=usd, out=u['output_tokens'], inp=u['input_tokens']); json.dump(D, open(C, 'w'), indent=1)
    print(i, f'{time.time()-t:.0f}s ${usd:.4f}', u['output_tokens'], 'tokens out', flush=True)
if __name__ == '__main__':
    L = json.load(open('table/art/redo-api.json')) if sys.argv[1:] == ['all'] else sys.argv[1:]
    with ThreadPoolExecutor(int(os.environ.get("LANES", 4))) as ex: list(ex.map(one, L))
    D = json.load(open(C)) if os.path.exists(C) else {}; print(len(D), 'drawn, $%.3f' % sum(x['usd'] for x in D.values()))
