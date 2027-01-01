#!/usr/bin/env python3
"""E-0787: the walls (-w, what bars the way or threatens) whose ground E-0676 gave no tilt. Nobody had asked whether they reach across the road: then their far end hangs over the back wall.
walls.py look all|pilot|control|ID..   Haiku on the cut-out, before and (if it reaches across) after: one spot, or two ends on the ground, and where (raw/walls.jsonl)
walls.py count                         what came out
walls.py stage all|pilot|ID..          Haiku on the finished stage picture, now and new, without saying which
walls.py page FOLDER                   the twelve of the pilot, before and now"""
import json, math, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
import bulk as B, size as S, slanted as L
OUT, LANES = B.HERE / 'raw/walls.jsonl', 3
HAVE = {one['q']: one for one in map(json.loads, OUT.read_text().splitlines())} if OUT.exists() else {}
ALL = {one['id']: one for one in B.rows() if '-w' in one['id']}
NEW, TRIES = 'q037-w13o-1', ('q037-w13n-1', 'q037-w13o-1')   # the mask gate drawn anew: twice, the second counts
OPEN = [id for id in ALL if abs((B.ground(id) or {}).get('tilt') or 0) < 12]
ALL |= {id: ALL['q037-w13-1'] | {'id': id} for id in TRIES}
CONTROL = random.Random(5).sample([id for id in ALL if id not in OPEN and id not in TRIES and ALL[id]['is'] == 'thing'], 10)


def ground(id): return (B.ground(id) if (S.CUTS / f'{id}a.points.json').exists() else None) or {'x': .5, 'y': 1}


def keep(key, picture, question):
    if key not in HAVE:
        for again in range(4):
            try: got = S.call(picture(), question); break
            except Exception as wrong:
                print('again', key, repr(wrong)[-200:], flush=True); time.sleep(600 if B.LIMIT.search(repr(wrong)) else 5)
        else: return None
        HAVE[key] = {'q': key, 'said': got['said'], 'usd': got['usd']}
        with B.LOCK, OUT.open('a') as f: f.write(json.dumps(HAVE[key]) + '\n')
    return HAVE[key]['said']


def squared(id, how):
    """The cut-out on a net of tenths, x along the bottom, y along the left."""
    thing = S.cut(id) if how == 'a' else trimmed(id); thing = S.fit(thing, 900); thing.thumbnail((1200, 900)); w, h = thing.size; out = Image.new('RGB', (w + 110, h + 90), S.GREY); d = ImageDraw.Draw(out)
    for n in range(0, 101, 10):
        x, y = 80 + w * n / 100, 20 + h * n / 100
        d.line([(x, 20), (x, 20 + h)], fill=(150, 158, 166)); d.line([(80, y), (80 + w, y)], fill=(150, 158, 166)); d.text((x, h + 30), str(n), font=S.font(26), fill='white', anchor='ma'); d.text((70, y), str(n), font=S.font(26), fill='white', anchor='rm')
    out.paste(thing, (80, 20), thing); return out


def trimmed(id):
    picture = Image.open(S.CUTS / f'{id}b.webp').convert('RGBA'); return picture.crop(picture.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())


ASK = """{what}
It is cut out and laid on a net: x runs from 0 (left) to 100 (right), the numbers below; y from 0 (top) to 100 (bottom), the numbers at the left.
It stands on flat ground, seen a little from above, so what stands farther away stands higher in the picture. Which of its parts TOUCH THE GROUND? Find the one farthest to the left and the one farthest to the right: a post, a wheel, the lower corner of a wall or frame, a foot, a root, a rock, the end of something that lies on the ground. What hangs, flies or is held out in the air (an arm, a tail, a weapon, a flame, a branch, a cloth, a jet) does not touch the ground and does not count; then take the next part inwards that does.
Answer with JSON only: {{"left": "the part, in four words", "left_x": number, "left_y": number where its lowest point touches the ground, "right": "the part, in four words", "right_x": number, "right_y": number, "one": true if both parts belong to one thing or one row that reaches from the one to the other (a wall, gate, frame, fence, machine, beam), false if they are the two feet of one body or separate things, "living": true if a person or an animal belongs to the picture}}"""


WALL = """{what}
It is cut out and laid on a net: x runs from 0 (left) to 100 (right), the numbers below; y from 0 (top) to 100 (bottom), the numbers at the left.
Leave out the people and animals themselves and all they hold or wear. Is there, before, behind or beside them, ONE long thing that stands or lies on the ground with two ends well apart: a gate, door in its frame, wall, fence, rope between posts, table, bridge, log, cage, wagon, net? A seat, a stone or a small thing at their feet is none.
If so, where do its left end and its right end touch the ground (the lowest point of the left post and of the right post)? If an end is hidden behind somebody or ends in the air, it is null.
Answer with JSON only: {{"wall": "what it is, in four words, or none", "left_x": number or null, "left_y": number or null, "right_x": number or null, "right_y": number or null}}"""


def look(id, how='a'): return keep(f'ends-{how}/{id}', lambda: squared(id, how), ASK.format(what=S.what(ALL[id])))


def foot(picture, at):
    """Where the thing ends downwards nearest to the named point, in a narrow strip about it, in shares; None if it does not end near there: something in the air, or a point beside it."""
    x, y = at[0] / 100, at[1] / 100; w, h = picture.size; alpha = picture.getchannel('A').point(lambda v: 255 * (v > 128)); found = []
    for share in (-.03, -.015, 0, .015, .03):
        column = min(w - 1, max(0, round((x + share) * w))); line = alpha.crop((column, 0, column + 1, h)).tobytes() + b'\0'
        found += [(abs(n / h - y), n / h) for n in range(1, h + 1) if line[n - 1] and not line[n] and abs(n / h - y) < .12]
    near = [end for off, end in found if off <= min(found)[0] + .03]
    return (x, max(near)) if near else None


def ends(id, how='a'):
    """(left, right) in shares of the picture, by Haiku's word and the outline's; or why not. With people and animals: of the gate or wall about them, for their own feet are level."""
    said = look(id, how) if ALL[id]['is'] == 'thing' else keep(f'wall-{how}/{id}', lambda: squared(id, how), WALL.format(what=S.what(ALL[id])))
    if said and 'wall' in said and None in [said.get(f'{side}_{at}') for side in ('left', 'right') for at in 'xy']: return 'one spot'
    try: two = [foot(S.cut(id) if how == 'a' else trimmed(id), (said[f'{side}_x'], said[f'{side}_y'])) for side in ('left', 'right')]
    except (TypeError, KeyError): return 'no answer'
    return 'not at the outline' if None in two else 'one spot' if two[1][0] - two[0][0] < .3 else two


def slope(id, two): return (two[1][1] - two[0][1]) / ((two[1][0] - two[0][0]) * B.with_wide(ALL[id])['wide'])   # above 0: the left end is the far one


# How far a picture may be skewed: a thing a little less than the two that looked pushed out of shape (39 and 41 degrees); with a person or an animal in it only so far that they do not seem to lean (Claude's).
MOST = {False: 36, True: 12}
LOW, FAR = 76, 160   # points: nothing of it lies lower than LOW under the floor line (there the cards begin), and no foot higher than FAR above it (the road ends at 203, but a foot on its very edge looks as if it stood at the wall)


def lay(id, height):
    """How a wall with two ends stands on the road: None if it is none or both ends are on the road already; else {height, ground, stand, enough}.
    The smallest skew that brings both feet and the lowest point of all between LOW and FAR; what has depth gets lower in its middle the more it is skewed, so the best skew may be less than the most; then, if it still doesn't fit, smaller."""
    two = ends(id)
    if isinstance(two, str): return None
    one = B.with_wide(ALL[id]); g = ground(id); wide, high = height * L.PT * one['wide'], height * L.PT; (x1, y1), (x2, y2) = two
    down = lambda y: (y - g['y']) * high   # under the floor line, as it stands today
    if max(down(y1), down(y2)) <= L.DOWN + 4 and min(down(y1), down(y2)) >= -L.UP + 15: return None
    rise, run, living = (y2 - y1) * high, (x2 - x1) * wide, one['is'] != 'thing'; x = (x1 + x2) / 2
    small = S.cut(id).getchannel('A').point(lambda v: 255 * (v > 128)).resize((200, 400)); under = [(small.crop((n, 0, n + 1, 400)).getbbox() or (0, 0, 0, 0))[3] / 400 * high for n in range(200)]   # the lowest point of each column
    tries = []
    for degrees in range(0, MOST[living] + 1):
        by = math.tan(math.radians(degrees)) * (-1 if rise > 0 else 1); moved = lambda at, y: y + (at - x) * wide * by
        low = max(moved((n + .5) / 200, y) for n, y in enumerate(under) if y); far = min(moved(x1, y1 * high), moved(x2, y2 * high)); tries.append((low - far, degrees, low, by))
        if low - far <= LOW + FAR: break
    span, degrees, low, by = tries[-1] if tries[-1][0] <= LOW + FAR else min(tries); smaller = max(.5, min(1, (LOW + FAR) / span)); near = min(LOW, max(span * smaller / 2, span * smaller - FAR))
    return {'height': round(height * smaller), 'ground': {'x': round(x, 3), 'y': round((y1 + y2) / 2, 3), 'w': round(x2 - x1, 2), 'h': .09, 'tilt': round(max(-42, min(42, math.degrees(math.atan(rise / run)))))},
            'stand': {'y': round((low - near / smaller) / high, 3), 'skew': round(math.degrees(math.atan(by)), 1)}, 'enough': span * smaller <= LOW + FAR + 4, 'smaller': round(smaller, 2)}


def now(id):
    """Height, ground and stand as sizes.json has them; before the bulk has come to it: today's guess."""
    its = B.read(B.HERE / 'sizes.json').get(id) or {'height': round(S.now(B.with_wide(ALL[id]))), 'ground': ground(id)}
    return its if its.get('ground') else its | {'ground': ground(id)}


def stage(id, its, how='a', wall=False):
    """As the game shows it: the road, the wall behind it, a merc on the line; one point is one pixel."""
    man = S.fit(S.MAN, S.MAN.height / S.PER_CM * L.PT); g = its['ground']; at = its.get('stand') or {'y': g['y'], 'skew': 0}; before = S.cut(id); scale = its['height'] * L.PT / before.height
    thing = before if how == 'a' else trimmed(id); thing = thing.resize((round(thing.width * scale), round(thing.height * scale)), Image.LANCZOS); size = before.width * scale, before.height * scale
    foot = (size[0] * (.5 - g['x']), size[1] * (1 - at['y'])); W, floor = 1500, 760; out = Image.new('RGB', (W, floor + L.DOWN + 110), (150, 160, 172)); d = ImageDraw.Draw(out); middle = 860
    d.rectangle([0, floor - L.UP, W, floor + L.DOWN], fill=(190, 166, 120)); d.line([(0, floor), (W, floor)], fill=(150, 120, 80), width=3)
    share = .5 - foot[0] / thing.width; new, pad = L.skewed(thing, share, at['skew']) if at['skew'] else (thing, 0)
    left = round(middle + foot[0] - thing.width / 2); out.paste(man, (max(10, min(left - man.width - 30, 420)), floor - man.height + 4), man)
    out.paste(new, (left, round(floor + foot[1] - thing.height) - pad), new); d.rectangle([0, floor + L.DOWN, W, out.height], fill=(38, 34, 40)); return out


STAGE = """A scene of a game. The light brown band is a road, seen from a little above: its upper edge is far away, its lower edge near. A man stands on the line along it. The dark band under the road covers everything. To the right of him, across the road: {what}
Look at where it stands. Its far end: does its foot stand on the brown road, or higher up, in front of the grey-blue wall above the road? Its near end: does its foot stand on the brown road, or is it cut off by the dark band below? Does anything in it lean or look pushed out of shape (a person, an animal, a post, a door)?
Answer with JSON only: {{"far_foot": "road or wall", "near_foot": "road or cut off", "stands": "yes, nearly or no", "leans": "what leans, in five words, or nothing", "shape": "natural or distorted"}}"""
staged = lambda id, its, name, how='a': keep(f'stage-{name}-{how}@{its["height"]},{(its.get("stand") or {}).get("skew", 0)}/{id}', lambda: stage(id, its, how), STAGE.format(what=S.what(ALL[id])))


# The pilot: the spring and eleven others that change, by chance (random.Random(4345)) of the first 165 that were looked at.
CHOSEN = ['q030-w10-1', 'q182-w10-1', 'q149-w10-1', 'q185-w12-1', 'q258-w13-1', 'q026-w10-1', 'q050-w13-1', 'q260-w12-1', 'q271-w10-1', 'q250-w10-1', 'q108-w10-1', 'q258-w10-1']
def chosen(): return CHOSEN


def page(folder):
    """A second tab on the page with the sizes (bulk.py show): twelve walls before and now, and the mask gate before and after, old and new. Its first tab stays as it is."""
    folder = B.Path(folder); text = (folder / 'index.html').read_text(); text = re.sub(r'<!--walls-->.*?<!--/walls-->', '', text, flags=re.S)
    man, under, gap, width = S.MAN.height / S.PER_CM, L.DOWN / L.PT, 14, S.MAN.width / S.PER_CM
    def small(picture, name): S.fit(picture, min(picture.height, 560)).save(folder / 'img' / f'{name}.webp', quality=84, method=4)
    def scene(id, its, says, wide, how='a'):
        share = lambda cm: f'{cm / wide * 100:.2f}cqw'; g = its['ground']; at = its.get('stand') or {'y': g['y'], 'skew': 0}; before = S.cut(id); thing = before if how == 'a' else trimmed(id); cm = its['height'] * thing.height / before.height
        small(thing, f'{id}{how}'); foot = before.width / before.height * its['height'] * (.5 - g['x']); own = cm * thing.width / thing.height; x = .5 - foot / own; low = under - its['height'] * (1 - at['y'])
        left = width + 2 * gap + (before.width / before.height * its['height'] - own) / 2; y = 1 - (under - low) / cm
        slant = f';transform:skewY({at["skew"]:.1f}deg);transform-origin:{x * 100:.1f}% {y * 100:.1f}%' if at['skew'] else ''
        return (f'<figure><div class="scene"><img src="img/merc.webp" alt="" style="height:{share(man)};bottom:{share(under)};left:{share(gap)}"><img src="img/{id}{how}.webp" alt="" style="height:{share(cm)};bottom:{share(low)};left:{share(max(width + gap, left))}{slant}"></div><figcaption>{says}</figcaption></figure>')
    cards, twelve = [], chosen(); room = lambda ids: max(width + 3 * gap + max(its['height'] * B.with_wide(ALL[id])['wide'], its['height'] * trimmed(id).width / S.cut(id).height) for id, its in ids)
    wide = room([(id, now(id)) for id in twelve]); gate = {'height': 247} | {k: v for k, v in lay(NEW, 247).items() if k in ('ground', 'stand', 'height')}; old = now('q037-w13-1'); wide = max(wide, room([(NEW, gate), ('q037-w13-1', old)]))
    for n, id in enumerate(twelve, 1): cards.append(f'<article><h2>{n}. {S.html.escape(ALL[id]["name"])}</h2><div class="two">{scene(id, now(id), "Before", wide)}{scene(id, lay(id, now(id)["height"]), "Now", wide)}</div></article>')
    cards.append(f'<article><h2>13. Guard at the mask gate, as it was</h2><div class="two">{scene("q037-w13-1", old, "Closed", wide)}{scene("q037-w13-1", old, "Open", wide, "b")}</div></article>')
    cards.append(f'<article><h2>14. Guard at the mask gate, drawn anew</h2><div class="two">{scene(NEW, gate, "Closed", wide)}{scene(NEW, gate, "Open", wide, "b")}</div></article>')
    share = lambda cm: f'{cm / wide * 100:.2f}cqw'; css = ('<!--walls--><style>.tabs { display: flex; gap: 8px; margin-top: 20px; } .tabs button { font: inherit; font-weight: 700; color: var(--ink); background: none; border: 2px solid var(--line); border-radius: 8px; padding: 8px 18px; cursor: pointer; } .tabs button[aria-selected="true"] { background: var(--ink); color: var(--page); border-color: var(--ink); } '
        f'#walls .scene {{ height: {share(S.HIGHEST + under + 30)}; background: linear-gradient(var(--wall) calc(100% - {share(under + L.UP / L.PT)}), var(--floor) 0); }} [hidden] {{ display: none !important; }}</style><!--/walls-->')
    text = text.replace('</head>', css + '</head>', 1)
    tabs = '<!--walls--><div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-for="walls">Walls on the road</button><button type="button" role="tab" aria-selected="false" data-for="sizes">Sizes</button></div><!--/walls-->'
    text = re.sub(r'<section[^>]*class="list"[^>]*>', '<section class="list" id="sizes">', text, count=1); intro = re.search(r'<header>.*?</header>', text, re.S)[0]; bare = re.sub(r'\s*<!--sizes-intro-->|<!--/sizes-intro-->', '', intro)
    walls = '<!--walls--><section class="list" id="walls">' + '\n'.join(cards) + '</section><script>const tabs = [...document.querySelectorAll(".tabs button")], open = name => { for (const tab of tabs) { const on = tab.dataset.for === name; tab.setAttribute("aria-selected", on); document.getElementById(tab.dataset.for).hidden = !on; } document.querySelector("header p").hidden = name !== "sizes"; }; tabs.forEach(tab => tab.addEventListener("click", () => open(tab.dataset.for))); open("walls");</script><!--/walls-->'
    text = text.replace(intro, bare + tabs, 1).replace('</main>', walls + '</main>', 1); (folder / 'index.html').write_text(text)
    files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]; (B.HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files', twelve)


def many(what): return OPEN if what == ['all'] else CHOSEN if what == ['pilot'] else CONTROL if what == ['control'] else what


if __name__ == '__main__':
    do, what = sys.argv[1], sys.argv[2:]
    if do == 'look':
        def each(id):
            two = ends(id); print(id, ALL[id]['is'], ALL[id]['name'], '|', two if isinstance(two, str) else f'{two[0][0]:.2f},{two[0][1]:.2f} {two[1][0]:.2f},{two[1][1]:.2f} slope {slope(id, two):.2f}', '|', (HAVE.get(f'ends-a/{id}' if ALL[id]['is'] == 'thing' else f'wall-a/{id}') or {}).get('said'), flush=True)
        with ThreadPoolExecutor(LANES) as pool: list(pool.map(each, many(what)))
    if do == 'cut':   # a sheet of E-0676 with before and after into its two cut-outs, as check_pics.py wide()
        for id in what:
            im = Image.open(S.E676 / f'raw/pics/{id[:-2]}.png').convert('RGBA'); solid = im.getchannel('A').point(lambda v: 255 * (v > 60)); W, H = im.size
            x = min(range(int(W * .3), int(W * .7)), key=lambda at: (solid.crop((at, 0, at + 1, H)).histogram()[255], abs(at - W / 2))); print(id, im.size, 'cut at', x, 'through', solid.crop((x, 0, x + 1, H)).histogram()[255], 'clear', round(solid.histogram()[0] / W / H, 2))
            for how, (p, q) in zip('ab', ((0, x), (x, W))): box = solid.crop((p, 0, q, H)).getbbox(); im.crop((p + box[0], box[1], p + box[2], box[3])).save(S.CUTS / f'{id}{how}.webp', lossless=True)
    if do == 'lay':
        for id in many(what):
            new = lay(id, now(id)['height'])
            if new: print(id, ALL[id]['is'], ALL[id]['name'], now(id)['height'], new, flush=True)
    if do == 'stage':
        jobs = []
        for id in chosen() if what == ['pilot'] else many(what):
            new = lay(id, 247 if id in TRIES else now(id)['height'])
            if new: jobs += [(id, now(id), 'now', 'a')] * (id not in TRIES) + [(id, new, 'new', 'a'), (id, new, 'new', 'b')]
        with ThreadPoolExecutor(LANES) as pool: said = list(pool.map(lambda job: staged(job[0], job[1], job[2], job[3]), jobs))
        for (id, its, name, how), one in zip(jobs, said): print(id, ALL[id]['name'], '|', name, how, its['height'], (its.get('stand') or {}).get('skew', 0), '' if its.get('enough', True) else 'NOT ENOUGH', '|', *(one or {}).values())
    if do == 'chosen': print(chosen())
    if do == 'page': page(what[0])
