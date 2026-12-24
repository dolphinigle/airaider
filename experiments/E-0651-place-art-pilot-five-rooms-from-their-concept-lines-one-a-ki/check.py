"""Haiku reads each picture with its people standing in it: feet on the floor, sizes, who is hidden, does the room read as itself."""
import base64, io, json, os, re, shutil, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = pathlib.Path(__file__).resolve().parent
Q = """A scene from a side-view game: a room with game characters (cartoon proportions, big heads) pasted into it by code. Answer with one JSON object:
{"room":"what kind of room is this, in a few words","characters":number you count,"floating_or_misplaced":["which character, and what is wrong: feet in the air, in water, inside furniture, cut by a hard edge; empty if none"],"sizes_fit":true|false (do the characters fit the size of the furniture),"hidden":["any character mostly covered by another"],"behind":["any character standing behind a piece of furniture, and whether it looks right"],"looks_natural":0-10 for the room itself as a believable place,"odd":["anything odd in the room's own drawing"],"text_or_cross":true|false}"""
def one(f):
    im = Image.open(f).convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    c = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=Q)]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--system-prompt', 'You look at one picture closely and answer with one JSON object only.', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n', capture_output=True, text=True, timeout=150, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result'][-1]['result']; return f.stem, json.loads(re.search(r'\{.*\}', r, re.S).group(0))
if __name__ == '__main__':
    fs = [H/f'raw/shown/{r}.jpg' for r in sys.argv[1:]] or sorted((H/'raw/shown').glob('*.jpg'))
    with ThreadPoolExecutor(3) as ex:
        for n, j in ex.map(one, fs): (H/f'raw/places/{n}-check.json').write_text(json.dumps(j, indent=1)); print(n, json.dumps(j))
