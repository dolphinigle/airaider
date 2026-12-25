"""Draws on the paid API, GPT Image 2.6 Sunburst (the designer: the subscription is out; medium for drafts, high once final, pt 2358).
python3 api.py <medium|high> <WxH> id[:ref.png,ref2.png] ...   prompts/<id>.txt -> raw/pics/tall/<id>.png (3:2, trim.py cuts it to 16:9); cost in raw/cost.json; drawn ones are skipped"""
import base64, io, json, os, re, sys, threading, time, urllib.error, urllib.request, uuid
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); C = 'raw/cost.json'; lock = threading.Lock(); Q, SIZE = sys.argv[1:3]; assert Q in ('medium', 'high')
KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open('/mnt/work/airaider/.env').read(), re.M)[1].strip().strip('"\'')
def one(job):
    i, _, r = job.partition(':'); refs = [x for x in r.split(',') if x]; f = f'raw/pics/tall/{i}.png'
    if os.path.exists(f): return print(i, 'is drawn')
    if not refs and 'attached picture' in open(f'prompts/{i}.txt').read(): return print(i, 'NOT DRAWN: the prompt speaks of an attached picture, name it: id:raw/mercs/id.png')   # the mage's study was drawn without it
    P = dict(model='gpt-image-2.6-sunburst', prompt=open(f'prompts/{i}.txt').read(), size=SIZE, quality=Q, background='opaque', output_format='png'); t = time.time(); H = {'Authorization': 'Bearer '+KEY}
    if refs:
        b = uuid.uuid4().hex; w = io.BytesIO(); url = 'edits'; H['Content-Type'] = f'multipart/form-data; boundary={b}'
        for k, v in P.items(): w.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        for n, r in enumerate(refs): w.write(f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="image{n+1}.{r[-3:]}"\r\nContent-Type: image/{"jpeg" if r.endswith("jpg") else "png"}\r\n\r\n'.encode()+open(r, 'rb').read()+b'\r\n')
        w.write(f'--{b}--\r\n'.encode()); body = w.getvalue()
    else: url = 'generations'; H['Content-Type'] = 'application/json'; body = json.dumps(P).encode()
    for k in range(3):
        try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/'+url, body, H), timeout=600).read()); break
        except urllib.error.HTTPError as e:
            print(i, e.code, re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:300]), flush=True)
            if e.code not in (429, 500, 502, 503): return
            time.sleep(20*(k+1))
    else: return
    os.makedirs(os.path.dirname(f), exist_ok=True); open(f+'.tmp', 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); os.replace(f+'.tmp', f); u = j['usage']; ii = (u.get('input_tokens_details') or {}).get('image_tokens', 0); usd = ((u['input_tokens']-ii)*5+ii*8+u['output_tokens']*30)/1e6
    with lock: D = json.load(open(C)) if os.path.exists(C) else {}; D[i] = dict(usd=round(usd, 4), quality=Q, size=SIZE); json.dump(D, open(C, 'w'), indent=1)
    print(i, f'{time.time()-t:.0f}s ${usd:.3f}', flush=True)
with ThreadPoolExecutor(int(os.environ.get('AT_ONCE', 8))) as ex: list(ex.map(one, sys.argv[3:]))
