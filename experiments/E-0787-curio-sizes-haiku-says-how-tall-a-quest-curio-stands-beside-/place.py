#!/usr/bin/env python3
"""E-0787: how a wall stands (D-1103 point 4355, the clock spring is the sample): only sized and moved. Its far foot on the back edge of the floor of its own room, its near end off the bottom by about a quarter of its height, as large as that allows, never above its accepted size nor under half of it.
place.py edges            Haiku reads the back edge of the floor in every room the thirteen may stand in
place.py stand [ID..]     puts them there, before and after, and asks Haiku; raw/place/<id>-<before|after>.webp
place.py page FOLDER      the pictures on the tab "Walls on the road"
place.py all              for every wall: the floor's edge in every room one may stand in (four rooms a look) and both feet; floors.json. While it runs it borrows three of the lanes (raw/borrowed)
place.py table            walls-stand.json: how every wall stands in each of its rooms, and which are unsure
place.py unsure           Haiku on one scene of each unsure wall, in the room where it is smallest
place.py twenty           Haiku on twenty by chance
place.py more FOLDER      those twenty on a tab of the page"""
import json, random, re, sys
from collections import Counter
from functools import lru_cache
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
import yaml, walls as W
S, B, L = W.S, W.B, W.L
S.cut = lru_cache(8)(S.cut)
HIGH, FLOOR, STRIP, CUT = 1080 * 2.45 / 2.35, 815, 905, .27   # BattleStage.cs: how high the room is laid, where its .93 lies; the strip; how much of a wall runs off the bottom
OUT = B.HERE / 'raw/place'; OUT.mkdir(exist_ok=True)
THEIRS = [*W.CHOSEN, W.NEW]
quest = lambda id: id[:4]
PLACE = {}


ROOMS = {f'{place["picture"]}-{one["key"]}': [f'{place["picture"]}-{room}' for room in one['rooms']] for place in S.places() for one in place['curios'] if one['key'].startswith('w')}; ROOMS |= {id: ROOMS['q037-w13-1'] for id in W.TRIES}
rooms = ROOMS.__getitem__   # the rooms it may stand in: q030-r3


def after(id):
    """What it is afterwards, by the location's table."""
    q = quest(id)
    if q not in PLACE:
        place = next(one for one in S.places() if one['picture'] == q); PLACE[q] = yaml.load((S.E676 / f'final/{place["key"]}.yaml').read_text(), Loader=yaml.CSafeLoader)
    return re.sub(r'\s+', ' ', PLACE[q]['curios'][int(re.search(r'-w(\d+)', id)[1]) - 1]['after'])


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


FOUR = """Four parts of painted places from a game, A, B, C and D, each with heights at its left side: 0 at the top, 100 at the bottom (magenta lines every ten). In each the lower part is the open ground or floor on which people walk, running on out of the picture at the bottom. Behind it things stand: a wall, furniture, rocks, trees, a fence.
For each, at which height is the BACK EDGE of that open floor: the line where the walkable ground ends and what stands behind it begins? If it isn't level, take the middle; leave out single things that stand on the floor.
Answer with JSON only: {"A": number, "A_behind": "three words", "B": number, "B_behind": "three words", "C": number, "C_behind": "three words", "D": number, "D_behind": "three words"}"""   # against three single readings of 32 rooms: 30 within 20 points, and the two that were off lay outside USUAL
USUAL = (525, 690)


def four(rooms):
    out = Image.new('RGB', (1500, 1060), 'black'); d = ImageDraw.Draw(out)
    for n, room in enumerate(rooms):
        x, y = n % 2 * 750, n // 2 * 530; out.paste(laid(room).crop((1000, 420, 1640, 905)), (x + 90, y + 30)); d.text((x + 10, y + 2), 'ABCD'[n], font=S.font(30), fill='yellow')
        for k in range(0, 101, 10): h = y + 30 + 4.85 * k; d.line([(x + 66, h), (x + 735, h)], fill=(255, 0, 255)); d.text((x + 60, h), str(k), font=S.font(20), fill='white', anchor='rm')
    return out


FLOORS = B.HERE / 'floors.json'
floors = B.read(FLOORS) if FLOORS.exists() else {}


def edge(room):
    """The back edge of its floor on the stage, in y: the table's, or the middle of three readings of this room alone."""
    if room in floors: return floors[room]
    said = [W.keep(f'edge{n}/{room}', lambda: ruled(room), EDGE) for n in (1, 2, 3)]; found = sorted(420 + 4.85 * float(one['edge']) for one in said if one and isinstance(one.get('edge'), (int, float))); return round(found[len(found) // 2]) if found else None


def everything():
    """The edges, then the feet."""
    every = sorted({room for list in ROOMS.values() for room in list}); known = {room for room in every if f'edge3/{room}' in W.HAVE}; left = [room for room in every if room not in known]; groups = [left[at:at + 4] for at in range(0, len(left), 4)]; table, done = {}, [0]
    def read(group):
        said = W.keep('four/' + ','.join(group), lambda: four(group), FOUR) or {}; done[0] += 1
        if done[0] % 50 == 0: print('sheets', done[0], 'of', len(groups), flush=True)
        for name, room in zip('ABCD', group):
            value = said.get(name); y = round(420 + 4.85 * value) if isinstance(value, (int, float)) else 0; table[room] = y if USUAL[0] <= y <= USUAL[1] else edge(room)
    with ThreadPoolExecutor(W.LANES) as pool: list(pool.map(read, groups))
    for room in known: table[room] = edge(room)
    FLOORS.write_text('{\n' + ',\n'.join(f'{json.dumps(room)}: {json.dumps(table[room])}' for room in sorted(table)) + '\n}\n'); print(len(table), 'rooms,', sum(one is None for one in table.values()), 'without an edge', flush=True)
    todo = [id for id in ROOMS if id not in W.TRIES]; done[0] = 0
    def feet(id):
        try: W.ends(id)
        except Exception as wrong: print('failed', id, repr(wrong)[:200], flush=True)
        done[0] += 1
        if done[0] % 100 == 0: print('feet', done[0], 'of', len(todo), flush=True)
    with ThreadPoolExecutor(W.LANES) as pool: list(pool.map(feet, todo))
    print('all done', flush=True)


# Found by looking: another of its rooms than the first; the far foot so many points farther down, where Haiku saw it float at the edge itself (four of them, twice, in two ways of asking; farther down it did not).
TRY = {'q185-w12-1': {'room': 'q185-r3'}, 'q037-w13o-1': {'room': 'q037-r2', 'down': 6}, 'q258-w13-1': {'down': 20}, 'q271-w10-1': {'down': 26}, 'q250-w10-1': {'down': 30}, 'q108-w10-1': {'down': 30}, 'q176-w12-1': {'down': 46}, 'q179-w10-1': {'down': 46}, 'q046-w12-1': {'down': 46}, 'q227-w13-1': {'down': 46}, 'q176-w10-1': {'down': 46}, 'q140-w10-1': {'down': 46}, 'q085-w12-1': {'down': 46}}


@lru_cache(None)
def feet(id):
    """(left foot, right foot) or None: it stands on one spot; and whether that is sure."""
    own = TRY.get(id, {}).get('ends')
    if own: return own, True
    two = W.ends(id)
    if not isinstance(two, str): return two, True
    tilt = (B.ground(id) or {}).get('tilt') or 0
    said = (W.HAVE.get(f'ends-a/{id}') or {}).get('said') or {}
    if two == 'not at the outline' and abs(tilt) < 12 and said and said['right_x'] - said['left_x'] >= 30 and abs(said['right_y'] - said['left_y']) >= 25: return [(said['left_x'] / 100, said['left_y'] / 100), (said['right_x'] / 100, said['right_y'] / 100)], False   # a barrel, a boat: its ends are round, so Haiku's own points
    if two == 'one spot' or abs(tilt) < 12 or said.get('left_y', 0) is None: return None, two == 'one spot'
    picture = S.cut(id); low, far = (y / picture.height for y in L.outline(picture, tilt)); return [(.06, far), (.94, low)] if tilt > 0 else [(.06, low), (.94, far)], False   # Haiku's points lay beside the thing: its outline at both ends


NEVER = 530   # where the open floor runs on farther back than this (a beach, a square), a wall still stands no farther back: there it would be a small far thing. The accepted ones stand at 532 to 667
DOWN = 16   # a foot on the very edge looks as if it hung on the wall: five of the accepted thirteen stand 6 to 30 further down, and Haiku said so of 6 of the first 39 others
NEAR = 76   # points: a thing without a far foot reaches at most this far under the people's line


FULL = {id: 222 for id in ('q182-w10-1', 'q026-w10-1', 'q260-w12-1', 'q250-w10-1')}   # accepted as shown before the sizes' run had come to them: they keep the size they were shown from
NO_SIZE = {'q128-w13-1', 'q233-w13-1', 'q129-w13-1', 'q007-w13-1', 'q216-w13-1', 'q029-w13-1'}   # five doors and an ant as big as one, where Haiku found nobody to measure by: as high as most of the gates
full = lambda id: FULL.get(id) or (261 if id in NO_SIZE else W.now(id)['height'])


def put(id, room=None):
    """Where it lies on the stage: its room, size and place; the same before and after. With two feet: the far one on the floor's back edge, about a quarter cut off. On one spot, or with level feet: on the people's line."""
    own = TRY.get(id, {}); room = room or own.get('room') or rooms(id)[0]; back = max(edge(room) or 610, NEVER); before = S.cut(id); g = W.ground(id); top = min(605 if id == W.NEW else full(id) * L.PT, S.WIDEST * L.PT * before.height / before.width)   # its accepted size in points
    two, sure = feet(id); up = own.get('up', 1 - min(two[0][1], two[1][1])) if two else 0; foot = back + 8 + own.get('down', 0 if id in THEIRS else DOWN)   # how far the far foot is above its lower edge; where that foot stands
    high = min(top, (STRIP - foot) / max(.01, up - own.get('cut', CUT))) if up > own.get('cut', CUT) else top; high = max(top / 2, min(top, high * own.get('size', 1)))
    low = max(foot + up * high if two else 0, FLOOR + min(NEAR, (1 - g['y']) * high))   # its lower edge; never behind the people
    wide = high * before.width / before.height; left = min(1420 - wide / 2, 1912 - wide) + own.get('right', 0); man = S.MAN.height / S.PER_CM * L.PT; broad = man * S.MAN.width / S.MAN.height
    return {'room': room, 'edge': back, 'high': high, 'wide': wide, 'left': left, 'top': low - high, 'size': high / top, 'of640': high / 640, 'cut': max(0, (low - STRIP) / high), 'ends': two or [(g['x'] - .3, g['y']), (g['x'] + .3, g['y'])], 'two': bool(two), 'sure': sure and edge(room) is not None, 'foot': low - up * high, 'man': (left + own.get('near', 16) - broad, FLOOR - man, broad, man)}


TABLE = B.HERE / 'walls-stand.json'


def asked(id):
    """Nothing about it has still to be asked of Haiku: its size, its feet, the floors of its rooms."""
    return id == 'q037-w13-1' and 'ends-a/' + W.NEW in W.HAVE or (id in W.HOW or id in FULL or id in NO_SIZE) and f'{"ends" if W.ALL[id]["is"] == "thing" else "wall"}-a/{id}' in W.HAVE and all(room in floors or f'edge3/{room}' in W.HAVE for room in rooms(id))


def table():
    """How every wall stands in each of its rooms. high: centimetres (2.45 points each), y: this height of the picture lies on the people's line, x: this share of its width lies at .74 of the stage's width (shares of the picture as it was, from the top and the left). feet: where its left and its right end touch the ground, for the shadow between them; null: it stands on one spot."""
    out, unsure = {}, {}
    for id in ROOMS:
        if id in W.TRIES or not asked(id): continue
        new = W.NEW if id == 'q037-w13-1' else id; rows = {}   # the mask gate's new drawing takes the old one's place
        for room in rooms(id):
            at = put(new, room); rows[room.split('-')[1]] = {'height': round(at['high'] / L.PT, 1), 'y': round((FLOOR - at['top']) / at['high'], 4), 'x': round((1420 - at['left']) / at['wide'], 4)}
            why = [word for word, so in (('foot not found', not at['sure']), ('small', at['size'] < .7), ('much cut', at['cut'] > .3)) if so]
            if why and id not in THEIRS: unsure[f'{id}@{room}'] = (why, round(at['size'], 2), round(at['cut'], 2))
        first = (TRY.get(new, {}).get('room') or rooms(id)[0]).split('-')[1]; out[id] = {'full': W.HIGH_OF_GATE if new == W.NEW else full(id), 'feet': [[round(x, 3), round(y, 3)] for x, y in at['ends']] if at['two'] else None, 'first': first, 'rooms': rows}
    TABLE.write_text('{\n' + ',\n'.join(f'{json.dumps(id)}: {json.dumps(out[id])}' for id in sorted(out)) + '\n}\n'); (B.HERE / 'raw/walls-unsure.json').write_text(json.dumps(unsure)); return out, unsure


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


def shown(id, how, room=None):
    at = put(id, room); mark = f'{at["room"]},{at["left"]:.0f},{at["top"]:.0f},{at["high"]:.0f},{at["man"][0]:.0f}'; picture = lambda: scene(id, how, at).crop((420, 100, 1920, 1080)); rooms(id)
    what = S.what(W.ALL[id]) if how == 'a' else f'a thing after it has been dealt with. Before: {S.what(W.ALL[id])} Now: {after(id)}'
    ends = (W.HAVE.get(f'ends-{how}/{id}') or {}).get('said'); far = ends['left' if ends['left_y'] < ends['right_y'] else 'right'] if ends and None not in (ends['left_y'], ends['right_y']) else 'its farther end'
    return at, W.keep(f'rests-{how}@{mark}/{id}', picture, LOOK.format(what=what, far=far)), W.keep(f'named-{how}@{mark}/{id}', picture, NAMED)


def figures(id, name, folder, mark, room=None):
    """Before and after in its room, one large picture under the other."""
    at, out = put(id, room), ''
    for how in 'ab':
        scene(id, how, at).crop((420, 100, 1920, 1080)).save(folder / 'img' / f'{mark}-{id}{how}.webp', quality=82, method=4)
        big, off = 'Full size' if at['size'] > .995 else f'{at["size"]:.2f} of its size', f'{at["cut"]:.0%} of it runs' if at['cut'] > .005 else 'nothing runs'
        says = f'{big}; {off} off the bottom.' if how == 'a' else 'Afterwards: same place, same size.'
        out += f'<figure{"" if how == "a" else " style=margin-top:24px"}><img src="img/{mark}-{id}{how}.webp" alt="{name}, {"before" if how == "a" else "after"}" loading="lazy" style="display:block;width:100%"><figcaption>{says}</figcaption></figure>'
    return out


def tab(folder, key, title, cards):
    """Puts one tab on the page, new or in place of itself, and opens it; the others stay as they are."""
    text = (folder / 'index.html').read_text(); new = f'<section class="list" id="{key}" style="grid-template-columns:minmax(0,1fr)">' + '\n'.join(cards) + '</section>'
    text, many = re.subn(rf'<section class="list" id="{key}"[^>]*>.*?</section>', lambda _: new, text, flags=re.S)
    if not many:
        text = text.replace('<section class="list" id="sizes">', new + '\n<section class="list" id="sizes">', 1)
        text = text.replace('<button type="button" role="tab" aria-selected="false" data-for="sizes">', f'<button type="button" role="tab" aria-selected="false" data-for="{key}">{title}</button><button type="button" role="tab" aria-selected="false" data-for="sizes">', 1)
    text = re.sub(r'open\("\w+"\);</script>', f'open("{key}");</script>', text); text = text.replace('.tabs { display: flex; gap', '.tabs { display: flex; flex-wrap: wrap; gap'); (folder / 'index.html').write_text(text)
    files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]
    (B.HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files', round(sum(B.Path(one['path']).stat().st_size for one in files) / 1e6, 1), 'MB')


def page(folder):
    """The tab "Walls on the road": the accepted ones."""
    folder = B.Path(folder); name = lambda id: S.html.escape(W.ALL[id]['name'])   # the spring, number 1, has its own tab
    tab(folder, 'walls', 'Walls on the road', [f'<article><h2>{n}. {name(id)}</h2>{figures(id, name(id), folder, "wall")}</article>' for n, id in enumerate([one for one in THEIRS if one != 'q030-w10-1'], 2)])


def twenty():
    """By chance from the others that were ready on 1 January (the sizes' run takes them in a chance order), each in one of its rooms by chance; kept, for the table grows."""
    path = B.HERE / 'raw/twenty.json'
    if not path.exists(): dice = random.Random(4357); path.write_text(json.dumps([(id, dice.choice(rooms(id))) for id in dice.sample(sorted(id for id in B.read(TABLE) if id not in THEIRS and id != 'q037-w13-1'), 20)]))
    return B.read(path)


def more(folder):
    folder = B.Path(folder); name = lambda id: S.html.escape(W.ALL[id]['name'])
    for old in (folder / 'img').glob('more-*.webp'): old.unlink()
    tab(folder, 'more', 'Twenty by chance', [f'<article><h2>{n}. {name(id)}</h2>{figures(id, name(id), folder, "more", room)}</article>' for n, (id, room) in enumerate(twenty(), 1)])


def see(jobs):
    """Haiku on finished scenes."""
    with ThreadPoolExecutor(W.LANES) as pool:
        for (id, room, how), (at, look, name) in zip(jobs, pool.map(lambda one: shown(one[0], one[2], one[1]), jobs)): print(f'{id}{how} {W.ALL[id]["name"]} | {room} edge {at["edge"]} {"two" if at["two"] else "one"} size {at["size"]:.2f} ({at["high"]:.0f}) cut {at["cut"]:.0%} |', *(look or {}).values(), '||', (name or {}).get('see'), flush=True)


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
    if do == 'table':
        out, unsure = table(); print(len(out), 'walls,', sum(bool(one['feet']) for one in out.values()), 'with two feet;', len(unsure), 'unsure places of', len({one.split('@')[0] for one in unsure}), 'walls:', Counter(tuple(why) for why, *_ in unsure.values()))
    if do == 'more': more(what[0])
    if do == 'twenty': see([(id, room, 'a') for id, room in twenty()])
    if do == 'again': see([(one.split('@')[0], one.split('@')[1], 'a') for one in what])   # q142-w13-1@q142-r3
    if do == 'unsure':
        worst = {}
        for one, (why, size, cut) in B.read(B.HERE / 'raw/walls-unsure.json').items():
            id, room = one.split('@')
            if id not in worst or size < worst[id][1]: worst[id] = (room, size)
        see([(id, room, 'a') for id, (room, _) in worst.items() if not (B.HERE / 'raw/unsure-seen.json').exists() or id not in B.read(B.HERE / 'raw/unsure-seen.json')])
    if do == 'all':
        (B.HERE / 'raw/borrowed').write_text(str(W.LANES))
        try: everything()
        finally: (B.HERE / 'raw/borrowed').unlink()
