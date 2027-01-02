#!/usr/bin/env python3
"""E-0787: every curio of v6 gets its height (after the trial, size.py). Can be stopped and started again: an answer once given is kept (raw/bulk.jsonl).

bulk.py run all|crypts|things|persons|trial15|trial60|slanted30     asks what is missing and writes sizes.json as it goes
bulk.py write                                 sizes.json from the answers there are
bulk.py ask FOLDER                            the page "Which of these should be smaller?" (24 at three sizes)
bulk.py show N FOLDER                         N by chance from what is done, as a page
bulk.py things N FILE                         N by chance that are no walls and were on no page before, in one file with its pictures

sizes.json: {curio id: {"height": cm of the whole BEFORE picture as the game shows it (shown()), "ground": {x, y, w, h, tilt?}, "stand": {y, x?, skew: 0}?, "rooms"?}}. The ground is as E-0676 has it (fractions of the picture); its middle lies on the floor line.
"stand": stand.y lies on the floor line instead, for the few so large that their near foot would lie under the cards, and for the walls (place.py, walls-stand.json; "rooms": how a wall stands in each of its rooms). Nothing is skewed."""
import itertools, json, math, os, random, re, statistics as st, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import size as S
from size import CM, CUTS, HERE, HIGHEST, apart, mean, read

KEPT, LOCK, START = HERE / 'raw/bulk.jsonl', threading.Lock(), time.time()
LIMIT = re.compile(r'(usage|session|weekly|rate|hit your|5-hour).{0,20}limit|limit reached|overloaded|429|529|/login', re.I)
CRYPTS = ('q159', 'q009')  # The crypt (the film's: v6/tools/saves) and The robbed crypt
# How high somebody in this pose is, as a share of their standing height: the game's people have big heads, so a little more than in life (Claude's).
POSES = {'sitting': (.66, .84), 'kneeling': (.58, .78), 'crouching': (.5, .72), 'lying': (.18, .5)}


def rows():
    out = []
    for place in S.places():
        about, words = (read(S.REPO / f'v6/content/big/{at}/quests/places/{place["key"]}.json') for at in ('about', 'en'))
        for one in place['curios']:
            for key in [one['key']] + [one[other] for other in ('other',) if one.get('other')]:
                out.append({'id': f'{place["picture"]}-{key}', 'place': place['key'], 'name': words[key]['name'], 'concept': about[key], 'is': one['is'], 'holds': one['holds'],
                            'prize': one['holds'][0] in ('gold', 'goods', 'relic', 'item', 'chest', 'recruit', 'captive')})
    return out


def with_wide(one):
    if 'wide' not in one:
        wide, high = S.cut(one['id']).size
        one['wide'] = wide / high
    return one


# ---------- asking
ANSWERS = {}


def recall():
    """Every answer there is, those of another part running beside this one too."""
    for line in KEPT.read_text().splitlines() if KEPT.exists() else []:
        try: got = json.loads(line); ANSWERS[got['q']] = got
        except ValueError: pass  # a line cut off when it was stopped


recall()
GATE, BUSY, STOP, WRITING = threading.Condition(), [0], [], threading.Lock()


def at_once():
    """Fewer at a time when the machine is full, or as many as raw/lanes says: it can be changed while this runs. raw/borrowed: so many of them another script here uses for now."""
    number = lambda name: int((HERE / name).read_text())
    try: lanes = number('raw/lanes')
    except (OSError, ValueError): lanes = 0
    if lanes:
        try: return max(1, lanes - number('raw/borrowed'))
        except (OSError, ValueError): return lanes
    load = os.getloadavg()[0]
    return 14 if load < 30 else 11 if load < 60 else 8


def told(one, way, turn):
    """An answer of Haiku, asked for only once."""
    key = f'{way}{turn}/{one["id"]}'
    if key in ANSWERS: return ANSWERS[key]['said']
    make, question = S.question(way, turn, one)
    for again in range(6):
        with GATE:
            while BUSY[0] >= at_once(): GATE.wait(3)
            BUSY[0] += 1
        try: got = S.call(make(), question)
        except Exception as wrong:
            got = None; why = repr(wrong)
            if LIMIT.search(why): print(time.strftime('%H:%M'), 'limit, ten minutes of rest', why[-160:], flush=True); time.sleep(600)
            else: time.sleep(5)
        finally:
            with GATE: BUSY[0] -= 1; GATE.notify()
        if got and got['said'] and S.usable(way, got['said']):
            got = {'q': key, **{field: got[field] for field in ('said', 'seconds', 'usd', 'in', 'out')}}
            with LOCK:
                ANSWERS[key] = got
                with KEPT.open('a') as f: f.write(json.dumps(got, ensure_ascii=False) + '\n')
            return got['said']
        if got and again >= 2: break
    print('no answer', key, got and (got['said'] or got['raw']), flush=True)


# ---------- what they come to
def thing(one, ask):
    """K guarded by L (README): None while something is missing."""
    guess = S.now(one)
    ks = [S.part(said) for turn in (1, 2) if (said := ask(one, 'K', turn))]
    if len(ks) < 2 or apart(ks) > 1.25: ks += [S.part(said) for said in [ask(one, 'K', 3)] if said]
    ls = [S.rung(said, turn) for turn in (3, 4) if (said := ask(one, 'L', turn))]
    if not ks or not ls: return None
    pair = min(itertools.combinations(ks, 2), key=apart) if len(ks) > 1 else ks
    if len(pair) == 2 and apart(pair) <= 1.25 and apart([mean(pair), mean(ls)]) <= 1.5: return {'real': mean(pair), 'sure': True}
    if len(ks) < 3: ks += [S.part(said) for said in [ask(one, 'K', 3)] if said]
    ls += [S.rung(said, turn) for turn in (1, 2) if (said := ask(one, 'L', turn))]
    every = ks + ls
    return {'real': held(st.median(every), guess, every), 'sure': False}


def held(cm, guess, every):
    """Never farther from today's guess than what two readings agree on, on that side of it."""
    side = lambda value: (value > guess) == (cm > guess)
    agreed = [mean(two) for two in itertools.combinations([value for value in every if side(value)], 2) if apart(two) <= 1.25]
    if not agreed: return guess
    far = max(agreed, key=lambda value: apart([value, guess]))
    return far if apart([cm, guess]) > apart([far, guess]) else cm


def person(one, ask):
    """Only somebody with something larger around, above or under them is measured; for all others a fresh look likes today's height as well or better (README, the two trials)."""
    first = ask(one, 'B', 1)
    if not first: return None
    stays = {'real': float(CM), 'sure': True, 'stays': group(first)}
    if group(first) != 'around': return stays
    second = ask(one, 'B', 2)
    if not second: return None
    if group(second) != 'around': return stays | {'sure': False}
    cms = [body(first), body(second)]
    if apart(cms) > 1.15 and (third := ask(one, 'B', 3)): cms.append(body(third))
    near = min(itertools.combinations(cms, 2), key=apart)
    real = st.median(cms) if len(cms) == 3 else mean(cms)
    return {'real': real, 'sure': apart(near) <= 1.15} if real > CM else stays  # lower than today: only low poses come to that, and there today's height won


def group(said):
    return 'monster or tiny' if not .9 <= times(said) <= 1.1 else 'lying' if said['pose'] == 'lying' else 'low' if said['pose'] in POSES else 'around' if float(said['lowest']) - float(said['top']) < 595 else 'plain'


times = lambda said: min(2., max(.4, float(said['times'])))
plain = lambda said: said['pose'] == 'standing' and .9 <= times(said) <= 1.1 and float(said['lowest']) - float(said['top']) >= 595


def body(said):
    """The height of the whole picture, from one answer about the person in it."""
    span, his = float(said['lowest']) - float(said['top']), MAN_HEAD
    natural = CM * times(said)
    seen = st.median([float(said['seen_cm']), natural * span / float(said['standing']), his * times(said) * span / max(8., float(said['chin']) - float(said['skull']))])
    if said['pose'] == 'standing': seen = natural if span >= .8 * float(said['standing']) else seen
    if said['pose'] in POSES: low, high = POSES[said['pose']]; seen = min(natural * high, max(natural * low, seen))
    return seen * 700 / span


MAN_HEAD = 37.9  # cm, the merc's head from skull to chin: two readings of H in the trial


# Without a usable answer at the end of the run: what its second way of reading said, or the size its like have.
KIN = {'q128-c5-6-1': 173,    # the giant ant's shell: read 173 and 285; the other giant shells have 160 to 181
       'q130-c6-11-2': 189,   # the bee with the flower: read 173 and 205
       'q024-c7-9-1': 160,    # the silver dam under glass: read 89 and 103, so today's stays, as with all that is measured smaller
       'q215-c1-4-2': 202,    # a cupboard: the middle one of the cupboards
       'q248-o3-4-1': 222,    # a haystack: as the haystack bed
       'q248-c9-11-2': 222,   # the winged wheel: as the great golden prayer wheel
       'q226-c7-11-2': 261,   # a front door: as the doors and gates
       'q080-c6-7-2': 178}    # two masks on a stand: as the other masks


def settle(one, ask):
    if one['id'] in KIN: return {'real': KIN[one['id']], 'sure': False, 'height': KIN[one['id']], 'measured': KIN[one['id']]}
    got = (person if one['is'] == 'person' else thing)(one, ask)
    return got and {**got, 'height': shown(one, got['real']), 'measured': round(min(got['real'], HIGHEST)), 'real': round(got['real'])}


# The designer's own words on the trial page, as shares of a man's height; the cart's number is Claude's reading of them.
WORD = {'q163-c5-11-1': .9, 'q109-c2-7-1': .9, 'q177-c8-11-1': 1.1}
# And plain treasure chests standing in the open: .7 (D-1103 point 4341). Plain: nothing on, under or around it that makes the picture larger than the chest.
CHEST = .7
CHESTS = {'q001-c1-4-1', 'q009-c1-3-1', 'q012-c1-3-1', 'q057-c1-3-1', 'q073-c1-3-1', 'q004-c1-2-1', 'q228-c1-6-1', 'q254-c1-2-1', 'q080-c1-3-1', 'q346-c1-2-1', 'q276-c2-3-2', 'q180-c1-4-1'}

# The designer's answer on the page of 24: these to three quarters of today's size, the other fourteen as now; and food, drink and their vessels as a kind (kinds.py food), but none below its measured size.
THREE = {'q159-c7-11-2', 'q341-w12-1', 'q126-c3-8-2', 'q079-c4-8-2', 'q168-c5-8-2', 'q047-c8-9-1', 'q123-c3-9-2', 'q094-c2-7-1', 'q122-c3-4-2', 'q161-c4-7-2'}
FOOD = read(HERE / 'food.json')


def shown(one, real):
    """Not the real height counts but whether it looks fine, and large is the default (the designer): what is larger than today's guess stands as measured, what is smaller stays as today unless the designer names it."""
    if one['id'] in WORD: return round(WORD[one['id']] * CM)
    if one['id'] in CHESTS: return round(CHEST * CM)
    guess = S.now(one)
    if one['id'] in THREE: return round(.75 * guess)
    if one['id'] in FOOD and real < guess: return round(max(real, .75 * guess))
    return round(min(real, HIGHEST) if real >= guess else guess)


kept = lambda one, way, turn: (ANSWERS.get(f'{way}{turn}/{one["id"]}') or {}).get('said')
ground = lambda id: read(CUTS / f'{id}a.points.json').get('ground')


# The page's 24, by kind, all measured well below today's size.
ASKED = {'Coffins': ['q159-c7-11-2', 'q009-w10-1'],
         'Dangers': ['q302-w10-1', 'q144-w10-1', 'q013-w10-1', 'q341-w12-1', 'q306-w12-1'],
         'Food, drink and rest': ['q126-c3-8-2', 'q079-c4-8-2', 'q168-c5-8-2', 'q047-c8-9-1', 'q123-c3-9-2', 'q009-c8-9-1'],
         'Loot boxes': ['q094-c2-7-1', 'q122-c3-4-2', 'q013-c2-4-1', 'q058-c2-3-1'],
         'Prizes': ['q188-c1-3-1', 'q124-c2-3-2', 'q231-c3-7-2', 'q060-c7-11-1'],
         'Animals': ['q239-c2-6-1', 'q123-w12-1', 'q161-c4-7-2']}


def ask(folder):
    """The designer says which look bad: the four they named as they stand now, then 24 at today's size, three quarters and half; a click chooses, the line at the bottom collects."""
    how, sizes, folder = read(HERE / 'raw/how.json'), read(HERE / 'sizes.json'), Path(folder)
    every = {one['id']: one for one in rows()}; take = lambda id: with_wide(every[id])
    for file in (folder / 'img').glob('*.webp'):
        if file.stem not in {'merc', *WORD, *CHESTS, *itertools.chain(*ASKED.values())}: file.unlink()
    (folder / 'img').mkdir(parents=True, exist_ok=True)
    def small(picture, name):
        if not (path := folder / 'img' / f'{name}.webp').exists(): S.fit(picture, min(picture.height, 560)).save(path, quality=84, method=4)
    small(S.MAN, 'merc')
    man, gap, width = S.MAN.height / S.PER_CM, 12, S.MAN.width / S.PER_CM
    def room(list): return max(width + 3 * gap + cm * one['wide'] for one, cm in list)
    def stand(one):
        at, g = (sizes.get(one['id']) or {}).get('stand'), ground(one['id']) or {'x': .5, 'y': 1}
        return g['x'], (at or g)['y'], at['skew'] if at else 0
    def lowest(one, cm):  # how far its nearest end comes below the floor line
        x, y, skew = stand(one); return (1 - y) * cm + abs(math.tan(math.radians(skew))) * max(x, 1 - x) * one['wide'] * cm * .6 + 8
    def scene(one, cm, wide, high, under):
        share = lambda length: f'{length / wide * 100:.2f}cqw'; x, y, skew = stand(one)
        slant = f';transform:skewY({skew:.1f}deg);transform-origin:{x * 100:.0f}% {y * 100:.0f}%' if skew else ''
        return (f'<span class="scene" style="height:{share(high)};--road:{share(under + 24)}"><img src="img/merc.webp" alt="" style="height:{share(man)};bottom:{share(under)};left:{share(gap)}">'
                f'<img src="img/{one["id"]}.webp" alt="" style="height:{share(cm)};bottom:{share(under - (1 - y) * cm)};left:{share(width + 2 * gap)}{slant}"></span>')
    name = lambda one: S.html.escape(one['name'])
    first = [(take(id), shown(every[id], 0)) for id in ('q163-c5-11-1', 'q109-c2-7-1', 'q001-c1-4-1', 'q177-c8-11-1')]
    wide, under = room(first), max(22, *(lowest(*pair) for pair in first)); high = max(man, *(cm for _, cm in first)) + under + 10; done = []
    for one, cm in first:
        small(S.cut(one['id']), one['id']); done.append(f'<figure>{scene(one, cm, wide, high, under)}<figcaption>{name(one)}</figcaption></figure>')
    parts, number = [], 0
    for kind, ids in ASKED.items():
        parts.append(f'<h2>{kind}</h2>')
        for id in ids:
            one = take(id); number += 1; today = S.now(one); small(S.cut(id), id)
            wide, under = max(room([(one, today)]), 330), max(22, lowest(one, today)); high = max(man, today) + under + 10
            print(number, id, one['name'], today, how[id]['measured'], f'wide {wide:.0f} tilt {(ground(id) or {}).get("tilt")}')
            buttons = ''.join(f'<button type="button" data-number="{number}" data-size="{size}" aria-pressed="false" aria-label="{number}, {name(one)}: {size}">{scene(one, today * part, wide, high, under)}<span class="says">{label}</span></button>'
                              for size, part, label in (('as now', 1, 'As now'), ('three quarters', .75, 'Three quarters'), ('half', .5, 'Half')))
            parts.append(f'<article><h3><b>{number}</b> {name(one)}</h3><div class="three">{buttons}</div></article>')
    page = (HERE / 'page-ask.html').read_text()
    for key, value in (('done', ''.join(done)), ('asked', '\n'.join(parts))): page = page.replace('{{' + key + '}}', value)
    (folder / 'index.html').write_text(page)
    files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]
    (HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files')


def stands_of(out):
    """Where the large ones stand that are no walls, and the walls place.py has not come to: with their near foot above the cards. Nothing is skewed (D-1103 points 4353, 4355)."""
    stands = {}
    for id, its in out.items():
        if (g := ground(id)) and (1 - g['y']) * its['height'] * 2.45 > 76: stands[id] = {'y': round(1 - 76 / (its['height'] * 2.45), 3), 'skew': 0}
    return stands


AS_SHOWN = {'q128-w13-1', 'q037-w13-1', 'q182-w10-1', 'q026-w10-1', 'q260-w12-1', 'q250-w10-1'}   # accepted from another size than the run's (place.py FULL and NO_SIZE, the mask gate's new drawing)
def walled(id, got, walls):
    """A wall as place.py lays it: in its first room, and in each of its rooms (height, y and x as in walls-stand.json)."""
    its = walls.get(id)
    if not its: return None
    if got and its['full'] != got['height'] and id not in AS_SHOWN: print('place.py table again:', id, 'is', got['height'], 'now', flush=True)
    first = its['rooms'][its['first']]; return {'height': first['height'], 'ground': ground(id), 'stand': {'y': first['y'], 'x': first['x'], 'skew': 0}, 'rooms': its['rooms']}


def write(what=None):
    """What has all its answers, and only that; a curio with half of them waits."""
    recall(); out = {}
    for one in rows():
        if one['id'] in KIN or any(f'{way}1/{one["id"]}' in ANSWERS for way in 'KB'):
            missing = []
            got = settle(with_wide(one), lambda o, w, t: kept(o, w, t) or missing.append(w))
            if got and not missing: out[one['id']] = got
    stands = stands_of(out); path = HERE / 'walls-stand.json'; walls = read(path) if path.exists() else {}
    lines = lambda make, more=(): '{\n' + ',\n'.join(f'{json.dumps(id)}: {json.dumps(make(id, out.get(id)))}' for id in sorted({*out, *more})) + '\n}\n'
    for name, text in (('sizes.json', lines(lambda id, got: walled(id, got, walls) or {'height': got['height'], 'ground': ground(id)} | ({'stand': stands[id]} if id in stands else {}), walls)), ('raw/how.json', lines(lambda id, got: got))):
        (HERE / f'{name}.{os.getpid()}').write_text(text); os.replace(HERE / f'{name}.{os.getpid()}', HERE / name)
    return out


def run(what):
    every = rows()
    by_chance = {'trial15': TRIAL, 'trial60': FRESH, 'slanted30': SLANTED}
    todo = by_chance[what](every) if what in by_chance else [one for one in every if {'crypts': one['id'][:4] in CRYPTS, 'things': one['is'] != 'person', 'persons': one['is'] == 'person', 'all': True}[what]]
    done = [0]

    def each(one):
        try: settle(with_wide(one), told)
        except Exception as wrong: print('failed', one['id'], repr(wrong)[:300], flush=True)
        with LOCK: done[0] += 1; number = done[0]
        if number % 100 == 0: print(time.strftime('%H:%M'), number, 'of', len(todo), what, '| load', round(os.getloadavg()[0]), '| usd', round(sum(got['usd'] for got in list(ANSWERS.values())), 2), flush=True)
        if number % 200 == 0 and WRITING.acquire(blocking=False):   # one at a time: after a restart the known ones fly by, and two writes took each other's file
            try: write()
            except Exception as wrong: print('not written', repr(wrong)[:300], flush=True)
            finally: WRITING.release()
    random.Random(1).shuffle(todo); todo.sort(key=lambda one: '-w' not in one['id'])   # the walls first: how they stand waits for their sizes
    with ThreadPoolExecutor(16) as pool: list(pool.map(each, todo))
    print(time.strftime('%H:%M'), what, 'done:', len(todo), '| in sizes.json', len(write()), '| seconds', round(time.time() - START), flush=True)


def TRIAL(every):
    """Fifteen persons: the three known from the trial, and twelve by chance."""
    known = ('q297-w13-1', 'q057-c1-3-2', 'q337-c8-11-2')
    people = [one for one in every if one['is'] == 'person']
    return [one for one in people if one['id'] in known] + random.Random(15).sample([one for one in people if one['id'] not in known], 12)


def SLANTED(every):
    """Thirty barriers by chance that are drawn slantwise (slanted.py)."""
    return random.Random(30).sample([one for one in every if one['is'] != 'person' and abs((ground(one['id']) or {}).get('tilt') or 0) >= 12], 30)


def FRESH(every):
    """Sixty other persons by chance: the second trial, its groups and its bar written down before it ran (README)."""
    seen = {one['id'] for one in TRIAL(every)}
    return random.Random(60).sample([one for one in every if one['is'] == 'person' and one['id'] not in seen and one['id'][:4] not in CRYPTS], 60)


def show(many, folder):
    """So many by chance of those that change (another height, or a slantwise one's stand), on the page: left as the game guessed, right as it stands now."""
    how, sizes, folder = read(HERE / 'raw/how.json'), read(HERE / 'sizes.json'), Path(folder)
    done = [one for one in rows() if one['id'] in how and not how[one['id']].get('stays')]
    changes = lambda one: abs(how[one['id']]['height'] - S.now(one)) > 9 or sizes[one['id']].get('stand')
    some = list(itertools.islice(filter(changes, map(with_wide, random.Random(len(how)).sample(done, len(done)))), many))
    for old in (folder / 'img').glob('*.webp'): old.unlink()
    (folder / 'img').mkdir(parents=True, exist_ok=True)
    small = lambda picture, name: S.fit(picture, min(picture.height, 420)).save(folder / 'img' / f'{name}.webp', quality=84, method=6)
    small(S.MAN, 'merc')
    man, under, gap = S.MAN.height / S.PER_CM, 79 / 2.45, 14
    wide = max(S.MAN.width / S.PER_CM + 3 * gap + max(how[one['id']]['height'], S.now(one)) * one['wide'] for one in some)
    share = lambda cm: f'{cm / wide * 100:.2f}cqw'

    def scene(one, cm, says, g, at=None):
        cm = min(cm, S.WIDEST / one['wide']); y, skew = (at['y'], at['skew']) if at else (g['y'] if g else 1, 0); low = under - (1 - y) * cm
        style = f'height:{share(cm)};bottom:{share(low)};left:{share(S.MAN.width / S.PER_CM + 2 * gap)}' + (f';transform:skewY({skew:.1f}deg);transform-origin:{g["x"] * 100:.0f}% {y * 100:.0f}%' if skew else '')
        return (f'<figure><div class="scene"><img src="img/merc.webp" alt="" style="height:{share(man)};bottom:{share(under)};left:{share(gap)}"><img src="img/{one["id"]}.webp" alt="{S.html.escape(one["name"])}" style="{style}"></div>'
                f'<figcaption>{says} <b>{cm / CM:.2f}</b></figcaption></figure>')
    cards = []
    for one in some:
        small(S.cut(one['id']), one['id']); its = how[one['id']]
        cards.append(f'<article><h2>{S.html.escape(one["name"])}</h2><div class="two">{scene(one, S.now(one), "Before", None)}{scene(one, its["height"], "Now", ground(one["id"]), sizes[one["id"]].get("stand"))}</div>' + ('' if its['sure'] else '<p>The readings disagreed on this one.</p>') + '</article>')
    page = (HERE / 'page-bulk.html').read_text()
    for name, value in (('rows', '\n'.join(cards)), ('high', share(HIGHEST + under + 14)), ('road', share(under + 203 / 2.45)), ('count', str(len(how))), ('many', str(many))): page = page.replace('{{' + name + '}}', value)
    (folder / 'index.html').write_text(page)
    files = [{'as': str(one.relative_to(folder)), 'path': str(one)} for one in [folder / 'index.html', *sorted((folder / 'img').iterdir())]]
    (HERE / f'raw/files-{folder.name}.json').write_text(json.dumps(files)); print(len(files), 'files, listed in', HERE / f'raw/files-{folder.name}.json')


def things(many, file):
    """So many by chance of those that changed and are no walls, none that was on a page before: one file with its pictures inside (before and now beside the same merc; each pair has its own scale)."""
    import base64, io
    how, sizes, file = read(HERE / 'raw/how.json'), read(HERE / 'sizes.json'), Path(file); path = HERE / 'raw/things.json'
    if not path.exists():
        seen = {*WORD, *CHESTS, *THREE, *itertools.chain(*ASKED.values())}
        for old in file.parent.parent.glob('curio-size-page*'):
            for one in [*old.glob('*.html'), *old.glob('*.json')]: seen |= set(re.findall(r'q\d{3}-[cwo][\d-]+\d', one.read_text()))
            seen |= {re.sub(r'^(wall|more)-|[ab]$', '', one.stem) for one in old.glob('img/*')}
        every = [one for one in rows() if one['id'] in how and '-w' not in one['id'] and one['id'] not in seen and abs(how[one['id']]['height'] - S.now(with_wide(one))) > 9]
        path.write_text(json.dumps([one['id'] for one in random.Random(5401).sample(sorted(every, key=lambda one: one['id']), many)])); print('by chance of', len(every), 'that changed;', len(seen), 'were on a page before')
    every = {one['id']: one for one in rows()}; man, gap, broad, cards, css = S.MAN.height / S.PER_CM, 14, S.MAN.width / S.PER_CM, [], []
    def inside(picture, name):
        out = io.BytesIO(); S.fit(picture, min(picture.height, 640)).save(out, 'webp', quality=86, method=6); css.append(f'.{name} {{ background-image: url(data:image/webp;base64,{base64.b64encode(out.getvalue()).decode()}); aspect-ratio: {picture.width} / {picture.height}; }}')
    inside(S.MAN, 'merc')
    for n, id in enumerate(read(path), 1):
        one = with_wide(every[id]); g = ground(id) or {'x': .5, 'y': 1}; inside(S.cut(id), f'c{n}'); pair = [(min(cm, S.WIDEST / one['wide']), y) for cm, y in ((S.now(one), g['y']), (how[id]['height'], (sizes[id].get('stand') or g)['y']))]
        wide = max(broad + 3 * gap + max(cm for cm, _ in pair) * one['wide'], 300); under = 79 / 2.45; high = max(man, *(cm for cm, _ in pair)) + under + 12; share = lambda cm: f'{cm / wide * 100:.2f}cqw'; name = S.html.escape(one['name'])
        scene = lambda cm, y, says: (f'<figure><div class="scene" role="img" aria-label="{name}, {says.lower()}" style="height:{share(high)};--road:{share(under + 203 / 2.45)}"><i class="merc" style="height:{share(man)};bottom:{share(under)};left:{share(gap)}"></i>'
                                     f'<i class="c{n}" style="height:{share(cm)};bottom:{share(under - (1 - y) * cm)};left:{share(broad + 2 * gap)}"></i></div><figcaption>{says}: <b>{cm / CM:.2f}</b> of a merc</figcaption></figure>')
        cards.append(f'<article><div class="two">{scene(*pair[0], "Before")}{scene(*pair[1], "Now")}</div><h2>{n}. {name}</h2></article>')
    page = (HERE / 'page-bulk.html').read_text(); page = page.replace('height: {{high}}; ', '').replace('{{road}}', 'var(--road)').replace('</style>', '.scene i { position: absolute; background-size: 100% 100%; }\narticle h2 { margin-top: 8px; }\n' + '\n'.join(css) + '\n</style>', 1)
    page = re.sub(r'<p>Quest curios.*?</p>', f'<p>Twenty quest curios by chance from those whose size changed, each beside the same merc: before, and now.</p>', page).replace('{{rows}}', '\n'.join(cards))
    file.write_text(page); print(file, round(len(page) / 1e6, 1), 'MB', [every[id]['name'] for id in read(path)])


if __name__ == '__main__':
    {'run': lambda: run(sys.argv[2]), 'write': lambda: print(len(write())), 'ask': lambda: ask(sys.argv[2]), 'show': lambda: show(int(sys.argv[2]), sys.argv[3]), 'things': lambda: things(int(sys.argv[2]), sys.argv[3])}[sys.argv[1]]()
