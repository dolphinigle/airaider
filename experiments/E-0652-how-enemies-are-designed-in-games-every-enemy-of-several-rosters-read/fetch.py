"""E-0652 step 2: every picture of raw/list.json -> raw/img/ID.jpg on plain grey, at most 640 px. python3 -B fetch.py   (skips what is there; a few at once a site)"""
import collections, glob, io, json, os, sys, threading, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); UA = {'User-Agent': 'roster-study/1.0 (non-commercial research script)'}; Image.MAX_IMAGE_PIXELS = None
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u, safe=':/?&=%@'), headers=UA), timeout=60).read()
        except Exception as e: err = e
    raise err
src = open(glob.glob('../E-0611-*/fetch.py')[0]).read(); C = 'https://liveahero-wiki.github.io/cdn/'; exec(src[src.index('def lah(s):'):src.index('def one(x):')])
def one(x):
    f = f'raw/img/{x["id"]}.jpg'
    if os.path.exists(f): return
    try:
        if 'sprite' in x: im = lah(x['sprite'])
        else:
            u = x['url']
            if 'static.wikia' in u and x['w'] > 700: u = u.split('?')[0]; u = (u if '/revision/latest' in u else u + '/revision/latest') + '/scale-to-width-down/700'
            im = Image.open(io.BytesIO(get(u))); im.seek(0); im = im.convert('RGBA')
        a = im.getchannel('A'); b = a.point(lambda v: 255 * (v > 20)).getbbox() if a.getextrema()[0] < 20 else None; im = im.crop(b) if b else im
        k = 640 / max(im.size); k = min(k, 3); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); g = Image.new('RGB', im.size, (128, 128, 128)); g.paste(im, mask=im.getchannel('A')); g.save(f + '.tmp', 'JPEG', quality=88); os.replace(f + '.tmp', f)
    except Exception as e: return x['id'], str(e)[:90]
os.makedirs('raw/img', exist_ok=True); L = json.load(open('raw/list.json')); S = collections.defaultdict(list); [S[x['game']].append(x) for x in L]; bad = []
def site(g): bad.extend(r for r in P(3).map(one, S[g]) if r)
T = [threading.Thread(target=site, args=(g,)) for g in S]; [t.start() for t in T]; [t.join() for t in T]
print(len(L), 'listed', sum(os.path.exists(f'raw/img/{x["id"]}.jpg') for x in L), 'there, failed', len(bad), collections.Counter(b[1] for b in bad).most_common(4), bad[:6]); print('END')
