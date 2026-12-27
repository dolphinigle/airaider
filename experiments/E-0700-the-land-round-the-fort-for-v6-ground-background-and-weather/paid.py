"""One picture on the paid API, only on the designer's word (round 22): python3 paid.py <prompt id> <WxH> <attached picture>   -> raw/pics/<id>.png; gpt-image-2.6-sunburst, high, images/edits; no retries; tokens and cost go to paid-cost.json"""
import base64, json, os, sys, time, uuid, urllib.request, urllib.error
i, size, ref = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); o = f'{H}/raw/pics/{i}.png'
if os.path.exists(o): sys.exit(i + ' is there already')
KEY = next(l.split('=', 1)[1].strip().strip('"\'') for l in open('/mnt/work/airaider/.env') if l.startswith('OPENAI_API_KEY=')); b = uuid.uuid4().hex; t0 = time.time()
F = {'model': 'gpt-image-2.6-sunburst', 'prompt': open(f'{H}/prompts/{i}.txt').read(), 'size': size, 'quality': 'high', 'background': 'opaque', 'output_format': 'png', 'n': '1'}
body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in F.items()) + f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="picture.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + open(ref, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
try: r = json.load(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/edits', body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'multipart/form-data; boundary=' + b}), timeout=900))
except urllib.error.HTTPError as e: sys.exit(f'{i} FAILED {e.code} ' + e.read().decode()[:500])
open(o, 'wb').write(base64.b64decode(r['data'][0]['b64_json'])); u = r['usage']; d = u.get('input_tokens_details', {}); usd = (d.get('text_tokens', 0)*5+d.get('image_tokens', u['input_tokens'])*8+u['output_tokens']*30)/1e6
import fcntl; lk = open(H + '/raw/paid.lock', 'w'); fcntl.flock(lk, fcntl.LOCK_EX); f = H + '/paid-cost.json'; C = json.load(open(f)) if os.path.exists(f) else []; C.append({'id': i, 'size': size, 'usage': u, 'usd': round(usd, 4)}); json.dump(C, open(f, 'w'), indent=1); print(i, f'{time.time()-t0:.0f}s', u, f'about ${usd:.3f}')
