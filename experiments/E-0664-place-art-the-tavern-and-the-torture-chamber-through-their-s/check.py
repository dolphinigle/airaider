"""Haiku reads each room: ceiling, floor at the front, people, gore, windows, the room's things, its materials.  python3 check.py [id ...] -> raw/check.json"""
import base64, io, json, os, re, shutil, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; C = H/'raw/check.json'
Q = """This is one room of a side-view fantasy game. Look closely and answer with only JSON:
{"room":"what kind of room it is, in 3 words","walls":"what the walls are built of","ceiling":"is a ceiling, roof or row of ceiling beams visible along the top edge? none, or what and what share of the picture's height","front_floor":"is the floor along the bottom clear and level across the whole width? yes, or what stands in the way and where","people":"how many people, what they are doing, are all of them clearly adults and dressed; none if none","blood":"any blood, bodies or gore? no, or what","windows":"none, or what shows through them","things":["the main things in the room, up to 8"],"text":"any letters or numbers? no, or what","light":"bright, medium or dark","oddities":"anything drawn wrong, or none"}"""
def one(i):
    im = Image.open(H/f'raw/pics/{i}.png').convert('RGB').resize((1568, 882), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    m = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=Q)]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    for _ in range(3):
        try:
            p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=json.dumps(dict(type='user', message=dict(role='user', content=m)))+'\n', capture_output=True, text=True, timeout=100, env=env, cwd=tempfile.gettempdir())
            t = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; t = [x['result'] for x in t if x.get('type') == 'result'][0]; return i, json.loads(t[t.index('{'):t.rindex('}')+1])
        except Exception as e: err = repr(e)
    return i, dict(error=err)
if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(p.stem for p in (H/'raw/pics').glob('*.png'))
    with ThreadPoolExecutor(6) as ex: D = dict(ex.map(one, ids))
    A = json.loads(C.read_text()) if C.exists() else {}; A.update(D); C.write_text(json.dumps(A, indent=1))
    for i, d in D.items(): print('##', i); [print('  ', k+':', v) for k, v in d.items()]
