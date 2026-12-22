"""Ear length, read by Haiku on the neutral face (top portrait): points on a 100 grid, code takes the ratio ear length / face height. python3 ears.py NAME=PNG.. ; three reads each, the median counts"""
import base64, io, json, os, re, shutil, statistics as st, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
SYS = '''You measure one portrait of an anime elf woman. Coordinates run 0 to 1000 left to right (x) and 0 to 1000 top to bottom (y) over the picture. Find the ear seen best. Reply with ONE JSON object and nothing else: {"shown": "full" | "partly" (hair covers part) | "hidden", "base": [x, y] the middle of where the ear leaves the head, "tip": [x, y] the ear's tip, "hairline": [x, y] the top of the forehead at the middle of the face, "chin": [x, y] the point of the chin}. If the ears are hidden, base and tip are null.'''
def one(f):
    im = Image.open(f).convert('RGB'); w, h = im.size; im = im.crop((int(w * .765), 0, w, h // 4)).resize((900, int(900 * (h // 4) / (w - int(w * .765))))); b = io.BytesIO(); im.save(b, 'PNG')
    c = [dict(type='image', source=dict(type='base64', media_type='image/png', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text='Measure.')]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--effort', 'low', '--system-prompt', SYS, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c))) + '\n', capture_output=True, text=True, timeout=120, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result'][-1]['result']; j = json.loads(re.search(r'\{.*\}', r, re.S).group(0)); W, H = im.size
    d = lambda a, b: (((a[0] - b[0]) * W) ** 2 + ((a[1] - b[1]) * H) ** 2) ** .5
    return j['shown'], round(d(j['base'], j['tip']) / d(j['hairline'], j['chin']), 2) if j.get('base') and j.get('tip') else None
def safe(f):
    for _ in range(2):
        try: return one(f)
        except Exception as e: err = str(e)[:60]
    return ('error ' + err, None)
A = [a.split('=') for a in sys.argv[1:]]
with TP(5) as e: R = list(e.map(safe, [f for _, f in A for _ in range(3)]))
for k, (n, f) in enumerate(A): r = R[3 * k:3 * k + 3]; v = [x[1] for x in r if x[1]]; print(n.ljust(30), 'ear / face', st.median(v) if v else '-', v, [x[0] for x in r])
