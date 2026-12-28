"""Haiku's looks at the second events' pictures as they come in: against the story, enlarged quarters, ears, walls -> raw/tiers/two/looks.jsonl. PICS=raw/tiers/two/ python3 tiers8_look.py [ID..: again] ; python3 tiers8_look.py marks"""
import glob, json, os, subprocess, sys, time
os.environ.setdefault('PICS', 'raw/tiers/two/'); import tiers4_zoom as Z
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = Z.B; F = B + 'looks.jsonl'; ALL = sorted(json.loads(l)['id'] for n in ('tw1', 'tw2', 'tw3') for l in open(f'table/art/{n}.jsonl'))
def story(i):
    p = f'{Z.W}/{i}-s.jpg'; Image.open(f'{B}pics/{i}.png').convert('RGB').resize((1152, 768)).save(p); t = open(f'{B}prompts/{i}.txt').read(); t = t[t.index('The event:'):t.index('Style:')]
    return Z.ask(f'''Read the picture {p}. It was drawn from this text:\n{t}\nSay what you see happening, then compare. Real faults only: a fact the story turns on shown wrong or missing; the wrong sex, people or number of the main figures; an extra or missing limb; a thing or animal that is distorted or makes no sense; somebody who looks under 18; readable writing; nudity or gore; the moment hard to read at a glance. A small difference of pose or view is no fault.\nAnswer with one JSON line only: {{"see":"under 30 words","faults":["short"],"serious":0-5}}''')
def one(i):
    r = dict(id=i, story=story(i), zoom=Z.zoom(i), ears=Z.ears(i), walls=Z.walls(i)); open(F, 'a').write(json.dumps(r, ensure_ascii=False) + '\n'); return i
def marks():
    L = {}; [L.__setitem__(r['id'], r) for r in map(json.loads, open(F))]
    for i, r in sorted(L.items()):
        s, z, e, w = r['story'] or {}, r['zoom'] or {}, r['ears'] or {}, r['walls'] or {}; m = []
        if s.get('faults') and s.get('serious', 0) >= 2: m.append(f"STORY {s['serious']} {s['faults']} | {s['see']}")
        m += [f'{k.upper()} {z[k]} ({z.get("sure")})' for k in ('ear', 'hand', 'young', 'bare') if z.get(k) and z.get('sure', 0) >= 6]
        m += [f"EARS {h['who']}: {h['missing_place']}" for h in e.get('heads', []) if h.get('left') != h.get('right') and 'full view' in str(h.get('missing_place'))]
        if (w.get('share') if w.get('share') is not None else 100) < 50: m.append(f"WALLS {w}")
        if not all(r[k] for k in ('story', 'zoom', 'ears', 'walls')): m.append('no answer: ' + str([k for k in ('story', 'zoom', 'ears', 'walls') if not r[k]]))
        if m: print(i, *m, sep='\n   ')
    print(len(L), 'looked at')
if __name__ == '__main__':
    if sys.argv[1:] == ['marks']: marks(); sys.exit()
    again = sys.argv[1:]; done = {json.loads(l)['id'] for l in open(F)} if os.path.exists(F) else set(); todo = again or [i for i in ALL if i not in done]; t0 = time.time()
    with ThreadPoolExecutor(5) as ex:
        while todo and time.time() - t0 < 5400:
            R = [i for i in todo if os.path.exists(f'{B}pics/{i}.png') and time.time() - os.path.getmtime(f'{B}pics/{i}.png') > 5]
            if not R: time.sleep(10); continue
            todo = [i for i in todo if i not in R]
            for i in ex.map(one, R): print(i, flush=True)
    print('left', todo)
