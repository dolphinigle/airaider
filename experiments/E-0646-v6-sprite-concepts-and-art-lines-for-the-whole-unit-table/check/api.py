"""Redrawn sheets on the paid API: GPT Image 2.6 Sunburst High (D-1103 point 2350), prompt verbatim, layout and splash as the two inputs.  python3 -B check/api.py SHEET ..
Only on the designer's word; usage and $ in redraw1/cost.json
New people straight into the set: SET=pose10 python3 -B check/ready.py ID .. (prompts and inputs), then SHEETS=/mnt/work/airaider-splash/pages/pose10 LANES=6 python3 -B check/api.py SHEET .."""
import base64, json, os, re, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
R = os.environ.get('SHEETS', '/mnt/work/airaider-splash/pages/redraw1/sheet'); C = R + '/cost.json' if 'SHEETS' in os.environ else R + '/../cost.json'
KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open('/mnt/work/airaider/1/.env').read(), re.M)[1].strip().strip('"\'')
def one(m):
    o = f'{R}/out/{m}.png'
    if os.path.exists(o): return print(m, 'is drawn')
    pics = json.load(open(R + '/jobs.json'))[m]; b = 'x7Qairaider'; t = time.time()
    f = dict(model='gpt-image-2.6-sunburst', prompt=open(f'{R}/prompts/{m}.txt').read(), size='1280x1008', quality='high', background='opaque', output_format='png', n='1')
    body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in f.items())
    for i, p in enumerate(pics): body += f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{i}.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + open(p, 'rb').read() + b'\r\n'
    body += f'--{b}--\r\n'.encode()
    try: j = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/edits', body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'multipart/form-data; boundary=' + b}), timeout=600).read())
    except urllib.error.HTTPError as e: return print(m, e.code, re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:400]), flush=True)
    open(o + '.part', 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); os.replace(o + '.part', o)
    u = j['usage']; ii = (u.get('input_tokens_details') or {}).get('image_tokens', 0)
    return m, dict(usd=((u['input_tokens'] - ii) * 5 + ii * 8 + u['output_tokens'] * 30) / 1e6, out=u['output_tokens'], inp=u['input_tokens'], s=int(time.time() - t))
with ThreadPoolExecutor(int(os.environ.get('LANES', 2))) as ex: N = [x for x in ex.map(one, sys.argv[1:]) if x]
D = json.load(open(C)) if os.path.exists(C) else {}; D.update(N); json.dump(D, open(C, 'w'), indent=1); print(N, '$%.3f in all' % sum(x['usd'] for x in D.values()))
