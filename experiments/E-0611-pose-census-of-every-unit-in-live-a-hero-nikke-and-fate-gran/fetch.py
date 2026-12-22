"""E-0611 step 2: every picture of raw/list.json -> raw/img/<id>.jpg, 768 px high on plain grey. python3 fetch.py  (skips what is there; prints what failed)
Live A Hero sprites are cut into cells: put together the way the wiki's own atlas.js does; the first picture of a sprite is the pose, its b, c, d are face changes."""
import json, os, io, sys, re
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image
import urllib.request, urllib.parse
def get(u):
    u = urllib.parse.quote(u, safe=':/?&=%@')
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
        except Exception as e: err = e
    raise err
C = 'https://liveahero-wiki.github.io/cdn/'
def lah(s):
    m = json.loads(get(f'{C}MonoBehaviour/{s}.json')); e = m['textureDataList'][0]; t = Image.open(io.BytesIO(get(f'{C}Texture2D/{e["atlasName"]}.png'))).convert('RGBA')
    c, W, H, r, l = t.height, e['width'], e['height'], m['padding'], m['cellSize']; w = t.width; d = l - 2 * r; h = -(-W // d) * d; u = -(-H // d) * d; im = Image.new('RGBA', (W, H))
    for p, a in enumerate(e['cellIndexList']):
        if a == e['transparentIndex']: continue
        x = p % (h // d) * d; y = u - d * (1 + p // (h // d)) - (u - H); i = a % (w // l) * l + r; v = c - l * (1 + a // (w // l)) + r
        cell = t.crop((i, v, i + d, v + d)); im.paste(cell, (x, y))
    return im
def one(x):
    f = f'raw/img/{x["id"]}.jpg'
    if os.path.exists(f): return
    try:
        im = lah(x['sprite']) if 'sprite' in x else Image.open(io.BytesIO(get(x['url'].replace('/revision/latest', '/revision/latest/scale-to-width-down/900')))).convert('RGBA')
        b = im.getbbox() if im.getextrema()[3][0] == 0 else None
        if b: im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox() or b)
        k = 768 / max(im.height, im.width * .8); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); g = Image.new('RGB', im.size, (128, 128, 128)); g.paste(im, mask=im.getchannel('A')); g.save(f + '.tmp', 'JPEG', quality=88); os.replace(f + '.tmp', f)
    except Exception as e: return x['id'], str(e)[:90]
if __name__ == '__main__':
    os.makedirs('raw/img', exist_ok=True); L = json.load(open('raw/list.json')); L = [x for x in L if len(sys.argv) < 2 or x['game'] in sys.argv[1:]]
    bad = [r for r in P(12).map(one, L) if r]; print(len(L), 'listed', sum(os.path.exists(f'raw/img/{x["id"]}.jpg') for x in L), 'there, failed', len(bad), bad[:25])
