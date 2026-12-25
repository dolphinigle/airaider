"""splashes on the paid API, only on the designer's word (point 2350: gpt-image-2.6-sunburst, high): PILOT=pilot-splash python3 -B api.py NAME... (splash-<id>); one try each, the cost from the answer's own token counts"""
import base64, concurrent.futures as cf, json, os, sys, urllib.request, urllib.error, twenty as T
KEY = next(l.split('=', 1)[1].strip().strip('"\'') for l in open('/mnt/work/airaider/.env') if l.startswith('OPENAI_API_KEY='))
def one(n):
    o = f'{T.W}/out/{n}.png'
    if os.path.exists(o): return n, 'there already', 0
    b = {'model': 'gpt-image-2.6-sunburst', 'prompt': open(f'{T.E.HERE}/prompts/{n}.txt').read(), 'size': '1024x1024', 'quality': 'high', 'background': 'opaque', 'output_format': 'png', 'n': 1}
    q = urllib.request.Request('https://api.openai.com/v1/images/generations', json.dumps(b).encode(), {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
    try: r = json.load(urllib.request.urlopen(q, timeout=400))
    except urllib.error.HTTPError as e: return n, f'FAILED {e.code} ' + e.read().decode()[:400], 0
    except Exception as e: return n, 'FAILED ' + str(e)[:200], 0
    open(o, 'wb').write(base64.b64decode(r['data'][0]['b64_json'])); u = r['usage']; return n, u, (u['input_tokens'] * 5 + u['output_tokens'] * 30) / 1e6
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(5) as e: R = list(e.map(one, sys.argv[1:]))
    for x in R: print(*x)
    json.dump([{'name': n, 'usage': u, 'usd': round(c, 4)} for n, u, c in R], open(T.E.HERE + '/api-cost.json', 'w'), indent=1); print('$', round(sum(x[2] for x in R), 3))
