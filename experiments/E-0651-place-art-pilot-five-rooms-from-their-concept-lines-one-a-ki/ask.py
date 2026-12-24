"""One question to Haiku about pictures: python3 ask.py "question" pic.png ... (paths under raw/)"""
import base64, io, json, os, sys, shutil, subprocess, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
RAW = pathlib.Path(__file__).resolve().parent/'raw'
def one(f, q):
    im = Image.open(RAW/f).convert('RGB'); im.thumbnail((1500, 1500)); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    c = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=q)]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n', capture_output=True, text=True, timeout=150, env=env, cwd=tempfile.gettempdir())
    return f, [json.loads(l) for l in p.stdout.splitlines() if '"type":"result"' in l][-1]['result']
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for f, r in ex.map(lambda f: one(f, sys.argv[1]), sys.argv[2:]): print(f, '::', r.replace('\n', ' '))
