# E-0542 (E-0539's script): the fixed events' pictures on the OpenAI Batch API (the designer, 2026-12-16: "use batch api instead"): one edit an event with the
# style reference attached, gpt-image at medium, 1536x1024. batch.py submit [ID ...] | poll (saves what is done as the game's webp; again for the rest)
import base64, io, json, os, re, sys, time, urllib.request, urllib.error, uuid
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + '/../..'); ST = H + '/batches.json'
KEY = re.search(r'^OPENAI_API_KEY=(.*)$', open(R + '/.env').read(), re.M)[1].strip().strip('"\'')
OUT = os.path.expanduser('~/airaider/assets/v5/public/img/events/')
def api(path, data=None, ctype='application/json'):
    q = urllib.request.Request('https://api.openai.com/v1/' + path, data=data, headers={'Authorization': 'Bearer ' + KEY, **({'Content-Type': ctype} if data else {})})
    try: return urllib.request.urlopen(q, timeout=600).read()
    except urllib.error.HTTPError as e: sys.exit(f'{path} {e.code} ' + re.sub(r'sk-[\w*.-]+', 'sk-…', e.read().decode()[:400]))
def upload(buf, name, kind, purpose):
    b = uuid.uuid4().hex
    body = (f'--{b}\r\nContent-Disposition: form-data; name="purpose"\r\n\r\n{purpose}\r\n--{b}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\nContent-Type: {kind}\r\n\r\n').encode() + buf + f'\r\n--{b}--\r\n'.encode()
    return json.loads(api('files', body, 'multipart/form-data; boundary=' + b))['id']
st = json.load(open(ST)) if os.path.exists(ST) else {'ref': None, 'batches': [], 'usd': 0}
if sys.argv[1] == 'submit':
    ids = sys.argv[2:] or [f[:-4] for f in sorted(os.listdir(H + '/prompts'))]
    ids = [i for i in ids if not os.path.exists(OUT + i + '.webp')]
    import glob
    if not st['ref']: st['ref'] = upload(open(glob.glob(R + '/experiments/E-0517-*/raw/style-ref.png')[0], 'rb').read(), 'style-ref.png', 'image/png', 'vision')
    for k in range(0, len(ids), 60):
        part = ids[k:k + 60]
        lines = ''.join(json.dumps({'custom_id': i, 'method': 'POST', 'url': '/v1/images/edits', 'body': {'model': 'gpt-image-2.5-sunburst', 'prompt': open(f'{H}/prompts/{i}.txt').read(), 'size': '1536x1024', 'quality': 'medium', 'images': [{'file_id': st['ref']}]}}) + '\n' for i in part)
        f = upload(lines.encode(), 'fixed.jsonl', 'application/jsonl', 'batch')
        b = json.loads(api('batches', json.dumps({'input_file_id': f, 'endpoint': '/v1/images/edits', 'completion_window': '24h'}).encode()))
        st['batches'].append({'id': b['id'], 'n': len(part), 'saved': False}); json.dump(st, open(ST, 'w'), indent=1); print(b['id'], len(part), b['status'])
else:
    from PIL import Image
    open_ = 0
    for x in st['batches']:
        if x['saved']: continue
        b = json.loads(api('batches/' + x['id'])); print(x['id'], b['status'], b['request_counts'])
        if b['status'] not in ('completed', 'expired', 'failed', 'cancelled'): open_ += 1; continue
        if b.get('error_file_id'): print('  errors', api(f"files/{b['error_file_id']}/content").decode()[:800])
        if b.get('errors'): print('  ', json.dumps(b['errors'])[:500])
        for l in (api(f"files/{b['output_file_id']}/content").splitlines() if b.get('output_file_id') else []):
            o = json.loads(l); body = (o.get('response') or {}).get('body') or {}
            if not body.get('data'): print('  no image', o['custom_id'], json.dumps(body)[:200]); continue
            p = OUT + o['custom_id'] + '.webp'; im = Image.open(io.BytesIO(base64.b64decode(body['data'][0]['b64_json'])))
            im.convert('RGB').save(p + '.tmp', 'WEBP', quality=90, method=4); os.replace(p + '.tmp', p)
            u = body.get('usage') or {}; ii = (u.get('input_tokens_details') or {}).get('image_tokens', 0)
            st['usd'] += ((u.get('input_tokens', 0) - ii) * 5 + ii * 8 + u.get('output_tokens', 0) * 30) / 2e6
        x['saved'] = True; json.dump(st, open(ST, 'w'), indent=1)
    print('open', open_, 'in the game', sum(f.startswith('KE-') for f in os.listdir(OUT)), f"of 33, ${st['usd']:.2f}")
    sys.exit(3 if open_ else 0)
