"""Haiku says where the people of a room put their feet (the designer: five points, tied to the job where a room has several jobs, not far away so the sprites stay big, and whether a sprite should be shrunk).
No drawing: it reads a finished empty room beside the same room with one sprite at full size.   python3 spots.py [room ...]  -> raw/places/spots/<room>.json, raw/shown/spots/<room>.jpg"""
import sys, json, re, io, os, base64, shutil, subprocess, tempfile, statistics as S, itertools, place as P, land
from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw, ImageFilter
RAW = P.RAW; I, L, R_, A, B = P.IDLE, P.LEISURE, P.REST, P.WORK_A, P.WORK_B
VISIT = 'a mercenary on a break, looking around, not working'
# room: (picture, full size % at the front line, what it is, [(role, what they do here, sprite, frame)], the spare points' role)
ROOMS = {
 'library': ('library-T4b2', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'laundry': ('laundry-T2b2', 48, 'laundry', [('Launderer', 'does the washing', 'catkin-woman--alchemy-1', A), ('Off duty 1', 'a mercenary relaxing here', 'northerner-man--fae-1', L), ('Off duty 2', 'a mercenary relaxing here', 'elf-man--mining-4', L)]),
 'bathhouse': ('bathhouse-T2k-X', None, 'bathhouse', [('Attendant', 'looks after the bath and the towels', 'catkin-woman--alchemy-1', A), ('Bather 1', 'a mercenary enjoying the bath', 'northerner-man--fae-1', L), ('Bather 2', 'a mercenary enjoying the bath', 'elf-man--mining-4', L)]),
 'dormitory': ('dormitory-T2-X', 48, 'dormitory', [('Maid', 'keeps the beds and linen', 'southerner-woman--cooking-4', A)]+[(f'Sleeper {i+1}', 'a mercenary resting by a bed', u, R_) for i, u in enumerate(('northerner-man--fae-1', 'wolfkin-woman--two-handed-heavy-4', 'elf-man--mining-4', 'orc-woman--mining-2'))]),
 'kitchen': ('kitchen-T2k-X', None, 'kitchen', [(f'Cook {i+1}', 'cooks: at the stove, a table, a pot or the stores', u, f) for i, (u, f) in enumerate((('easterner-man--cooking-5', A), ('southerner-woman--cooking-4', B), ('orc-man--cooking-5', A), ('easterner-woman--thrall-cooking-2', B), ('northerner-woman--thrall-cooking-2', A)))]),
}
ASK = """The first picture is an empty {what} in a side-view game. The second is the same room with one of our people at its front, at FULL SIZE, only to show how big people are.

Say where FIVE people stand: for each, the one point on the floor between their feet.
{who}
- Everyone is where they would really do that: beside the thing they use, on open floor, never on or inside furniture, water or a wall.{front}
- Keep everyone near the viewer, so they stay big: y between {lo} and 89, even when their things stand farther back.
- Spread them out: at least 16 apart from left to right, x between 8 and 92.
- Then judge each one's size: next to the things at that same depth, would a full-size person look too big there? "size" is 100 for full size (never more), or the smaller percent that would look right.

Answer with one JSON object only: {{"people":[{{"who":"the role exactly as listed","x":0-100 from the left,"y":0-100 from the top,"at":"what they stand beside","size":percent of full size}}]}}"""
FRONT = {'bathhouse': '\n- The game draws the round bath over the people: whoever uses it stands behind it, seen from the waist up; give the hidden point where their feet would be.'}
def room(k):
    f = ROOMS[k][0]; im = land.behind(f, 'plains', 2, 1, None, 700) if f.endswith('b2') else Image.open(RAW/f'pics/rooms/{f}.png'); im = im.convert('RGBA').resize((1672, 941), Image.LANCZOS)
    fp = RAW/f'pics/rooms/{f}-front.png'; return im, P.lift(Image.open(fp)).resize(im.size, Image.LANCZOS) if fp.exists() else None
def full(k):   # full size = a person at the front line, feet at 84
    if ROOMS[k][1]: return ROOMS[k][1]
    m, c = json.loads((RAW/f'places/rooms/{ROOMS[k][0].removesuffix("-X")}-W.json').read_text())['line']; return m*84+c
def paste(im, u, n, x, y, h):
    i = P.frame(u, I).getbbox(); f = P.frame(u, n); f = f.crop(f.getbbox()); s = h*9.41/(i[3]-i[1]); f = f.resize((round(f.width*s), round(f.height*s)), Image.LANCZOS); X, Y = x*16.72, y*9.41
    if x > 55 and n != I: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    sh = Image.new('RGBA', im.size); r = f.width*.36; ImageDraw.Draw(sh).ellipse([X-r, Y-r*.16, X+r, Y+r*.16], fill=(0, 0, 0, 95)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4))); t = Image.new('RGBA', im.size); t.paste(f, (round(X-f.width/2), round(Y-f.height))); im.alpha_composite(t)
def ask(ims, q):
    c = []
    for im in ims: b = io.BytesIO(); im.convert('RGB').resize((1500, 844), Image.LANCZOS).save(b, 'JPEG', quality=90); c.append(dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())))
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=json.dumps(dict(type='user', message=dict(role='user', content=c+[dict(type='text', text=q)])))+'\n', capture_output=True, text=True, timeout=100, env=env, cwd=tempfile.gettempdir())
    return [json.loads(l) for l in p.stdout.splitlines() if '"type":"result"' in l][-1]['result']
def roles(k): c = [q[0] for q in ROOMS[k][3]]; return c+[f'Spare {j+1}' for j in range(5-len(c))]
def prompt(k):
    c = [(r, d) for r, d, *_ in ROOMS[k][3]]; n = 5-len(c)
    return ASK.format(what=ROOMS[k][2], who='\n'.join(f'{i+1}. {r}: {d}.' for i, (r, d) in enumerate(c+[(f'Spare {j+1}', 'one more person, wherever there is good room left') for j in range(n)])), front=FRONT.get(k, ''), lo=70 if k in FRONT else 78)
def read(k, ims):
    try:
        p = json.loads(re.search(r'\{.*\}', ask(ims, prompt(k)), re.S).group(0))['people']; p = [dict(who=q['who'], at=q['at'], x=float(q['x']), y=float(q['y']), size=min(100, float(q['size']))) for q in p]
        W = roles(k); p.sort(key=lambda q: W.index(q['who']))   # it lists them in any order: back to the room's own order; an unknown role fails the reading
        return p if [q['who'] for q in p] == W and all(0 <= q['x'] <= 100 and 40 < q['y'] <= 95 and 10 < q['size'] <= 130 for q in p) else None
    except Exception as e: return None
def one(k):
    im, front = room(k); F = full(k); whole = im.copy(); front and whole.alpha_composite(front); ruler = im.copy(); paste(ruler, 'easterner-man--mining-4', I, 50, 84, F); front and ruler.alpha_composite(front)
    with ThreadPoolExecutor(3) as ex: A_ = [a for a in ex.map(lambda _: read(k, (whole, ruler)), range(3)) if a]
    if not A_: return k, F, [], []
    gap = lambda p: min(abs(a['x']-b['x']) for a, b in itertools.combinations(p, 2)); off = lambda p: sum(abs(p[i]['x']-q[i]['x'])+abs(p[i]['y']-q[i]['y']) for q in A_ for i in range(5))
    best = min(A_, key=lambda p: (gap(p) < 12, off(p)))   # of three readings: people clear of one another first, then the one nearest the other two
    cast = ROOMS[k][3]; out = im.copy()
    for q, (_, _, u, n) in sorted(zip(best, cast), key=lambda t: t[0]['y']): paste(out, u, n, q['x'], min(q['y'], 89), F*q['size']/100)
    front and out.alpha_composite(front); (RAW/'places/spots').mkdir(parents=True, exist_ok=True); (RAW/'shown/spots').mkdir(parents=True, exist_ok=True)
    (RAW/f'places/spots/{k}.json').write_text(json.dumps(dict(full=F, chosen=best, readings=A_), indent=1)); out.convert('RGB').save(RAW/f'shown/spots/{k}.jpg', quality=90); return k, F, best, A_
SIZE = """A {what} in a side-view game, with {n} of our people standing in it, all drawn at full size. Look at the furniture and things beside them, at the same depth. Do the people fit, or should they be shrunk to belong in this room? Small differences do not matter.
Answer with one JSON object only: {{"compared":"what you measured them with","size":100 to keep them as they are, or the smaller percent they should be shrunk to}}"""
def stage(k, pc):
    im, front = room(k); j = json.loads((RAW/f'places/spots/{k}.json').read_text())
    for q, (_, _, u, n) in sorted(zip(j['chosen'], ROOMS[k][3]), key=lambda t: t[0]['y']): paste(im, u, n, q['x'], q['y'], j['full']*pc/100)
    front and im.alpha_composite(front); return im
def shrink(k, N=5):   # the size asked again with the people in view, one answer for the whole room: the middle of five
    im = stage(k, 100)
    def f(_):
        try: j = json.loads(re.search(r'\{.*\}', ask([im], SIZE.format(what=ROOMS[k][2], n=len(ROOMS[k][3]))), re.S).group(0)); return min(100, float(j['size'])), j['compared']
        except Exception: return None
    with ThreadPoolExecutor(3) as ex: a = [x for x in ex.map(f, range(N)) if x]
    pc = S.median(x for x, _ in a); p = RAW/f'places/spots/{k}.json'; j = json.loads(p.read_text()); j.update(size=pc, sizes=a); p.write_text(json.dumps(j, indent=1)); stage(k, pc).convert('RGB').save(RAW/f'shown/spots/{k}.jpg', quality=90); print(k, 'size', pc, 'of', sorted(x for x, _ in a), '|', a[0][1][:110], flush=True)
if __name__ == '__main__' and sys.argv[1:2] == ['size']:
    for k in sys.argv[2:]: shrink(k)
    sys.exit()
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as ex:
        for k, F, b, A_ in ex.map(one, sys.argv[1:] or list(ROOMS)):
            print(f'== {k}: full size {F:.0f}% of the picture, {len(A_)} of 3 readings good')
            for i, q in enumerate(b): print(f"  {q['who']:12} x {q['x']:.0f} y {q['y']:.0f} size {q['size']:.0f}  at {q['at'][:60]}   | all: "+' '.join(f"{a[i]['x']:.0f},{a[i]['y']:.0f},{a[i]['size']:.0f}" for a in A_))
