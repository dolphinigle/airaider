#!/usr/bin/env python3
"""E-0787: the walls (-w, what bars the way or threatens) whose ground E-0676 gave no tilt. Nobody had asked whether they reach across the road: then their far end hangs over the back wall.
walls.py look all|pilot|control|ID..   Haiku on the cut-out, before and (if it reaches across) after: one spot, or two ends on the ground, and where (raw/walls.jsonl)
walls.py count                         what came out
walls.py stage pilot|ID..               how each stands now (best()), and what Haiku sees on the stage
walls.py page FOLDER                   the twelve of the pilot and the mask gate, as it was and now"""
import json, math, random, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
import bulk as B, size as S, slanted as L
OUT, LANES = B.HERE / 'raw/walls.jsonl', max(1, int((B.HERE / 'raw/lanes').read_text()) - 1)   # the sizes' run keeps one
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


# The designer: never skew, turn or stretch a picture, only its size and its offset; push a wall far forward, until its far foot is on the road; what then lies under the strip with the cards is cut off, and that is wanted.
STRIP, BACK = 90, 110   # points: the strip begins this far under the floor line (y 905; the line is y 815); a far foot stands this far above it (the road ends at 203, but a foot on its very edge looks as if it stood at the wall)


def far(id):
    """How far its far foot is above the picture's lower edge, as a share of the picture before; the higher one of before and after, for both get the same offset."""
    two = ends(id)
    if isinstance(two, str): return None
    found = [max(1 - y for _, y in two)]; after = ends(id, 'b')
    if not isinstance(after, str): found.append(max(1 - y for _, y in after) * trimmed(id).height / S.cut(id).height)
    return max(found)


def lay(id, height, share=1):
    """Where a wall with two ends stands, at this share of its height: None if its far foot is on the road already; else {height, ground, stand, hidden, touched}. hidden: how much of it is cut off. touched: every place a skill lands on is in sight; where it is not, the game can show the blow at the strip's edge instead, so it costs no size."""
    up = far(id)
    if up is None: return None
    if id not in TRIES and (up - (1 - ground(id)['y'])) * height * L.PT <= L.UP - 15: return None
    (x1, y1), (x2, y2) = ends(id); high = height * share * L.PT; wide = high * B.with_wide(ALL[id])['wide']; y = 1 - up + BACK / high   # this height of the picture lies on the line
    path = S.CUTS / f'{id}a.points.json'; hits = B.read(path).get('hits', []) if path.exists() else []
    return {'height': round(height * share), 'ground': {'x': round((x1 + x2) / 2, 3), 'y': round((y1 + y2) / 2, 3), 'w': round(x2 - x1, 2), 'h': .09, 'tilt': round(max(-42, min(42, math.degrees(math.atan((y2 - y1) * high / ((x2 - x1) * wide))))))},
            'stand': {'y': round(y, 3), 'skew': 0}, 'share': share, 'hidden': round(max(0, 1 - y - STRIP / high), 2), 'touched': all((hit['y'] - y) * high < STRIP - 30 for hit in hits)}


HOW = B.read(B.HERE / 'raw/how.json')
def now(id):
    """Its accepted size, before its room makes it smaller (raw/how.json; sizes.json has the smaller one), and its ground; before the bulk has come to it: today's guess."""
    return {'height': (HOW.get(id) or {'height': round(S.now(B.with_wide(ALL[id])))})['height'], 'ground': ground(id)}


VIEW = (700, 130, 1920, 905)   # what the page and Haiku see of the game's stage of 1920 x 1080: to its right edge and down to the strip


def places(id, its, how='a'):
    """Where the game puts it and whoever tries it (CurioPicture.cs, CheckScene.cs), on the stage: left, top, wide, high; the man's left, top, high."""
    before = S.cut(id); thing = before if how == 'a' else trimmed(id); scale = its['height'] * L.PT / before.height; g = its['ground']; y = (its.get('stand') or g)['y']
    middle, low = .74 * 1920 + before.width * scale * (.5 - g['x']), 815 + before.height * scale * (1 - y); wide, high = thing.width * scale, thing.height * scale
    left = middle - before.width * scale / 2; edge = left + min(before.width * scale * .16, 70); path = S.CUTS / f'{id}a.points.json'; hits = B.read(path).get('hits', []) if path.exists() else []
    if hits: edge = min(max(left + hits[0]['x'] * before.width * scale, edge), max(edge, left + before.width * scale * .4))   # as near to the marked place as leaves most of the thing in sight
    man = S.MAN.height / S.PER_CM * L.PT; return (middle - wide / 2, low - high, wide, high), (edge - S.MAN.width / S.PER_CM * L.PT, 815 - man, man)


def stage(id, its, how='a'):
    (left, top, wide, high), (at, head, man) = places(id, its, how); x0, y0, x1, y1 = VIEW; out = Image.new('RGB', (x1 - x0, y1 - y0), (150, 160, 172)); ImageDraw.Draw(out).rectangle([0, 815 - L.UP - y0, x1, y1], fill=(190, 166, 120))
    thing = (S.cut(id) if how == 'a' else trimmed(id)).resize((round(wide), round(high)), Image.LANCZOS); out.paste(thing, (round(left - x0), round(top - y0)), thing); who = S.fit(S.MAN, man); out.paste(who, (round(at - x0), round(head - y0)), who)
    for n in range(34): out.paste((23, 19, 31), (0, y1 - y0 - 34 + n, x1 - x0, y1 - y0 - 33 + n), Image.new('L', (x1 - x0, 1), round(n / 34 * 245)))   # the strip's upper edge melts into the picture (SquadStrip.cs)
    return out


STAGE = """A scene of a game. The light brown band is a road that runs from left to right. At the left stands a man on it. What stands to the right of him bars the road; it may be cut off at the lower edge of the picture, that is meant.
First say what you see there, without guessing at what is cut off. Then look at where it stands: its far end, higher up in the picture: does its foot stand on the brown road, or in front of the grey-blue wall above the road? Does it look as if it reached across the road, from the back to the front? Is its drawing natural, or squeezed, stretched or skewed? If there is a person, an animal or a statue in it: is their face cut off or hidden?
Answer with JSON only: {"see": "what it is, in eight words", "plain": "yes if one sees at once what it is, hard if too much is cut off", "far_foot": "road or wall", "across": "yes, nearly or no", "shape": "natural or distorted", "face": "whole, cut, or none"}"""
staged = lambda id, its, how='a': keep(f'moved-{how}@{its["height"]},{its["stand"]["y"]}/{id}', lambda: stage(id, its, how), STAGE)
fine = lambda said: bool(said) and said.get('plain') == 'yes' and said.get('face') != 'cut'


SEEN = {'q026-w10-1': .9, 'q030-w10-1': .7, 'q108-w10-1': .8}   # where Haiku, not told what it is, names it rightly (the bomb, the spring's machine) or at least best (the stove) only from this size down; at full size what matters lies under the strip


def best(id, height):
    """At its full size if one can see what it is, and every face; else smaller, a tenth at a time, never under half. (how it stands, before, after)"""
    last = None
    for share in [one for one in (1, .9, .8, .7, .6, .5) if one <= SEEN.get(id, 1)]:
        its = lay(id, height, share)
        if not its: return None
        two = staged(id, its), staged(id, its, 'b'); last = (its, *two)
        if all(map(fine, two)): return last
    return last


# The pilot: the spring and eleven others that change, by chance (random.Random(4345)) of the first 165 that were looked at.
CHOSEN = ['q030-w10-1', 'q182-w10-1', 'q149-w10-1', 'q185-w12-1', 'q258-w13-1', 'q026-w10-1', 'q050-w13-1', 'q260-w12-1', 'q271-w10-1', 'q250-w10-1', 'q108-w10-1', 'q258-w10-1']
HIGH_OF_GATE = 247   # so that the guard, .72 of it, is as tall as a man
def chosen(): return CHOSEN


def page(folder):
    """The first tab on the page with the sizes (bulk.py show): twelve walls and the mask gate, as it was and now, each as the game's stage shows it. Its other tab stays as it is."""
    folder = B.Path(folder); text = (folder / 'index.html').read_text(); text = re.sub(r'<!--walls-->.*?<!--/walls-->', '', text, flags=re.S)
    for old in (folder / 'img').glob('*-[0-9][ab].webp'): old.unlink()
    def small(picture, name): S.fit(picture, min(picture.height, 560)).save(folder / 'img' / f'{name}.webp', quality=84, method=4)
    x0, y0, x1, y1 = VIEW; W, H = x1 - x0, y1 - y0
    def scene(id, its, says, how='a'):
        (left, top, wide, high), (at, head, man) = places(id, its, how); small(S.cut(id) if how == 'a' else trimmed(id), f'{id}{how}'); put = lambda x, y, h: f'left:{(x - x0) / W * 100:.2f}%;top:{(y - y0) / H * 100:.2f}%;height:{h / H * 100:.2f}%'
        return f'<figure><div class="scene"><img src="img/{id}{how}.webp" alt="" style="{put(left, top, high)}"><img src="img/merc.webp" alt="" style="{put(at, head, man)}"></div><figcaption>{says}</figcaption></figure>'
    cards = []
    for n, id in enumerate([*chosen(), NEW], 1):
        old = 'q037-w13-1' if id == NEW else id; its = best(id, HIGH_OF_GATE if id == NEW else now(id)['height'])[0]; less = '' if its['share'] == 1 else f', at {its["share"]} of its size'
        name = S.html.escape(ALL[id]['name']) + (', the new drawing' if id == NEW else ''); cards.append(f'<article><h2>{n}. {name}</h2><div class="two">{scene(old, now(old), "As it was")}{scene(id, its, "Now" + less)}</div>' + (f'<div class="two">{scene(old, now(old), "Open, as it was", "b")}{scene(id, its, "Open, now", "b")}</div>' if id == NEW else '') + '</article>')
    css = ('<!--walls--><style>.tabs { display: flex; gap: 8px; margin-top: 20px; } .tabs button { font: inherit; font-weight: 700; color: var(--ink); background: none; border: 2px solid var(--line); border-radius: 8px; padding: 8px 18px; cursor: pointer; } .tabs button[aria-selected="true"] { background: var(--ink); color: var(--page); border-color: var(--ink); } '
        f'#walls .scene {{ height: auto; aspect-ratio: {W} / {H}; background: linear-gradient(var(--wall) {(815 - L.UP - y0) / H * 100:.1f}%, var(--floor) 0); }} #walls .scene img {{ max-width: none; }} #walls .scene::after {{ content: ""; position: absolute; inset: auto 0 0; height: {34 / H * 100:.2f}%; background: linear-gradient(#17131f00, #17131ff5); }} [hidden] {{ display: none !important; }}</style><!--/walls-->')
    text = text.replace('</head>', css + '</head>', 1)
    tabs = '<!--walls--><div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-for="walls">Walls on the road</button><button type="button" role="tab" aria-selected="false" data-for="sizes">Sizes</button></div><!--/walls-->'
    text = re.sub(r'<section[^>]*class="list"[^>]*>', '<section class="list" id="sizes">', text, count=1); text = text.replace('</header>', '</header>' + tabs, 1)
    walls = '<!--walls--><section class="list" id="walls">' + '\n'.join(cards) + '</section><script>const tabs = [...document.querySelectorAll(".tabs button")], open = name => { for (const tab of tabs) { const on = tab.dataset.for === name; tab.setAttribute("aria-selected", on); document.getElementById(tab.dataset.for).hidden = !on; } document.querySelector("header p").hidden = name !== "sizes"; }; tabs.forEach(tab => tab.addEventListener("click", () => open(tab.dataset.for))); open("walls");</script><!--/walls-->'
    text = text.replace('</main>', walls + '</main>', 1); (folder / 'index.html').write_text(text)
    files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]; (B.HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files')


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
        with ThreadPoolExecutor(LANES) as pool: said = list(pool.map(lambda id: best(id, HIGH_OF_GATE if id in TRIES else now(id)['height']), many(what)))
        for id, got in zip(many(what), said): print(id, ALL[id]['name'], '|', *([got[0]['height'], 'share', got[0]['share'], 'hidden', got[0]['hidden'], '' if got[0]['touched'] else 'blow under the strip', '' if fine(got[1]) and fine(got[2]) else 'NOT PLAIN', '\n   ', *got[1].values(), '\n   ', *got[2].values()] if got else ['as it is']))
    if do == 'chosen': print(chosen())
    if do == 'page': page(what[0])
