"""E-0528 part A: one logged call to xAI images. Every call appends to calls.jsonl (no key, no prompt bytes beyond 120 chars)."""
import base64, io, json, os, subprocess, time, urllib.request, urllib.error
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KEY = subprocess.run(['bash', '-c', 'grep "^XAI_API_KEY=" ~/airaider/1/.env | cut -d= -f2-'], capture_output=True, text=True).stdout.strip()
LOG = os.path.join(HERE, 'calls.jsonl')

def spent():
    if not os.path.exists(LOG): return 0.0
    return sum(json.loads(l).get('usd') or 0 for l in open(LOG))

def call(ep, body, tag, cap=6.0, part='?'):
    if spent() > cap - 0.1: raise SystemExit(f'spend cap reached: ${spent():.2f}')
    body = {'response_format': 'b64_json', **body}
    req = urllib.request.Request(f'https://api.x.ai/v1/images/{ep}', data=json.dumps(body).encode(), method='POST',
                                 headers={'content-type': 'application/json', 'authorization': f'Bearer {KEY}'})
    t0 = time.time(); rec = {'tag': tag, 'part': part, 'ep': ep, 'params': {k: v for k, v in body.items() if k not in ('prompt', 'image', 'images', 'response_format')},
                             'prompt': (body.get('prompt') or '')[:120], 'inputs': len(body.get('images') or ([1] if body.get('image') else []))}
    try:
        with urllib.request.urlopen(req, timeout=300) as r: d = json.loads(r.read()); rec['status'] = r.status
    except urllib.error.HTTPError as e:
        rec.update(status=e.code, error=e.read().decode()[:400], secs=round(time.time() - t0, 1), usd=0)
        open(LOG, 'a').write(json.dumps(rec) + '\n'); return rec, None
    rec['secs'] = round(time.time() - t0, 1)
    u = d.get('usage') or {}
    rec['usd'] = (u.get('cost_in_usd_ticks') or 0) / 1e10; rec['usage'] = {k: v for k, v in u.items() if k != 'cost_in_usd_ticks'}
    rec['model_served'] = d.get('model')
    out = []
    for i, x in enumerate(d.get('data') or []):
        b = base64.b64decode(x['b64_json']); im = Image.open(io.BytesIO(b))
        ext = {'JPEG': 'jpg', 'PNG': 'png', 'WEBP': 'webp'}.get(im.format, 'bin')
        p = os.path.join(HERE, 'raw', f'{tag}{"-" + str(i) if i else ""}.{ext}'); open(p, 'wb').write(b)
        out.append(p)
        if i == 0: rec.update(w=im.size[0], h=im.size[1], fmt=im.format, mode=im.mode, bytes=len(b), mime=x.get('mime_type'), revised=(x.get('revised_prompt') or '')[:200])
    open(LOG, 'a').write(json.dumps(rec) + '\n')
    return rec, out
