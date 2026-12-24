"""Haiku says where the people of a room put their feet (the designer: five points, tied to the job where a room has several jobs, not far away so the sprites stay big, and whether a sprite should be shrunk).
It never gives coordinates (its own were off: "open floor" on a bookshelf): numbered dots are drawn on the room, it says which lie on open floor, then picks from those.
No drawing: it reads a finished empty room beside the same room with one sprite at full size.   python3 spots.py [room ...]  -> raw/places/spots/<room>.json, raw/shown/spots/<room>.jpg"""
import sys, json, numpy as np, re, io, os, base64, shutil, subprocess, tempfile, statistics as S, itertools, place as P, land
from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw, ImageFilter, ImageFont
RAW = P.RAW; SAD = 1; I, L, R_, A, B = P.IDLE, P.LEISURE, P.REST, P.WORK_A, P.WORK_B
VISIT = 'a mercenary on a break, looking around, not working'
# room: (picture, full size % at the front line, what it is, [(role, what they do here, sprite, frame)], the spare points' role)
ROOMS = {
 'library': ('library-T4b2', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'library-c1': ('library-T4c1', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'library-d1': ('library-T4d1', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'library-d2': ('library-T4d2', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'library-c2': ('library-T4c2', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'library-c3': ('library-T4c3', 48, 'library', [('Librarian', 'works with the books', 'elf-woman--thrall-lore-3', A), ('Visitor', VISIT, 'dragonkin-man--bow-4', I)]),
 'laundry': ('laundry-T2b2', 48, 'laundry', [('Launderer', 'does the washing', 'catkin-woman--alchemy-1', A), ('Off duty 1', 'a mercenary relaxing here', 'northerner-man--fae-1', L), ('Off duty 2', 'a mercenary relaxing here', 'elf-man--mining-4', L)]),
 'bathhouse': ('bathhouse-T2k-X', None, 'bathhouse', [('Attendant', 'looks after the bath and the towels', 'catkin-woman--alchemy-1', A), ('Bather 1', 'a mercenary enjoying the bath', 'northerner-man--fae-1', L), ('Bather 2', 'a mercenary enjoying the bath', 'elf-man--mining-4', L)]),
 'dormitory': ('dormitory-T2-X', 48, 'dormitory', [('Maid', 'keeps the beds and linen', 'southerner-woman--cooking-4', A)]+[(f'Sleeper {i+1}', 'a mercenary resting by a bed', u, R_) for i, u in enumerate(('northerner-man--fae-1', 'wolfkin-woman--two-handed-heavy-4', 'elf-man--mining-4', 'orc-woman--mining-2'))]),
 'kitchen': ('kitchen-T2k-X', None, 'kitchen', [(f'Cook {i+1}', 'cooks: at the stove, a table, a pot or the stores', u, f) for i, (u, f) in enumerate((('easterner-man--cooking-5', A), ('southerner-woman--cooking-4', B), ('orc-man--cooking-5', A), ('easterner-woman--thrall-cooking-2', B), ('northerner-woman--thrall-cooking-2', A)))]),
 'tavern': ('tavern-T3f1', 48, 'tavern', [('Barkeep', 'serves behind the bar', 'southerner-man--negotiation-5', A), ('Off duty 1', 'a mercenary relaxing here', 'orc-woman--mining-2', L), ('Off duty 2', 'a mercenary relaxing here', 'northerner-man--fae-1', L)]),
 'tavern-2': ('tavern-T3f2', 48, 'tavern', [('Barkeep', 'serves behind the bar', 'southerner-man--negotiation-5', A), ('Off duty 1', 'a mercenary relaxing here', 'orc-woman--mining-2', L), ('Off duty 2', 'a mercenary relaxing here', 'northerner-man--fae-1', L)]),
 'torture-chamber': ('torture-chamber-T4f2', 48, 'torture chamber', [(f'Torturer {i+1}', 'at work with one of the things of this room', u, f) for i, (u, f) in enumerate((('westerner-man--intimidation-2', B), ('elf-woman--intimidation-7', A), ('elf-man--intimidation-8', A), ('orc-man--intimidation-3', B), ('dragonkin-man--intimidation-4', A)))]),
 'handlers-hall': ('handlers-hall-T3f2', 48, "hall where captives are trained and sold", [('Handler 1', 'keeps the ledger at the desk', 'northerner-man--intimidation-5', B), ('Handler 2', 'readies the restraints', 'wolfkin-man--intimidation-7', B), ('Handler 3', 'watches over the captives', 'easterner-woman--intimidation-7', A), ('Captive 1', 'on display to be sold', 'elf-woman--thrall-lore-3', SAD), ('Captive 2', 'on display to be sold', 'orc-man--thrall-mining-4', SAD)]),
}
FLOOR = """Numbered dots are drawn on this picture of a game room, seen from the front. Which dots lie on OPEN FLOOR, where a person could put their feet? Look at each dot in turn. A dot on a shelf, a cupboard, a table, a bed, a tub, a basket, water, a wall or any other thing is not open floor, not even its lowest edge. A rug is open floor.
Answer with one JSON object only: {"dots":{"1":"floor, or the thing under it", ... every dot}}"""
PICK = """The first picture is a {what} in a side-view game, with numbered dots on its open floor. The second is the same room with one of our people at its front, at FULL SIZE.

Choose the dot where each of these FIVE people puts their feet:
{who}
- Each one beside the thing they use for that.{front}
- Choose dots where a full-size person looks right, so nobody needs shrinking. One or two may stand farther back, a little smaller, if their job is there; never all of them.
- For each person give THREE different dots, the best first, so that nobody has to share.

Answer with one JSON object only: {{"people":[{{"who":"the role exactly as listed","dots":[best, second, third],"at":"what they stand beside"}}]}}"""
FRONT = {'bathhouse': ' The bath stands in front of the dots behind it: the bathers take those, and are seen from the waist up over it.'}
SIZE = """A {what} in a side-view game, with {n} of our people standing in it, all drawn at full size. From left to right: {who}. For each one, look at the things beside them at the same depth: do they fit, or should they be a little smaller there? Most should stay at 100; someone standing farther back than the others may need less. Small differences do not matter.
Answer with one JSON object only: {{"people":[{{"who":"the role exactly as listed","beside":"what you compared them with","size":100 or the smaller percent}}]}}"""
LIGHT = {'tavern': ((.16, .2, .42), (1, .9, .76)), 'tavern-2': ((.16, .2, .42), (1, .9, .76)), 'torture-chamber': ((.10, .10, .16), (.86, .68, .64)), 'handlers-hall': ((.62, .66, .72), (.74, .78, .86))}   # a room with a mood: what the outdoors through its windows, and the people in it, are multiplied by
def tint(im, c): a = np.asarray(im.convert('RGBA')).astype(float); a[..., :3] *= c; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def room(k):
    f = ROOMS[k][0]; im = land.behind(f, 'plains', 2, 1, None, 700) if f.endswith(('b2', 'c1', 'c2', 'c3', 'd1', 'd2', 'e1', 'f1', 'f2')) else Image.open(RAW/f'pics/rooms/{f}.png'); im = im.convert('RGBA').resize((1672, 941), Image.LANCZOS)
    if k in LIGHT:   # the window's outdoors darkened to the mood, where the drawing was magenta
        o = np.asarray(Image.open(RAW/f'pics/rooms/{f}.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(int); m = ((o[..., 0]-o[..., 1] > 90) & (o[..., 2]-o[..., 1] > 90)); im = Image.composite(tint(im, LIGHT[k][0]), im, Image.fromarray((m*255).astype('uint8')))
    fp = RAW/f'pics/rooms/{f}-front.png'; return im, P.lift(Image.open(fp)).resize(im.size, Image.LANCZOS) if fp.exists() else None
BEHIND = {'tavern': 'Barkeep', 'tavern-2': 'Barkeep'}   # who stands behind the room's one foreground: the concept says it, code finds the point (Haiku cannot point at a floor it cannot see)
def behind(k):   # in the middle of the foreground, its top edge at the person's waist
    f = np.asarray(room(k)[1])[..., 3] > 128; xs = np.where(f.any(0))[0]; a, b = np.percentile(np.where(f)[1], (5, 95)); x = (a+b)/2; top = np.median([np.where(f[:, c])[0].min() for c in range(int(a), int(b), 8) if f[:, c].any()]); return round(float(x)/16.72, 1), round(float(top)/9.41+full(k)*.45, 1)
def full(k):   # full size = a person at the front line, feet at 84
    if ROOMS[k][1]: return ROOMS[k][1]
    m, c = json.loads((RAW/f'places/rooms/{ROOMS[k][0].removesuffix("-X")}-W.json').read_text())['line']; return m*84+c
def paste(im, u, n, x, y, h, light=(1, 1, 1)):
    i = P.frame(u, I).getbbox(); f = tint(P.frame(u, n), light); f = f.crop(f.getbbox()); s = h*9.41/(i[3]-i[1]); f = f.resize((round(f.width*s), round(f.height*s)), Image.LANCZOS); X, Y = x*16.72, y*9.41
    if x > 55 and n != I: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    sh = Image.new('RGBA', im.size); r = f.width*.36; ImageDraw.Draw(sh).ellipse([X-r, Y-r*.16, X+r, Y+r*.16], fill=(0, 0, 0, 95)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4))); t = Image.new('RGBA', im.size); t.paste(f, (round(X-f.width/2), round(Y-f.height))); im.alpha_composite(t)
def ask(ims, q):
    c = []
    for im in ims: b = io.BytesIO(); im.convert('RGB').resize((1500, 844), Image.LANCZOS).save(b, 'JPEG', quality=90); c.append(dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode())))
    env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config'], input=json.dumps(dict(type='user', message=dict(role='user', content=c+[dict(type='text', text=q)])))+'\n', capture_output=True, text=True, timeout=100, env=env, cwd=tempfile.gettempdir())
    return [json.loads(l) for l in p.stdout.splitlines() if '"type":"result"' in l][-1]['result']
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 25)
js = lambda s: json.loads(re.search(r'\{.*\}', s, re.S).group(0))
def tries(f, n=3):
    for _ in range(n):
        try: return f()
        except Exception as e: err = e
    raise err
def roles(k): c = [q[0] for q in ROOMS[k][3]]; return c+[f'Spare {j+1}' for j in range(5-len(c))]
def dots(im, D):
    im = im.copy(); d = ImageDraw.Draw(im)
    for n, (x, y) in D.items(): X, Y = x*16.72, y*9.41; d.ellipse([X-19, Y-19, X+19, Y+19], fill=(220, 0, 0, 255), outline=(255, 255, 255, 255), width=3); d.text((X, Y), str(n), font=FONT, fill='white', anchor='mm')
    return im
def grid(k, front, F):   # 11 across, near rows only; behind a foreground two rows more, where at least half of the person still shows
    D = [(8+8.4*c, y) for y in ((66, 72) if k in FRONT else ())+(78, 83, 88) for c in range(11)]
    if front:
        al = np.asarray(front)[..., 3] > 128; hid = lambda x, y: al[round((y-F)*9.41):round(y*9.41), max(0, round((x-6)*16.72)):round((x+6)*16.72)].mean()
        def low(x): c = np.where(al[:, max(0, round((x-6)*16.72)):round((x+6)*16.72)].any(1))[0]; return c.max()/9.41 if len(c) else 0   # where the foreground ends at the bottom there
        D = [(x, y) for x, y in D if hid(x, y) < (.5 if y < low(x) else .05)]   # behind it at least half the person shows; nearer than it, it may not cover them
    return {n+1: q for n, q in enumerate(D)}
def one(k):
    im, front = room(k); F = full(k); D = grid(k, front, F); marked = dots(im, D)   # dots judged on the room without its foreground, so the floor behind it shows
    with ThreadPoolExecutor(3) as ex: V = list(ex.map(lambda _: tries(lambda: js(ask([marked], FLOOR))['dots']), range(3)))
    ok = {n: q for n, q in D.items() if sum(str(v.get(str(n), '')).lower().startswith(('floor', 'open floor', 'rug')) for v in V) >= 2}
    whole = im.copy(); front and whole.alpha_composite(front); ruler = whole.copy(); paste(ruler, 'easterner-man--mining-4', I, 50, 84, F); W = roles(k); c = [(r, d) for r, d, *_ in ROOMS[k][3]]
    q = PICK.format(what=ROOMS[k][2], who='\n'.join(f'{i+1}. {r}: {d}.' for i, (r, d) in enumerate(c+[(r, 'one more person, wherever there is good room left') for r in W[len(c):]])), front=FRONT.get(k, ''))
    def pick():
        P_ = js(ask([dots(whole, ok), ruler], q))['people']; P_ = [dict(a, who=a['who'].split(':')[0].strip()) for a in P_]; P_.sort(key=lambda a: W.index(a['who'])); assert [a['who'] for a in P_] == W
        ch = [[int(d) for d in a['dots'] if int(d) in ok] for a in P_]; assert all(ch); best = [1e9, None]
        def cost(i, d): a = ok[ch[i][0]]; return ch[i].index(d) if d in ch[i] else 3+abs(ok[d][0]-a[0])/8+abs(ok[d][1]-a[1])/8   # its own three choices first, then the floor nearest its first one
        def go(i, got, s):   # the cheapest set with nobody overlapping: people 16% apart, a spare point at least on another dot column
            if s >= best[0]: return
            if i == 5: best[:] = [s, got]; return
            for d in sorted(ok, key=lambda d: cost(i, d)):
                if all(abs(ok[d][0]-ok[e][0]) > (16 if i < len(c) else 8) for e in got): go(i+1, got+[d], s+cost(i, d))
        go(0, [], 0); assert best[1]; return [dict(who=a['who'], at=a['at'], x=round(ok[d][0], 1), y=ok[d][1], own=d in ch[i], size=100) for i, (a, d) in enumerate(zip(P_, best[1]))]
    P_ = tries(pick, 5); n = len(c); (RAW/'places/spots').mkdir(parents=True, exist_ok=True); (RAW/'shown/spots').mkdir(parents=True, exist_ok=True); f = RAW/f'places/spots/{k}.json'
    f.write_text(json.dumps(dict(full=F, floor=len(ok), dots=len(D), chosen=P_, not_floor={n_: [str(v.get(str(n_)))[:40] for v in V] for n_ in D if n_ not in ok}), indent=1))
    order = [P_[i]['who'] for i in sorted(range(n), key=lambda i: P_[i]['x'])]; full_ = stage(k)
    def sz(_): a = {p['who']: min(100, float(p['size'])) for p in js(ask([full_], SIZE.format(what=ROOMS[k][2], n=n, who=', '.join(order))))['people']}; return [a[w] for w in W[:n]]
    with ThreadPoolExecutor(3) as ex: Z = list(ex.map(lambda _: tries(lambda: sz(_)), range(3)))
    m = [S.median(z[i] for z in Z) for i in range(n)]; top = max(m)   # never all smaller (the designer): the biggest stays at full size, the others keep their ratio to it
    for i in range(n): P_[i]['size'] = round(m[i]/top*100) if P_[i]['y'] < max(q['y'] for q in P_[:n]) else 100   # only someone farther back than the nearest may be smaller
    j = json.loads(f.read_text()); j.update(chosen=P_, sizes=Z); f.write_text(json.dumps(j, indent=1)); stage(k).convert('RGB').save(RAW/f'shown/spots/{k}.jpg', quality=90); return k, F, len(ok), len(D), P_, Z
def stage(k):
    im, front = room(k); j = json.loads((RAW/f'places/spots/{k}.json').read_text())
    for q, (_, _, u, n) in sorted(zip(j['chosen'], ROOMS[k][3]), key=lambda t: t[0]['y']): paste(im, u, n, q['x'], q['y'], j['full']*q['size']/100, LIGHT.get(k, (0, (1, 1, 1)))[1])
    front and im.alpha_composite(front); return im
if __name__ == '__main__':
    for k in sys.argv[1:] or ROOMS:
        k, F, a, b, P_, Z = one(k); print(f'== {k}: {a} of {b} dots on open floor; sizes read {Z}', flush=True)
        for q in P_: print(f"  {q['who']:12} {'its own choice' if q['own'] else 'moved over'} x {q['x']:.0f} y {q['y']} size {q['size']}  at {q['at'][:70]}", flush=True)
