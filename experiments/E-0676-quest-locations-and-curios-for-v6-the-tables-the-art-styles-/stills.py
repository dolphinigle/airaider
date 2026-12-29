#!/usr/bin/env python3
"""E-0676: every curio of a final table in one of its rooms, before and after, with three v6 mercs, the front one doing the skill in its own pose.
stills.py size [curio picture id ..]: Haiku gives each curio's height in mercs (three asks, the middle one) -> final/heights.json. stills.py [picture id ..]: -> raw/play/final/<id>-<a|b>.jpg"""
from pic import PIC
import sys, os, re, json, glob
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ThreadPoolExecutor
import final as F
from stage import sky, shadow
from look import ask
FX = '/mnt/work/airaider/airaider-splash/pages/fx/'; W, H, FL, CM = 1600, 900, int(900 * .92), 900 * .45 / 185
CAST = {'caves-c1-1': ('Webbed entrance', 'Tailoring', 'southerner-woman--tailoring-3'), 'caves-c2-1': ('Lost camp', 'Leadership', 'northerner-man--leadership-2'), 'caves-c1-2': ('Egg chamber', 'Roguery', 'elf-man--roguery-1'), 'caves-c2-2': ('Bone cave', 'Spirit', 'elf-woman--holy-4'),
 'caves-w4': ('Cocoon hall', 'Intimidation', 'orc-woman--intimidation-3'), 'caves-w2': ('Sinkhole', 'Smithing', 'dragonkin-man--smithing-1'), 'caves-c3-2': ('Silk tunnel', 'Tailoring', 'westerner-man--tailoring-1'), 'caves-c4-1': ('Lost camp', 'Doctor', 'easterner-man--doctor-1'),
 'caves-c5-1': ('Webbed entrance', 'Alchemy', 'catkin-woman--alchemy-1'), 'caves-c4-2': ('Mushroom cave', 'Magic', 'easterner-woman--fire-3'), 'caves-w3': ("Spider woman's room", 'Negotiation', 'southerner-man--negotiation-5'), 'caves-c5-2': ('Bone cave', 'Ranged', 'westerner-man--crossbow-1'), 'caves-w1': ('Web gorge', 'Melee', 'wolfkin-man--two-handed-heavy-2'),
 'fest-c1-1': ('Maypole green', 'Leadership', 'northerner-woman--leadership-2'), 'fest-c2-1': ('Festival market', 'Melee', 'orc-man--two-handed-heavy-2'), 'fest-c2-2': ("Mask maker's workshop", 'Lore', 'elf-man--lore-1'), 'fest-w4': ('Feast barn', 'Roguery', 'catkin-man--roguery-4'), 'fest-c3-1': ('Candle graveyard', 'Alchemy', 'easterner-man--alchemy-5'),
 'fest-c3-2': ('Feast barn', 'Cooking', 'orc-woman--cooking-2'), 'fest-c4-1': ('Candle graveyard', 'Artistry', 'easterner-woman--artistry-3'), 'fest-c4-2': ('Festival market', 'Cooking', 'westerner-man--cooking-4'), 'fest-c5-2': ('Bonfire hill', 'Survival', 'northerner-man--survival-4'), 'fest-w2': ('Mill bridge', 'Roguery', 'westerner-woman--roguery-1'),
 'fest-c1-2': ('Street of gifts', 'Intimidation', 'wolfkin-woman--intimidation-?'), 'fest-w1': ('Blossom orchard', 'Nature', 'dragonkin-man--nature-4'), 'fest-w3': ('Ribbon gate', 'Nature', 'catkin-woman--nature-1'),
 'p10-w1': ('Lane of mattresses', 'Melee', 'northerner-man--two-handed-heavy-?'), 'p10-c1-1': ('Red sail loft', 'Tailoring', 'catkin-woman--tailoring-?'), 'p10-w5': ('Gate of crossed swords', 'Smithing', 'dragonkin-woman--smithing-3'), 'p10-c2-2': ('Green pool court', 'Lore', 'westerner-man--lore-1'),
 'p10-w2': ('Meat drying racks', 'Melee', 'wolfkin-woman--two-handed-heavy-?'), 'p10-w7': ("Mirror makers' furnace", 'Tailoring', 'southerner-man--tailoring-5'), 'p10-w8': ("Rune-binder's workshop", 'Smithing', 'catkin-man--smithing-?'), 'p10-w3': ('Windy wall walk', 'Tailoring', 'orc-woman--tailoring-5'),
 'p10-c1-2': ('Goblin brewery', 'Cooking', 'easterner-woman--cooking-1'), 'p10-w4': ('Fountains of fire', 'Alchemy', 'wolfkin-man--alchemy-5'),
 't16-w1': ('Glaze painting shed', 'Ranged', 'westerner-woman--crossbow-?'), 't16-w2': ('Warm waterfall', 'Artistry', 'orc-man--artistry-?'), 't16-w3': ('Endless cloak hall', 'Mining', 'easterner-man--mining-?'), 't16-w4': ('Ore shed', 'Melee', 'dragonkin-woman--two-handed-heavy-?'),
 't16-w5': ('Blue lamp tunnel', 'Intimidation', 'wolfkin-man--intimidation-?'), 't16-w6': ('Great oak tunnel', 'Animal Handling', 'elf-woman--animal-handling-?'), 't16-w7': ('Rum fountain square', 'Artistry', 'catkin-woman--artistry-?'), 't16-w8': ('Water gate', 'Spirit', 'southerner-man--holy-?'),
 't16-w9': ('Plank street', 'Negotiation', 'northerner-woman--negotiation-?'), 't16-w10': ('Weighing yard', 'Negotiation', 'catkin-man--negotiation-?'), 't16-w11': ('Hospital ward', 'Nature', 'orc-woman--nature-?'), 't16-w12': ('Stone dog walk', 'Melee', 'southerner-woman--two-handed-heavy-?'),
 't16-w13': ("Rope makers' boat", 'Smithing', 'easterner-woman--smithing-?'), 't16-w14': ('Cave of fish masks', 'Crafting', 'dragonkin-man--crafting-?'), 't16-w15': ('Silk-roofed street', 'Cooking', 'elf-man--cooking-?'), 't16-w16': ('Cottage gardens', 'Alchemy', 'westerner-man--alchemy-?'),
 'doc-w1': ('Stone dog walk', 'Doctor', 'southerner-woman--doctor-?')}
CAST = {k: (r, s, sorted(os.path.basename(x)[:-5] for x in glob.glob(FX + f'data/{u}.json'))[0]) for k, (r, s, u) in CAST.items()}
import first; CAST.update(first.cast(FX))
cut = lambda id, z: Image.open(PIC(f"raw/cuts/{id + z if re.search(r'-c.*-', id) else f'{id}-1{z}'}.png")).convert('RGBA')
D = [F.load(f) for f in sorted(glob.glob('final/*.yaml'))]; CUR = {q['picture']: (q, d) for d in D for q in d['curios'] if 'picture' in q}
def frame(u, p):
    d = json.load(open(FX + f'data/{u}.json')); f = d['frames'][p]; x, y = f['at']; w, h = f['size']; k = CM / d['px_per_cm']
    return Image.open(FX + f'cut/{u}.png').convert('RGBA').crop((x, y, x + w, y + h)).resize((round(w * k), round(h * k)), Image.LANCZOS), f['anchor'][0] * k, f['anchor'][1] * k, f['front'] * k
def size(id):
    q = CUR[id][0]; a = cut(id, 'a'); m, *_ = frame('westerner-man--tailoring-1', 'idle'); b = Image.new('RGB', (1000, 640), (120, 130, 140)); b.paste(m, (60, 600 - m.height), m); k = min(560 / a.height, 620 / a.width); c = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); b.paste(c, (980 - c.width, 600 - c.height), c); f = f'raw/play/size-{id}.jpg'; b.save(f)
    t = f"""Left: a grown man from a game with small, big-headed characters. Right: another thing of the same game: {q['concept']} {q.get('words', {}).get('title', '')} Its size beside him is NOT right yet, only its shape. How tall should the WHOLE right picture be, from its lowest to its highest point, so that both belong together? If a person is in it, that person's head must be as big as his. Look at the pose: somebody who sits or kneels is lower than somebody who stands. Answer with only one number: its height divided by the height of the man, such as 0.6 or 1.3."""
    v = sorted(float(re.findall(r'\d+(?:\.\d+)?', ask(t, f))[-1]) for _ in range(3)); return id, v
def head(f, w):   # the head of a person in a picture: from the top of the skull to the chin, as a share of the picture's height
    im = Image.open(f).convert('RGBA') if isinstance(f, str) else f; b = Image.new('RGBA', im.size, (128, 128, 128, 255)); b.alpha_composite(im); k = 900 / b.height; b = b.resize((round(b.width * k), 900)).convert('RGB'); d = ImageDraw.Draw(b)
    for i in range(0, 100, 5): y = 9 * i; d.line((0, y, b.width if i % 10 == 0 else 24, y), fill=(255, 0, 255)); d.text((4, y + 1), str(i), fill=(255, 255, 0), font_size=22 if i % 10 == 0 else 15)
    g = f'raw/play/head-{w}.jpg'; b.save(g); q = 'The picture has a scale at its left, 0 at the top, 100 at the bottom. Find the head of the person (or skeleton) in it. At which height is the top of the skull, without hat, horns, flowers or hair that stands up, and at which height is the lowest point of the chin? Answer with only two numbers, such as: 12 38'
    v = []
    for _ in range(3): n = [float(x) for x in re.findall(r'\d+(?:\.\d+)?', ask(q, g))[-2:]]; v.append((n[1] - n[0]) / 100)
    return sorted(v)
def person(id):   # a person is as big as a merc with the same head
    h = head(cut(id, 'a'), id); return id, h, round(MH / h[1], 3)
def slant(c):   # a barrier drawn slantwise (point 2786): how far its foot at the far, left end is above the foot at the near, right end
    A = c.split()[3].point(lambda v: 255 * (v > 128)); foot = lambda x0, x1: (A.crop((round(c.width * x0), 0, round(c.width * x1), c.height)).getbbox() or (0, 0, 0, c.height))[3]; return max(0, foot(.8, 1) - foot(0, .1))
DEEP = 190   # how far the foot of the far end may stand above the foot of the near end, in a scene 900 high: the ground is its bottom quarter
def lay(c, extra):   # push the far, left end down onto the road; upright things stay upright
    return c.transform(c.size, Image.AFFINE, (1, 0, 0, extra / c.width, 1, -extra), Image.BICUBIC)
BACK = {'p10-w2': 120, 't16-w2': 120, 't16-w3': 120}   # a thing whose far, left end was drawn too far forward: set it this much further back
def back(c, up): b = Image.new('RGBA', (c.width, c.height + up)); b.paste(c, (0, up)); return lay(b, -up)
def footshadow(o, c, x, y):   # the shadow of a slantwise barrier follows its own foot, column by column
    A = c.split()[3]; m = Image.new('L', o.size, 0); d = ImageDraw.Draw(m)
    for i in range(0, c.width, 4):
        b = A.crop((i, 0, i + 4, c.height)).point(lambda v: 255 * (v > 128)).getbbox()
        if b and b[3] > c.height * .55: d.ellipse((x + i - 26, y + b[3] - 14, x + i + 26, y + b[3] + 8), fill=120)
    o.alpha_composite(Image.merge('RGBA', [Image.new('L', o.size, 0)] * 3 + [m.filter(ImageFilter.GaussianBlur(6))]))
def layout(id):   # both states at their size in a scene 1600 x 900, laid across the road if it is a barrier or a trap; where they begin; how far back the squad stands
    q = CUR[id][0]; a, b = cut(id, 'a'), cut(id, 'b'); k = min(H * .45 * HT[id] / a.height, 960 / max(a.width, b.width)); a, b = [c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS) for c in (a, b)]
    left = min(W - 40 - max(a.width, b.width), max(720, round(W * .74 - a.width / 2)))
    across = any(h == 'danger: the quest ends' for h in q['holds']) or 'slant' in q.get('words', {}) or q['kind'] == 'thing' and any(h.endswith(('hurt', 'injury')) for h in q['holds'])   # only what lies across the road is laid slantwise, never a pointing arm
    live = q['kind'] != 'thing' or 'people' in q.get('words', {})   # a living figure is never skewed (the designer: "very weird and distorted")
    ex = slant(a) * (across and not live) - DEEP; a, b = (lay(a, ex), lay(b, ex * b.width / a.width)) if ex > 0 and slant(a) > 40 else (a, b)
    if id in BACK: a, b = back(a, BACK[id]), back(b, BACK[id])
    dy = min(slant(a) * (across and not live) // 2, H - FL - 22); far = round(a.width * .25) if dy > 8 else 0   # the squad stands before its middle, the far end a little behind them
    return a, b, left, far, dy
def ground(id, z):   # where Haiku saw it touch the ground (points.py): the middle, the width and the depth, as shares of the picture
    p = f"raw/cuts/{id + z if re.search(r'-c.*-', id) else f'{id}-1{z}'}.points.json"; g = json.load(open(p)).get('ground') if os.path.exists(p) else None
    if g: return g
    c = cut(id, z); A = c.split()[3].point(lambda v: 255 * (v > 128)); X = [i for i in range(0, c.width - 4, 4) if (A.crop((i, 0, i + 4, c.height)).getbbox() or (0, 0, 0, 0))[3] > c.height * .95]; return dict(x=(X[0] + X[-1]) / 2 / c.width, y=.94, w=(X[-1] - X[0]) / c.width, h=.1)   # Haiku gave none: from the outline
def groundshadow(o, c, at, g):   # Haiku's ground, and a narrow rim under every other foot of the outline (a loose piece beside it)
    m = Image.new('L', o.size, 0); d = ImageDraw.Draw(m); x, y, w, h = at[0] + g['x'] * c.width, at[1] + g['y'] * c.height, max(60, g['w'] * c.width * 1.1), max(22, g['h'] * c.height * 1.1); d.ellipse((x - w / 2 - 10, y - h / 2, x + w / 2 + 10, y + h / 2 + 16), fill=95); A = c.split()[3].point(lambda v: 255 * (v > 128))
    for i in range(0, c.width - 4, 4):
        b = A.crop((i, 0, i + 4, c.height)).getbbox()
        if b and b[3] > c.height * .93: d.ellipse((at[0] + i - 14, at[1] + b[3] - 10, at[0] + i + 18, at[1] + b[3] + 13), fill=95)
    o.alpha_composite(Image.merge('RGBA', [Image.new('L', o.size, 0)] * 3 + [m.filter(ImageFilter.GaussianBlur(5))]))
def still(id, skill=None, u=None, pals=None, pose=None, out=None):   # skill, merc, the two others, pose and file name: only to show it another way than CAST does
    q, d = CUR[id]; room, s0, u0 = CAST[id]; skill, u = skill or s0, u or u0; r = next(r for r in d['rooms'] if r['name'] == room); assert id[0] == 'q' or room in q['rooms'], (id, room); pose = pose or next(p for s, _, p in q['skills'] if s == skill)
    act = {'Work': 'work-b', 'Work, then all Rest': 'work-b', 'Talk': 'talk', 'Reach': 'talk', 'Reach, then all Rest': 'talk', 'Angry': 'angry', 'Attack': 'attack', 'Walk': 'walk'}[pose]; others = [CAST[k][2] for k in CAST if k[:4] == id[:4] and k != id]; n = list(CAST).index(id); others = others if len(others) > 1 else others + [CAST[k][2] for k in list(CAST)[n - 3:n]]; pals = pals or [others[n % len(others)], others[(n + 5) % len(others)]]
    bg = sky(W, H).convert('RGBA'); bg.alpha_composite(Image.open(PIC(f"raw/pics/{r['picture']}.png")).convert('RGBA').resize((W, H), Image.LANCZOS))
    a, b, left, far, dy = layout(id)
    for z, c in (('a', a), ('b', b)):
        o = bg.copy(); cx = left + a.width / 2; at = (round(max(0, min(W - c.width, cx - c.width / 2))), FL - c.height + 6 + dy); g = None if far else ground(id, z)
        if g: at = (at[0], round(max(at[1], min(FL + 4 - g['y'] * c.height, H - 24 - c.height)))); groundshadow(o, c, at, g)   # the middle of what touches the ground stands on the squad's line
        else: footshadow(o, c, *at) if far else shadow(o, cx, FL, c.width * .9)
        o.alpha_composite(c, at)
        i, ax, ay, fr = frame(u, act if z == 'a' else 'celebrate'); gap = 20 if act in ('work-b', 'attack') else 70; i0, ax0, _, fr0 = frame(u, act); x = left + far - gap - (fr0 - ax0)
        P = [(pals[0], 'rest' if z == 'b' and 'Rest' in pose else 'idle', x - 480), (pals[1], 'rest' if z == 'b' and 'Rest' in pose else 'idle', max(x - 265, 285))]
        for v, p, px in P:
            j, jx, jy, _ = frame(v, p); shadow(o, max(115, px), FL, 150); l = round(max(115, px) - jx); o.alpha_composite(j.crop((max(0, -l), 0, j.width, j.height)), (max(0, l), round(FL - jy)))
        if z == 'b' and 'Rest' in pose: i, ax, ay, fr = frame(u, 'rest')
        shadow(o, x, FL, 170); o.alpha_composite(i, (max(0, round(x - ax)), round(FL - ay))); o.convert('RGB').save(f'raw/play/final/{out or id}-{z}.jpg', quality=90)
    return id
HT = json.load(open('final/heights.json')) if os.path.exists('final/heights.json') else {}
if __name__ == '__main__':
    os.makedirs('raw/play/final', exist_ok=True); f = 'final/heights.json'
    if sys.argv[1:2] == ['people']:
        M = [frame(u, 'idle')[0] for u in ('westerner-man--tailoring-1', 'northerner-woman--leadership-2')]; cmh = [json.load(open(FX + f'data/{u}.json'))['height']['height_cm'] for u in ('westerner-man--tailoring-1', 'northerner-woman--leadership-2')]
        with ThreadPoolExecutor(6) as ex: hs = list(ex.map(lambda j: head(j[1], f'merc{j[0]}')[1] * j[1].height / (900 * .45), enumerate(M)))
        MH = sum(hs) / 2; print('merc head in merc heights', hs, cmh)
        with ThreadPoolExecutor(6) as ex:
            for id, h, v in ex.map(person, sys.argv[2:]): HT[id] = v; print(id, CUR[id][0]['name'], 'head', h, '->', v)
        json.dump(HT, open(f, 'w'), indent=1)
    elif sys.argv[1:2] == ['size']:
        with ThreadPoolExecutor(6) as ex: R = list(ex.map(size, sys.argv[2:] or CAST))
        for id, v in R: HT[id] = v[1]; print(id, CUR[id][0]['name'], v)
        json.dump(HT, open(f, 'w'), indent=1)
    else:
        for id in sys.argv[1:] or CAST: still(id)
        print('done')
