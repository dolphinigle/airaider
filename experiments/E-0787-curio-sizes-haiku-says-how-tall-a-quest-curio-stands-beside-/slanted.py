#!/usr/bin/env python3
"""E-0787: do the barriers drawn slantwise stand on the road when the middle of their ground (E-0676) lies on the floor line? Haiku looks at 30 by chance, each on a stage with the game's own measures: the road reaches from 203 points above the floor line to 79 below it
(BattleStage: room 1126 high, floor at .93, its ground the bottom quarter; the strip with the cards covers all below). slanted.py look [stand] | count
plain: the middle of the ground on the floor line. stand: placed and, if need be, skewed flatter by the outline of the cut-out itself (stand()), so that both ends are on the road.
Two ways tried before were no better and are gone: the slope taken from the ground's tilt (code had held that at 42 degrees), and E-0676's stills.py layout() as it was."""
import json, math, random, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
import bulk as B, size as S
UP, DOWN, PT = 203, 79, 2.45
OUT = B.HERE / 'raw/slanted.jsonl'
HAVE = {one['q']: one for one in map(json.loads, OUT.read_text().splitlines())} if OUT.exists() else {}


def feet(one, height):
    """How far its foot reaches over and under the floor line, in points, by the ground's slope."""
    g = B.ground(one['id']); wide, high = height * PT * one['wide'], height * PT
    if wide > S.WIDEST * PT: high, wide = high * S.WIDEST * PT / wide, S.WIDEST * PT
    rise = math.tan(math.radians(g['tilt'])) * g['w'] * wide / 2
    return g, wide, high, rise


def slant(picture, tilt):
    """How far the foot of its far end is above the foot of its near end, in pixels (stills.py slant(); the far end is the left one unless the ground tilts the other way)."""
    alpha = picture.getchannel('A').point(lambda v: 255 * (v > 128))
    if tilt < 0: alpha = alpha.transpose(Image.FLIP_LEFT_RIGHT)
    foot = lambda start, end: (alpha.crop((round(alpha.width * start), 0, round(alpha.width * end), alpha.height)).getbbox() or (0, 0, 0, alpha.height))[3]
    return max(0, foot(.8, 1) - foot(0, .1))


DEEP, NEAR = 210, 67


def outline(picture, tilt):
    """Where its foot is at the near end (its lowest point) and at the far end, in pixels from the top."""
    alpha = picture.getchannel('A').point(lambda v: 255 * (v > 128))
    if tilt < 0: alpha = alpha.transpose(Image.FLIP_LEFT_RIGHT)
    left, _, right, low = alpha.getbbox(); far = alpha.crop((left, 0, left + max(2, round((right - left) * .12)), alpha.height)).getbbox()
    return low, far[3]


def skewed(picture, x, degrees):
    """Skewed up and down about its column x (a share of its width); every upright line stays upright. What is added at the top and at the bottom."""
    by = math.tan(math.radians(degrees)); pad = math.ceil(abs(by) * picture.width); new = Image.new('RGBA', (picture.width, picture.height + 2 * pad)); new.paste(picture, (0, pad))
    return new.transform(new.size, Image.AFFINE, (1, 0, 0, -by, 1, by * x * picture.width), Image.BICUBIC), pad


def stand(one, height, picture=None):
    """{"y", "skew"}: which point of the picture, in its column ground.x, lies on the floor line, and by how many degrees it is skewed about that point (CSS skewY: below nothing the left end comes down), so that near and far foot are on the road.
    Only for the slanting ones. A living figure is never skewed (E-0676)."""
    g = B.ground(one['id'])
    if abs(g.get('tilt') or 0) < 12: return None
    _, wide, high, _ = feet(one, height); thing = picture or S.cut(one['id']).resize((round(wide), round(high)), Image.LANCZOS)
    degrees, pad, now = 0., 0, thing
    if one['is'] == 'thing':
        for _ in range(12):   # the foot is no straight line: nearer step by step
            low, far = outline(now, g['tilt']); over = low - far - DEEP
            if over <= 3: break
            degrees -= math.copysign(math.degrees(math.atan(over / wide)), g['tilt']); degrees = max(-50, min(50, degrees)); now, pad = skewed(thing, g['x'], degrees)
    low, far = outline(now, g['tilt']); near = min(max(low - far, 0) / 2, NEAR)
    return {'y': round((low - pad - near) / high, 3), 'skew': round(degrees, 1)}


def scene(one, height, lay):
    g, wide, high, rise = feet(one, height)
    thing = S.cut(one['id']).resize((round(wide), round(high)), Image.LANCZOS); mid = g['y'] * high
    if lay == 'stand':
        its = stand(one, height, thing); mid = its['y'] * high
        if its['skew']: thing, pad = skewed(thing, g['x'], its['skew']); mid += pad
    floor, W = 760, 1500; out = Image.new('RGB', (W, floor + DOWN + 130), (150, 160, 172)); d = ImageDraw.Draw(out)
    d.rectangle([0, floor - UP, W, floor + DOWN], fill=(190, 166, 120)); d.line([(0, floor), (W, floor)], fill=(150, 120, 80), width=3)
    man = S.fit(S.MAN, S.MAN.height / S.PER_CM * PT); at = 900; out.paste(man, (at - round(wide / 2) - man.width - 70, floor - man.height + 4), man)
    out.paste(thing, (round(at - g['x'] * wide), round(floor - mid)), thing)
    d.rectangle([0, floor + DOWN, W, out.height], fill=(38, 34, 40)); return out


def look(one, height, lay):
    key = f'{lay}@{height}/{one["id"]}'
    if key not in HAVE:
        said = S.call(scene(one, height, lay), f'A scene of a game. The light brown band is a road, seen from a little above: its upper edge is far away, its lower edge near. A man stands on the line along it. The dark band under the road covers everything. To the right of him, across the road, {S.what(one)}\n'
                      'Look at where it stands. Its far end: does its foot stand on the brown road, or higher up, in front of the grey-blue wall above the road? Its near end: does its foot stand on the brown road, or is it cut off by the dark band below? Does the thing as a whole look as if it stood firmly on the road? Is its drawing natural, or pushed out of shape? '
                      'Answer with JSON only: {"far_foot": "road or wall", "near_foot": "road or cut off", "stands": "yes, nearly or no", "shape": "natural or distorted"}')['said']
        HAVE[key] = {'q': key, **said}
        with B.LOCK, OUT.open('a') as f: f.write(json.dumps(HAVE[key]) + '\n')
    return HAVE[key]


if __name__ == '__main__':
    how = B.read(B.HERE / 'raw/how.json'); every = [B.with_wide(one) for one in B.rows() if abs((B.ground(one['id']) or {}).get('tilt') or 0) >= 12 and one['id'] in how]
    if sys.argv[1] == 'count':
        under = [(1 - B.ground(one['id'])['y']) * feet(one, how[one['id']]['height'])[2] for one in every]; rise = [abs(feet(one, how[one['id']]['height'])[3]) for one in every]
        print(len(every), 'slanted ones with a size; lowest point of the picture farther below the line than the road reaches:', sum(one > DOWN for one in under), '| the foot line leaves the road at the near end:', sum(one > DOWN for one in rise), ', at the far end:', sum(one > UP for one in rise), '| steepest', round(max(rise)))
    else:
        ids = {one['id'] for one in B.SLANTED(B.rows())}; some = [one for one in every if one['id'] in ids]; lay = sys.argv[-1] if sys.argv[-1] == 'stand' else 'plain'
        with ThreadPoolExecutor(4) as pool: got = list(pool.map(lambda one: look(one, how[one['id']]['height'], lay), some))
        for one, said in zip(some, got): print(one['id'], one['is'], how[one['id']]['height'], B.ground(one['id'])['tilt'], {k: v for k, v in said.items() if k != 'q'}, one['name'])
        for field in ('far_foot', 'near_foot', 'stands', 'shape'): print(field, {value: sum(said.get(field) == value for said in got) for value in {said.get(field) for said in got}})
