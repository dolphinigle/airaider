"""E-0663 api.py for this folder. Draws a jobs file (id, then reference pictures) on the paid API, GPT Image 2.6 Sunburst: High, drafts too (D-1103 points 2350, 2364). python3 api.py jobs.txt [id ..] -> raw/pics/ID.png, usage and $ in raw/cost.json; drawn ones are skipped"""
# A square needs its size agreed with the designer first (D-1103 points 2671, 2673): SQUARE=1280x1280 python3 api.py ..
import base64, io, json, os, re, sys, threading, time, urllib.error, urllib.request, uuid
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); C = 'raw/cost.json'; lock = threading.Lock(); SIZE = '2048x1152'; Q = 'high'
KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open('/mnt/work/airaider/1/.env').read(), re.M)[1].strip().strip('"\'')
def one(job):
    i, *refs = job
    if os.path.exists(f'raw/pics/{i}.png'): return print(i, 'is drawn')
    b = uuid.uuid4().hex; w = io.BytesIO(); t = time.time()
    D0 = dict(model='gpt-image-2.6-sunburst', prompt=open(f'prompts/{i}.txt').read(), size='1568x2048' if 'an upright card' in open(f'prompts/{i}.txt').read() else os.environ['SQUARE'] if '1:1 square' in open(f'prompts/{i}.txt').read() else '1152x2048' if '9:16 portrait' in open(f'prompts/{i}.txt').read() else '2048x1152', quality=Q, background='transparent' if 'fully transparent' in open(f'prompts/{i}.txt').read() else 'opaque', output_format='png', n='1')
    for k, v in D0.items(): w.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    for n, r in enumerate(refs): w.write(f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="image{n + 1}.{r[-3:]}"\r\nContent-Type: image/{"jpeg" if r.endswith("jpg") else "png"}\r\n\r\n'.encode() + open(r, 'rb').read() + b'\r\n')
    w.write(f'--{b}--\r\n'.encode())
    for k in range(3):
        try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/' + ('edits' if refs else 'generations'), w.getvalue() if refs else json.dumps({**D0, 'n': 1}).encode(), {'Authorization': 'Bearer ' + KEY, 'Content-Type': f'multipart/form-data; boundary={b}' if refs else 'application/json'}), timeout=600).read()); break
        except urllib.error.HTTPError as e:
            print(i, e.code, re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:300]), flush=True)
            if e.code not in (429, 500, 502, 503): return
            time.sleep(20 * (k + 1))
    else: return
    open(f'raw/pics/{i}.tmp', 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); os.replace(f'raw/pics/{i}.tmp', f'raw/pics/{i}.png'); u = j['usage']; ii = (u.get('input_tokens_details') or {}).get('image_tokens', 0); usd = ((u['input_tokens'] - ii) * 5 + ii * 8 + u['output_tokens'] * 30) / 1e6
    with lock: D = json.load(open(C)) if os.path.exists(C) else {}; D[i] = dict(usd=usd + D.get(i, {}).get('usd', 0), out=u['output_tokens'], inp=u['input_tokens']); json.dump(D, open(C, 'w'), indent=1)
    print(i, f'{time.time() - t:.0f}s ${usd:.3f}', flush=True)
J = [l.split() for l in open(sys.argv[1]) if l.strip()]; J = [j for j in J if not sys.argv[2:] or j[0] in sys.argv[2:]]
with ThreadPoolExecutor(10) as ex: list(ex.map(one, J))
