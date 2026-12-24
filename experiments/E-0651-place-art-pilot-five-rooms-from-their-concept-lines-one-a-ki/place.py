"""Stands real v6 sprites (E-0646's sheets) in the drawn rooms: Haiku finds five standing places, code pastes the slots table's people there.
  python3 place.py places [room]   -> raw/places/<room>.json (Haiku, one call a room)
  python3 place.py cut             -> raw/units/pub/s/<unit>-<frame>.webp (frames cut from copies of the sheets' links, folder 4's own cuts untouched)
  python3 place.py show [room]     -> raw/shown/<room>.jpg; a raw/pics/<room>-front.png (the middle piece on magenta) goes over all the people"""
import sys, os, json, re, base64, io, subprocess, shutil, tempfile, pathlib, importlib.util
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
H = pathlib.Path(__file__).resolve().parent; RAW = H/'raw'; SHEETS = pathlib.Path('/mnt/work/airaider-splash/pages/pose10/out')
IDLE, LEISURE, REST, WORK_A, WORK_B, WIND, HIT = 0, 2, 3, 8, 9, 12, 13
CAST = {  # room: (unit, frame) in the order of the places used; the slots table's people and poses
 'mine-T1': [('easterner-man--mining-4', WORK_A), ('northerner-woman--mining-2', WORK_B), ('orc-woman--mining-2', WORK_A), ('wolfkin-man--mining-4', WORK_B), ('southerner-man--mining-5', WORK_A)],
 'port-T2': [('wolfkin-man--crafting-2', WORK_A), ('elf-woman--elemental-4', IDLE)],
 'warroom-T3': [('wolfkin-woman--two-handed-heavy-4', IDLE), ('dragonkin-man--bow-4', IDLE), ('dragonkin-woman--melee-unorthodox-4', IDLE)],
 'pillory-T3': [('orc-man--polearm-1', HIT), ('wolfkin-woman--dual-wield-1', WIND), ('northerner-man--two-handed-heavy-4', HIT), ('easterner-woman--single-weapon-2', WIND), ('dragonkin-man--unarmed-2', HIT)],
 'bathhouse-T4': [('catkin-woman--alchemy-1', WORK_A), ('northerner-man--fae-1', LEISURE), ('elf-man--mining-4', LEISURE)]}
SYS = 'You look at one picture of an empty game room and answer with one JSON object only.'
ASK = """This is an empty room of a side-view game, seen straight on and very slightly from above. Find FIVE places where a person could stand on the floor. A standing person is about {h}% of the picture's height and about {w}% of its width.
- A place is the point between the person's feet, on real floor: never on furniture, in water, on a rail or in a wall.
- "y" is at most 89: the game covers the strip below with a walkway.
- Behind a waist-high piece such as a table is a good place, the person seen from the waist up over it: give the hidden point where the feet would be on the floor behind it.{hint}
- Nobody stands in front of a loose piece of furniture: every place is behind it or clear to one side of it, because the game draws such pieces over the people.
- Order them by how natural they are for the room's use: the best first. The first three must make a good group on their own.
- The five need not be evenly spread, but the people must not cover one another: at least {w}% of the width apart.
- "behind": true when a big piece of furniture stands between the viewer and that person's legs.
Answer: {{"places":[{{"x":0-100 from the left,"y":0-100 from the top,"behind":true|false,"why":"a few words"}}],"people":true|false (any person painted in the picture),"text":true|false (any letters or numbers),"middle_piece":"the biggest thing standing out on the floor, or none"}}"""
P_H = 0.45
HINT = {'warroom-T3': ' Here the first three places are all behind the map table: toward its left end, toward its right end, and at its middle.'}
def haiku(room):
    im = Image.open(RAW/f'pics/{room}.png').convert('RGB'); im.thumbnail((1400, 1400)); b = io.BytesIO(); im.save(b, 'JPEG', quality=88)
    c = [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())), dict(type='text', text=ASK.format(h=45, w=14, hint=HINT.get(room, '')))]
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--system-prompt', SYS, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n', capture_output=True, text=True, timeout=150, env=env, cwd=tempfile.gettempdir())
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [x for x in r if x.get('type') == 'result'][-1]['result']
    j = json.loads(re.search(r'\{.*\}', r, re.S).group(0));
    for q in j['places']:   # sometimes it answers in pixels of the picture it was shown
        q['x'], q['y'] = (round(q['x']/im.width*100, 1) if q['x'] > 100 else q['x']), (round(q['y']/im.height*100, 1) if q['y'] > 100 else q['y'])
    (RAW/'places').mkdir(exist_ok=True); (RAW/f'places/{room}.json').write_text(json.dumps(j, indent=1)); return room, j
def cut():
    U = sorted({u for c in CAST.values() for u, _ in c}); d = RAW/'units/out'; d.mkdir(parents=True, exist_ok=True)
    for u in U:
        assert (SHEETS/f'{u}.png').exists(), u
        if not (d/f'{u}.png').exists(): (d/f'{u}.png').symlink_to(SHEETS/f'{u}.png')
    os.environ['SET'] = 'pose10'; s = importlib.util.spec_from_file_location('cut', next(H.parent.glob('E-0646-*'))/'page/cut.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); m.W = str(RAW/'units')
    for u in U:
        if not (RAW/f'units/pub/s/{u}-13.webp').exists(): print(m.go(u))
def frame(u, n): return Image.open(RAW/f'units/pub/s/{u}-{n}.webp').convert('RGBA')
def lift(im):  # the front pieces with a real alpha: as they came (round 10 on), or keyed off the older magenta
    import numpy as np
    if im.mode == 'RGBA' and (np.asarray(im)[..., 3] < 8).mean() > .2: return im
    sys.path.insert(0, str(H.parents[1]/'v5/server/unitart')); import magenta_key as K
    k = K.key(np.asarray(im.convert('RGB'))); return Image.fromarray(np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8'), 'RGBA')
LINE = {}   # room: (slope, constant) of a person's height by feet y, in percent of the picture
DEEP = ('library',)   # a long aisle running back: whoever is far is clearly smaller (the designer); its lines meet at 55% of the height (horizon.py)
def size(room, y):  # a person's height at depth y, one rule for every building (the designer: "size looks good now, i think this is the target"): 50% of the picture at y 85, 47% at 76; 38% at 76 in a deep room
    n = pathlib.Path(room).name.removesuffix('-X')
    if n in LINE: return max(.12, (LINE[n][0]*y+LINE[n][1])/100)   # Haiku's own reading of the room (scale.py)
    if not n.endswith(('n', 's')): return P_H
    return .50*(y-47.5)/(85-47.5) if n.startswith(DEEP) else .50-(85-y)/3/100
def show(room):
    im = Image.open(RAW/f'pics/{room}.png').convert('RGBA'); W, Hh = im.size; ps = json.loads((RAW/f'places/{room}.json').read_text())['places']; cast = CAST[room]
    fp = RAW/f'pics/{room}-front.png'; front = None
    if fp.exists():
        front = lift(Image.open(fp)).resize(im.size, Image.LANCZOS)
    ppl = sorted(zip(ps, cast), key=lambda t: t[0]['y']); idle = {u: frame(u, IDLE).getbbox() for u, _ in cast}
    def put(p, u, n):
        s = size(room, p['y'])*Hh/(idle[u][3]-idle[u][1]); f = frame(u, n); f = f.crop(f.getbbox()); f = f.resize((round(f.width*s), round(f.height*s)), Image.LANCZOS)
        x, y = p['x']/100*W, p['y']/100*Hh
        if x > W*0.55 and n not in (IDLE,): f = f.transpose(Image.FLIP_LEFT_RIGHT)
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); r = f.width*0.36; ImageDraw.Draw(sh).ellipse([x-r, y-r*0.16, x+r, y+r*0.16], fill=(0, 0, 0, 95)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
        im.alpha_composite(f, (max(0, round(x-f.width/2)), max(0, round(y-f.height))))
    # three layers (pt 2238): room, people (the nearer over the farther), front pieces over them all
    for p, (u, n) in ppl: put(p, u, n)
    if front: im.alpha_composite(front)
    (RAW/'shown').mkdir(exist_ok=True); im.convert('RGB').save(RAW/f'shown/{room}.jpg', quality=90); print('shown', room, [(p['x'], p['y'], p.get('behind')) for p, _ in ppl])
if __name__ == '__main__':
    what, rooms = sys.argv[1], sys.argv[2:] or list(CAST)
    if what == 'cut': cut()
    if what == 'places':
        with ThreadPoolExecutor(3) as ex:
            for r, j in ex.map(haiku, rooms): print(r, json.dumps(j))
    if what == 'show': [show(r) for r in rooms]
