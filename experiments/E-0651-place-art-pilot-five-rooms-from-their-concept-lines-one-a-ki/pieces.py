"""Haiku lists every loose piece standing on each room's floor, with its box: these make the front layer (depth by where a piece meets the floor)."""
import base64, io, json, os, re, shutil, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
RAW = pathlib.Path(__file__).resolve().parent/'raw'
Q = """An empty room of a side-view game, seen straight on and very slightly from above. List every separate piece that STANDS OUT ON THE FLOOR, away from the back wall, so that a person could stand or walk behind it: stools, chairs, benches, tables, barrels, crates, piles, carts, stands. Leave out what is built into or stands against the back wall, and the floor itself, rails and rugs. One JSON object: {"pieces":[{"what":"a plain exact description to find it by, 3 to 10 words","x0":,"y0":,"x1":,"y1":}]} with the box in percent of the picture (0-100, y from the top; y1 is where it meets the floor nearest to us)."""
def one(room):
    im = Image.open(RAW/f'pics/{room}.png').convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    c = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=Q)]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--system-prompt', 'You look at one picture closely and answer with one JSON object only.', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n', capture_output=True, text=True, timeout=150, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result'][-1]['result']; j = json.loads(re.search(r'\{.*\}', r, re.S).group(0)); (RAW/f'places/{room}-pieces.json').write_text(json.dumps(j, indent=1)); return room, j
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        for r, j in ex.map(one, sys.argv[1:] or ['mine-T1', 'port-T2', 'warroom-T3', 'pillory-T3', 'bathhouse-T4']):
            print(r); [print('  ', q['what'], [q[k] for k in ('x0', 'y0', 'x1', 'y1')]) for q in j['pieces']]
