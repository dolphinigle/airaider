"""the sprite sheets on the paid API, only on the designer's word (D-1103 point 2350): splash and layout attached, as Codex gets them.
  PILOT=pilot-rest python3 -B sheet_api.py N [ID...]   N at once, without names all of rest.py's sheets -> <W>/out/sheet-ID.png, what is there stays; costs in <pilot>/sheet-cost.json from the answer's own token counts"""
import base64, concurrent.futures as cf, json, os, sys, threading, time, uuid, urllib.request, urllib.error, twenty as T
E, J, W = T.E, T.E.J, T.W; ALL = sorted((t['id'] for t in E.DATA), key=len, reverse=True); f = E.HERE + '/sheet-cost.json'; C = J(f) if os.path.exists(f) else []; L = threading.Lock(); STOP = []
KEY = next(l.split('=', 1)[1].strip().strip('"\'') for l in open('/mnt/work/airaider/.env') if l.startswith('OPENAI_API_KEY='))
def lines(ids):
    """table 4 of these enemies into the pilot, then their prompts"""
    p = E.HERE + '/table/art.json'; A = {x['id']: x for x in J(p)} if os.path.exists(p) else {}
    for i in ids: k = next(a for a in ALL if i.startswith(a + '-')); A[i] = {**next(x for x in J(f'{T.HERE}/art/{k}.json') if x['id'] == i[len(k) + 1:]), 'id': i}
    json.dump(list(A.values()), open(p, 'w'), indent=1, ensure_ascii=False); E.sheets()
def post(i):
    b = uuid.uuid4().hex; o = b''
    for k, v in dict(model='gpt-image-2.6-sunburst', prompt=open(f'{E.HERE}/prompts/sheet-{i}.txt').read(), size='1280x1008', quality='high', background='opaque', output_format='png', n='1').items(): o += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for n, p in enumerate((W + '/in/template.png', f'{W}/out/splash-{i}.png')): o += f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{n}.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + open(p, 'rb').read() + b'\r\n'
    return json.load(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/edits', o + f'--{b}--\r\n'.encode(), {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'multipart/form-data; boundary=' + b}), timeout=500))
def one(i):
    o = f'{W}/out/sheet-{i}.png'; t0 = time.time(); w = ''
    if os.path.exists(o): return print(i, 'there already')
    for t in range(4):
        if STOP: return
        try: r = post(i); break
        except urllib.error.HTTPError as e: w = f'FAILED {e.code} ' + e.read().decode()[:300]
        except Exception as e: w = 'FAILED ' + str(e)[:200]
        if any(z in w for z in ('insufficient_quota', 'billing', 'invalid_api_key')): STOP.append(w); break
        if 'FAILED 4' in w and 'FAILED 429' not in w and t: break   # a refusal: once more with the same prompt, then left for the designer
        time.sleep(20 * (t + 1))
    else: return print(i, w, flush=True)
    if 'r' not in locals(): return print(i, w, flush=True)
    open(o, 'wb').write(base64.b64decode(r['data'][0]['b64_json'])); u = r['usage']; m = (u.get('input_tokens_details') or {}).get('image_tokens', 0); c = ((u['input_tokens'] - m) * 5 + m * 8 + u['output_tokens'] * 30) / 1e6
    with L: C.append({'name': 'sheet-' + i, 'usage': u, 'usd': round(c, 4)}); json.dump(C, open(f, 'w'), indent=1); print(time.strftime('%H:%M'), i, 'ok $', round(c, 4), 'in text', u['input_tokens'] - m, 'image', m, 'out', u['output_tokens'], round(time.time() - t0), 's', flush=True)
if __name__ == '__main__':
    ids = sys.argv[2:] or [k[6:] for k in J(W + '/sheet.json') if k.startswith('sheet-')]   # without names: all that rest.py made ready
    if sys.argv[2:]: lines(ids)
    with cf.ThreadPoolExecutor(int(sys.argv[1])) as e: list(e.map(one, ids))
    print('END $', round(sum(x['usd'] for x in C), 3), 'for', len(C), STOP[:1], flush=True)
