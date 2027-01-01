#!/usr/bin/env python3
"""E-0787: how a wall stands (D-1103 point 4355, the clock spring is the sample): only sized and moved. Its far foot on the back edge of the floor of its own room, its near end off the bottom by about a quarter of its height, as large as that allows, never above its accepted size nor under half of it.
place.py edges            Haiku reads the back edge of the floor in every room the thirteen may stand in
place.py stand [ID..]     puts them there, before and after, and asks Haiku; raw/place/<id>-<before|after>.webp
place.py page FOLDER      the pictures on the tab "Walls on the road" """
import json, re, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
import yaml, walls as W
S, B, L = W.S, W.B, W.L
HIGH, FLOOR, STRIP, CUT = 1080 * 2.45 / 2.35, 815, 905, .27   # BattleStage.cs: how high the room is laid, where its .93 lies; the strip; how much of a wall runs off the bottom
OUT = B.HERE / 'raw/place'; OUT.mkdir(exist_ok=True)
THEIRS = [*W.CHOSEN, W.NEW]
quest = lambda id: id[:4]
PLACE = {}


def rooms(id):
    """The rooms it may stand in, by the location's table: q030-r3."""
    q = quest(id)
    if q not in PLACE:
        place = next(one for one in S.places() if one['picture'] == q); PLACE[q] = yaml.load((S.E676 / f'final/{place["key"]}.yaml').read_text(), Loader=yaml.CSafeLoader)
    names = [room['name'] for room in PLACE[q]['rooms']]; row = PLACE[q]['curios'][int(re.search(r'-w(\d+)', id)[1]) - 1]; return [f'{q}-r{names.index(name) + 1}' for name in row['rooms']]


def laid(room):
    """The stage of 1920 x 1080 with this room as the game lays it."""
    stage = Image.new('RGB', (1920, 1080)); picture = Image.open(S.E676 / f'raw/pics/{room}.webp').convert('RGB'); stage.paste(picture.resize((round(HIGH * 2), round(HIGH)), Image.LANCZOS), (round(960 - HIGH), round(FLOOR - .93 * HIGH))); return stage


def ruled(room):
    """Its right half, where a curio stands, from y 420 to 905, with the heights at its side: 0 at the top, 100 at the bottom."""
    part = laid(room).crop((960, 420, 1920, 905)); out = Image.new('RGB', (1080, 525), 'black'); out.paste(part, (100, 20)); d = ImageDraw.Draw(out)
    for n in range(0, 101, 10): y = 20 + 485 * n / 100; d.line([(70, y), (1060, y)], fill=(255, 0, 255)); d.text((62, y), str(n), font=S.font(22), fill='white', anchor='rm')
    return out


EDGE = """A part of a painted place from a game, with heights at its left side: 0 at the top, 100 at the bottom (magenta lines every ten). The lower part is the open ground or floor on which people walk, running on out of the picture at the bottom. Behind it things stand: a wall, furniture, rocks, trees, a fence.
At which height is the BACK EDGE of that open floor: the line where the walkable ground ends and what stands behind it begins? If it isn't level, take the middle of it between the left and the right third, leaving out single things that stand on the floor.
Answer with JSON only: {"edge": number, "behind": "what stands right behind it, in six words", "clear": "yes, or no if there is no such line"}"""


def edge(room):
    """The back edge of its floor on the stage, in y; the middle of three readings."""
    said = [W.keep(f'edge{n}/{room}', lambda: ruled(room), EDGE) for n in (1, 2, 3)]; found = sorted(420 + 4.85 * float(one['edge']) for one in said if one and isinstance(one.get('edge'), (int, float))); return round(found[len(found) // 2]) if found else None


# Found by looking: another of its rooms than the first; the far foot so many points farther down, where Haiku saw it float at the edge itself (four of them, twice, in two ways of asking; farther down it did not).
TRY = {'q185-w12-1': {'room': 'q185-r3'}, 'q037-w13o-1': {'room': 'q037-r2', 'down': 6}, 'q258-w13-1': {'down': 20}, 'q271-w10-1': {'down': 26}, 'q250-w10-1': {'down': 30}, 'q108-w10-1': {'down': 30}}


def put(id):
    """Where it lies on the stage: its room, size and place; the same before and after."""
    own = TRY.get(id, {}); room = own.get('room') or rooms(id)[0]; back = edge(room); before = S.cut(id); top = 605 if id == W.NEW else W.now(id)['height'] * L.PT   # its accepted size in points
    (x1, y1), (x2, y2) = two = own.get('ends') or W.ends(id); up = own.get('up', 1 - min(y1, y2)); foot = back + 8 + own.get('down', 0)   # how far the far foot is above its lower edge; where that foot stands
    high = min(top, (STRIP - foot) / max(.01, up - own.get('cut', CUT))) if up > own.get('cut', CUT) else top; high = max(top / 2, min(top, high * own.get('size', 1)))
    wide = high * before.width / before.height; left = min(1420 - wide / 2, 1912 - wide) + own.get('right', 0); man = S.MAN.height / S.PER_CM * L.PT; broad = man * S.MAN.width / S.MAN.height
    y = foot - (1 - up) * high; return {'room': room, 'edge': back, 'high': high, 'wide': wide, 'left': left, 'top': y, 'size': high / top, 'of640': high / 640, 'cut': max(0, (y + high - STRIP) / high), 'ends': two, 'foot': foot, 'man': (left + own.get('near', 16) - broad, FLOOR - man, broad, man)}


def scene(id, how, at=None):
    """The whole stage, 1920 x 1080, with soft shadows under both feet, along the body and under the merc."""
    at = at or put(id); stage = laid(at['room']); dark = Image.new('L', stage.size, 0); d = ImageDraw.Draw(dark); spot = lambda x, y, w, h: d.ellipse((x - w / 2, y - h / 2, x + w / 2, y + h / 2), fill=255)
    before = S.cut(id); thing = before if how == 'a' else W.trimmed(id); k = at['high'] / before.height; w, h = thing.width * k, thing.height * k; left, top = at['left'] + (at['wide'] - w) / 2, at['top'] + at['high'] - h   # as CurioPicture.cs: the same lower edge, the same middle
    two = at['ends'] if how == 'a' else (found if not isinstance(found := W.ends(id, 'b'), str) else at['ends']); (x1, y1), (x2, y2) = [(left + x * w, top + y * h) for x, y in two]
    for n in range(41): t = n / 40; x, y = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t; spot(x, max(y - 4, at['edge'] + 8), .2 * w, 40 if n in (0, 40) else 54)
    mx, my, mw, mh = at['man']; spot(mx + mw * .53, FLOOR - 2, 230, 44); dark = dark.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .72)); stage.paste(Image.new('RGB', stage.size, (14, 10, 22)), (0, 0), dark)
    thing = thing.resize((round(w), round(h)), Image.LANCZOS); stage.paste(thing, (round(left), round(top)), thing); who = S.fit(S.MAN, mh); stage.paste(who, (round(mx), round(my)), who)
    strip = Image.new('L', stage.size, 0); q = ImageDraw.Draw(strip); q.rectangle((0, STRIP, 1920, 1080), fill=245)
    for n in range(34): q.line([(0, STRIP - 34 + n), (1920, STRIP - 34 + n)], fill=round(n / 34 * 245))
    stage.paste(Image.new('RGB', stage.size, (23, 19, 31)), (0, 0), strip); return stage


LOOK = """A scene from a game, in a painted room. At the left stands a man on the open floor. Right of him lies or stands {what}
Its near end is cut off by the dark strip at the bottom; that is meant. Look at the big thing right of the man:
The part of it that rests on the ground farthest back is: {far}. Does that part rest on the open floor, near the floor's back edge, or does it hang on the wall or in the air behind the floor? Does the thing as a whole seem to float? (What is meant to be in the air, such as a pole's end, a raised handle, smoke or something that flies, is no fault.) Does it lie across the floor believably, from the back to the front, so that it bars the way? Would a player see at once what it is? Is a face cut off or hidden?
Answer with JSON only: {{"far_foot": "floor, wall or air", "floats": "no, or what floats, in five words", "across": "yes, nearly or no", "plain": "yes, nearly or no", "face": "whole, cut or none", "worst": "the worst thing about how it stands, in ten words"}}"""
NAMED = 'A scene from a game, in a painted room. At the left stands a man. What is the big thing to the right of him, that bars the floor? It may be cut off at the bottom. Answer with JSON only: {"see": "what it is and what it does, in ten words"}'
after_words = lambda id: re.sub(r'\s+', ' ', PLACE[quest(id)]['curios'][int(re.search(r'-w(\d+)', id)[1]) - 1]['after'])


def shown(id, how):
    at = put(id); mark = f'{at["room"]},{at["left"]:.0f},{at["top"]:.0f},{at["high"]:.0f},{at["man"][0]:.0f}'; picture = lambda: scene(id, how, at).crop((420, 100, 1920, 1080)); rooms(id)
    what = S.what(W.ALL[id]) if how == 'a' else f'a thing after it has been dealt with. Before: {S.what(W.ALL[id])} Now: {after_words(id)}'
    ends = (W.HAVE.get(f'ends-{how}/{id}') or {}).get('said'); far = ends['left' if ends['left_y'] < ends['right_y'] else 'right'] if ends else 'the far post of the gate'
    return at, W.keep(f'rests-{how}@{mark}/{id}', picture, LOOK.format(what=what, far=far)), W.keep(f'named-{how}@{mark}/{id}', picture, NAMED)


def page(folder):
    """The tab "Walls on the road": each in its own room, before and after, one large picture under the other. The other tabs stay as they are."""
    folder = B.Path(folder); text = (folder / 'index.html').read_text(); cards = []
    for old in (folder / 'img').glob('*-[0-9][ab].webp'): old.unlink()
    for n, id in enumerate([one for one in THEIRS if one != 'q030-w10-1'], 2):   # the spring, number 1, has its own tab
        at, figures = put(id), ''; rooms(id); name = S.html.escape(W.ALL[id]['name'])
        for how in 'ab':
            scene(id, how, at).crop((420, 100, 1920, 1080)).save(folder / 'img' / f'wall-{id}{how}.webp', quality=82, method=4)
            big, off = 'Full size' if at['size'] > .995 else f'{at["size"]:.2f} of its size', f'{at["cut"]:.0%} of it runs' if at['cut'] > .01 else 'nothing runs'
            says = f'{big}; {off} off the bottom.' if how == 'a' else 'Afterwards: same place, same size.'
            figures += f'<figure{"" if how == "a" else " style=margin-top:24px"}><img src="img/wall-{id}{how}.webp" alt="{name}, {"before" if how == "a" else "after"}" loading="lazy" style="display:block;width:100%"><figcaption>{says}</figcaption></figure>'
        cards.append(f'<article><h2>{n}. {name}</h2>{figures}</article>')
    new = '<section class="list" id="walls" style="grid-template-columns:minmax(0,1fr)">' + '\n'.join(cards) + '</section>'; text, many = re.subn(r'<section class="list" id="walls"[^>]*>.*?</section>', lambda _: new, text, flags=re.S); assert many == 1
    (folder / 'index.html').write_text(text); files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]
    (B.HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files', round(sum(B.Path(one['path']).stat().st_size for one in files) / 1e6, 1), 'MB')


if __name__ == '__main__':
    do, what = sys.argv[1], sys.argv[2:]
    if do == 'edges':
        every = [(id, room) for id in THEIRS for room in rooms(id)]
        with ThreadPoolExecutor(W.LANES) as pool: found = list(pool.map(lambda one: edge(one[1]), every))
        for (id, room), y in zip(every, found): print(id, W.ALL[id]['name'], room, y, [W.HAVE[f'edge{n}/{room}']['said']['edge'] for n in (1, 2, 3)], W.HAVE[f'edge1/{room}']['said'].get('behind'), W.HAVE[f'edge1/{room}']['said'].get('clear'))
    if do == 'stand':
        jobs = [(id, how) for id in what or THEIRS for how in 'ab']
        with ThreadPoolExecutor(W.LANES) as pool: said = list(pool.map(lambda one: shown(*one), jobs))
        for (id, how), (at, look, name) in zip(jobs, said):
            if how == 'a': print(f'{id} {W.ALL[id]["name"]} | {at["room"]} edge {at["edge"]} foot {at["foot"]:.0f} | size {at["size"]:.2f} ({at["high"]:.0f} points) cut {at["cut"]:.0%} left {at["left"]:.0f}', flush=True)
            print('   ', how, *(look or {}).values(), '||', (name or {}).get('see'), flush=True)
    if do == 'page': page(what[0])
