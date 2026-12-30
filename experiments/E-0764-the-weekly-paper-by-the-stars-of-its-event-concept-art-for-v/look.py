#!/usr/bin/env python3
"""Haiku looks at papers: look.py a-1 a-2 ... -> raw/look/<id>.txt"""
import base64, io, json, os, subprocess, sys, concurrent.futures as cf
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/look', exist_ok=True)
Q = open('prompts/look.txt').read()
def b(im):
    f = io.BytesIO(); im.convert('RGB').save(f, 'JPEG', quality=92); return {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(f.getvalue()).decode()}}
def one(i):
    im = Image.open(f'raw/pics/{i}.png'); w, h = im.size; ev = Image.open(f'raw/ref/star{i[-1]}.png').resize((900, 600))
    c = [b(im), b(im.crop((0, 0, w // 2, h)).resize((w, h * 2))), b(im.crop((w // 2, 0, w, h)).resize((w, h * 2))), b(ev), {'type': 'text', 'text': Q}]
    r = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', ''], input=json.dumps({'type': 'user', 'message': {'role': 'user', 'content': c}}) + '\n', capture_output=True, text=True, timeout=240, cwd='/tmp')
    t = next((json.loads(l).get('result', '') for l in r.stdout.splitlines() if '"type":"result"' in l), r.stderr[-300:]); open(f'raw/look/{i}.txt', 'w').write(t); return i, t
with cf.ThreadPoolExecutor(4) as ex:
    for i, t in ex.map(one, sys.argv[1:]): print('=====', i, '\n' + t)
