"""Haiku looks at one empty room picture: people, text, does it read as the room, anything odd, how colourful; code measures light and colour.  python3 look.py mine-T1-D ..."""
import base64, io, json, sys, pathlib, re, os, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image; import numpy as np
RAW = pathlib.Path(__file__).resolve().parent/'raw'
Q = 'An empty room of a side-view fantasy game. One JSON object: {"room":"what room is this","people_painted_in":true|false,"text":true|false,"floor_reaches_bottom_edge":true|false,"colourful":0-10,"natural":0-10 (a believable real place, 0 = garish or fake),"main_colours":["..."],"odd":["anything drawn wrong, empty if none"]}'
def one(n):
    im = Image.open(RAW/f'pics/{n}.png').convert('RGB'); im.thumbnail((1400, 1400)); a = np.asarray(im).astype(float); r, g, y = a[..., 0]-a[..., 1], (a[..., 0]+a[..., 1])/2-a[..., 2], a@[.299, .587, .114]/255
    col = float(np.hypot(r.std(), g.std())+.3*np.hypot(r.mean(), g.mean())); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    c = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=Q)]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--system-prompt', 'You look at one picture closely and answer with one JSON object only.', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n', capture_output=True, text=True, timeout=150, env=env, cwd=tempfile.gettempdir())
    x = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; x = [q for q in x if q.get('type') == 'result'][-1]['result']; return n, round(float(y.mean()), 2), round(col), json.loads(re.search(r'\{.*\}', x, re.S).group(0))
with ThreadPoolExecutor(4) as ex:
    for n, l, c, j in ex.map(one, sys.argv[1:]): print(n, 'light', l, 'colour', c, json.dumps(j))
